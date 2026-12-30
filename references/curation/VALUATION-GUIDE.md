# How a painting gets an estimate

After the last choice, the player sees a hypothetical range in US dollars for each painting and for the whole collection. The paintings hang in museums, so no real price exists. The estimate must rest on documented public sales, and "unknown" is an honest answer.

## Evidence, in this order

1. A public sale of the same painting. Rare, and usually old. An old price is not a present value, so explain the step.
2. Public sales of comparable paintings by the same artist: similar period, medium, size and kind of subject.
3. Nothing suitable: no estimate. Give a short reason.

An artist's auction record is the price of one exceptional painting. Never apply it to an ordinary one. Whether a painting is a target in the game must play no role.

## Finding sales

- Work artist by artist. One or two good comparable sales are enough for all works by that artist. Look for an ordinary good example, not only the record.
- Use WebSearch, then open the best page if the result does not state the price clearly. Good sources: Sotheby's, Bonhams, Bukowskis, Bruun Rasmussen, Swann, Heritage, Freeman's, Dorotheum, Artcurial, museum or press reports of a sale, and Wikipedia articles that cite the sale.
- `christies.com` does not allow automated visits. Do not try to open it in any way. A Christie's sale may be used when a press report or another public page states it. Link to that page.
- If a site refuses or needs a login, move on. Do not use a price you remember without a page that states it.
- Asking prices and pre-sale estimates are not sales. Use them only to understand the market, never as evidence.

## The file

`scripts/artworks/valuations/<name>.json`

```json
{
  "evidence": [
    { "id": "sale-lepine-2019", "artist": "Stanislas Lépine", "title": "Bords de Seine", "date": "2019-05-22", "house": "Sotheby's, New York", "price": 40000, "currency": "USD", "usd": 40000, "premium": "included", "details": "Oil on canvas, 30 × 50 cm", "url": "https://…", "access": "read" }
  ],
  "valuations": [
    { "artworkId": "nga-123", "low": 30000, "high": 90000, "basis": "comparable-works", "evidenceIds": ["sale-lepine-2019"], "note": "Similar size and subject, and a museum history." }
  ],
  "missing": [ { "artworkId": "wd-Q1", "reason": "No public sale of an oil painting by this artist was found." } ]
}
```

- `premium`: `included`, `hammer` or `unknown`. `date`: at least the year. `access`: `read` or `summary` (seen only in a search result).
- `usd`: the price in dollars. For another currency, `node scripts/artworks/rates.mjs --write` fills in `usd` and `rate` with the European Central Bank's average for the month of the sale.
- `basis`: `same-work` or `comparable-works`.
- `low` and `high`: today's hypothetical range. Round numbers. `high` is at least twice `low`, and up to five times when the evidence is thin. Leave a larger gap between the sale and the painting in question as a wider range, not as false precision.
- `note`: one plain sentence for the review page on how the range follows from the sales. Never shown in the game.
- Every painting is in `valuations` or in `missing`, not in both.

Check with `node scripts/artworks/check-valuations.mjs <name> <chapter> …`.
