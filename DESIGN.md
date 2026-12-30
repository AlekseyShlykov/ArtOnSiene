# Design

## Principle

**The geography remains. Time passes. Art changes.** The quay fills the screen. The interface is paper laid on top of it, and it leaves whenever the player walks.

## Language

- **Color:** cream paper `#f3ead9`, warm charcoal text, burgundy for the main action, ochre for the current place, olive for "Recognized by history". See the variables at the top of `src/styles/main.css`.
- **Type:** Cormorant Garamond for titles, Source Serif 4 for reading. Both are hosted with the game.
- **Surfaces:** flat paper with a slight grain and thin lines. No glass effects, no heavy shadows, no rounded cards, no emoji.
- **Words:** short and calm. The merchant speaks one line. No countdown, no praise inflation, no "wrong".

## Screens

| Screen | Idea |
|---|---|
| Opening, introduction, summary | One sheet of paper at the side (below on phones), the quay beside it |
| Walk | No interface at all |
| Merchant | One sentence and one button. The stall itself can also be clicked |
| Choosing | A quiet wall. The paintings are hung in rows with equal areas, uncropped |
| Inspecting | The painting alone, up to the full detail of the museum image |
| Reveal | History's choice first, then the player's painting, equal in size |
| Collection | A gallery wall with full museum captions |

## The four hands

| Period | Brushwork | Light and color |
|---|---|---|
| 1860 | Smooth, tonal, close modeling | Heavy sky, earth colors, low sun |
| 1886 | Short broken strokes | High summer light, blue shadows |
| 1905 | Long directional strokes, thick paint, a rhythmic sky | Strong complementary contrasts |
| 1914 | Broad flat planes, little detail | Arbitrary color: green sky, orange ground |

These are four different painting recipes in `scripts/environment/styles.js`: stroke length, direction, density, layering and palette all change. They are not filters on one image. See the [concept sheet](review/concept-sheet.jpg).

## Movement

A walk lasts 3.8 seconds. The body moves first and the gaze turns to the stall at the end. The view rises and falls by 14 mm with each step, which is just enough to feel like walking. With reduced motion, the player sees three still views (here, halfway, there) and no film.

## Sound

Everything is generated in the browser: water, air, distant voices without words, birds, hooves, footsteps timed to the film. Sound starts only after a click. It can be switched off on every screen of the walk.

## Accessibility

Everything works by keyboard. Focus moves to each new heading. The current state is announced. Dialogs are native. Neutral descriptions let players who use a screen reader take part without learning the answer. All text colors have a contrast of at least 4.9 to 1 on their backgrounds. No screen reader has been tried yet.
