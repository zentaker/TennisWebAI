# Upload recovery limitation

Session API V1 has no cancel-upload, delete-session, replace-source-video, or reissue-presigned-upload operation. A failed PUT may be retried only while its original URL remains valid in browser memory.

After reload, expiry, or loss of that in-memory URL, the UI reports `UPLOAD_RECOVERY_NOT_AVAILABLE_IN_SESSION_API_V1`. It does not create a second source video or promise rollback. Recovery requires a later frozen API version.

Before expiry, PUT retry reuses the same in-memory URL. Completion retry never repeats PUT, verification retry never repeats completion, and initiate retry reuses the existing session. Once a session ID exists, the general create action is disabled.

This limitation remains after Stage 0C acceptance: Session API V1 cannot renew or cancel an abandoned upload, so the Web client does not invent recovery endpoints or silently create a replacement source.
