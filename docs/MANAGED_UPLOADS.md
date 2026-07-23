# Managed uploads

The browser validates an MP4 or MOV, hashes it incrementally in a Web Worker, creates the session, requests a presigned upload, sends bytes directly to object storage with XHR progress, and confirms the exact `size_bytes`, `content_type`, and `sha256` through Session API V1.

TennisWebAI never receives the video through a server route. Presigned URLs, files, file handles, and full SHA values stay in memory only for the active operation and are not logged or persisted.
