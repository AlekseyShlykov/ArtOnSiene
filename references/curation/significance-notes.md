# Significance notes: three targets and their rivals

Checked 2026-12-30. The question: can each individual painting fairly be called "historically recognised"? Artist fame, museum prestige and price do not count as evidence.

## How far to trust this

**Museum pages that could not be opened**

- `nga.gov`: refused both curl and WebFetch (HTTP 403, bot challenge). No NGA object page was opened.
- `artic.edu` and `api.artic.edu`: refused in the same way. No Art Institute of Chicago (AIC) object page was opened.
- `parismuseescollections.paris.fr`: the search page refused curl (403). The Béraud notice page opened normally through WebFetch.

The refusals were not worked around. NGA and AIC facts come from the datasets those museums publish for reuse:

- **[NGA-OD]** NGA Open Data, `objects.csv` and `objects_text_entries.csv`: https://github.com/NationalGalleryOfArt/opendata
- **[AIC-DD]** AIC data dump, dated 2026-12-27: https://artic-api-data.s3.amazonaws.com/artic-api-data.tar.bz2

**Evidence labels**

- **[read]** The source text or data was read directly.
- **[summary]** The page was opened through WebFetch, which returns a model's summary. Check the wording on the page before quoting it in the game.
- **[unverified]** Seen only in search-result summaries, or not opened.

**Reading the counts:** the numbers of exhibitions and publications are the entries in NGA's dataset. They show how much attention a work has had, not its quality, and the lists may be incomplete.

## Verdicts

| Target | Verdict | Basis |
|---|---|---|
| Manet, The Railway | **Strong** | Salon of 1874, documented hostile reception, long critical literature, a documented response by another painter |
| Renoir, Pont Neuf, Paris | **Adequate** | Named in the record of the 1875 auction, long exhibition and publication history; no contemporary criticism found |
| Pissarro, Orchard in Bloom, Louveciennes | **Weak** | Shown at the first Impressionist exhibition in 1874; no reception, innovation or influence found for this painting |

---

## 1. Manet, The Railway, 1873 (NGA 1956.10.1, object 43624): STRONG

Object page (not opened): https://www.nga.gov/artworks/43624-railway

**Documented**

- Salon of 1874, no. 1260. Then the 1884 Manet exhibition at the Ecole des Beaux-Arts, no. 68. NGA lists 28 exhibition entries. [read, NGA-OD]
- *Manet, Monet, and the Gare Saint-Lazare* (Musée d'Orsay and NGA, 1998) included it as no. 21, fig. 1. [read, NGA-OD]
- NGA lists 155 publications. They include *L'Illustration* (23 May 1874), *Journal Amusant* (6 June 1874), Hamilton's *Manet and His Critics* (1954), Nochlin's *Realism* (1971) and Dombrowski's *Manet's Minutes* (2023). These are citations; the works themselves were not read. [read, NGA-OD]
- **Reception.** Théodore Duret, a critic who knew Manet, says the picture brought back "the old derisive comments" and that its subject was pronounced unintelligible. [read]
  - *Manet and the French Impressionists*, 1910, pp. 69-70: https://archive.org/stream/manetfrenchimpre00dureuoft/manetfrenchimpre00dureuoft_djvu.txt
- **Innovation, as Duret saw it.** He writes that it "introduced a novelty into the Salon", meaning open-air painting. [read, p. 70]
- **The jury, and early support.** Mallarmé's 1874 article names it as one of three paintings Manet submitted. The other two were refused. He calls this one "riche en suggestion pour qui aime à regarder" (rich in suggestion for those who like to look). [read]
  - https://fr.wikisource.org/wiki/Œuvres_complètes_(Mallarmé)/Proses_diverses/Le_Jury_de_Peinture_pour_1874_et_M._Manet
- **Influence.** NGA's text on Eva Gonzalès's *Nanny and Child* calls that work a homage to The Railway. [summary]
  - https://artsandculture.google.com/asset/dwF6LG7cnvIa_w
- NGA's text on The Railway says reviewers criticised its unfinished look. [summary]
  - https://artsandculture.google.com/asset/the-railway-0105/kAHNAxL76AyLUA

**The sceptic's case**

- Duret was Manet's friend and advocate, and was writing decades later.
- Being mocked at the Salon was common and does not prove importance.
- Other Manets, such as *Olympia*, have a larger place in the standard story (general knowledge, not researched here).
- The case still holds, because the reception, the later scholarship and the response by Gonzalès all concern this painting.

**Not verified:** the 1874 caricature captions and the Duvergier de Hauranne review, which appeared only in search summaries.

## 2. Renoir, Pont Neuf, Paris, 1872 (NGA 1970.17.58, object 52202): ADEQUATE

Object page (not opened): https://www.nga.gov/artworks/52202-pont-neuf-paris

**Documented**

- **1875 auction.** The French Ministry of Culture's account of the joint sale of 24 March 1875 (Monet, Morisot, Renoir, Sisley) names *Le Pont-Neuf* at 300 francs. The highest figure it cites is 325 francs, for a Monet. [summary]
  - https://www.culture.gouv.fr/Thematiques/Musees/Les-musees-en-France/Les-collections-des-musees-de-France/Decouvrir-les-collections/Les-huit-expositions-impressionnistes-1874-1886/1876-Deuxieme-exposition
- Duret calls this the "first public sale of Impressionist paintings" and singles out a Pont-Neuf view at "the exceptional figure of 300 francs". [read, p. 164, same archive.org text as above]
- NGA lists 29 exhibition entries, the earliest in 1920, and 59 publications. They include Rewald, Bodelsen's 1968 article on early Impressionist sales, Boime's *Art and the French Commune* (1995, pp. 117-119, 121) and the exhibition *Renoir Landscapes 1865-1883* (no. 12, shown only in Philadelphia). These were not read. [read, NGA-OD]
- NGA's text reads it as an image of Paris recovering after the war and civil strife of 1870-71. [summary]
  - https://artsandculture.google.com/asset/pont-neuf-paris-auguste-renoir/WAFRh_vU9ZvTPg
- The Dallas Museum of Art uses it as the comparison for its own Monet of the same bridge. [summary]
  - https://artsandculture.google.com/asset/_wGYjqfE8N3Z8g

**The sceptic's case**

- The best early evidence is an auction price, which the game's rules exclude. Use the sale as an event, not the sum.
- NGA lists no exhibition before 1920, and no Impressionist group exhibition.
- No contemporary review and no influence on another artist was found.
- Monet painted the same bridge at about the same time, so the subject was not unique to Renoir.
- That the painting sold in 1875 is the NGA canvas rests on search summaries of NGA's provenance and on Wikipedia. [unverified at source]

**Safe wording:** "an early Impressionist view of Paris that historians return to often". Avoid "acclaimed" or "influential".

## 3. Pissarro, Orchard in Bloom, Louveciennes, 1872 (NGA 1970.17.51, object 52195): WEAK

Object page (not opened): https://www.nga.gov/artworks/52195-orchard-bloom-louveciennes

**Documented**

- Shown at the first Impressionist exhibition, Paris, 1874, as *Le verger*. [read, NGA-OD]
- The Ministry of Culture also lists *Le Verger* among the works from that show now in public collections, linked to NGA. [summary]
  - https://www.culture.gouv.fr/Thematiques/Musees/Les-musees-en-France/Les-collections-des-musees-de-France/Decouvrir-les-collections/Les-huit-expositions-impressionnistes-1874-1886/1874-Premiere-exposition
- NGA's text says it came first in Pissarro's group of five in the catalogue, that Durand-Ruel bought it in July 1872, and that it can be read as an image of renewal after the war. [summary]
  - https://artsandculture.google.com/asset/orchard-in-bloom-louveciennes-camille-pissarro/SgFLic5OOxma9Q
- NGA lists 13 exhibition entries, including *The New Painting* (1986, no. 14) and *Paris in 1874* (Tokyo, 1994, no. 38), and 15 publications, including Rewald. [read, NGA-OD]

**The sceptic's case**

- The claim rests on one event. The show had about 165 works, and Pissarro sent five.
- No 1874 review of this painting was found.
- Leroy's famous satire does not help. The "Orchard" he mocks is by Sisley; the Pissarros he names are a "Ploughed Field" and "Cabbages". [read] https://en.wikisource.org/wiki/Exhibition_of_the_Impressionists
- NGA's text stresses its modest scale, its simple subject and its debt to Corot. That is close to the opposite of a claim to innovation.
- Fifteen publications is thin beside 155 and 59, and several are NGA's own catalogues.

**Catalogue number conflict:** NGA's data gives the 1874 number as 14. Wikipedia's list gives 136. The 1874 catalogue was not opened, so do not print a number.

**Recommendation:** replace it as a target, or limit the claim to "shown at the first Impressionist exhibition in 1874". Do not call it a recognised masterpiece on this evidence.

---

## Rivals

"Not stronger" means weaker documented evidence than the target beside it. It is not a judgement of quality.

### Beside The Railway

| Rival | Evidence | Result |
|---|---|---|
| Gonzalès, Nanny and Child (NGA 135512) | Salon of 1878, no. 1046; 10 exhibitions, 9 publications. NGA's text calls it a homage to The Railway and reports mixed reviews | Not stronger. **Caution:** very similar motif, so it may point players to the answer or confuse them |
| Renoir, Madame Monet and Her Son (NGA 52204) | 23 exhibitions, 39 publications; none of the listed exhibitions is before 1913 | Not stronger, but the closest rival here |
| Cassatt, Children Playing on the Beach (NGA 52163) | Eighth Impressionist exhibition, 1886, no. 11; 18 exhibitions, 7 publications | Not stronger |
| Monet, The Artist's House at Argenteuil (AIC 16554, 1933.1153) | Long modern exhibition history; the earliest showings, in 1883, are marked "possibly" | Not stronger |
| Pissarro, Woman and Child at the Well (AIC 81552, 1922.436) | Shown in Tours in 1882 and at Pissarro's 1883 solo show in Paris, no. 10; two 1883 press notices cited | Not stronger |

### Beside Pont Neuf

| Rival | Evidence | Result |
|---|---|---|
| Guillaumin, The Bridge of Louis Philippe (NGA 46630) | 3 exhibitions, 16 publications | Not stronger |
| Sisley, Landscape along the Seine... (AIC 58984, 1979.1030) | No exhibitions or publications recorded | Not stronger. **Replace:** see below |
| Lépine, View of the Louvre (NGA 89681) | No exhibitions, 1 publication (Schmit catalogue raisonné, 1993, no. 90) | Not stronger. See the accession note below |
| Béraud, Les berges de la Seine (Carnavalet P1651) | The notice gives no exhibition or publication history | No stronger claim found |
| Boudin, View of Bordeaux (Cleveland 1986.73) | 1899 Boudin exhibition; Schmit catalogue raisonné, 1973. https://clevelandart.org/art/1986.73 [read, Cleveland open API] | Not stronger. It shows Bordeaux, not Paris |

**Lépine accession number.** NGA's data gives object 89681 as **1994.59.9**, not 1986.x. Title *View of the Louvre*, 1880/1886, 14.6 x 23.7 cm, Collection of Mr. and Mrs. Paul Mellon. It is very small beside the other works. The Chicago *Apple Market* was dropped from the round and not pursued further.

### Beside Orchard in Bloom

| Rival | Evidence | Result |
|---|---|---|
| Morisot, Hanging the Laundry out to Dry (NGA 66426, 1985.64.28) | Second Impressionist exhibition, 1876, no. 175, as *Un percher de blanchisseuse* (confirms the date given in the brief); 15 exhibitions, including *The New Painting* (1986), *Inventing Impressionism* (2014-15) and the 2018-19 Morisot retrospective; 1 publication | **As strong as the target. Replace** |
| Renoir, Picking Flowers (NGA 52205) | 14 exhibitions, the earliest in 1923; 9 publications | Not stronger |
| Sisley, Meadow (NGA 52227) | 13 exhibitions, the earliest in 1933; 7 publications | Not stronger |
| Cezanne, Landscape near Paris (NGA 46578) | 4 exhibitions, 16 publications | Not stronger |
| Monet, The Willows (NGA 178254) | "Possibly" the seventh Impressionist exhibition, 1882, no. 91. NGA notes that this may be another version, in Japan. 16 exhibitions, 3 publications | Not stronger as documented. **Caution:** close to equal if the 1882 showing were confirmed |

Rival figures come from [NGA-OD] and [AIC-DD], both read directly, unless a row says otherwise.

---

## Attribution of the Chicago Sisley (AIC 1979.1030)

**Finding: the museum attributes it to Sisley without qualification. No published doubt was found, but almost nothing supports the attribution in the record that could be read.**

- The artist field reads "Alfred Sisley (British, active in France, 1839-1899)". There is no "attributed to", "follower of" or similar. [read, AIC-DD, record updated 2026-12-07]
- Inscribed lower left: "Sisley". Dated c. 1875.
- Provenance begins only in 1979: "Mr. and Mrs. Alain Wood Prince by 1979; given to the Art Institute, 1979."
- The description, publication history and exhibition history are all empty. The three other AIC paintings checked have both histories filled in.
- The record cites no catalogue raisonné. An empty field may mean the data is incomplete, not that the painting is absent from the literature.
- **Not checked:** the AIC object page (refused), any Sisley catalogue raisonné, and AIC's curatorial file.

**Recommendation:** replace it. If it stays, credit it as the museum does and do not state that it is doubted.

## Béraud, Les berges de la Seine (Musée Carnavalet P1651): confirmed

Official notice, opened 2026-12-30 [summary]: https://www.parismuseescollections.paris.fr/fr/musee-carnavalet/oeuvres/les-berges-de-la-seine

- **Date as given:** "Vers 1880"
- **Dimensions:** 46.5 x 56 cm; framed 68.5 x 77 x 9 cm
- **Medium:** oil on canvas
- **Image licence:** CC0, linked to https://creativecommons.org/publicdomain/zero/1.0/
- **Credit line:** "CC0 Paris Musées / Musée Carnavalet - Histoire de Paris"
- **Location shown:** the notice places the Pont de Bercy in the background, so the view is not near Quai de Montebello.
- Wikidata Q104371830 gives the same inventory number, date and dimensions, citing this notice.

## Still unverified

1. The current text of every NGA and AIC object page. Someone should open these in a browser.
2. The number of *Le verger* in the 1874 catalogue (14 or 136).
3. Any 1874 review naming Pissarro's *Le verger*. A search summary mentioned Castagnary, *Le Siècle*, 29 April 1874, in connection with it, but the text was not found and NGA's dataset does not list it for this painting.
4. Whether *The Railway* or *Orchard in Bloom* was in the 2024-25 *Paris 1874* exhibition. NGA's dataset lists neither there.
5. The books and catalogues cited above, other than Duret 1910. They are known here only as entries in museum records.
