(function () {
  'use strict';
  const { createApp, reactive, computed, ref, watch } = Vue;
  const { woods, bits, ops, machines, programs, sources, woodGroups } = DATA;
  const KEY = 'cnc-wood-calc-v1';
  const byId = (list, id) => list.find(x => x.id === id);
  const limitsOf = m => ({ rpmMin: m.rpmMin, rpmMax: m.rpmMax, feedMax: m.feedMax, zMax: m.zMax, kW: m.kW });
  const nav = (navigator.language || '').slice(0, 2);
  const defaults = () => ({
    lang: nav === 'ru' || nav === 'en' ? nav : 'ka',
    wood: 'pine', group: 'soft', op: 'contour', bit: 'upcut', D: 6, z: 2, angle: 90, tip: 0, bitMat: 'carbide',
    total: 18, machine: 'workshop', limits: limitsOf(byId(machines, 'workshop')), aggr: 1, manual: false, manualAp: 3,
    program: 'artcam', unit: 'mm/min',
  });
  function load() {
    const d = defaults();
    try {
      const s = JSON.parse(localStorage.getItem(KEY) || '{}');
      for (const k in d) if (k in s && typeof s[k] === typeof d[k]) d[k] = s[k];
      const ok = byId(woods, d.wood) && byId(ops, d.op) && byId(bits, d.bit) && byId(machines, d.machine) && byId(programs, d.program) && I18N.LANGS.some(l => l[0] === d.lang) && woodGroups.includes(d.group);
      if (ok) return d;
    } catch (e) { /* storage blocked or damaged: use defaults */ }
    return defaults();
  }

  createApp({
    setup() {
      const s = reactive(load());
      const query = ref('');
      const li = computed(() => ({ ka: 0, en: 1, ru: 2 })[s.lang]);
      const t = (key, n) => {
        const e = I18N.T[key];
        return e ? e[li.value].replace('{n}', n === undefined ? '' : typeof n === 'number' ? num(n) : n) : key;
      };
      const nm = arr => arr[li.value];
      const num = (v, dec) => {
        const x = dec === undefined ? String(v) : String(+(+v).toFixed(dec));
        const [i, f] = x.split('.');
        const g = i.length > 4 || s.lang === 'en' ? i.replace(/\B(?=(\d{3})+$)/g, s.lang === 'en' ? ',' : '\u00a0') : i;
        return f ? g + (s.lang === 'en' ? '.' : ',') + f : g;
      };
      watch(() => s.lang, l => { document.documentElement.lang = l; document.title = t('title'); }, { immediate: true });
      watch(s, v => { try { localStorage.setItem(KEY, JSON.stringify(v)); } catch (e) { /* private mode */ } }, { deep: true });

      const wood = computed(() => byId(woods, s.wood));
      const op = computed(() => byId(ops, s.op));
      const bit = computed(() => byId(bits, s.bit));
      const machine = computed(() => byId(machines, s.machine));
      const program = computed(() => byId(programs, s.program));
      const shownWoods = computed(() => {
        const q = query.value.trim().toLowerCase();
        return q ? woods.filter(w => w.name.some(n => n.toLowerCase().includes(q))) : woods.filter(w => w.group === s.group);
      });
      const shownBits = computed(() => bits.slice().sort((a, b) => (op.value.fit[b.id] || 0) - (op.value.fit[a.id] || 0)));

      function setBit(id, fresh) {
        const b = byId(bits, id);
        s.bit = id;
        if (fresh || !b.sizes.includes(+s.D)) s.D = b.d;
        if (fresh || !b.z.includes(s.z)) s.z = b.dz;
        if (b.angles) { if (!b.angles.includes(s.angle)) s.angle = b.a; if (!b.tips.includes(s.tip)) s.tip = b.t; }
      }
      function setOp(id) {
        s.op = id;
        s.total = op.value.total;
        s.manual = false;
        if ((op.value.fit[s.bit] || 0) < 2) setBit(Object.keys(op.value.fit).find(k => op.value.fit[k] === 2), true);
      }
      function setMachine(id) { s.machine = id; s.limits = limitsOf(machine.value); }
      function setProgram(id) { s.program = id; if (!program.value.units.includes(s.unit)) s.unit = 'mm/min'; }

      const pos = (v, fallback, lo, hi) => { v = +v; return v > 0 && isFinite(v) ? Math.min(hi, Math.max(lo, v)) : fallback; };
      const D = computed(() => pos(s.D, bit.value.d, 0.1, 100));
      const total = computed(() => pos(s.total, op.value.total, 0.05, 300));
      const m = computed(() => {
        const d = machine.value, l = s.limits, rpmMax = pos(l.rpmMax, d.rpmMax, 1000, 60000);
        return { ...d, rpmMax, rpmMin: Math.min(rpmMax, pos(l.rpmMin, d.rpmMin, 100, 60000)), feedMax: pos(l.feedMax, d.feedMax, 50, 60000), zMax: pos(l.zMax, d.zMax, 20, 30000), kW: pos(l.kW, d.kW, 0.03, 50) };
      });
      const res = computed(() => ENGINE.calc({
        wood: wood.value, op: op.value, bit: bit.value, m: m.value, D: D.value, z: s.z, angle: s.angle, tip: Math.min(s.tip, D.value), bitMat: s.bitMat,
        total: total.value, aggr: s.aggr, manualAp: s.manual ? pos(s.manualAp, 0, 0.05, 300) : 0,
      }));
      function setManual(on) { if (on && !s.manual) s.manualAp = res.value.ap; s.manual = on; }

      const speed = (v, unit) => unit === 'mm/s' ? +(v / 60).toFixed(1) : unit === 'm/min' ? +(v / 1000).toFixed(2) : v;
      const isSpeed = k => k === 'feed' || k === 'plunge' || k === 'ramp';
      const aeText = computed(() => {
        const r = res.value;
        return r.ae === null ? null : num(r.ae, r.ae < 1 ? 3 : 2) + ' ' + t('mm') + (op.value.id === 'vcarve' ? '' : ' (' + t('ofD', Math.round(r.ae / D.value * 100)) + ')');
      });
      const rows = computed(() => program.value.fields.map(([label, k]) => {
        const r = res.value;
        let v = r[k], text, raw;
        if (k === 'ap') v = r.apShown;
        if (v === null) return { label, k, text: k === 'ap' ? t('byModel') : t('notUsed'), raw: '' };
        if (k === 'rpm') text = num(v) + ' ' + t('rpmUnit');
        else if (isSpeed(k)) { v = speed(v, s.unit); text = num(v) + ' ' + t('u_' + s.unit); }
        else if (k === 'ae') { text = aeText.value; v = +v.toFixed(3); }
        else { v = +v.toFixed(3); text = num(v) + ' ' + t('mm'); }
        raw = String(v);
        return { label, k, text, raw };
      }));
      const gcode = computed(() => ENGINE.gcode(s.program, res.value));

      const copied = ref(''), copyState = ref('');
      let timer;
      async function copy(id, text) {
        let ok = false;
        try { await navigator.clipboard.writeText(text); ok = true; } catch (e) {
          const a = document.createElement('textarea');
          a.value = text; a.style.position = 'fixed'; a.style.opacity = '0';
          document.body.appendChild(a); a.select();
          try { ok = document.execCommand('copy'); } catch (e2) { ok = false; }
          a.remove();
        }
        copied.value = id; copyState.value = ok ? 'copied' : 'copyFail';
        clearTimeout(timer); timer = setTimeout(() => { copied.value = ''; }, 1600);
      }
      const copyLabel = id => copied.value === id ? t(copyState.value) : t('copy');

      const mine = reactive({ rpm: '', feed: '' });
      const verdict = computed(() => ENGINE.check(res.value, s.z, +mine.rpm, +mine.feed));

      // gauge runs from 0 to 1.85 x the chart value
      const gaugePos = computed(() => Math.min(98, res.value.fz / (res.value.chart * 1.85) * 100));
      const section = computed(() => op.value.id === 'finish3d' ? '' : DRAW.section({
        res: res.value, D: D.value, total: total.value, bit: bit.value, op: op.value, angle: s.angle, tip: s.tip, look: wood.value.look,
        label: num(res.value.ap, 2) + ' ' + t('mm'),
      }));
      const sizeLabel = d => (({ 3.175: '3.175 (1/8″)', 6.35: '6.35 (1/4″)', 12.7: '12.7 (1/2″)', 25.4: '25.4 (1″)' })[d] || String(d)).replace('.', s.lang === 'en' ? '.' : ',');
      const cachedWood = {}, woodSvg = w => cachedWood[w.id] || (cachedWood[w.id] = DRAW.wood(w));
      function reset() { const lang = s.lang; Object.assign(s, defaults(), { lang }); query.value = ''; mine.rpm = ''; mine.feed = ''; }

      return {
        s, t, nm, num, query, wood, op, bit, program, machines, ops, programs, sources, woodGroups, shownWoods, shownBits, langs: I18N.LANGS,
        setBit, setOp, setMachine, setProgram, setManual, res, rows, gcode, copy, copyLabel, mine, verdict, gaugePos, section, aeText, speed,
        sizeLabel, woodSvg, bitSvg: DRAW.bit, opSvg: DRAW.op, reset, m, D,
        camPrograms: programs.filter(p => p.kind !== 'ctl'), ctlPrograms: programs.filter(p => p.kind === 'ctl'),
      };
    },
  }).mount('#app');
})();
