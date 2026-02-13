# Model Viewer Plugin Notes

This document explains the changes and files used to make the Model Viewer as plugin-like as possible, and provides the folder structure for the viewer and its dependencies.

## Goals

- Keep the viewer isolated from the main site so future site updates can replace the bundle without redoing viewer work.
- Centralize viewer changes in a single HTML file plus model assets/properties.
- Minimize required hooks in the main site bundle.

## What Changed (High Level)

1. A dedicated viewer page was created and enhanced: site/ethos.studio1247.com/model-viewer.html.
2. The main site bundle opens the viewer by navigating to /model-viewer.html.
3. Model assets and per-model properties were added under site/ethos.studio1247.com/assets/models/.
4. A server endpoint was added to persist per-model properties to JSON (serve.py).

## Plugin Boundary (Keep These Isolated)

These are the only files that should change for viewer work. Try to avoid touching the rest of the site bundle.

- Viewer page: site/ethos.studio1247.com/model-viewer.html
- Model assets and properties: site/ethos.studio1247.com/assets/models/**
- Optional server endpoint for persistence: serve.py
- Minimal main bundle hook: site/ethos.studio1247.com/main-7FERIQER.js

If possible, treat the main bundle hook as a stable integration point only (no viewer logic inside the bundle).

## Viewer Features Implemented in the Plugin

- Properties panel with per-surface and per-line controls.
- Custom node picker with hover highlight and model picking.
- Per-model properties with localStorage + optional POST persistence.
- Landing gear channels and aliases.
- Split panel layout when Properties is open.
- Channel monitor in two columns with scaled values.

## Persistence Model

- The viewer loads per-model properties from localStorage.
- If a properties JSON exists at /assets/models/<Model>.properties.json, it is loaded and cached locally.
- Changes are saved to localStorage and optionally POSTed to /api/model-properties (serve.py).

## Folder Structure (Viewer + Dependencies)

site/
  ethos.studio1247.com/
    model-viewer.html
    main-7FERIQER.js
    vendor/
      three/
        build/
          three.module.js
        examples/
          jsm/
            controls/
              OrbitControls.js
            loaders/
              GLTFLoader.js
    assets/
      models/
        Ares.glb
        Ares.properties.json
        BoxPlane.glb
        BoxPlane.properties.json
        BoxPlane.tga
        NexSTAR.glb
        NexSTAR.properties.json
        NexSTAR.tga
        P-51D.glb
        P-51D.properties.json
        P-51D.tga

## Integration Points

- The main bundle must expose a menu or route that opens /model-viewer.html.
- The viewer itself loads all models, textures, and properties from /assets/models/.
- The viewer uses Three.js modules from /vendor/three/.

## How To Update The Viewer Safely

1. Edit site/ethos.studio1247.com/model-viewer.html only.
2. Add or update model assets/properties under site/ethos.studio1247.com/assets/models/.
3. Avoid changing the main bundle unless the viewer link/entry point moves.
4. If you rebuild the main bundle, re-verify the /model-viewer.html link exists.

## Notes For Future Updates

- Keep model properties JSON files versioned if you want consistent defaults across machines.
- If a site update changes the bundle name, only the menu/route entry needs verification.
- The viewer is intentionally standalone to reduce merge conflicts with the main site.
