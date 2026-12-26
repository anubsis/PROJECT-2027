# TBC location snapshots

Official locator: https://tbcbank.ge/en/atms&branches

The public map calls `POST https://apigw.tbcbank.ge/api/v1/atmsAndBranches/list` with `{filter:[], locale:"en-US"|"ka-GE", keyword:"", myLocation:{latitude:0,longitude:0}}`. Wemo requests both languages, matches by service and source ID, checks coordinate equality and preserves the published numbers without rounding, geocoding or invented corrections. No user coordinates, credentials or API key are sent.

Initial import on 2026-12-26:

| Official type | Wemo selection | Official records | Map records |
| --- | --- | ---: | ---: |
| ATM | ATMs | 917 | 917 |
| Branch | Branches | 132 | 131 |
| Cdm | Cash-in | 63 | 63 |

One exact branch record (`1165`, Kutaisi, Paliashvili 29, `42.70271,42.27194`) is quarantined because its coordinates conflict with its stated city and appear reversed. Its raw values are retained in `tbc-quarantine.json`. Wemo does not silently swap them. A different official coordinate is automatically eligible on the next refresh. Other coordinates follow the official feed and have not been individually surveyed.

The three files are `tbc-atms.json`, `tbc-branches.json`, and `tbc-cashin.json`. `sourceTotal` retains the count before quarantine. `updatedAt` means Wemo fetched the directory at that time, not that each machine was inspected then. Source hours, currencies and placement information are directory facts, not live cash/uptime/availability.

Empty `workHours` never implies 24/7. Explicit provider `worksallday` remains a provider claim and does not qualify the record for Georgia Night without independent access evidence under the existing policy.

## Refresh

Run `npm run refresh:tbc`. The import validates both complete language responses, rejects mismatched IDs/coordinates, duplicate records, unknown categories and missing service groups before replacing any snapshot. An HTTP or malformed-data failure leaves the saved snapshots intact. Review changes and quarantined rows before publishing.

## Payment kiosk coverage boundary

TBC Bank's `Cdm` entries are cash-deposit machines. They are not the full TBC Pay self-service bill-payment kiosk network. The TBC Pay public website and public client bundle were also checked on 2026-12-26; no complete terminal-coordinate directory was found. Those payment kiosks still require a usable official feed/export from TBC Pay. Do not label the 63 cash-deposit machines as all TBC Pay terminals or fill the missing network with guessed pins.

## Preview deployment

This integration belongs to `essentials-mvp` and the separate `anubsis/wemo-essentials-preview` static site. Original `PROJECT-2027/main` stays unchanged. Deploy the Essentials HTML/CSS/JS and all six BOG/TBC snapshot files together, preserving the BOG saved keys. The preview's `index.html` is a copy of `essentials.html`.
