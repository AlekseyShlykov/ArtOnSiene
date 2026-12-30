# Environment: Quai de Montebello

The exact numbers are in [data/route.json](data/route.json). Sources for every claim are in [quai-research.md](references/historical/quai-research.md). See also the [route map](references/maps/route-map.png) and the [reference sheet](references/maps/reference-sheet.jpg).

## The route

- River-side pavement, from the Rue des Grands-Degrés toward the Pont au Double. 71 metres, walked east to west (heading 301.5°).
- The Seine and Notre-Dame stay on the right for the whole walk.
- Merchants stand 14 metres apart against the parapet, at 13, 27, 41, 55 and 69 metres from the start. The first three are built.
- Eye height is 1.74 m. The camera only ever moves forward.

This stretch was chosen because the parapet, the narrow river and the whole south side of the cathedral are visible together, and because this wall already existed in all four periods.

## How the walk is made

1. **Survey.** Positions of the cathedral, banks and bridges come from OpenStreetMap building data. Heights follow the same data and the commonly published figures: 69 m for the towers, 96 m for the spire.
2. **Model.** `scene.js` builds the quay to scale for a given year. This is a drawing aid and never ships.
3. **Painting.** `painter.js` covers the scene with one to three million brush strokes. Each stroke is fixed to a place in the world, so strokes move with the things they paint and do not swim across the screen.
4. **Films.** Each walk is painted frame by frame (24 per second) from one continuous camera path. The last frame of a walk is the first frame of the next pause, so nothing is cut or faded.
5. **Game.** The browser gets flat images and H.264 films, in a wide and a tall version.

Because every frame comes from one measured space, near things pass quickly, trees and lamps slide, and Notre-Dame turns slowly. No parallax is faked.

**Checked:** in all six films the largest change between two frames is at most 1.5 times the usual change, and the joins between films and pauses change less than one ordinary frame. There are no jumps.

## 1886: what is documented

- Notre-Dame complete, with its spire of 1859 and no scaffolding (drawing dated September 1886).
- The nearly new metal Pont au Double, one low arch (1883).
- A solid quay wall without the railway openings of 1898–1900.
- Movable, mismatched, brightly painted boxes on the bare parapet, tarpaulins, and barrows that brought them each morning (Octave Uzanne, an eyewitness).
- Stone setts, a working port with barges, gas lighting, horse traffic.
- In 1892, five stall-keepers worked on this quay, one of them with "pictures and curiosities".

## 1886: what is interpretation

- That merchants sold **original paintings** here. This is the fiction of the game. No evidence was found.
- The positions of the stalls, the boards behind the boxes, the easels, the people, the weather.
- Tree species and exact spacing, the lamp model, the surface of the pavement, the height of the parapet. All were looked for and not found.
- The houses on the left are typical, not portraits of the real ones.

No image of this pavement in 1886 was found. The view rests on photographs from about 1865 and 1899.

## The other periods

| | 1860 | 1905 | 1914 |
|---|---|---|---|
| In the concept model | Old Hôtel-Dieu and covered footbridge, stone Pont au Double, smaller trees, portable boxes | Fixed boxes, fewer trees, narrower skirts | As 1905, without the Hôtel-Dieu annexe, plus a motor car |
| Still to do | Men's clothing of 1860 | Openings in the quay wall, zinc-covered lids (the concept shows painted ones), tram question | Openings in the quay wall, tram, straighter women's clothing |

## Visual references from the owner

The specification mentions supplied images in `references/visual/`. **The folder was empty**, so the stalls follow the written description and the period sources. They have not been compared with the owner's images.
