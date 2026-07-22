# Stage 0B real single rally

Source: TennisAI Core tag `tennisai-stage1b-real-single-rally-v1.0.0`, commit `ad06b3bc77734c234012fd4990f17383ef0fc029`, gates `STAGE1B_RELEASE_AUDIT_PASSED` and `REAL_SINGLE_RALLY_INTEGRATION_GATE_PASSED`.

The fixture contains the transport bundle plus `rally_record.v1`, `event.v1`, `ball_track_point.v1`, `court_map.v1`, and `metrics.v1` data. It honestly reports partial session/rally analysis, unknown surface, one rally, 527 observations, ten events, approved 2D calibration, and external video. The UI shows real metrics, a data-only timeline without video synchronization, and a diagnostic map in 2746×1536 canonical image pixels. It is not competitive line calling or 3D validation.

The source video is not committed. Local attachment uses name and SHA-256 verification and never uploads or persists the file. Video synchronization, video overlays, and tactical patterns remain pending. There is no backend, database, authentication, inference, deployment, GPU call, or cloud spend.

Acceptance:

- `stage0b_human_gate: CHATGPT_TENNISWEBAI_STAGE0B_AUDIT_PASSED`
- `stage0b_release_gate: TENNISWEBAI_STAGE0B_ACCEPTED`

This release consumes the first approved real bundle and shows one rally, timeline, map, and metrics. Video remains local and temporary. Session persistence, managed upload, synchronization, and overlays over video do not yet exist. The next stage is Session Library, after the API is frozen and approved.
