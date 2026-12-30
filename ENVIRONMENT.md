# Environment: Quai de Montebello

The exact numbers are in [data/route.json](data/route.json). Sources for every claim are in [quai-research.md](references/historical/quai-research.md). See also the [route map](references/maps/route-map.png) and the [reference sheet](references/maps/reference-sheet.jpg).

## The route

- River-side pavement, from the Rue des Grands-Degrés toward the Pont au Double. 71 metres, walked east to west (heading 301.5°).
- The Seine and Notre-Dame stay on the right for the whole walk.
- Merchants stand 14 metres apart against the parapet, at 13, 27, 41, 55 and 69 metres from the start. All five are built in every period. A journey stops at the first three; the films of the other two are published but never downloaded, so that the number of choices can be raised again without rendering.
- Eye height is 1.74 m. The camera only ever moves forward.

This stretch was chosen because the parapet, the narrow river and the whole south side of the cathedral are visible together, and because this wall already existed in all four periods.

## How the walk is made

1. **Survey.** Positions of the cathedral, banks and bridges come from OpenStreetMap building data. Heights follow the same data and the commonly published figures: 69 m for the towers, 96 m for the spire.
2. **Model.** `scene.js` builds the quay to scale for a given year. This is a drawing aid and never ships.
3. **Painting.** `painter.js` covers the scene with one to three million brush strokes. Each stroke is fixed to a place in the world, so strokes move with the things they paint and do not swim across the screen. Every period has its own hand ([DESIGN.md](DESIGN.md#the-four-hands)): the contours of 1905 and 1914 are drawn from the measured scene too, and the planes of 1914 take the average color of what they cover and fade when something passes in front.
4. **Films.** Each walk is painted frame by frame (24 per second) from one continuous camera path. The last frame of a walk is the first frame of the next pause, so nothing is cut or faded.
5. **Game.** The browser gets flat images and H.264 films, in a wide and a tall version.

Because every frame comes from one measured space, near things pass quickly, trees and lamps slide, and Notre-Dame turns slowly. No parallax is faked.

**Checked:** in one walk per period and shape, no frame changes more than 1.21 times as much as its neighbors, and all 80 joins between films and pauses change less than one ordinary frame. There are no jumps. The flicker of one walk per period was compared with the films that the owner approved: between 11% less and 43% more, the most in 1914, where the contrasts are much stronger.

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

Every period uses the same route, camera and merchants. These things change:

| | 1860 | 1905 | 1914 |
|---|---|---|---|
| Documented | Old Hôtel-Dieu and its covered footbridge, stone Pont au Double, cases that were carried away every evening (city rules of 1859), crinolines and tall silk hats | Closed, uniform boxes left on the wall (photograph of October 1899), an advertising column near the Pont au Double (same date), openings in the quay wall for the railway | As 1905. The road below the cathedral has become a garden |
| Likely | Trees smaller than in 1886 | Zinc lids (described about 1892), dark green boxes | Electric trams on this quay (route list of 1913), some motor cars |
| Interpretation | The sellers and their places | The nearer advertising column, the wear and shades of the boxes | The look and colors of the tram |

The railway openings of 1900 face the river, below the pavement. They cannot be seen from this route, so they are not painted.

Clothes follow the fashion of each year: wide skirts in 1860, bustles in 1886, bell skirts and wide hats in 1905, straight lines in 1914. The merchants are ordinary traders, not portraits.

## Visual references from the owner

The specification mentions supplied images in `references/visual/`. **The folder was empty**, so the stalls follow the written description and the period sources. They have not been compared with the owner's images.
