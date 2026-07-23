# Session API client

The frozen OpenAPI is copied unchanged from Core tag `tennisai-session-platform-v1.0.0`. `SessionApiClient` centralizes the public base URL, JSON headers, request IDs, fetch, timeout, response parsing, and the Core error envelope. Generated TypeScript is reproducible with `npm run session-api:types:verify`.

Configure `PUBLIC_SESSION_API_BASE_URL`; development alone defaults to `http://localhost:8000`. Components do not call the platform directly and the diagnostic banner never exposes credentials or signed URLs.
