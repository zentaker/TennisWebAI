# TennisWebAI

TennisWebAI is a browser-first viewer and tactical analytics interface for frozen TennisAI Analysis Bundles. It is a separate Svelte 5 + SvelteKit application: TennisAI Core produces the contract; this repository only consumes it.

Stage 0A validates the approved Stage 0B fixture in the browser and presents honest `not_analyzed` empty states. There is no backend, authentication, database, inference, upload, or cloud deployment. A manually attached source video remains local to the browser and is accepted only after its name and SHA-256 match the manifest.

Stage 0A is accepted:

- `stage0a_human_gate: CHATGPT_TENNISWEBAI_STAGE0A_FINAL_AUDIT_PASSED`
- `stage0a_release_gate: TENNISWEBAI_STAGE0A_ACCEPTED`

The accepted release uses the exact repository root, a Python-compatible canonical fingerprint, schema/checksum/size validation, safe nested paths with duplicate rejection, stale video URL cleanup with race protection, honest empty states, and a static build. It has no backend and no deployment.

Stage 0B adds the first approved real single-rally bundle from Core tag `tennisai-stage1b-real-single-rally-v1.0.0`: one partial rally, 527 ball observations, ten events, real metrics, a static data timeline, and a diagnostic 2D court map. The source video remains external and local. Timeline synchronization and video overlays are intentionally deferred.

Stage 0B is accepted:

- `stage0b_human_gate: CHATGPT_TENNISWEBAI_STAGE0B_AUDIT_PASSED`
- `stage0b_release_gate: TENNISWEBAI_STAGE0B_ACCEPTED`

TennisWebAI now consumes the first approved real bundle and displays one rally, its timeline, court map, and metrics. Video remains local and temporary. Session persistence, managed upload, synchronization, and video overlays do not yet exist. The next stage is Session Library after its API contract is frozen and approved.

Stage 0C adds `/sessions`, `/sessions/new`, and `/sessions/[sessionId]` using the frozen Session API V1. The browser calculates SHA-256 in chunks, uploads directly through a temporary presigned URL, confirms storage, and reopens persisted media with a fresh URL. The Session Platform owns PostgreSQL and MinIO; TennisWebAI remains a static SPA with no backend. The Stage 0B viewer is preserved at `/viewer`.

The fail-closed audit patch preserves Playwright failures through `tee`, aligns `PUBLIC_MAX_VIDEO_BYTES` with the Core local default of `2000000000`, and retries only the failed upload operation without duplicating sessions or source videos. The server remains the final size authority.

Stage 0C is accepted:

- `stage0c_final_audit_gate: CHATGPT_TENNISWEBAI_STAGE0C_FINAL_AUDIT_PASSED`
- `stage0c_release_gate: TENNISWEBAI_STAGE0C_ACCEPTED`
- `managed_session_flow_gate: TENNISWEBAI_MANAGED_SESSION_FLOW_GATE_PASSED`

The accepted static Web release keeps presigned upload and temporary media URLs out of persistence, retrieves stored video automatically, loads media/runs/artifacts independently, and preserves the Stage 0B viewer when the platform is offline. PostgreSQL and MinIO belong to external Core. Evidence: 60 unit tests, 5 mocked Playwright tests, and 1 fail-closed live Playwright test; zero videos, secrets, Web backend, inference, GPU, cloud calls, or spend.

```sh
npm ci
npm run dev
npm run contract:verify
npm run session-api-contract:verify
npm run test:all
npm run build
npm run preview
```

The production output is a static SPA through `adapter-static`. See [architecture](docs/ARCHITECTURE.md), [bundle integration](docs/ANALYSIS_BUNDLE_INTEGRATION.md), and the [roadmap](docs/WEB_ROADMAP.md).
