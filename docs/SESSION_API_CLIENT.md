# Session API client

The frozen OpenAPI is copied unchanged from Core tag `tennisai-session-platform-v1.0.0`. `SessionApiClient` centralizes the public base URL, JSON headers, request IDs, fetch, timeout, response parsing, and the Core error envelope. Generated TypeScript is reproducible with `npm run session-api:types:verify`.

Configure `PUBLIC_SESSION_API_BASE_URL`; development alone defaults to `http://localhost:8000`. Components do not call the platform directly and the diagnostic banner never exposes credentials or signed URLs.

Configure `PUBLIC_MAX_VIDEO_BYTES` as a positive integer. Its local default is `2000000000`, matching the published Core default, but API V1 has no capabilities endpoint; a differently configured server can still return `413 VIDEO_SIZE_EXCEEDED` after local validation. Typed errors preserve code and request ID while removing URLs, paths, hashes, stacks, and credentials from UI output.

The copied OpenAPI and generated TypeScript remain frozen and reproducible. Session API V1 does not offer renewal or cancellation of abandoned uploads, nor analysis-job operations.
