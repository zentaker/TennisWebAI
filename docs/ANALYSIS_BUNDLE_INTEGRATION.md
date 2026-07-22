# Analysis Bundle integration

The consumer loads the included fixture, directory inputs (`webkitdirectory` with multi-file fallback), or dropped files. Ajv 2020 validates manifest, session, and rallies. Web Crypto verifies declared file sizes and hashes. Fingerprints use an explicit canonical JSON serializer compatible with Python `sort_keys=True`, compact separators, `ensure_ascii=True`, and the final newline used by Core. Fixed cross-language vectors cover Unicode, astral characters, and nested key insertion order. Consistency checks compare session ID, profile, surface, source identity, and rallies session ID.

Directory loading removes only the selected root and preserves all remaining bundle-relative path segments. Normalized duplicates, absolute paths, drive letters, traversal, and unsafe segments are rejected instead of overwritten.

Schemas are immutable and checked by `npm run contract:verify`. The included fixture is provenance-pinned in `FIXTURE_SOURCE.json`.

The approved real fixture is additionally checked by `npm run single-rally-contract:verify` and `npm run fixture:verify`. Its `events.v1` collection maps to `event.v1` records and `ball_track.v1` maps to `ball_track_point.v1`. Malformed, empty, unsupported, or invalid JSONL records are reported with line numbers; no records are silently discarded.
