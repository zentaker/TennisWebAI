# Stage 0C session library

Stage 0C consumes the frozen Session API V1 from Core tag `tennisai-session-platform-v1.0.0` (`b3703003fe2aa23f8703097b0dc155c7825f5363`). The OpenAPI SHA-256 is `1747670500014598e6d18f5130e8c7f341323f4fe15f96559d9c5da0550f346b`; gate: `SESSION_PLATFORM_API_V1_FROZEN`.

The static Svelte 5 SPA provides a persistent session library, direct managed browser uploads, honest health/offline behavior, automatic temporary media reopening, and runs/artifacts panels. PostgreSQL, MinIO, and FastAPI remain in Core; no backend, worker, analysis, inference, or deployment was added to Web. The Stage 0B bundle viewer remains available at `/viewer`.

Gates and patch state:

- `TENNISWEBAI_STAGE0C_ARCHITECTURE_ACCEPTED`
- `TENNISWEBAI_STAGE0C_UI_ACCEPTED`
- `TENNISWEBAI_STAGE0C_FALSE_POSITIVE_CI_PATCH_IMPLEMENTED`
- `TENNISWEBAI_STAGE0C_UPLOAD_RETRY_PATCH_IMPLEMENTED`

The live job is fail-closed under `pipefail`; evidence is derived from Vitest, Playwright, live summaries, contract metadata, and static repository checks rather than hardcoded claims.

Final acceptance:

- `stage0c_final_audit_gate: CHATGPT_TENNISWEBAI_STAGE0C_FINAL_AUDIT_PASSED`
- `stage0c_release_gate: TENNISWEBAI_STAGE0C_ACCEPTED`
- `managed_session_flow_gate: TENNISWEBAI_MANAGED_SESSION_FLOW_GATE_PASSED`

Validated evidence: 60 unit tests, 5 mocked Playwright tests, 1 live Playwright test, and a fail-closed live contract. The accepted release contains zero videos, secrets, Web backend, inference, GPU/cloud calls, or spend.
