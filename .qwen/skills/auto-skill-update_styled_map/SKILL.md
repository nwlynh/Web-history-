---
name: update_styled_map
description: Procedure to add styled layer updates to the GeoJSON map file and ensure the server serves the updated map.
source: auto-skill
extracted_at: '2026-06-21T13:32:31.850Z'
---

## Purpose
This skill automates the process of updating the project’s map data (`map/final_1.geojson`) with new styled layers or property changes, and verifies that the changes are reflected in the running web application.

## Steps
1. **Prepare the updated GeoJSON**
   - Obtain the new GeoJSON content (e.g., from a design review or a generated file).
   - Ensure the GeoJSON follows the FeatureCollection schema and includes the required properties such as `fill`, `fill-opacity`, `layer`, etc.

2. **Replace the existing map file**
   ```bash
   cp <path-to-updated-geojson> ./map/final_1.geojson
   ```
   - If the file is being updated programmatically, use the `write_file` tool to overwrite the content of `map/final_1.geojson`.

3. **Commit the change**
   ```bash
   git add map/final_1.geojson
   git commit -m "feat(map): update styled map layer – add new styling"
   ```
   - Optionally push to remote if collaboration is required.

4. **Restart the server (if running)**
   - Stop any existing Node process on port 3000:
     ```bash
     lsof -i :3000 | awk 'NR>1 {print $2}' | xargs -r kill -9
     ```
   - Start the server again:
     ```bash
     npm start
     ```

5. **Verify the update**
   - Open `http://localhost:3000` in a browser.
   - Use the browser dev‑tools Network tab to confirm that a request to `/api/events` returns JSON data that includes the new styling attributes.
   - Inspect the map layer (e.g., with Leaflet/Mapbox) to see the new colors or opacity.

6. **Roll‑back (optional)**
   - If the update causes issues, revert the commit:
     ```bash
     git revert HEAD
     ```
   - Restart the server again.

## Notes
- The API routes must be declared before the SPA fallback in `server.js`; this is already fixed.
- Ensure the `.env` configuration for MySQL is loaded so the events data is served correctly.
- If additional styling requires changes to front‑end code (e.g., CSS or Leaflet style options), modify the relevant files under `public/` and commit them together with the GeoJSON update.
