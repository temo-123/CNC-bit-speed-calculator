/* SVG drawings: material textures, bits, jobs. Generated in code, so no image files. */
(function (root) {
  'use strict';
  const svg = (vb, body, extra) => `<svg viewBox="${vb}" aria-hidden="true" focusable="false" ${extra || ''}>${body}</svg>`;
  function rng(str) {
    let h = 2166136261;
    for (const ch of str) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
    return () => { h = Math.imul(h ^ (h >>> 15), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909); h ^= h >>> 16; return (h >>> 0) / 4294967296; };
  }

  function wood(item) {
    const [base, grain, kind] = item.look, r = rng(item.id), W = 120, H = 64;
    let g = '';
    const line = (y, amp, sw, op) => `<path d="M0 ${y.toFixed(1)}C30 ${(y + amp).toFixed(1)} 80 ${(y - amp).toFixed(1)} 120 ${(y + amp * 0.4).toFixed(1)}" stroke-width="${sw.toFixed(1)}" opacity="${op.toFixed(2)}"/>`;
    if (kind === 'line' || kind === 'fleck') {
      for (let y = 2; y < H; y += 3 + r() * 4) g += line(y, (r() - 0.5) * 6, 0.5 + r() * 1.3, 0.25 + r() * 0.45);
      if (kind === 'fleck') for (let i = 0; i < 60; i++) g += `<path d="M${(r() * W).toFixed(0)} ${(r() * H).toFixed(0)}h${(2 + r() * 4).toFixed(1)}" stroke-width="1.1" opacity=".6"/>`;
    } else if (kind === 'arch') {
      const cy = 26 + r() * 12;
      for (let i = 1; i < 9; i++) { const a = i * 4.2 + r() * 1.5, x = 96 - i * 1.5 + r() * 6; g += `<path d="M0 ${(cy - a).toFixed(1)}C${(x * 0.6).toFixed(0)} ${(cy - a * 0.9).toFixed(1)} ${x.toFixed(0)} ${(cy - a * 0.5).toFixed(1)} ${(x + i * 5).toFixed(0)} ${cy.toFixed(1)}C${x.toFixed(0)} ${(cy + a * 0.5).toFixed(1)} ${(x * 0.6).toFixed(0)} ${(cy + a * 0.9).toFixed(1)} 0 ${(cy + a).toFixed(1)}" stroke-width="${(0.7 + r()).toFixed(1)}" opacity="${(0.35 + r() * 0.4).toFixed(2)}"/>`; }
    } else if (kind === 'ply') {
      for (let i = 0; i < 7; i++) if (i % 2) g += `<rect x="0" y="${i * 9.2}" width="120" height="9.2" fill="${grain}" stroke="none" opacity=".6"/>`; else g += line(i * 9.2 + 4.5, 0.8, 0.6, 0.5);
    } else if (kind === 'gloss') {
      g = `<path d="M-6 64L34 0H52L12 64zM22 64L62 0H68L28 64zM84 64L124 0H130V20L102 64z" fill="#fff" stroke="none" opacity=".4"/><path d="M0 57H120V64H0z" fill="${grain}" stroke="none" opacity=".7"/>`;
    } else if (kind === 'solid') {
      g = `<path d="M0 57H120V64H0z" fill="${grain}" stroke="none"/><path d="M0 0H120V5H0z" fill="#fff" stroke="none" opacity=".35"/>`;
    } else if (kind === 'weave') {
      for (let y = 0, row = 0; y < H; y += 8, row++) for (let x = row % 2 * 8; x < W; x += 16) g += `<rect x="${x}" y="${y}" width="8" height="8" fill="${grain}" stroke="none" opacity=".55"/><path d="M${x + 1} ${y + 2.5}h6M${x + 1} ${y + 5.5}h6M${x + 10.5} ${y + 1}v6M${x + 13.5} ${y + 1}v6" stroke-width=".7" opacity=".6"/>`;
    } else if (kind === 'sandwich') {
      g = `<path d="M0 20H120V46H0z" fill="${grain}" stroke="none"/><path d="M0 20H120M0 46H120" stroke="#fff" stroke-width="1" opacity=".6"/>`;
    } else if (kind === 'strip') {
      for (let y = 0; y < H; y += 10.7) { g += `<path d="M0 ${y}H120" stroke-width="1"/>`; for (let i = 0; i < 2; i++) { const x = (r() * W).toFixed(0); g += `<path d="M${x} ${y}v10.7" stroke-width="2.4" opacity=".6"/>`; } }
    } else {
      const n = { fibre: 260, chip: 150, osb: 60 }[kind];
      for (let i = 0; i < n; i++) {
        const x = r() * W, y = r() * H, a = r() * 180, l = kind === 'osb' ? 10 + r() * 16 : kind === 'chip' ? 2 + r() * 5 : 0.8, h = kind === 'osb' ? 4 + r() * 4 : kind === 'chip' ? 1.5 + r() * 2 : 0.8;
        g += `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${l.toFixed(1)}" height="${h.toFixed(1)}" transform="rotate(${a.toFixed(0)} ${x.toFixed(1)} ${y.toFixed(1)})" fill="${r() > 0.5 ? grain : '#fff3d6'}" stroke="none" opacity="${(0.2 + r() * 0.4).toFixed(2)}"/>`;
      }
    }
    return svg('0 0 120 64', `<rect width="120" height="64" fill="${base}"/><g fill="none" stroke="${grain}">${g}</g>`, 'preserveAspectRatio="xMidYMid slice"');
  }

  const S = '#aab4b8', C = '#5d6a70', L = '#e8edef';
  const shank = (w, h) => `<rect x="${30 - w / 2}" y="2" width="${w}" height="${h}" rx="1.5" fill="${S}"/><rect x="${30 - w / 2 + w * 0.18}" y="2" width="${w * 0.16}" height="${h}" fill="#fff" opacity=".55"/>`;
  function helix(x, y, w, h, up, step) {
    let s = '';
    for (let i = y; i < y + h - 2; i += step) { const a = Math.min(i + step * 0.9, y + h); s += up ? `<path d="M${x} ${a}L${x + w} ${i}"/>` : `<path d="M${x} ${i}L${x + w} ${a}"/>`; }
    return `<g stroke="${L}" stroke-width="2.6">${s}</g>`;
  }
  const arrow = (y1, y2) => { const d = y2 > y1 ? -5 : 5; return `<path d="M52 ${y1}V${y2}M48.5 ${y2 + d}L52 ${y2}L55.500 ${y2 + d}" fill="none" stroke="#c8451b" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>`; };
  const body = (d) => `<path d="${d}" fill="${C}"/>`;
  const BITS = {
    upcut: () => shank(18, 46) + body('M21 46h18v44h-18z') + helix(21, 48, 18, 42, true, 11) + arrow(86, 54),
    downcut: () => shank(18, 46) + body('M21 46h18v44h-18z') + helix(21, 48, 18, 42, false, 11) + arrow(54, 86),
    oflute: () => shank(18, 46) + body('M21 46h18v44h-18z') + `<g stroke="${L}" stroke-width="6" stroke-linecap="round"><path d="M25 66L35 53M25 86L35 73"/></g>` + arrow(86, 54),
    compression: () => shank(18, 46) + body('M21 46h18v44h-18z') + helix(21, 47, 18, 22, false, 10) + helix(21, 69, 18, 21, true, 10) + arrow(48, 64) + arrow(88, 72),
    straight: () => shank(18, 46) + body('M21 46h18v44h-18z') + `<path d="M27 48v42M34 48v42" stroke="${L}" stroke-width="2.6"/>`,
    rougher: () => { let s = shank(18, 46) + body('M21 46h18v44h-18z'); for (let y = 49; y < 90; y += 5) s += `<path d="M20 ${y}h20" stroke="${L}" stroke-width="1.5" stroke-dasharray="3 2.2" stroke-dashoffset="${y % 2 * 2.6}"/>`; return s; },
    ball: () => shank(18, 46) + body('M21 46h18v35a9 9 0 0 1-18 0z') + helix(22, 48, 16, 34, true, 11),
    taper: () => shank(18, 38) + body('M21 38h18L33 88a3 3 0 0 1-6 0z') + `<g stroke="${L}" stroke-width="2.2"><path d="M22.500 52L37 42M24 64L36 54M25.500 76L34.500 67"/></g>`,
    vbit: () => shank(12, 42) + body('M12 42h36v18L30 90L12 60z') + `<path d="M30 42v46" stroke="${L}" stroke-width="2.6"/>`,
    engrave: () => shank(14, 44) + body('M23 44h14L31.500 90h-3z') + `<path d="M30 46L30.500 88" stroke="${L}" stroke-width="2.400"/>`,
    surfacing: () => shank(12, 56) + body('M4 56h52v26h-52z') + `<rect x="4" y="60" width="9" height="26" fill="${L}" stroke="${C}"/><rect x="47" y="60" width="9" height="26" fill="${L}" stroke="${C}"/><circle cx="8.500" cy="72" r="1.800" fill="${C}"/><circle cx="51.500" cy="72" r="1.800" fill="${C}"/>`,
  };
  const bit = id => svg('0 0 60 94', BITS[id]());

  const top = '#e0b981', side = '#b98a50', cut = '#7d5a30', A = '#c8451b';
  const slab = `<path d="M8 30L40 14H112L82 30z" fill="${top}"/><path d="M8 30H82V52H8z" fill="${side}"/><path d="M82 30L112 14V36L82 52z" fill="#9c7140"/>`;
  const OPS = {
    contour: slab + `<ellipse cx="60" cy="22" rx="24" ry="5.500" fill="none" stroke="${cut}" stroke-width="3"/><ellipse cx="60" cy="22" rx="24" ry="5.500" fill="none" stroke="${A}" stroke-width="1.400" stroke-dasharray="4 3"/>`,
    pocket: slab + `<path d="M34 26L48 18H88L74 26z" fill="${cut}"/><path d="M39 26L48 21H83L74 26z" fill="#a87b45"/>`,
    rough3d: `<path d="M8 52V44H20V36H32V28H44V20H72V28H84V36H98V44H112V52z" fill="${side}"/><path d="M8 44H20V36H32V28H44V20H72V28H84V36H98V44H112" fill="none" stroke="${A}" stroke-width="1.600"/>`,
    finish3d: `<path d="M8 52V46C26 44 32 16 58 16S92 44 112 46V52z" fill="${side}"/><path d="M8 46C26 44 32 16 58 16S92 44 112 46" fill="none" stroke="${A}" stroke-width="1.600"/><path d="M24 52C36 46 40 26 58 26S82 46 94 52" fill="none" stroke="${top}" stroke-width="1.200"/>`,
    vcarve: `<path d="M8 20H34L44 40L54 20H66L76 40L86 20H112V52H8z" fill="${side}"/><path d="M8 20H34L44 40L54 20H66L76 40L86 20H112" fill="none" stroke="${A}" stroke-width="1.600"/>`,
    surface: `<path d="M8 28H62V24C70 20 76 27 84 23S100 20 112 24V52H8z" fill="${side}"/><path d="M8 28H62" stroke="${A}" stroke-width="2"/><rect x="50" y="17" width="24" height="10" rx="1" fill="${C}"/><rect x="58" y="4" width="8" height="13" fill="${S}"/>`,
  };
  const op = id => svg('0 0 120 58', OPS[id]);

  /* Cross-section: real proportions of depth, passes, bit and stepover. */
  function section(o) {
    const { res, D, total, bit: b, op: job, angle, tip, look, label } = o;
    const W = 340, H = 190, topY = 78, maxH = 88, maxW = 250;
    const vis = Math.max(total, 0.2);
    const cutW = job.id === 'contour' ? D : job.id === 'vcarve' ? D : D + 2.5 * (res.ae || D);
    const k = Math.min(maxH / vis, maxW * 0.72 / cutW, 24);
    const h = total * k, d = D * k, x0 = 26 + (maxW - cutW * k) / 2;
    const [base, grain] = look;
    let s = `<rect x="14" y="${topY}" width="${maxW + 24}" height="${Math.max(h + (job.id === 'contour' ? 0 : 14), 18)}" fill="${base}"/>`;
    const n = res.passes || 1, ap = (res.apShown || total) * k;
    const isV = b.id === 'vbit' || b.id === 'engrave';
    const cx = x0 + d / 2, first = Math.min(ap, h);
    const pattern = [];
    if (isV) {
      const t = Math.tan(angle / 2 * Math.PI / 180), wv = y => Math.min(d, tip * k + 2 * y * t);
      s += `<path d="M${cx - wv(h) / 2} ${topY}L${cx - tip * k / 2} ${topY + h}H${cx + tip * k / 2}L${cx + wv(h) / 2} ${topY}z" fill="${grain}" opacity=".45"/>`;
      s += `<path d="M${cx - wv(first) / 2} ${topY}L${cx - tip * k / 2} ${topY + first}H${cx + tip * k / 2}L${cx + wv(first) / 2} ${topY}z" fill="#fff"/>`;
    } else {
      s += `<rect x="${x0}" y="${topY}" width="${cutW * k}" height="${h}" fill="${grain}" opacity=".45"/>`;
      s += `<rect x="${x0}" y="${topY}" width="${cutW * k}" height="${first}" fill="#fff"/>`;
    }
    if (n <= 40) for (let i = 1; i < n; i++) pattern.push(`<path d="M${isV ? cx - d / 2 : x0} ${(topY + ap * i).toFixed(1)}h${isV ? d : cutW * k}"/>`);
    s += `<g stroke="#17211f" stroke-width=".8" stroke-dasharray="3 3" opacity=".7">${pattern.join('')}</g>`;
    // bit standing on the floor of the first pass
    const by = topY + first, sw = Math.max(5, Math.min(d, 26)), len = Math.min(by - 8, Math.max(first + 14, 40));
    s += `<rect x="${cx - sw / 2}" y="4" width="${sw}" height="${by - len}" fill="${S}"/>`;
    if (isV) { const t = Math.tan(angle / 2 * Math.PI / 180), hh = Math.min(len, (d - tip * k) / 2 / t); s += `<path d="M${cx - tip * k / 2} ${by}L${cx - tip * k / 2 - hh * t} ${by - hh}V${by - len}H${cx + tip * k / 2 + hh * t}V${by - hh}L${cx + tip * k / 2} ${by}z" fill="${C}"/>`; }
    else if (b.id === 'ball' || b.id === 'taper') { const r = Math.min(d / 2, len); s += `<path d="M${cx - d / 2} ${by - r}V${by - len}H${cx + d / 2}V${by - r}A${d / 2} ${r} 0 0 1 ${cx - d / 2} ${by - r}z" fill="${C}"/>`; }
    else s += `<rect x="${cx - d / 2}" y="${by - len}" width="${d}" height="${len}" fill="${C}"/>`;
    // dimension: depth per pass
    if (res.apShown) {
      const mx = 14 + maxW + 32;
      s += `<g stroke="${A}" stroke-width="1.500" fill="none"><path d="M${mx - 5} ${topY}h10M${mx - 5} ${topY + first}h10M${mx} ${topY}v${first}"/></g><text x="${mx + 9}" y="${topY + first / 2 + 4}" fill="${A}" font-size="13" font-weight="700">${label}</text>`;
    }
    return svg(`0 0 ${W + 34} ${H}`, s);
  }

  root.DRAW = { wood, bit, op, section };
})(typeof window !== 'undefined' ? window : globalThis);
