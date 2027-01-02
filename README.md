<div align="center">

# Anna's House

This is a house you can walk into, in the browser. It is a shingled Arts-and-Crafts bungalow on a small floating
island, furnished with books, pictures, a piano, a kitchen that can really cook, and robot staff who bring you a drink.

**The door is open at [house.brezgis.com](https://house.brezgis.com), and the kettle is on.**

<img src="docs/demo.webp" alt="Going through the garden gate and up the brick path to the house" width="100%">

</div>

<table>
<tr>
<td width="50%" align="center" valign="top">

<img src="docs/living-room.webp" alt="Crossing the living room towards the garden doors" width="100%">

The living room opens onto the garden through glass doors.

</td>
<td width="50%" align="center" valign="top">

<img src="docs/jigsaw.webp" alt="Jigsaw pieces sliding into place in a picture of kittens in a basket" width="100%">

A jigsaw is waiting on the dining table, and every piece can be picked up and fitted.

</td>
</tr>
<tr>
<td width="50%" align="center" valign="top">

<img src="docs/pond.webp" alt="Walking towards a wooden bridge over a koi pond" width="100%">

Koi swim under the bridge in the garden, beside the willow.

</td>
<td width="50%" align="center" valign="top">

<img src="docs/evening.webp" alt="Day turning to evening as the windows of the house light up" width="100%">

The house keeps your hour, and its windows light up when evening comes.

</td>
</tr>
</table>

Downstairs you can cook, play the piano, put together a jigsaw at the dining table, or sit by the fire. Upstairs you can
play chess against one of the butlers, spin the globe and look through the telescope. The house keeps the hour of
wherever you are.

The house is imagined, but its bones are real. The plan, the rooms and the timber details follow Greene & Greene's house
for Louise C. Bentz in Pasadena (1906) and the sleeping porch added in 1910. The real house is a private home, and this
is a tribute, not a tour of it.

It is one of four places built on the same engine. An airship runs from the garden to [Vesper Street](https://github.com/brezgis/my-town) and [Cloud Spring Harbor Laboratory](https://github.com/brezgis/cloud-spring-harbor), and somewhere in the
garden there is also a way down to [Anna's Basement](https://github.com/brezgis/my-basement).

## Getting about

| Key | What it does |
|---|---|
| `W` `A` `S` `D` or arrows | walk (hold Shift to run) |
| mouse | look around (click once first, and Esc gives the pointer back) |
| `E` or click | use whatever you are looking at |
| `Space` | jump |
| `O` | the view from above, and back |
| `F` | carry a lantern |
| `[` and `]` | move the hour |
| `M` · `I` · `H` | sound · about this place · all the keys |

## Run it

There is no build step. The code that the four places share is in
[annas-world-engine](https://github.com/brezgis/annas-world-engine), which comes along as the `engine/` folder when the
repository is cloned with its submodules.

```sh
git clone --recurse-submodules https://github.com/brezgis/my-house.git
cd my-house
python3 -m http.server 8000
# open http://localhost:8000/site/
```

A file that is mentioned here and is not in `site/src/` is in `engine/src/` or `engine/tools/`.

If `engine/` is empty, `git submodule update --init` fills it. Before a push, `python3 engine/tools/check.py` reads the
code and opens the place at a number of views, and `python3 engine/tools/walk.py` walks a test route through it.

## How it is made

The house is [three.js](https://threejs.org) (vendored in `engine/vendor`) and plain ES modules.

| Where | What it is |
|---|---|
| `site/src/house.js` | builds the house from the 1906 drawings, in feet |
| `site/src/rooms/` | furnishes it, one file per room (see the README there) |
| `site/src/garden.js`, `staff.js`, `sky.js`, `sound.js`, `toys.js` | the garden, the robots, the sky and weather, the music, and the things you can play with |
| `engine/src/` | what the four places share, such as the engine, the robots' bodies and the airship |
| `engine/tools/` | the checks, the test walk and the screenshot and measuring scripts |

## Sources and credits

Press `I` in the house, or "About this house & sources" on the welcome card, for the full list.

- Greene & Greene. Drawings for the residence of Mrs. Louise Bentz, Pasadena, 1906. Greene &
  Greene Architectural Records and Papers Collection, Avery Architectural & Fine Arts
  Library, Columbia University. The scans in `research/drawings/` are from that collection
  and are reproduced here as the cited source of the plan.
- National Park Service. *Louise C. Bentz House*, National Register of Historic Places
  Inventory–Nomination Form, 1977 (reference no. 77000299).
- Models, textures, pictures, music and typefaces are public-domain or CC0 unless noted.
  Each is credited in `site/assets/CREDITS.md`.

## Licence

The code is [MIT licensed](LICENSE). The models, textures, pictures, music and typefaces keep their own licences, which are listed in [`site/assets/CREDITS.md`](site/assets/CREDITS.md).

Built by Anna with Claude.
