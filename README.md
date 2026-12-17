# AI Council — recovered project

This is a recovered frontend-only copy of AI Council, prepared for free static hosting.

## Included
- React + TypeScript + Vite source
- Existing prompt workflow and manual ChatGPT/Claude handoff
- Local text-overlap comparison
- Browser-local Council Archives (localStorage key: `ai-council-archives`)
- Responsive styling
- PWA manifest, favicon, and Cloudflare Pages SPA fallback

## Run locally
1. Install Node.js (current LTS).
2. In this folder, run `npm install`.
3. Run `npm run dev`.
4. For a production build, run `npm run build`. The output is in `dist/`.

## Deploy to Cloudflare Pages
1. Put this folder in a GitHub repository.
2. In Cloudflare Pages, create a project connected to that repository.
3. Framework preset: Vite.
4. Build command: `npm run build`.
5. Build output directory: `dist`.
6. No environment variables are required for the current frontend.

## Important notes
- This app does not connect to ChatGPT or Claude APIs. It opens their websites and uses manual copy/paste.
- Archives are stored in the current browser/device only. They do not automatically migrate between hostnames or devices.
- The original AppDeploy backend files were not included because this version is a static frontend and does not use those backend routes.
- The original PNG favicon binary was not downloadable from the source snapshot, so this recovery package includes a small SVG crown favicon replacement.
