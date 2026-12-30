# Design

## Principle

**The geography remains. Time passes. Art changes.** The quay fills the screen. The interface is paper laid on top of it, and it leaves whenever the player walks.

## Language

- **Color:** cream paper `#f3ead9`, warm charcoal text, burgundy for the main action, ochre for the current place, olive for "Recognized by history". See the variables at the top of `src/styles/main.css`.
- **Type:** PT Sans, bold for titles and regular for reading. It is hosted with the game.
- **Surfaces:** flat paper with a slight grain and thin lines. No glass effects, no heavy shadows, no rounded cards, no emoji. The one exception is the message a player sends: it draws the marks as green and brown squares, because a message can hold only text.
- **Words:** as few as possible. One phrase per painting, three sentences per period, no subtitle. No countdown, no praise inflation, no "wrong".
- **Languages:** a plain list on the first page and in the settings, with each language under its own name and no flags. Dates, prices and quotation marks follow the habits of each language.

## Screens

| Screen | Idea |
|---|---|
| Opening, introduction, end of a period | One sheet of paper at the side (below on phones), the quay beside it |
| Running head | Period and year, the counter "7 of 12" with marks in groups of three (green: history chose the same painting, burgundy: another one, ochre: now), collection, sound, settings |
| Walk | Only the running head |
| Choosing | Opens by itself on arrival. A quiet wall, with the paintings hung in rows with equal areas, uncropped |
| Inspecting | The painting alone, up to the full detail of the museum image |
| Reveal | History's choice first, then the player's painting, equal in size |
| Next period | The same view stays in place and is repainted by the next period |
| Collection | A gallery wall with museum captions, filters and sorting |
| Results | Score, estimate and periods side by side, then the whole collection. The only page with prices |
| Result card | Three paintings from the player's own collection and the marks of the journey, as a post (1080 × 1350), a story (1080 × 1920) and a wide picture (1200 × 630) |
| Link to a result | The score beside Notre-Dame in four strips, one from each period. No painting is shown |

## The four hands

| Period | Brushwork | Light and color |
|---|---|---|
| 1860 | Academic finish: small thin touches blended into each other, edges that end where the thing ends | Low sun, earth colors, a heavy sky under dark varnish |
| 1886 | Loose commas of broken color on a pale primed canvas that shows between them, edges that dissolve | High summer light, blue and violet shadows |
| 1905 | Thick parallel strokes that follow the form, a turning sky, a dark blue contour around everything | Yellow against blue |
| 1914 | Flat color broken into large see-through planes with sharp edges, held together by a black line | A few tubes only: turquoise sky, pink ground, blue glass |

The place, the route and the merchants stay the same, so the player can see that only the way of painting has changed. These are four painting recipes in `scripts/environment/styles.js`, carried out by `painter.js`: ground, stroke, edge, line and palette all differ. They are not filters on one image.

## Phones and tablets

Held upright, the quay has its own tall picture and every page becomes a sheet at the bottom, under the thumb, with buttons as wide as the sheet. Held sideways, the page stays at the left and the paintings hang in one row. After a choice on a phone held sideways, the button to walk on stands beside the heading, so that the reasons get the whole height. Paintings are always whole, however small the screen.

- A tap chooses a painting, a second tap opens it. In the close view: swipe for the next painting, tap twice or pinch to zoom.
- Buttons are at least 44 pixels high. Hover effects appear only where there is a mouse.
- Nothing sits under a notch, a rounded corner or the home bar.
- On a phone the result is shared first and downloaded second, because the share sheet also saves to photos.
- The game can be added to the home screen and then opens without the browser's bars. With data saving on, stills replace the films.

## Movement

A walk lasts 3.8 seconds. The body moves first and the gaze turns to the stall at the end. The view rises and falls by 14 mm with each step, which is just enough to feel like walking. With reduced motion, the player sees three still views (here, halfway, there) and no film.

## Sound

Everything is generated in the browser: water, air, distant voices without words, birds, hooves, footsteps timed to the film. Sound starts only after a click. It can be switched off on every screen of the walk. Carriages grow rarer after 1900, and in 1914 a tram sometimes passes.

## Accessibility

Everything works by keyboard. Focus moves to each new heading. The current state is announced. Dialogs are native. Neutral descriptions let players who use a screen reader take part without learning the answer. All text colors have a contrast of at least 4.9 to 1 on their backgrounds. No screen reader has been tried yet.
