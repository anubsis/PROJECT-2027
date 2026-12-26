# Wemo Essentials — first-launch blueprint

Status: design and functional prototype on `essentials-mvp`. The existing application and GitHub Pages deployment remain on `main`, preserved at `9d5e04f`. No merge or production deployment is part of this redesign.

## Product promise

Find an essential service in Georgia, understand what is known about it, and get there. The first feature is the Essentials Map. Further features remain undecided. Booking, payments, AI recommendations, business onboarding, deals and events are outside the new launch interface.

## Navigation and visual direction

- Map is the opening screen. Search by address/city, choose a category and provider, then a service. Keep map position and zoom through filter changes.
- Georgia Night is a dedicated shortcut to the same map with strict verified-24/7 filtering. It is not a separate data product.
- Saved is a lightweight list with directions. Prototype saves are explicitly local to the device. Decide whether cross-device accounts earn their complexity before launch.
- A selected location opens a concise detail sheet: service, provider, exact address, directions, save, source date and hours/access evidence. Phone and website appear only when sourced.
- Pale lavender surfaces, dark plum text, violet actions, spacious rounded controls, and service-coloured pins. Georgia Night uses an ink-coloured surface with accessible contrast. Keep the shared Plus Jakarta Sans / BPG Nino Mtavruli typography.
- Responsive layout: full map with bottom detail sheet on phones; filters alongside the map on desktop. Touch targets at least 44px, visible keyboard focus, no decorative motion that delays use.

## Categories and rollout

| Category | Scope | Publication gate |
| --- | --- | --- |
| Money | BOG, later TBC and PayBox; branches, withdrawal ATMs, deposit/payment terminals; exchange offices later | Official usable source, service capabilities, correct coordinates and access restrictions |
| Pharmacies | Individual pharmacies, including overnight service | Branch-level source, address, hours and public access |
| Healthcare | Hospitals, clinics and specific emergency entrances | Explicit facility/service type; hospital hours must never imply every department is open |
| Mini markets | Convenience stores and small grocery shops | Verified store-level locations and schedules |
| Fuel | Filling stations | Separate forecourt, shop and other services when hours differ |
| Drive-throughs | Drive-through food/service locations (working interpretation of “drives”) | Confirm drive-through availability and its own operating hours |

BOG and TBC Bank are connected in the prototype. TBC includes ATMs, branches and cash-deposit machines; its separate TBC Pay kiosk network still needs an official location source. Other categories show honest coverage-empty states; provider names do not imply an integration exists. No fabricated businesses, rates, availability or distances. Straight-line distance, if added, must be labelled; route time requires a real routing source.

## Strict Georgia Night rules

24/7 and “open now” are different. A provider's `fullTime` flag alone does not qualify a location for the verified night filter.

A qualifying record needs all of:

1. Valid coordinates and an identifiable branch/service.
2. Explicit 24/7 schedule evidence with a source URL and timestamp.
3. Evidence that the relevant entrance/service is accessible to the public all night, including any building/forecourt restrictions.
4. A completed verification, a review date and expiry. Initial policy: maximum 30 days between checks, with a shorter expiry where warranted.
5. No known closure, contradictory hours or unresolved critical access report. Such a report removes the location from Night until reviewed.

Unknown, stale, ambiguous, closed or restricted records are excluded. No fallback broadens Night into unverified results. Show “No verified 24/7 locations here” with options to browse daytime results or another area. A verification badge describes checked evidence, not a live uptime guarantee.

Do not infer cash availability from an ATM, medication stock from a pharmacy, or emergency capability from the word hospital. The app is a directory, not medical triage.

## Shared data and pipeline

Extend the existing BOG adapter and shared coordinate/cluster utilities. Use one normalized location record for markers, lists, saved references and detail sheets:

`id` (provider + service + source ID), `provider`, `category`, `service`, localized name/address, coordinates, capabilities, source URL, fetched timestamp, hours, access restrictions, verification evidence, checked timestamp, expiry and closure status.

Keep upstream facts separate from Wemo verification. Preserve the source IDs and raw provenance. Do not guess corrected coordinates; quarantine outliers and reconcile with the provider. Duplicate IDs and co-located machines are different problems: deduplicate records, but keep distinct machines selectable.

Start with the existing static-compatible snapshots. Add scheduled refresh with an explicit freshness budget and alert/review queue; retain the last good snapshot on failed or malformed imports. Review source terms before importing each provider. Do not require a new paid provider.

When an authenticated correction/review workflow is introduced, reuse the existing Node backend and server authorization. A static public page must never write trusted verification records. A public issue link is only intake; a protected review is required to change published evidence.

## Implementation order

1. Preserve current app and establish the new branch. Deliver a reviewable new visual direction and blueprint. Replace the old Framer design after inspecting and preserving a recoverable copy; do not publish over the current live app.
2. Move the existing BOG functionality into the Essentials shell. Keep clustering, exact pin anchors, geolocation-on-request, source labels and viewport preservation. Test on small phones, desktop, touch and keyboard.
3. Normalize provider data and add TBC, then PayBox, one at a time. Validate coordinates, capabilities, coverage and update behaviour before showing each provider as available.
4. Build verification intake/review and pilot Georgia Night in one city. Start with a small, checked set of pharmacies, fuel stations and markets rather than broad unverified coverage.
5. Add healthcare and other categories only after service-level data is reliable. Validate their hours independently.
6. Launch gate: tested data refresh/failure handling, no fabricated results, Night policy tests, mobile browser checks, directions accuracy, saved-state handling, accessible controls, privacy and visible correction route.

## Prototype delivered with this blueprint

Open `/essentials.html` through the existing local server (`npm start`). It reads existing BOG snapshots and shared map utilities. Search, provider/service selectors, map clustering, location details, directions, device-local saves, language selection and the strict Night empty state are interactive. Other categories are explicitly not yet connected.

This is the new design entry point, not a second production application. After design approval, migrate these components into the main shell on this branch and retire the preview entry point. Do not build a separate authentication system or copy provider snapshots.

Framer is the visual review workspace. A Framer design or prototype is not evidence that provider ingestion, trusted review or production operations are complete.

## Preservation and return path

- Original live app: `https://anubsis.github.io/PROJECT-2027/` (deploys `main`).
- Original source: `main`, baseline `9d5e04f`.
- New work: `essentials-mvp`; push only this branch, never merge until explicitly requested.
- Return to the original working tree with `git switch main` after saving/committing changes.
- Framer: connection required before project inspection/replacement. Replace only the confirmed Wemo design; keep a recoverable copy and leave publishing untouched.
