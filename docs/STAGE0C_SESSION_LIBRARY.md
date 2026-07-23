# Stage 0C session library

Stage 0C consumes the frozen Session API V1 from Core tag `tennisai-session-platform-v1.0.0` (`b3703003fe2aa23f8703097b0dc155c7825f5363`). The OpenAPI SHA-256 is `1747670500014598e6d18f5130e8c7f341323f4fe15f96559d9c5da0550f346b`; gate: `SESSION_PLATFORM_API_V1_FROZEN`.

The static Svelte 5 SPA provides a persistent session library, direct managed browser uploads, honest health/offline behavior, automatic temporary media reopening, and runs/artifacts panels. PostgreSQL, MinIO, and FastAPI remain in Core; no backend, worker, analysis, inference, or deployment was added to Web. The Stage 0B bundle viewer remains available at `/viewer`.

State: `TENNISWEBAI_STAGE0C_SESSION_LIBRARY_READY_FOR_REVIEW`.

Pending gate: `CHATGPT_TENNISWEBAI_STAGE0C_AUDIT`.
