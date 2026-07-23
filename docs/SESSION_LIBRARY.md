# Session library

`/sessions` lists persisted Session Platform records with status, profile, surface, timestamps, source-video metadata, integrity, latest analysis run, and bundle fingerprint. Filters support status and creation order; opaque cursors provide next/previous navigation. Loading, offline, retry, and empty states remain explicit.

`UPLOADED` means the video is stored, not analyzed. Empty runs and artifacts never produce invented rallies, metrics, events, speed, spin, or patterns.

Media, analysis runs, and artifacts load independently. A runs or artifacts failure therefore cannot prevent a stored video from receiving its temporary media URL.

Stage 0C acceptance covers persistent session creation, automatic video reopening, offline-safe bundle viewing, and honest analysis state. Upload and download URLs remain memory-only.
