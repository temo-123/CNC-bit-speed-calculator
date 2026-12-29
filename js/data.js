/* Reference data. Every name is [Georgian, English, Russian].
   To add metal later: add materials with family:'metal', bits, and a second
   chipload table in engine.js. */
(function (root) {
  'use strict';

  /* dens  approx. dry density, kg/m3
     fk    chipload factor, 1.0 = hardwood column of the manufacturer charts
     dk    depth-per-pass factor
     flags burn | resin | tear | dust | toxic | abrasive | hard
     look  [base colour, grain colour, pattern] */
  const w = (id, group, name, dens, fk, dk, flags, look) => ({ id, family: 'wood', group, name, dens, fk, dk, flags, look });
  const woods = [
    w('pine', 'soft', ['ფიჭვი', 'Pine', 'Сосна'], 550, 1.2, 1, ['resin'], ['#e9c88f', '#c08a45', 'arch']),
    w('spruce', 'soft', ['ნაძვი', 'Spruce', 'Ель'], 430, 1.2, 1, ['resin', 'tear'], ['#f0dcb4', '#cda86c', 'line']),
    w('fir', 'soft', ['სოჭი', 'Fir', 'Пихта'], 440, 1.2, 1, ['tear'], ['#ecd5ad', '#c79f68', 'line']),
    w('larch', 'soft', ['ლარიქსი', 'Larch', 'Лиственница'], 575, 1.1, 0.95, ['resin', 'tear'], ['#d8a066', '#9c5c2c', 'arch']),
    w('cedar', 'soft', ['კედარი', 'Cedar', 'Кедр'], 520, 1.2, 1, ['resin'], ['#d9a47a', '#a8643c', 'arch']),

    w('linden', 'hard', ['ცაცხვი', 'Linden (lime)', 'Липа'], 535, 1.15, 1, [], ['#efe0c0', '#d8c193', 'line']),
    w('poplar', 'hard', ['ვერხვი', 'Poplar / aspen', 'Тополь / осина'], 450, 1.15, 1, ['tear'], ['#e8dfc2', '#c3b88d', 'line']),
    w('alder', 'hard', ['მურყანი', 'Alder', 'Ольха'], 520, 1.1, 1, [], ['#d9a67c', '#b57f55', 'line']),
    w('chestnut', 'hard', ['წაბლი', 'Chestnut', 'Каштан'], 590, 1.05, 0.9, ['tear'], ['#c69a63', '#8b6135', 'arch']),
    w('birch', 'hard', ['არყი', 'Birch', 'Берёза'], 640, 1, 0.9, ['burn'], ['#ecd6ae', '#d1ae78', 'line']),
    w('walnut', 'hard', ['კაკალი', 'Walnut', 'Орех'], 640, 1, 0.9, [], ['#7a5238', '#4a2e1d', 'arch']),
    w('cherry', 'hard', ['ბალი', 'Cherry', 'Черешня'], 600, 1, 0.85, ['burn'], ['#c07f56', '#94552f', 'arch']),
    w('elm', 'hard', ['თელა', 'Elm', 'Вяз'], 605, 1, 0.85, ['tear'], ['#b98d5f', '#80582f', 'arch']),
    w('ash', 'hard', ['იფანი', 'Ash', 'Ясень'], 680, 1, 0.85, ['tear'], ['#e3cba0', '#a98350', 'arch']),
    w('oak', 'hard', ['მუხა', 'Oak', 'Дуб'], 700, 1, 0.85, ['tear'], ['#c9a06a', '#8d6535', 'arch']),
    w('beech', 'hard', ['წიფელი', 'Beech', 'Бук'], 710, 1, 0.85, ['burn'], ['#dcae85', '#b77f55', 'fleck']),
    w('maple', 'hard', ['ნეკერჩხალი', 'Maple', 'Клён'], 700, 0.95, 0.8, ['burn'], ['#f0dcb8', '#d6b486', 'line']),
    w('pear', 'hard', ['მსხალი', 'Pear', 'Груша'], 690, 0.95, 0.8, ['burn'], ['#d59c7b', '#b57755', 'fleck']),
    w('hornbeam', 'hard', ['რცხილა', 'Hornbeam', 'Граб'], 740, 0.9, 0.7, ['burn', 'hard'], ['#e8dcc4', '#c7b48f', 'line']),
    w('robinia', 'hard', ['თეთრი აკაცია', 'Black locust (robinia)', 'Белая акация (робиния)'], 770, 0.9, 0.7, ['hard'], ['#b99a4c', '#7d6428', 'arch']),
    w('boxwood', 'hard', ['ბზა', 'Boxwood', 'Самшит'], 975, 0.8, 0.55, ['burn', 'hard'], ['#ead08a', '#c9a859', 'fleck']),

    w('mahogany', 'exotic', ['წითელი ხე (მაჰაგონი)', 'Mahogany', 'Красное дерево (махагони)'], 590, 1.05, 0.9, ['toxic'], ['#a3573a', '#6e3220', 'line']),
    w('sapele', 'exotic', ['საპელე', 'Sapele', 'Сапеле'], 670, 1, 0.85, ['tear', 'toxic'], ['#94492f', '#5f2a1a', 'line']),
    w('teak', 'exotic', ['ტიკი', 'Teak', 'Тик'], 655, 1, 0.85, ['abrasive', 'toxic'], ['#b4823f', '#75501f', 'arch']),
    w('padauk', 'exotic', ['პადუკი', 'Padauk', 'Падук'], 745, 0.95, 0.75, ['toxic'], ['#b0402a', '#7a2215', 'line']),
    w('wenge', 'exotic', ['ვენგე', 'Wenge', 'Венге'], 870, 0.85, 0.65, ['tear', 'toxic', 'hard'], ['#4d392c', '#251912', 'line']),
    w('ebony', 'exotic', ['შავი ხე (ებენი)', 'Ebony', 'Чёрное дерево (эбен)'], 955, 0.75, 0.5, ['burn', 'toxic', 'hard'], ['#322a27', '#120e0d', 'line']),

    w('plybirch', 'board', ['არყის ფანერა', 'Birch plywood', 'Берёзовая фанера'], 680, 1, 0.9, ['tear', 'abrasive'], ['#e6cb9a', '#a57b45', 'ply']),
    w('plysoft', 'board', ['წიწვოვანი ფანერა', 'Softwood plywood', 'Хвойная фанера'], 520, 1.05, 0.95, ['tear', 'abrasive'], ['#e3bc7c', '#b07b3a', 'ply']),
    w('mdf', 'board', ['MDF', 'MDF', 'МДФ (MDF)'], 750, 1.25, 1, ['dust', 'abrasive'], ['#c2a27a', '#a78761', 'fibre']),
    w('hdf', 'board', ['HDF', 'HDF', 'ХДФ (HDF)'], 900, 1.05, 0.8, ['dust', 'abrasive'], ['#8d6b4a', '#6f5237', 'fibre']),
    w('chipboard', 'board', ['ლამინირებული დსპ', 'Laminated chipboard', 'ЛДСП'], 680, 1.2, 0.9, ['tear', 'dust', 'abrasive'], ['#d3b88c', '#9a7a4b', 'chip']),
    w('osb', 'board', ['OSB', 'OSB', 'ОСП (OSB)'], 620, 1.1, 0.9, ['tear', 'abrasive'], ['#d9b272', '#a87a38', 'osb']),
    w('bamboo', 'board', ['ბამბუკი', 'Bamboo', 'Бамбук'], 700, 0.95, 0.8, ['tear', 'abrasive'], ['#e0c27c', '#b08c42', 'strip']),
  ];

  /* Plastics and composites. Extra fields:
     cut   'plastic' (single-flute O bit) or 'laminate' (spiral / corncob); picks the fit table in ops
     kc    rough cutting force at a 0.15 mm chip, N/mm2 (estimate)
     vc    highest sensible cutting speed, m/s
     alt   other names people search for
     flags melt | soft | crack | brittle | chlorine | fluor | formal | glass | carbon | phenol | delam | alu | abrasive */
  const x = (family, cut, id, name, dens, kc, vc, fk, dk, flags, look, alt) => ({ id, family, group: family, cut, name, dens, kc, vc, fk, dk, flags, look, alt: alt || '' });
  const p = (...a) => x('plastic', 'plastic', ...a);
  const c = (cut, ...a) => x('composite', cut, ...a);
  woods.push(
    p('acrylic', ['ორგანული მინა, ჩამოსხმული', 'Acrylic, cast (organic glass)', 'Оргстекло литое (акрил)'], 1190, 85, 12, 1, 0.7, ['melt', 'crack'], ['#bfe3ea', '#5fa9b8', 'gloss'], 'plexiglass plexi pmma perspex плексиглас პლექსიგლასი აკრილი gs'),
    p('acrylicx', ['ორგანული მინა, ექსტრუდირებული', 'Acrylic, extruded (organic glass)', 'Оргстекло экструзионное (акрил)'], 1190, 85, 9, 0.95, 0.6, ['melt', 'crack'], ['#cfe6dc', '#74ab98', 'gloss'], 'plexiglass plexi pmma perspex плексиглас პლექსიგლასი აკრილი xt'),
    p('pc', ['პოლიკარბონატი (მონოლითური)', 'Polycarbonate (solid)', 'Поликарбонат (монолитный)'], 1200, 85, 9, 0.85, 0.7, ['melt', 'crack'], ['#c9d6ea', '#7d95bd', 'gloss'], 'pc lexan makrolon лексан'),
    p('petg', ['PETG', 'PETG', 'ПЭТГ (PETG)'], 1270, 75, 8, 0.85, 0.7, ['melt'], ['#d5e4e6', '#8db0b5', 'gloss'], 'pet-g vivak'),
    p('pex', ['PEX (შეკერილი პოლიეთილენი)', 'PEX (cross-linked polyethylene)', 'PEX (сшитый полиэтилен)'], 940, 45, 9, 0.95, 0.9, ['melt', 'soft'], ['#f1ece0', '#cfc5ae', 'solid'], 'pe-x xlpe пэкс პექსი'),
    p('hdpe', ['პოლიეთილენი (HDPE, PE1000)', 'Polyethylene (HDPE, UHMW)', 'Полиэтилен (ПНД, PE1000)'], 955, 45, 11, 1.05, 1, ['melt', 'soft'], ['#f4f5f3', '#ccd2ce', 'solid'], 'pe-hd pe500 uhmw-pe свмпэ пвд'),
    p('pp', ['პოლიპროპილენი (PP)', 'Polypropylene (PP)', 'Полипропилен (ПП)'], 910, 50, 9, 0.95, 0.9, ['melt', 'soft'], ['#dde3e2', '#aebab8', 'solid']),
    p('pvc', ['PVC, ხისტი', 'PVC, rigid', 'ПВХ жёсткий'], 1400, 70, 9, 0.95, 0.8, ['melt', 'chlorine'], ['#a9b1b5', '#7b858a', 'solid'], 'pvc-u винипласт ვინიპლასტი პვქ'),
    p('pvcfoam', ['აქაფებული PVC (ფორექსი)', 'PVC foam board (Forex)', 'Вспененный ПВХ (форекс)'], 550, 25, 12, 1.1, 1, ['melt', 'chlorine'], ['#ffffff', '#c9d0d3', 'fibre'], 'sintra komacel პვქ'),
    p('abs', ['ABS', 'ABS', 'АБС (ABS)'], 1050, 65, 9, 0.95, 0.8, ['melt'], ['#4a4f52', '#2d3133', 'solid']),
    p('pom', ['POM (აცეტალი, დელრინი)', 'POM (acetal, Delrin)', 'Полиацеталь (POM, Delrin)'], 1410, 80, 12, 1, 0.9, ['formal'], ['#f7f5ec', '#d6d2c0', 'solid'], 'полиформальдегид დელრინი делрин'),
    p('nylon', ['ნეილონი / კაპროლონი (PA6)', 'Nylon (PA6)', 'Капролон / нейлон (PA6)'], 1140, 80, 9, 0.95, 0.8, ['melt', 'soft'], ['#efe6cc', '#cbbd94', 'solid'], 'polyamide полиамид პოლიამიდი'),
    p('ptfe', ['ფტოროპლასტი (PTFE, ტეფლონი)', 'PTFE (Teflon)', 'Фторопласт (PTFE, тефлон)'], 2170, 45, 6, 1, 0.9, ['fluor', 'soft'], ['#fbfbfb', '#dadfe2', 'solid'], 'ф4'),

    c('laminate', 'textolite', ['ტექსტოლიტი', 'Textolite (cotton phenolic)', 'Текстолит'], 1350, 110, 6, 0.9, 0.6, ['delam', 'phenol', 'abrasive'], ['#9a6434', '#5f3917', 'weave'], 'tufnol micarta canvas linen микарта მიკარტა'),
    c('laminate', 'bakelite', ['ბაკელიტი', 'Bakelite (phenolic)', 'Бакелит'], 1350, 110, 6, 0.85, 0.5, ['brittle', 'phenol', 'abrasive'], ['#4a2417', '#2a120a', 'gloss'], 'bakelit карболит фенопласт ბაკილიტი კარბოლიტი'),
    c('laminate', 'getinax', ['გეტინაქსი', 'Getinax (paper phenolic)', 'Гетинакс'], 1380, 110, 6, 0.85, 0.55, ['brittle', 'delam', 'phenol', 'abrasive'], ['#a9672f', '#7a431a', 'line'], 'fr2 fr-2 pertinax xxxp'),
    c('laminate', 'g10', ['მინატექსტოლიტი (G10, FR4)', 'Fibreglass laminate (G10, FR4)', 'Стеклотекстолит (G10, FR4)'], 1850, 180, 5, 0.75, 0.4, ['glass', 'delam', 'abrasive'], ['#b9c676', '#84944a', 'weave'], 'garolite fiberglass стеклопластик მინაპლასტიკი pcb'),
    c('laminate', 'cfrp', ['ნახშირბადის ბოჭკო (კარბონი)', 'Carbon fibre (CFRP)', 'Карбон (углепластик)'], 1550, 250, 4, 0.55, 0.4, ['carbon', 'delam', 'abrasive'], ['#2b2e31', '#555b60', 'weave'], 'carbon fiber углеволокно'),
    c('laminate', 'hpl', ['HPL (კომპაქტ-ლამინატი)', 'HPL (compact laminate)', 'HPL (компакт-ламинат)'], 1400, 110, 6, 0.85, 0.5, ['brittle', 'delam', 'abrasive'], ['#d8d2c6', '#3c3633', 'sandwich'], 'trespa formica пластик'),
    c('plastic', 'solidsurf', ['აკრილის ქვა (კორიანი)', 'Solid surface (Corian)', 'Акриловый камень (Corian)'], 1700, 110, 10, 0.9, 0.6, ['crack', 'dust', 'abrasive'], ['#e4e1da', '#8d877b', 'fibre'], 'кориан hi-macs staron'),
    c('plastic', 'acp', ['ალუმინის კომპოზიტი (ალუკობონდი)', 'Aluminium composite (Dibond, ACP)', 'Алюминиевый композит (АКП)'], 1350, 120, 9, 0.6, 0.6, ['alu', 'melt'], ['#c8ced2', '#2e3437', 'sandwich'], 'alucobond алюкобонд acm aluminum'),
  );

  /* fk chipload factor, pk plunge as share of feed, dk depth factor */
  const bits = [
    { id: 'upcut', fk: 1, pk: 0.4, dk: 1, sizes: [1, 1.5, 2, 3, 3.175, 4, 5, 6, 6.35, 8, 10, 12], z: [1, 2, 3, 4], d: 6, dz: 2 },
    { id: 'downcut', fk: 0.88, pk: 0.3, dk: 0.9, sizes: [1, 1.5, 2, 3, 3.175, 4, 5, 6, 6.35, 8, 10, 12], z: [1, 2, 3], d: 6, dz: 2 },
    { id: 'oflute', fk: 1, pk: 0.3, dk: 1, sizes: [1, 1.5, 2, 3, 3.175, 4, 5, 6, 6.35, 8, 10, 12], z: [1, 2], d: 6, dz: 1 },
    { id: 'compression', fk: 1, pk: 0.3, dk: 1, sizes: [3.175, 4, 5, 6, 6.35, 8, 10, 12], z: [1, 2, 3], d: 6, dz: 2 },
    { id: 'straight', fk: 0.92, pk: 0.25, dk: 0.8, sizes: [2, 3, 3.175, 4, 6, 6.35, 8, 10, 12, 16, 20], z: [1, 2, 3], d: 6, dz: 2 },
    { id: 'rougher', fk: 1.15, pk: 0.35, dk: 1.15, sizes: [3.175, 4, 6, 6.35, 8, 10, 12, 16, 20], z: [2, 3, 4], d: 6, dz: 3 },
    { id: 'ball', fk: 0.95, pk: 0.4, dk: 0.7, sizes: [1, 1.5, 2, 3, 3.175, 4, 6, 6.35, 8, 10, 12], z: [2, 3, 4], d: 6, dz: 2 },
    { id: 'taper', fk: 1, pk: 0.4, dk: 0.7, sizes: [0.5, 1, 1.5, 2, 3], z: [2, 3, 4], d: 1, dz: 2 },
    { id: 'vbit', fk: 0.95, pk: 0.4, dk: 1, sizes: [3.175, 6, 6.35, 10, 12, 12.7, 16, 20, 22, 25.4, 32], z: [1, 2, 3], d: 12.7, dz: 2, angles: [30, 45, 60, 90, 120], a: 90, tips: [0, 0.2, 0.5], t: 0 },
    { id: 'engrave', fk: 0.9, pk: 0.4, dk: 1, sizes: [3.175, 4, 6], z: [1, 2], d: 3.175, dz: 1, angles: [10, 15, 20, 30, 45, 60], a: 30, tips: [0.1, 0.2, 0.3, 0.5, 1], t: 0.2 },
    { id: 'surfacing', fk: 1, pk: 0.2, dk: 1, sizes: [16, 20, 22, 25.4, 32, 38, 50, 60], z: [2, 3, 4], d: 25.4, dz: 2 },
  ];

  /* fit: 2 best, 1 acceptable, missing = wrong tool. The first "2" is auto-picked.
     fit is for wood; plastic / laminate replace it for materials with that `cut`. */
  const ops = [
    { id: 'contour', total: 18, fit: { upcut: 2, compression: 2, downcut: 2, straight: 1, rougher: 1, oflute: 1 },
      plastic: { oflute: 2, upcut: 1, downcut: 1, straight: 1 }, laminate: { upcut: 2, compression: 2, rougher: 2, downcut: 1, straight: 1 } },
    { id: 'pocket', total: 6, fit: { upcut: 2, downcut: 2, straight: 1, rougher: 1, compression: 1, oflute: 1 },
      plastic: { oflute: 2, upcut: 1, downcut: 1, straight: 1 }, laminate: { upcut: 2, downcut: 2, rougher: 1, straight: 1 } },
    { id: 'rough3d', total: 20, fit: { upcut: 2, rougher: 2, ball: 1, straight: 1 },
      plastic: { oflute: 2, upcut: 1, ball: 1, straight: 1 } },
    { id: 'finish3d', total: 20, fit: { ball: 2, taper: 2 } },
    { id: 'vcarve', total: 3, fit: { vbit: 2, engrave: 2, taper: 1 } },
    { id: 'surface', total: 2, fit: { surfacing: 2, straight: 1, upcut: 1 } },
  ];

  /* ck chipload factor, dk depth factor, surf: surfacing depth in mm */
  const machines = [
    { id: 'mini', ck: 0.65, dk: 0.35, surf: 0.5, rpmMin: 3000, rpmMax: 10000, feedMax: 1000, zMax: 400, kW: 0.12 },
    { id: 'desktop', ck: 0.8, dk: 0.55, surf: 1, rpmMin: 8000, rpmMax: 24000, feedMax: 3000, zMax: 1000, kW: 0.8 },
    { id: 'workshop', ck: 1, dk: 1, surf: 2, rpmMin: 8000, rpmMax: 24000, feedMax: 8000, zMax: 2500, kW: 2.2 },
    { id: 'industrial', ck: 1.15, dk: 1.1, surf: 3, rpmMin: 6000, rpmMax: 24000, feedMax: 18000, zMax: 6000, kW: 9 },
  ];

  /* Field labels stay in English because that is what the program shows. */
  const programs = [
    { id: 'artcam', kind: 'cam', name: 'ArtCAM', units: ['mm/min', 'mm/s'], fields: [['Stepover', 'ae'], ['Stepdown', 'ap'], ['Spindle Speed', 'rpm'], ['Feed Rate', 'feed'], ['Plunge Rate', 'plunge']] },
    { id: 'carveco', kind: 'cam', name: 'Carveco', units: ['mm/min', 'mm/s'], fields: [['Stepover', 'ae'], ['Stepdown', 'ap'], ['Spindle Speed', 'rpm'], ['Feed Rate', 'feed'], ['Plunge Rate', 'plunge']] },
    { id: 'vectric', kind: 'cam', name: 'VCarve / Aspire', units: ['mm/min', 'mm/s', 'm/min'], fields: [['Pass Depth', 'ap'], ['Stepover', 'ae'], ['Spindle Speed', 'rpm'], ['Feed Rate', 'feed'], ['Plunge Rate', 'plunge']] },
    { id: 'fusion', kind: 'cam', name: 'Fusion 360', units: ['mm/min'], fields: [['Spindle Speed', 'rpm'], ['Cutting Feedrate', 'feed'], ['Feed per Tooth', 'fz'], ['Ramp Feedrate', 'ramp'], ['Plunge Feedrate', 'plunge'], ['Maximum Stepdown', 'ap'], ['Stepover', 'ae']] },
    { id: 'linuxcnc', kind: 'ctl', name: 'LinuxCNC', units: ['mm/min'] },
    { id: 'mach3', kind: 'ctl', name: 'Mach3', units: ['mm/min'] },
    { id: 'mach4', kind: 'ctl', name: 'Mach4', units: ['mm/min'] },
    { id: 'grbl', kind: 'ctl', name: 'GRBL (UGS, Candle)', units: ['mm/min'] },
    { id: 'ncstudio', kind: 'ctl', name: 'NcStudio', units: ['mm/min'] },
    { id: 'dsp', kind: 'ctl', name: 'DSP (RichAuto)', units: ['mm/min'] },
    { id: 'other', kind: 'other', units: ['mm/min', 'mm/s', 'm/min'], fields: [['Spindle speed', 'rpm'], ['Feed rate', 'feed'], ['Plunge rate', 'plunge'], ['Ramp feed', 'ramp'], ['Depth per pass', 'ap'], ['Stepover', 'ae']] },
  ];
  const ctlFields = [['S', 'rpm'], ['F (XY)', 'feed'], ['F (Z)', 'plunge']];
  programs.forEach(p => { if (!p.fields) p.fields = ctlFields; });

  const sources = [
    ['Amana Tool: Spektra spiral plunge bits', 'https://cdn.shopify.com/s/files/1/1558/5651/files/Solid-Carbide-Spektra-Spiral-Plunge-2-3-Flute-v16.pdf'],
    ['Amana Tool: Spektra compression bits', 'https://cdn.shopify.com/s/files/1/1558/5651/files/Solid-Carbide-Spektra-Compression-Spirals-v25.pdf'],
    ['Amana Tool: 2D/3D carving (ball nose)', 'https://www.amanatool.com/pub/media/productattachments/Spektra-Coated-3D-Profiling-Feed-Chip-Load-Chart-v15.pdf'],
    ['Amana Tool: V-groove 15/60/90°', 'https://www.amanatool.com/pub/media/productattachments/15-60-90_Degree-V-Groove-Engraving-Speed-Chart.pdf'],
    ['Amana Tool: spoilboard surfacing', 'https://cdn.shopify.com/s/files/1/1558/5651/files/Heavy-Spoilboard-3-5-Wing-Speed-Chart-v9.pdf'],
    ['ShopBot / Onsrud: Feeds and Speeds Charts', 'https://bklevence.github.io/assets/docs/shopbot/feeds-and-speeds.pdf'],
    ['Rennie Tool: router set cutting data', 'https://cdn.shopify.com/s/files/1/0067/9129/9145/files/8_Piece_Set_Cutting_Data.pdf'],
    ['Precision Board / AXYZ: chip load table', 'https://precisionboard.com/2019/03/12/chip-load-cnc-router-speeds-feeds/'],
    ['Amana Tool: plastic O-flute bits', 'https://cdn.shopify.com/s/files/1/1558/5651/files/Plastic-O-Flute-Speed-Chart-v9.pdf'],
    ['Amana Tool: composite, fiberglass and phenolic', 'https://cdn.shopify.com/s/files/1/1558/5651/files/Composite-Fiberglass-Phenolic-Cutting-Speed-Chart-v5.pdf'],
    ['Amana Tool: carbon fiber panels', 'https://toolstoday.com/content/ProductFile/Attachments/Carbon-Graphite-Panel-Cutting-Speed-Chart.pdf'],
    ['LinuxCNC: G-code reference', 'https://linuxcnc.org/docs/html/gcode/g-code.html'],
  ];

  root.DATA = { woods, bits, ops, machines, programs, sources, woodGroups: ['soft', 'hard', 'exotic', 'board', 'plastic', 'composite'] };
})(typeof window !== 'undefined' ? window : globalThis);
