# Local file security

Selected bundle and video files are read only in the browser. They are not uploaded, persisted to IndexedDB, or sent to an API. Bundle-relative paths are normalized without flattening nested files; duplicates, traversal, absolute paths, drive letters, and unsafe segments are rejected. Declared `size_bytes` and SHA-256 values are verified.

Video playback uses a temporary object URL only after name and SHA-256 verification. Every new selection revokes the previous URL immediately, a selection token prevents stale hashes from winning, and destruction revokes the current URL.

The approved real fixture contains no video. Users may attach the matching source locally; it is neither uploaded nor included in screenshots or CI artifacts. Stage 0B does not synchronize it with events.

Stage 0C managed uploads are a separate, explicit flow. Only file name, size, MIME, and SHA metadata go to Session API V1; bytes go directly to the presigned storage endpoint. Upload/download URLs are memory-only, never logged or persisted, and refreshed once after media authorization failure. This does not change the local-only Stage 0B attachment behavior.
