# Analytics

**No remote analytics is configured. Nothing leaves the player's browser.** The events exist and are tested, but they go nowhere until the owner chooses a provider.

## Settings

Set these when building:

| Variable | Values |
|---|---|
| `VITE_ANALYTICS_PROVIDER` | `none` (default for builds), `console` (default in development), `endpoint` |
| `VITE_ANALYTICS_ENDPOINT` | The address that receives one JSON POST per event. Needed for `endpoint` |

With `endpoint`, the game asks the player first and sends nothing before they agree. The answer can be changed in Settings. Requests carry no cookies and no referrer. If the service fails or is blocked, the game carries on.

To use another service, add a provider in `src/analytics/index.ts`. Gameplay code only calls `track()`.

## Events

| Event | When |
|---|---|
| `game_viewed`, `game_started`, `game_resumed`, `game_restarted` | Opening the page, starting, continuing, starting again |
| `chapter_intro_viewed`, `chapter_started`, `chapter_completed` | Chapter progress |
| `walk_started`, `walk_completed`, `merchant_approached` | Movement, with its duration and whether motion was reduced |
| `round_viewed`, `artwork_inspected`, `artwork_selected`, `round_completed` | Choosing, with order, position, level and decision time |
| `game_completed` | End of the journey, with the score and the share of paintings that have an estimate |
| `collection_opened`, `collection_artwork_viewed` | Collection |
| `share_card_generated`, `share_card_downloaded`, `share_requested`, `share_completed`, `game_link_copied` | Sharing. `share_method` is `native` or the name of the network. `share_completed` means that the device reported success, not that anyone saw the card |
| `sound_toggled`, `reduced_motion_toggled` | Settings |

Progress events are sent once per journey, even after a reload. The exact fields are typed in [src/analytics/events.ts](src/analytics/events.ts).

## Privacy

- Never collected: names, email addresses, location, device identifiers, fingerprints.
- `session_id` is a random number made for each journey. It is not linked to a person or a device.
- The receiving server will see an IP address, as any web server does. Choose a provider that does not store it.

## Questions the data can answer

How often each target is recognized, and which alternative is chosen instead. Whether difficulty really rises from level to level. Whether looking closer helps. Where players stop. Whether position on the wall influences choice, which it should not.
