/* Cutting-parameter engine. Pure functions, no UI.
   Core rule: feed = RPM x flutes x chipload. When the machine cannot reach the
   feed, RPM is lowered so the chip stays thick enough to carry heat away. */
(function (root) {
  'use strict';

  /* Chipload (mm/tooth) for solid carbide, 2 flutes, hardwood, depth = 1 x D.
     A cautious line through the Amana, Onsrud and Rennie charts, e.g.
     3.2 mm: Amana 0.10; 6.35 mm: Amana 0.127, Onsrud 0.15-0.20;
     12-12.7 mm: Amana 0.145, Onsrud (straight) 0.15-0.20, Rennie 0.17-0.26. */
  const CHIP = [[0.1, 0.004], [0.5, 0.012], [1, 0.024], [1.5, 0.038], [2, 0.05], [3, 0.08], [4, 0.1], [6, 0.135], [8, 0.155], [10, 0.175], [12, 0.185], [16, 0.21], [20, 0.24], [25, 0.25]];
  /* Single-flute O bits in plastic: near the low end of the Amana chart,
     e.g. 3.2 mm: 0.10-0.15; 6 mm: 0.20-0.30; 12 mm: 0.38-0.51. */
  const CHIP_O = [[0.1, 0.004], [0.5, 0.014], [1, 0.03], [1.5, 0.048], [2, 0.06], [3, 0.1], [4, 0.14], [6, 0.2], [8, 0.23], [10, 0.28], [12, 0.36]];
  /* Compression bits run a thinner chip in wood than plain spirals: Amana 3.2 mm 0.028,
     5 mm 0.056, 6-8 mm 0.079, 10 mm 0.142, 12 mm 0.196; Rennie 8 mm 0.125.
     The same charts give roughly double in MDF and laminated board. */
  const CHIP_COMP = [[1, 0.01], [3, 0.03], [5, 0.056], [6, 0.079], [8, 0.1], [10, 0.142], [12, 0.19]];
  const COMP_BOARD = 1.4;
  /* Upper limits for small ball-nose bits with many flutes (little chip room).
     Amana up to 3.2 mm: 3 flutes 0.038-0.064, 4 flutes 0.013-0.017; plastic about 0.7 of that. */
  const BALL_CAP = { 3: [[3.2, 0.055], [6, 0.15]], 4: [[3.2, 0.018], [6, 0.11]] };
  const V_CAP = 0.09;          // V-bits: Amana 0.035-0.09, Rennie 0.058, Onsrud 0.10-0.15
  const RPM = [[1, 24000], [2, 22000], [3, 18000], [12, 18000], [16, 16000], [20, 14000], [26, 14000], [40, 12000], [60, 9000]];
  const SURF_CHIP = 0.15;      // Amana spoilboard, hardwood, 3.2 mm deep
  const RIM_MAX = 40;          // m/s, conservative rim speed limit
  const LOW = 0.5, HIGH = 1.35; // healthy window around the chart value
  const POWER_USE = 0.7;       // share of spindle power planned for

  function lerp(table, x) {
    if (x <= table[0][0]) return table[0][1];
    for (let i = 1; i < table.length; i++) {
      const [x1, y1] = table[i], [x0, y0] = table[i - 1];
      if (x <= x1) return y0 + (y1 - y0) * (x - x0) / (x1 - x0);
    }
    return table[table.length - 1][1];
  }
  const rad = a => a * Math.PI / 180;
  /* An engraving cone is far stiffer than an end mill of its cutting width, hence x2.5 below. */
  const isV = b => b.id === 'vbit' || b.id === 'engrave';

  /* Manufacturers' rule: 1D = 100 %, 2D = 75 %, 3D = 50 % */
  function depthFactor(r) {
    if (r <= 1) return 1;
    if (r <= 3) return 1 - 0.25 * (r - 1);
    return 1.5 / r;
  }
  function roundFeed(f, down) {
    const s = f >= 1000 ? 50 : f >= 100 ? 10 : 1;
    return Math.max(s, (down ? Math.floor(f / s + 1e-9) : Math.round(f / s)) * s);
  }
  const up2 = x => Math.ceil(x * 100 - 1e-6) / 100;

  /* Rough specific cutting force, N/mm2. An estimate that grows with density
     and with thinner chips; includes allowance for a worn edge. */
  const cuttingForce = (mat, fz) => {
    const thin = Math.pow(0.15 / Math.max(fz, 0.01), 0.35);
    return mat.kc ? mat.kc * thin : Math.min(150, 0.07 * mat.dens * thin);
  };
  /* Which bits suit this job in this material: { bitId: 2 | 1 } */
  const fitFor = (op, mat) => (mat.cut && op[mat.cut]) || op.fit;

  function stepover(c) {
    const { op, bit, D } = c;
    if (op.id === 'contour') return null;
    if (op.id === 'vcarve') return bit.id === 'taper' ? D * 0.1 : c.tip > 0 ? Math.max(0.05, c.tip * 0.5) : 0.1;
    if (op.id === 'finish3d') return D * (bit.id === 'taper' ? 0.12 : 0.1);
    if (op.id === 'surface') return D * 0.5;
    return D * 0.4;
  }

  function autoDepth(c) {
    const { wood, op, bit, m, D } = c;
    const careful = c.aggr < 1 ? 0.85 : 1;
    if (bit.id === 'surfacing') return m.surf * wood.dk * careful;
    if (op.id === 'surface') return Math.min(D * 0.3, m.surf) * wood.dk * careful;
    if (bit.id === 'vbit') return Math.min(4 * m.dk * wood.dk * careful, c.vMax);
    if (bit.id === 'engrave') return Math.min(1.2 * Math.sqrt(m.dk) * wood.dk * careful, c.vMax);
    if (bit.id === 'taper') return Math.max(0.2, 0.7 * D * m.dk * wood.dk * careful);
    if (bit.id === 'compression') return D * Math.max(1, m.dk);
    const thin = D < 1.5 ? 0.45 : D < 3 ? 0.65 : 1;
    return D * m.dk * wood.dk * bit.dk * thin * careful;
  }

  function calc(input) {
    const c = Object.assign({}, input);
    const { wood, op, bit, m, D, z } = c;
    const v = isV(bit);
    c.tip = v ? c.tip : 0;
    c.vMax = v ? Math.max(0.1, (D - c.tip) / 2 / Math.tan(rad(c.angle) / 2)) : Infinity;
    const warn = [];
    const add = (level, key, p) => warn.push({ level, key, p: p || {} });
    const hss = c.bitMat === 'hss';
    const finish = op.id === 'finish3d';
    const manual = !finish && c.manualAp > 0;

    const depth = want => {           // even passes that finish exactly at the bottom
      if (finish) return { ap: Math.min(1, D * 0.3), passes: null };
      let n = Math.max(1, Math.ceil(c.total / want - 1e-6));
      if (!manual && bit.id === 'compression' && c.total / n < D) n = Math.max(1, Math.floor(c.total / D + 1e-6));
      if (manual) return { ap: Math.min(want, c.total), passes: n };
      const ap = up2(c.total / n);
      return { ap, passes: Math.ceil(c.total / ap - 1e-6) }; // rounding up can save a pass
    };

    function solve(want) {
      const { ap, passes } = depth(want);
      const dEff = v ? Math.min(D, Math.max(0.1, c.tip + 2 * ap * Math.tan(rad(c.angle) / 2))) : D;
      const plasticO = bit.id === 'oflute' && wood.cut === 'plastic';
      // Amana lists the same feed for 1 and 2 O-flutes, so two flutes share the chip
      const flutesK = plasticO ? (z >= 2 ? 0.55 : 1) : z >= 4 ? 0.8 : z === 3 ? 0.9 : 1;
      let chart;
      if (bit.id === 'surfacing') chart = SURF_CHIP * wood.fk * (ap <= 3.2 ? 1 : Math.max(0.4, 1 - 0.5 * (ap - 3.2) / 3.2));
      else {
        chart = lerp(plasticO ? CHIP_O : bit.id === 'compression' ? CHIP_COMP : CHIP, bit.id === 'taper' ? D * 1.3 : bit.id === 'engrave' ? dEff * 2.5 : dEff) * wood.fk * bit.fk * flutesK;
        if (bit.id === 'compression' && wood.family === 'wood' && wood.flags.includes('dust')) chart *= COMP_BOARD;
        if ((bit.id === 'ball' || bit.id === 'taper') && z >= 3) chart = Math.min(chart, lerp(BALL_CAP[Math.min(z, 4)], D) * Math.min(1, wood.fk) * (wood.cut === 'plastic' ? 0.7 : 1));
        if (v) chart = Math.min(chart, V_CAP); else chart *= depthFactor(ap / D);
      }
      if (hss) chart *= 0.85;
      const target = chart * Math.min(1.28, Math.max(0.54, m.ck * c.aggr));

      let ideal = v ? Math.min(lerp(RPM, dEff), lerp(RPM, D) * 1.2) : lerp(RPM, D);
      if (wood.flags.includes('burn')) ideal *= 0.9;
      if (wood.vc) ideal = Math.min(ideal, wood.vc * 60000 / (Math.PI * dEff));
      if (hss) ideal *= 0.75;
      const rim = RIM_MAX * 60000 / (Math.PI * D);
      ideal = Math.min(ideal, rim);
      let rpm = Math.min(Math.max(ideal, m.rpmMin), m.rpmMax);
      let slowed = false;
      if (rpm * z * target > m.feedMax) {
        slowed = true;
        rpm = Math.max(m.rpmMin, m.feedMax / (z * target));
      }
      rpm = Math.min(m.rpmMax, Math.max(m.rpmMin, Math.round(rpm / 100) * 100));
      const raw = rpm * z * target;
      const feed = raw >= m.feedMax ? m.feedMax : Math.min(m.feedMax, roundFeed(raw));
      const fz = feed / (rpm * z);
      const ae = stepover(c);
      const aeCut = v ? dEff / 2 : ae === null ? D : ae;  // V profile is a triangle
      const mrr = ap * aeCut * feed / 1000;               // cm3/min
      // The first cut of a pocket, 3D roughing or surfacing is a full-width slot: plan power for that peak
      const peak = op.id === 'pocket' || op.id === 'rough3d' || op.id === 'surface' ? (v ? dEff / 2 : D) : aeCut;
      const power = cuttingForce(wood, fz) * ap * peak * feed / 1000 / 60 / 0.75; // W at the spindle
      const avail = m.kW * 1000 * Math.min(1, rpm / m.rpmMax);
      return { ap, passes, dEff, chart, target, ideal, rim, rpm, slowed, feed, fz, ae, mrr, power, avail };
    }

    const start = manual ? c.manualAp : autoDepth(c);
    let want = start, r = solve(want), limited = false;
    const floor = bit.id === 'compression' ? D : Math.min(0.1 * D, 0.2);
    while (!manual && !finish && r.power > r.avail * POWER_USE && want * 0.93 > floor) {
      want *= 0.93; limited = true; r = solve(want);
    }

    const plunge = Math.max(Math.min(20, r.feed), roundFeed(Math.min(r.feed * bit.pk, m.zMax), true));
    const ramp = Math.max(plunge, Math.min(m.zMax * 2, roundFeed(r.feed / Math.max(2, z), true)));
    const range = [r.chart * LOW, r.chart * HIGH];

    // --- messages, most serious first ---
    const fit = fitFor(op, wood)[bit.id] || 0;
    if (!fit) add('bad', 'badBit');
    if (r.power > r.avail) add('bad', 'powerOver');
    else if (r.power > r.avail * POWER_USE * 1.05) add('warn', 'powerHigh');
    if (r.rpm > r.rim * 1.01) add('bad', 'rim', { n: Math.floor(r.rim / 100) * 100 });
    if (r.fz < range[0]) add('bad', 'chipThin');
    if (!v && !finish && bit.id !== 'surfacing' && r.ap > 3 * D) add('bad', 'tooDeep');
    else if (!v && !finish && bit.id !== 'surfacing' && r.ap > 1.05 * D) add('info', 'deepPass');
    if (bit.id === 'surfacing' && r.ap > 6.35) add('bad', 'surfDeep');
    if (bit.id === 'compression' && !finish && r.ap < D * 0.99) add('warn', 'compShallow');
    if (bit.id === 'compression' && !manual && c.total >= D && m.dk < 1) add('warn', 'compWeak');
    if (v && c.total > c.vMax + 0.005) add('warn', 'vDeep', { n: c.vMax.toFixed(1) });
    if (!v && !finish && bit.id !== 'surfacing' && c.total > 4 * D) add('warn', 'reach', { n: c.total });
    if (wood.vc && Math.PI * r.dEff * r.rpm / 60000 > wood.vc * 1.3) add('warn', 'vcHigh');
    if (wood.cut === 'plastic' && fit === 1 && fitFor(op, wood).oflute === 2) add('info', 'useO');
    if (limited) add('info', 'powerCut');
    if (r.slowed && r.fz >= range[0]) add('info', 'slowed');
    if (hss && wood.flags.includes('abrasive')) add('warn', 'hssBoard');
    if (!v && D < 2) add('info', 'fragile');
    if (D > 20) add('warn', 'bigBit');
    if (op.id === 'contour' && wood.flags.includes('tear') && bit.id === 'upcut') add('info', 'tearUp');
    if (bit.id === 'downcut' && (op.id === 'contour' || op.id === 'pocket')) add('info', 'chipsPack');
    ['burn', 'resin', 'dust', 'toxic', 'abrasive', 'hard'].forEach(f => { if (wood.flags.includes(f)) add(f === 'toxic' || f === 'dust' ? 'warn' : 'info', f); });
    ['chlorine', 'fluor', 'formal', 'glass', 'carbon', 'phenol', 'alu'].forEach(f => { if (wood.flags.includes(f)) add('warn', f); });
    ['melt', 'soft', 'crack', 'brittle', 'delam'].forEach(f => { if (wood.flags.includes(f)) add('info', f); });
    if (wood.group === 'hard') add('info', 'wooddust');
    const order = { bad: 0, warn: 1, info: 2 };
    warn.sort((a, b) => order[a.level] - order[b.level]);

    const rb = D / 2;
    return Object.assign(r, {
      apShown: finish ? null : r.ap, plunge, ramp, range, warn, fit,
      vc: Math.PI * D * r.rpm / 60000,
      load: r.power / r.avail,
      scallop: finish ? rb - Math.sqrt(rb * rb - r.ae * r.ae / 4) : null,
    });
  }

  /* "Check my settings": where does the user's own RPM/feed land? */
  function check(res, z, rpm, feed) {
    if (!(rpm > 0) || !(feed > 0)) return null;
    const fz = feed / (rpm * z);
    const verdict = fz < res.range[0] ? 'thin' : fz > res.range[1] ? 'thick' : 'good';
    return { fz, verdict, feedFix: roundFeed(rpm * z * res.target) };
  }

  /* Header lines only: no axis moves, so pasting it cannot crash the tool. */
  function gcode(id, res) {
    const f = [
      '( feed XY : F' + res.feed + ' )',
      '( plunge Z: F' + res.plunge + ' )',
    ];
    if (res.apShown) f.push('( depth per pass: ' + res.apShown + ' mm )');
    const S = 'S' + res.rpm + ' M3';
    const head = {
      linuxcnc: ['G21 G90 G17 G94', 'G64 P0.05 Q0.02', S, 'G4 P5'],
      mach3: ['G21 G90 G17 G94', 'G64', S],
      mach4: ['G21 G90 G17 G94', 'G64', S],
      grbl: ['G21 G90 G17 G94', S, 'G4 P5'],
      ncstudio: ['G21 G90 G17', S],
    }[id];
    return head ? head.concat(f).join('\n') : '';
  }

  root.ENGINE = { calc, fitFor, check, gcode, depthFactor, lerp };
})(typeof window !== 'undefined' ? window : globalThis);
