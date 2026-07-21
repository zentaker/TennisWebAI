# TennisWebAI

TennisWebAI is a browser-first viewer and tactical analytics interface for frozen TennisAI Analysis Bundles. It is a separate Svelte 5 + SvelteKit application: TennisAI Core produces the contract; this repository only consumes it.

Stage 0A validates the approved Stage 0B fixture in the browser and presents honest `not_analyzed` empty states. There is no backend, authentication, database, inference, upload, or cloud deployment. A manually attached source video remains local to the browser and is accepted only after its name and SHA-256 match the manifest.

```sh
npm ci
npm run dev
npm run contract:verify
npm run test:all
npm run build
npm run preview
```

The production output is a static SPA through `adapter-static`. See [architecture](docs/ARCHITECTURE.md), [bundle integration](docs/ANALYSIS_BUNDLE_INTEGRATION.md), and the [roadmap](docs/WEB_ROADMAP.md).
