# Architecture

TennisWebAI has five browser-only layers: Bundle Consumer validates the frozen schemas, files, checksums, fingerprint, and cross-file fields; Media Engine hashes local video in a worker and manages object URLs; Visualization Engine exposes capability gates without drawing simulated data; Analysis UI renders the viewer shell and honest empty states; Workers keep SHA-256 work off the UI thread. Encapsulated Svelte 5 Rune factories own session and viewer state.

The contract is pinned to tag `tennisai-analysis-bundle-v1.0.0` at commit `1684b02a42dc15db357fa2b7d8f1af1e99329332`. No server boundary exists.

Stage 0B adds five separately pinned Single Rally record contracts. JSONL is parsed line-by-line and collection versions are explicitly mapped to record schemas. The visualization layer renders only bundle coordinates: gaps split SVG track segments and interpolated observations use a distinct diagnostic style.

Stage 0C adds a typed browser client for the frozen Session API V1. Components call one client boundary; FastAPI, PostgreSQL, and MinIO remain external in Core. Video bytes go from the browser directly to a presigned object-storage URL, never through SvelteKit. The application retains `adapter-static`, SPA fallback routing, and the isolated Stage 0B viewer.

The accepted managed-session flow hashes incrementally in a Web Worker, enforces the local `2000000000`-byte default before hashing, reports real XHR progress, and retries only the failed operation. Session creation cannot repeat silently after an ID exists. Media, runs, and artifacts fail independently; the platform being offline never blocks `/viewer`.
