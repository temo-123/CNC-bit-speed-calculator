(function () {
  'use strict';
  const { createApp, reactive, computed, ref, watch } = Vue;
  const { woods, bits, ops, machines, programs, sources, woodGroups } = DATA;
  const KEY = 'cnc-wood-calc-v1', MY_KEY = 'cnc-my-v1';
  const byId = (list, id) => list.find(x => x.id === id);
  const limitsOf = m => ({ rpmMin: m.rpmMin, rpmMax: m.rpmMax, feedMax: m.feedMax, zMax: m.zMax, kW: m.kW });
  const nav = (navigator.language || '').slice(0, 2);
  const defaults = () => ({
    lang: nav === 'ru' || nav === 'en' ? nav : 'ka',
    wood: 'pine', group: 'soft', op: 'contour', bit: 'upcut', D: 6, z: 2, angle: 90, tip: 0, bitMat: 'carbide',
    total: 18, machine: 'workshop', limits: limitsOf(byId(machines, 'workshop')), aggr: 1, manual: false, manualAp: 3,
    program: 'artcam', unit: 'mm/min', onlyMine: false,
  });
  function load() {
    try { return clean(JSON.parse(localStorage.getItem(KEY) || '{}')) || defaults(); } catch (e) { return defaults(); /* storage blocked or damaged */ }
  }
  const isObj = x => !!x && typeof x === 'object' && !Array.isArray(x);
  const cleanLimits = (l, machine) => {
    const d = limitsOf(byId(machines, machine));
    if (isObj(l)) for (const k in d) if (+l[k] > 0 && isFinite(l[k])) d[k] = +l[k];
    return d;
  };
  /* Unknown or damaged saved data -> a valid state, or null if it cannot be used */
  function clean(s) {
    const d = defaults();
    if (!isObj(s)) return null;
      for (const k in d) if (k in s && typeof s[k] === typeof d[k]) d[k] = s[k];
      const ok = byId(woods, d.wood) && byId(ops, d.op) && byId(bits, d.bit) && byId(machines, d.machine) && byId(programs, d.program) && I18N.LANGS.some(l => l[0] === d.lang) && woodGroups.includes(d.group);
      if (ok && !byId(programs, d.program).units.includes(d.unit)) d.unit = 'mm/min';
      if (!ok) return null;
      const b = byId(bits, d.bit);
      if (!b.z.includes(d.z)) d.z = b.dz;
      if (b.angles) { if (!b.angles.includes(d.angle)) d.angle = b.a; if (!b.tips.includes(d.tip)) d.tip = b.t; }
      if (!['carbide', 'hss'].includes(d.bitMat)) d.bitMat = 'carbide';
      if (![0.8, 1, 1.2].includes(d.aggr)) d.aggr = 1;
      d.limits = cleanLimits(d.limits, d.machine);
      return d;
  }

  /* "My" lists: setups, bits and machines the user saved. Each item: { id, name, v } */
  const LISTS = ['setups', 'bits', 'machines'];
  const SETUP = ['wood', 'group', 'op', 'bit', 'D', 'z', 'angle', 'tip', 'bitMat', 'total', 'machine', 'limits', 'aggr', 'manual', 'manualAp', 'program', 'unit'];
  const pick = (o, keys) => Object.fromEntries(keys.map(k => [k, o[k]]));
  const BIT = ['bit', 'D', 'z', 'angle', 'tip', 'bitMat'];
  const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  const newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  function cleanItem(list, it) {
    if (!isObj(it) || !isObj(it.v) || typeof it.name !== 'string' || !it.name.trim()) return null;
    const known = list === 'setups' ? ['wood', 'op', 'bit', 'machine'] : list === 'bits' ? ['bit'] : ['machine'];
    if (known.some(k => typeof it.v[k] !== 'string')) return null;
    const s = clean(it.v);
    if (!s || (list !== 'machines' && !(s.D > 0 && s.D <= 100))) return null;
    if (list === 'bits' && !byId(bits, s.bit).angles) { s.angle = 0; s.tip = 0; }
    return { id: newId(), name: it.name.trim().slice(0, 60), v: pick(s, list === 'setups' ? SETUP : list === 'bits' ? BIT : ['machine', 'limits']) };
  }
  function cleanLists(o) {
    const r = {};
    for (const l of LISTS) r[l] = (isObj(o) && Array.isArray(o[l]) ? o[l] : []).map(x => cleanItem(l, x)).filter(Boolean);
    return r;
  }
  function loadLists() { try { return cleanLists(JSON.parse(localStorage.getItem(MY_KEY) || '{}')); } catch (e) { return cleanLists(); } }

  /* A saved list with "save current" form. items: [{ id, name, detail, tag, cls }] */
  const MyList = {
    props: ['items', 'active', 'suggest', 't', 'saveLabel', 'empty'],
    emits: ['pick', 'save', 'remove'],
    setup(props, { emit }) {
      const open = ref(false), name = ref(''), input = ref(null);
      function start() { name.value = props.suggest; open.value = true; Vue.nextTick(() => { input.value.focus(); input.value.select(); }); }
      function save() {
        const n = name.value.trim();
        if (!n) return;
        if (props.items.some(i => i.name === n) && !confirm(props.t('myReplace', n))) return;
        emit('save', n); open.value = false;
      }
      function remove(i) { if (confirm(props.t('myDelete', i.name))) emit('remove', i.id); }
      return { open, name, input, start, save, remove };
    },
    template: `<div class="my">
      <p v-if="!items.length" class="hint">{{ empty }}</p>
      <ul v-else>
        <li v-for="i in items" :key="i.id" :class="{ on: active === i.id }">
          <button type="button" class="my-pick" :aria-pressed="active === i.id" @click="$emit('pick', i.id)"><b>{{ i.name }}</b><small>{{ i.detail }}</small><em v-if="i.tag" :class="i.cls">{{ i.tag }}</em></button>
          <button type="button" class="my-x" :aria-label="t('delete') + ': ' + i.name" :title="t('delete')" @click="remove(i)">×</button>
        </li>
      </ul>
      <form v-if="open" class="my-form" @submit.prevent="save" @keydown.esc="open = false">
        <label><span>{{ t('myName') }}</span><input ref="input" type="text" maxlength="60" v-model="name"></label>
        <button type="submit" class="my-ok" :disabled="!name.trim()">{{ t('save') }}</button>
        <button type="button" class="my-add" @click="open = false">{{ t('cancel') }}</button>
      </form>
      <button v-else type="button" class="my-add" @click="start">+ {{ saveLabel }}</button>
    </div>`,
  };

  createApp({
    components: { MyList },
    setup() {
      const s = reactive(load());
      const query = ref('');
      const li = computed(() => ({ ka: 0, en: 1, ru: 2 })[s.lang]);
      const t = (key, n) => {
        const e = I18N.T[key];
        return e ? e[li.value].replace('{n}', n === undefined ? '' : typeof n === 'number' ? num(n) : n) : key;
      };
      // some texts have a version for plastic / laminate: key_plastic, key_laminate
      const tm = key => { const k = key + '_' + wood.value.cut; return t(I18N.T[k] ? k : key); };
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
        return q ? woods.filter(w => w.name.concat(w.alt || '').some(n => n.toLowerCase().includes(q))) : woods.filter(w => w.group === s.group);
      });
      const fit = computed(() => ENGINE.fitFor(op.value, wood.value));
      const shownBits = computed(() => bits.slice().sort((a, b) => (fit.value[b.id] || 0) - (fit.value[a.id] || 0)));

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
        const f = fit.value[s.bit] || 0;
        if (f === 2 || bestMine(2)) return;                       // my own bits come first
        if (onlyMine.value) { if (!f) bestMine(1); return; }
        setBit(Object.keys(fit.value).find(k => fit.value[k] === 2), true);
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
      // --- my setups, bits, machines ---
      const my = reactive(loadLists());
      const myMsg = ref('');
      watch(my, v => { try { localStorage.setItem(MY_KEY, JSON.stringify(v)); } catch (e) { myMsg.value = t('mySaveFail'); } }, { deep: true });
      window.addEventListener('storage', e => { if (e.key === MY_KEY) Object.assign(my, loadLists()); }); // changed in another tab
      // what would be saved now, with blank or impossible inputs already corrected
      const now = computed(() => {
        const x = { ...s, D: D.value, total: total.value, manualAp: pos(s.manualAp, 3, 0.05, 300), limits: limitsOf(m.value), group: wood.value.group };
        const flat = bit.value.angles ? {} : { angle: 0, tip: 0 };
        return { setups: pick(x, SETUP), bits: { ...pick(x, BIT), ...flat }, machines: pick(x, ['machine', 'limits']) };
      });
      const activeId = l => { const i = my[l].find(i => same(i.v, now.value[l])); return i ? i.id : ''; };
      const active = computed(() => ({ setups: activeId('setups'), bits: activeId('bits'), machines: activeId('machines') }));
      const onlyMine = computed(() => s.onlyMine && my.bits.length > 0);
      const bitText = v => t('b_' + v.bit) + ' Ø' + num(v.D) + ' Z' + v.z + (byId(bits, v.bit).angles ? ' ' + v.angle + '°' : '');
      const myItems = computed(() => ({
        setups: my.setups.map(i => ({ id: i.id, name: i.name, detail: [nm(byId(woods, i.v.wood).name), t('op_' + i.v.op), bitText(i.v)].join(' · ') })),
        bits: my.bits.map(i => { const f = fit.value[i.v.bit] || 0; return { id: i.id, name: i.name, detail: bitText(i.v) + ' · ' + t(i.v.bitMat), tag: t('fit' + f), cls: 'f' + f }; }),
        machines: my.machines.map(i => ({ id: i.id, name: i.name, detail: [num(i.v.limits.rpmMin) + '–' + num(i.v.limits.rpmMax) + ' ' + t('rpmUnit'), num(i.v.limits.feedMax) + ' ' + t('u_mm/min'), num(i.v.limits.kW) + ' ' + t('kWunit')].join(' · ') })),
      }));
      const suggest = computed(() => ({
        setups: (nm(wood.value.name) + ' ' + num(total.value) + ' ' + t('mm') + ', ' + t('b_' + s.bit) + ' Ø' + num(D.value)).slice(0, 60),
        bits: bitText(now.value.bits).slice(0, 60),
        machines: t('m_' + s.machine),
      }));
      function useMine(l, id) {
        const v = JSON.parse(JSON.stringify(byId(my[l], id).v));
        if (l === 'bits' && !byId(bits, v.bit).angles) { delete v.angle; delete v.tip; }
        Object.assign(s, v);
        if (l === 'setups') query.value = '';
      }
      function saveMine(l, name) {
        const v = JSON.parse(JSON.stringify(now.value[l])), old = my[l].find(i => i.name === name);
        if (old) old.v = v; else my[l].push({ id: newId(), name, v });
      }
      function removeMine(l, id) { my[l] = my[l].filter(i => i.id !== id); }
      // pick my own bit that suits the job at least this well; false if there is none
      function bestMine(min) {
        const b = my.bits.filter(i => (fit.value[i.v.bit] || 0) >= min).sort((a, b) => fit.value[b.v.bit] - fit.value[a.v.bit])[0];
        if (b) useMine('bits', b.id);
        return !!b;
      }
      function setOnlyMine(on) {
        s.onlyMine = on;
        if (on && !active.value.bits && !bestMine(1)) useMine('bits', my.bits[0].id);
      }
      function exportMine() {
        const strip = l => my[l].map(i => ({ name: i.name, v: i.v }));
        const a = document.createElement('a');
        a.href = URL.createObjectURL(new Blob([JSON.stringify({ app: 'cnc-bit-calculator', version: 1, setups: strip('setups'), bits: strip('bits'), machines: strip('machines') }, null, 1)], { type: 'application/json' }));
        a.download = 'cnc-my-setups.json';
        document.body.appendChild(a); a.click(); a.remove();
        setTimeout(() => URL.revokeObjectURL(a.href), 1000);
      }
      async function importMine(ev) {
        const file = ev.target.files[0];
        if (!file) return;
        let data = null;
        try { data = JSON.parse(await file.text()); } catch (e) { /* not JSON */ }
        ev.target.value = '';
        if (!isObj(data) || data.app !== 'cnc-bit-calculator') { myMsg.value = t('myBadFile'); return; }
        const add = cleanLists(data);
        let n = 0;
        for (const l of LISTS) for (const i of add[l]) {   // nothing of the user's is overwritten
          if (my[l].some(x => x.name === i.name && same(x.v, i.v))) continue;
          const base = i.name.slice(0, 55);
          for (let k = 2; my[l].some(x => x.name === i.name); k++) i.name = base + ' (' + k + ')';
          my[l].push(i); n++;
        }
        myMsg.value = t('myImported', n);
      }
      const hasMine = computed(() => LISTS.some(l => my[l].length));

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
        else { v = +v.toFixed(k === 'fz' ? 4 : 3); text = num(v) + ' ' + t('mm'); }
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

      const about = ref(null);
      const openAbout = () => about.value.showModal();
      const closeAbout = () => about.value.close();
      const counts = { materials: woods.length, bits: bits.length, programs: programs.filter(p => p.kind !== 'other').length };

      return {
        myItems, active, suggest, useMine, saveMine, removeMine, onlyMine, setOnlyMine, exportMine, importMine, hasMine, myMsg,
        about, openAbout, closeAbout, counts,
        s, t, tm, fit, nm, num, query, wood, op, bit, program, machines, ops, programs, sources, woodGroups, shownWoods, shownBits, langs: I18N.LANGS,
        setBit, setOp, setMachine, setProgram, setManual, res, rows, gcode, copy, copyLabel, mine, verdict, gaugePos, section, aeText, speed,
        sizeLabel, woodSvg, bitSvg: DRAW.bit, opSvg: DRAW.op, reset, m, D,
        camPrograms: programs.filter(p => p.kind !== 'ctl'), ctlPrograms: programs.filter(p => p.kind === 'ctl'),
      };
    },
  }).mount('#app');
})();
