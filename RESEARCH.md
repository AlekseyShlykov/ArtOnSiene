# Research

## What "recognized by history" means here

A target needs documented significance of *the individual painting*: important exhibitions, critical debate, scholarship, or a clear step in the development of art. The artist's fame, the museum's prestige and the price do not count.

| Rating | Meaning | Rounds |
|---|---|---|
| Strong | Several independent kinds of evidence, including the painting's own time | 26 |
| Adequate | Substantial later attention, but little or nothing from its own time | 14 |
| Weak | Not used as a target | 0 |

By period, strong and adequate: realism 7 and 3, impressionism 6 and 4, post-impressionism 8 and 2, modernism 5 and 5.

## Method

1. **Find candidates** in museums that release both data and images.
2. **Verify** artist, title, date, object number, size and license. The record is stored in `references/curation/records/`.
3. **Compare significance** within the round. The target must have a clearly better claim than its closest rival. Counts of exhibitions and publications show attention, not quality, and museum lists may be incomplete.
4. **Compare looks.** Same theme, similar palette and finish, six different artists.
5. **Look at every image** for readable names, frames, labels and photographs that are not the painting.
6. **Write** one phrase per painting. Facts and interpretation are recorded separately for each round.

The answers, evidence, closest rivals and licenses of all 40 rounds: [curation review](review/CURATION-REVIEW.md). Longer notes on the three prototype rounds: [significance notes](references/curation/significance-notes.md).

## Museum sources

The number of works from each museum is in [LICENSES.md](LICENSES.md).

| Source | How it was used |
|---|---|
| National Gallery of Art, Washington | Open data set and image service. The website itself refuses scripts |
| Cleveland Museum of Art | Open access API |
| Art Institute of Chicago | API and image service for the four prototype works. It later answered 403, so no more works were taken from it |
| Wikimedia Commons and Wikidata | Images and data for works in the other ten museums. Downloads were slow because the server repeatedly asked for pauses, which the scripts respected |
| The Metropolitan Museum of Art, Walters, Yale | Their own sites refused our requests (403). This was not worked around. The Met and Yale works come from Wikimedia Commons. No Walters work was used |

## Works that were rejected or replaced

| Work | Reason |
|---|---|
| Kliun, *The Clockmaker* (Minneapolis) | Listed as counterfeit in Wikidata, and reportedly taken off display in 2024 |
| Trouvé, *Portrait of Jean-Baptiste Deburau* (Carnavalet) | A copy on porcelain after another artist, according to the Louvre |
| Maris, *A Girl with Flowers on the Grass* (Rijksmuseum) | A watercolor, not a painting in oil |
| Jansen, *A Summer Afternoon* (Rijksmuseum) | The museum dates it 1880 to 1890, so it may be too late for the chapter |
| Delaunay, *Political Drama* (National Gallery of Art) | The artist's name is painted across the picture |
| Pissarro, *Orchard in Bloom*, as a target | Evidence too weak |
| Morisot, *Hanging the Laundry* | Its claim was as good as the target's in that round |
| Sisley, *Institut de France* | Ownership known only from 1979, no literature, small image |
| Lépine, *Apple Market* | Small image only |
| Lépine, Guillaumin and Pezous at the Carnavalet | The photographs include the frames |

Two kinds of error were found and corrected in our own data. Sizes from Wikidata had lost their units, so millimeters and inches were shown as centimeters: 26 records were fixed. Sizes that do not fit the shape of the image are left out, because they usually include the frame.

Where sources disagree, the text says only what they share. For example, the Cleveland Museum of Art writes that Rousseau left the toll service at 41, while most biographies say 49, so the game gives no age.

## Estimates

The method is in [VALUATION-GUIDE.md](references/curation/VALUATION-GUIDE.md). An estimate is a wide range based on public auction results for the same artist, never an appraisal.

| Period | Estimated | Without an estimate |
|---|---|---|
| Romanticism and Realism | 47 | 13 |
| Impressionism | 58 | 2 |
| Post-Impressionism | 57 | 3 |
| The Birth of Modernism | 59 | 1 |
| **Total** | **221** | **19** |

- **Evidence:** 318 public sales. For 30 of them only a search summary was read, not the page itself.
- **Weak points:** 82 estimates rest on a single sale. For 192 sales the source does not say whether the buyer's premium is included.
- **Comparable, not identical:** only two works have a recorded sale of their own. All other ranges come from other paintings by the same artist.
- **Currencies:** converted with the European Central Bank's average rate for the month of the sale. Nothing is adjusted for inflation.

## Limits

- 17 of the 79 sources behind the rounds were read as search summaries, not in full. They are marked in the review document.
- Some contemporary reviews are known only from museum lists. The texts do not quote them.
- The choice of targets reflects museum collections that share their images, mostly American and Nordic. Nothing comes from the French national museums, so many famous paintings are missing.
- No art historian has checked the rounds.
