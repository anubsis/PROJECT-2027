# Run the public Wemo MVP

Wemo's current GitHub Pages configuration publishes the root of `main`. GitHub Pages can serve the static preview, but it cannot start the Node server or write the SQLite database. The connected app uses the existing Node server to serve both the web pages and API from one HTTPS origin. There is no build, hosted database, or AI provider to configure.

## Set up the host

1. Choose a host with Node 22.13+ (Node 24 recommended) and durable writable storage. Copy this revision to the host. Run one Wemo instance, since SQLite and the login rate limiter are local to that instance.
2. Point your domain at the host. Run Wemo under a supervised service as a dedicated user that can write the database directory. Set these variables in the service environment (replace the example hostname and storage path as needed):

   ```sh
   WEMO_PUBLIC_ORIGIN=https://wemo.example.com
   WEMO_DATABASE=/var/lib/wemo/wemo.sqlite
   PORT=4173
   ```

   Use `npm start` as the service command from the checkout. Production mode listens on loopback and sets Secure session cookies.
3. Terminate HTTPS on the host and forward the entire origin to `127.0.0.1:4173`. Preserve the public Host header. Overwrite `X-Real-IP` with the connected client's address if using it for per-client login limits. For example, with an existing Caddy installation:

   ```caddyfile
   wemo.example.com {
     reverse_proxy 127.0.0.1:4173 {
       header_up X-Real-IP {remote_host}
     }
   }
   ```

4. For an existing Wemo database, stop its current server and back up the entire data directory before copying it to persistent storage. The new process adds the published-profile column in place and keeps existing accounts, bookings, saved IDs and business records. Keep the database directory private and schedule backups. Restore a backup to a separate path before trusting it.
5. Visit the HTTPS URL on two devices. Create different accounts, publish one real listing with coordinates, open it from filtered map and list results, and confirm that a saved place appears when signing into the same account on the second device. Restart the service and repeat the read checks.

## What owners and visitors can do

- In **Profile → Wemo Business**, create a draft. Save each profile section, preview, and publish once the name, category, description, address and coordinates are ready. After publishing, saved edits stay private until **Publish changes**. Hours, photos, price, phone, website and amenities can be added as available. Older address-only profiles continue to work and gain a marker after the owner publishes coordinates.
- Published listings are self-service. An account can edit its own business. Business identity and claims are not independently verified. For a first public cohort, onboard known owners and establish a way to take down incorrect or abusive content.
- **Wemo recommendations** matches published locations and categories. A budget uses the owner's numeric **Typical price per person (GEL)** and skips places without that field. It does not infer a budget from menu prose. List each amenity separately, e.g. `Wi-Fi, parking, vegetarian options`. All requested amenities must match published entries. No model credentials are required.
- Guest saves stay in that browser. Signed-in saves are stored separately by account and sync across devices. A guest's saved list is not automatically imported on sign-in.
- Map markers and the list work without map tiles. Map backgrounds and remote images still depend on their providers. Check tile hosting capacity and policy before growing beyond a small launch. The repository includes the [Leaflet 1.9.4 license](assets/vendor/leaflet/LICENSE).

## Before opening public registration

Confirm commercial rights for the bundled BPG Nino Mtavruli Georgian font or provide a licensed replacement. Set up operational backups and a moderation/contact process. Email verification and self-service password recovery are not implemented. Until those are available, use a limited pilot with a support process for account recovery. Payment processing is outside this launch.
