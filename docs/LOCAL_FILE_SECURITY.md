# Local file security

Selected bundle and video files are read only in the browser. They are not uploaded, persisted to IndexedDB, or sent to an API. Video playback uses a temporary object URL after name and SHA-256 verification; the URL is revoked when replaced or the component is destroyed.
