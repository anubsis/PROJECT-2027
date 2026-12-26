# Wemo Essentials design handoff

These are screenshots of the functioning `/essentials.html` prototype, using existing BOG directory snapshots and OpenStreetMap tiles. They are not Framer exports.

- [Mobile map](mobile.png)
- [Georgian mobile map](mobile-georgian.png)
- [Georgia Night](night.png)
- [Desktop map](desktop.png)

The existing main app is preserved on `main`. All new design work is on `essentials-mvp`. Run `npm start` and open `http://localhost:4173/essentials.html` to review interactions.

## Framer replacement scope

Once Framer is connected, inspect the existing Wemo project, keep a recoverable copy, and replace the old design with this Essentials direction. Build mobile and desktop map screens, Georgia Night, location detail, saved list, and loading/empty/error states. Use native Framer layout and shared style tokens where possible. Leave other projects and publishing settings untouched. Do not publish over the original application.

BOG and TBC Bank are connected in the prototype. TBC Pay payment kiosks, PayBox, exchange offices and non-money categories remain future integrations. Night contains no fabricated verified locations. Saved places here persist on the device only.

The canonical scope, evidence rules and rollout order are in [ESSENTIALS-BLUEPRINT.md](../../ESSENTIALS-BLUEPRINT.md).
