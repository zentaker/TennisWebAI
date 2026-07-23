# Managed uploads

The browser validates an MP4 or MOV, hashes it incrementally in a Web Worker, creates the session, requests a presigned upload, sends bytes directly to object storage with XHR progress, and confirms the exact `size_bytes`, `content_type`, and `sha256` through Session API V1.

TennisWebAI never receives the video through a server route. Presigned URLs, files, file handles, and full SHA values stay in memory only for the active operation and are not logged or persisted.

The workflow states are `VALIDATING`, `HASHING`, `CREATING_SESSION`, `INITIATING_UPLOAD`, `UPLOADING_BYTES`, `COMPLETING_UPLOAD`, `VERIFYING_SESSION`, `COMPLETE`, `FAILED`, and `RECOVERY_UNAVAILABLE`. Retry resumes only the failed operation. The public Web limit defaults to exactly `2000000000` bytes; Session Platform remains authoritative and may return `413 VIDEO_SIZE_EXCEEDED` with a support request ID.

Accepted gate: `TENNISWEBAI_MANAGED_SESSION_FLOW_GATE_PASSED`. `UPLOADED` means the video is stored; it does not mean analysis completed. No analysis worker exists in Stage 0C.
