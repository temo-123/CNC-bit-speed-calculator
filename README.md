# CNC bit speed calculator (wood, plastics, composites)

A calculator that gives ready-to-use CNC router settings. Pick the material, the job,
the bit and the machine, and it tells you the spindle speed, feed rate, plunge rate,
depth per pass and stepover, using the field names of your own program.

It is a plain web page: no install, no account, no internet needed.
The interface is in Georgian, English and Russian.

## How to start

Open `index.html` in a browser (double-click). Keep the `css`, `js` and `lib` folders next to it.
Your choices are saved in the browser, so they are still there next time.

## How to use it

1. **Material**: choose a tab or search by name. Other common names work too, such as "plexiglass" or "garolite".
2. **Job**: cut out a shape, pocket, 3D roughing, 3D finishing, engraving / V-carving, or surfacing. Enter the thickness or depth.
3. **Bit**: each bit is marked "Best choice", "Works" or "Wrong tool" for this job and material. Set its diameter, flutes and bit material.
4. **Machine**: choose the closest type. For better results, enter the real limits of your machine.
5. **Program**: choose where you will type the values, then copy them.

Always test on scrap first, at about 70% of the feed.

## Your own lists

- **My setups**: save the whole selection under a name and open it later with one click.
- **My bits**: save the bits you own. "Only mine" hides all the others. When you change the job, your own suitable bit is picked first.
- **My machines**: save the exact limits of your machine under its name.

To change a saved item, open it, change the values and save it again under the same name.
The lists are kept only in this browser, so clearing its data deletes them. Use **Export to a file** for a backup or to move
them to another computer, and **Import from a file** to load them. Importing adds items and never overwrites yours.

## What it covers

| | |
|---|---|
| Wood | softwood, hardwood, exotic wood, plywood, MDF, HDF, chipboard, OSB, bamboo |
| Plastics | organic glass (cast, extruded), polycarbonate, PETG, PEX, polyethylene, polypropylene, PVC (rigid, foam), ABS, POM, nylon, PTFE |
| Composites | textolite, bakelite, getinax, fibreglass laminate (G10/FR4), carbon fibre, HPL, solid surface (Corian), aluminium composite |
| Bits | upcut, downcut, O-flute, compression, straight, roughing (corncob), ball nose, tapered ball nose, V-bit, engraving, surfacing |
| Machines | mini (3018), desktop, workshop, industrial |
| Programs | ArtCAM, Carveco, VCarve / Aspire, Fusion 360, LinuxCNC, Mach3, Mach4, GRBL, NcStudio, DSP (RichAuto), other |

## What else it shows

- **Chip thickness**: whether the chip is too thin (burns or melts), good, or too thick (breaks the bit).
- **Spindle load**: an estimate of how much of the spindle power the cut needs.
- **Warnings**: overload, wrong bit, passes that are too deep, dangerous dust or fumes, and more.
- **Check your own settings**: enter the RPM and feed you use now and see if they are good.
- **About window**: the "About" button at the top explains the project in the chosen language.
- **Opening G-code lines** for LinuxCNC, Mach3, Mach4, GRBL and NcStudio. They start the spindle but do not move the axes.

## How it calculates

    feed = RPM x flutes x chipload

- **Chipload** (chip thickness per tooth) starts from a table by bit diameter, then is adjusted for
  the material, bit type, number of flutes, depth and machine stiffness.
- **Deep passes** use less feed: 25% less at 2 x diameter, 50% less at 3 x diameter.
- **Slow machines**: if the machine cannot reach the feed, the RPM is lowered so the chip does not get too thin.
- **Weak spindles**: automatic depth per pass is reduced when the cut needs too much power. In pockets, 3D roughing
  and surfacing, power is planned for the first full-width cut.

## How far to trust the numbers

The chipload tables are based on published charts from Amana Tool, Onsrud and Rennie Tool. The links are in the app,
under "How this was calculated". These parts are estimates, not chart values:

- differences between similar materials
- depth per pass and machine stiffness
- cutting force and spindle load

If the maker of your bit publishes its own chart, use that chart first. Makers do not always agree:
for example, Rennie gives much slower feeds for its 25 mm surfacing bit and 22 mm V-bit.

## Safety

These are starting values, not a guarantee. Wear eye protection, clamp the work and never touch a moving bit.
Use dust extraction and a respirator, especially with hardwood, MDF, fibreglass and carbon fibre.
Overheated PVC and PTFE give off toxic gas.

## Changing the app

There is no build step: edit a file and reload the page.

| File | What to edit there |
|---|---|
| `js/data.js` | materials, bits, machines, programs, source links |
| `js/engine.js` | formulas and the chipload tables |
| `js/i18n.js` | all text: `[Georgian, English, Russian]` |
| `js/drawings.js` | material, bit and job pictures |
| `js/app.js`, `index.html`, `css/style.css` | interface |
| `lib/` | Vue 3 (included, with its licence) |

**Adding a material:** add a line in `js/data.js`. Wood uses `w(...)`, plastics `p(...)` and composites `c(...)`;
the comments above each list explain the values. Any new warning flag also needs its text in `js/i18n.js` (`w_` + the flag name)
and has to be added to the flag lists in `js/engine.js`.

**Metal** is not supported yet. It needs its own materials (`family: 'metal'`), chipload and cutting-speed tables,
bits and coolant advice.
