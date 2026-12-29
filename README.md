# CNC bit speed calculator (wood)

Open `index.html` in a browser (double-click). It works offline with no install.
Keep the `css`, `js` and `lib` folders next to it.

| File | What to edit there |
|---|---|
| `js/data.js` | woods, bits, machines, programs |
| `js/engine.js` | formulas and the chipload table |
| `js/i18n.js` | all text: `[Georgian, English, Russian]` |
| `js/drawings.js` | wood, bit and job pictures |
| `js/app.js`, `index.html`, `css/style.css` | interface |

Metal later: add materials with `family: 'metal'` in `data.js`, and a separate
chipload / cutting-speed table in `engine.js`. Metal needs its own numbers and coolant advice.
