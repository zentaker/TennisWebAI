import type {
	AnalysisBundleManifestV1,
	BallTrackPointV1,
	BundleValidationIssue,
	CourtMapV1,
	EventV1,
	MetricsV1,
	RallyRecordV1,
	SessionV1
} from './types';
export function validateSingleRally(
	manifest: AnalysisBundleManifestV1,
	session: SessionV1,
	rallies: RallyRecordV1[],
	events: EventV1[],
	track: BallTrackPointV1[],
	court: CourtMapV1,
	metrics: MetricsV1
) {
	const issues: BundleValidationIssue[] = [];
	const add = (ok: boolean, code: string, message: string) => {
		if (!ok) issues.push({ code, message });
	};
	const rally = rallies[0];
	add(rallies.length === 1, 'SINGLE_RALLY_COUNT', 'Exactly one rally is required');
	if (!rally) return issues;
	add(rally.session_id === manifest.session_id, 'RALLY_SESSION_ID', 'Rally session mismatch');
	add(
		rally.start_time_seconds < rally.end_time_seconds,
		'RALLY_INTERVAL',
		'Invalid rally interval'
	);
	add(
		events.every((e) => e.rally_id === rally.rally_id),
		'EVENT_RALLY_ID',
		'Event rally mismatch'
	);
	add(
		track.every((p) => p.rally_id === rally.rally_id),
		'TRACK_RALLY_ID',
		'Track rally mismatch'
	);
	add(
		metrics.session_id === manifest.session_id && metrics.rally_id === rally.rally_id,
		'METRICS_IDS',
		'Metrics identity mismatch'
	);
	add(
		events.every(
			(e) =>
				e.timestamp_seconds >= rally.start_time_seconds &&
				e.timestamp_seconds <= rally.end_time_seconds
		),
		'EVENT_RANGE',
		'Event outside rally'
	);
	add(
		track.every(
			(p) =>
				p.timestamp_seconds >= rally.start_time_seconds &&
				p.timestamp_seconds <= rally.end_time_seconds
		),
		'TRACK_RANGE',
		'Track outside rally'
	);
	add(
		events.every(
			(e, i) =>
				i === 0 ||
				(e.frame_id >= events[i - 1].frame_id &&
					e.timestamp_seconds >= events[i - 1].timestamp_seconds)
		),
		'EVENT_ORDER',
		'Events not ordered'
	);
	add(
		track.every(
			(p, i) =>
				i === 0 ||
				(p.frame_id >= track[i - 1].frame_id &&
					p.timestamp_seconds >= track[i - 1].timestamp_seconds)
		),
		'TRACK_ORDER',
		'Track not ordered'
	);
	add(
		new Set(events.map((e) => e.event_id)).size === events.length,
		'DUPLICATE_EVENT_ID',
		'Duplicate event ID'
	);
	add(
		track.every(
			(p) =>
				!p.visible ||
				(Number.isFinite(p.pixel_x) &&
					Number.isFinite(p.pixel_y) &&
					p.pixel_x !== null &&
					p.pixel_y !== null &&
					p.pixel_x >= 0 &&
					p.pixel_x <= 2746 &&
					p.pixel_y >= 0 &&
					p.pixel_y <= 1536)
		),
		'TRACK_BOUNDS',
		'Visible coordinates outside bounds'
	);
	const contacts = events.filter((e) => e.event_type === 'contact').length,
		bounces = events.filter((e) => e.event_type === 'bounce').length,
		serves = events.filter((e) => e.event_type === 'serve').length;
	add(track.length === 527, 'TRACK_COUNT', 'Expected 527 observations');
	add(events.length === 10, 'EVENT_COUNT', 'Expected 10 events');
	add(
		contacts === 4 && bounces === 5 && serves === 1,
		'EVENT_TYPE_COUNTS',
		'Unexpected event counts'
	);
	add(
		rally.event_count === events.length &&
			rally.ball_observation_count === track.length &&
			rally.contact_count === contacts &&
			rally.bounce_count === bounces,
		'RALLY_COUNTS',
		'Rally counts inconsistent'
	);
	add(
		metrics.ball_observations === track.length &&
			metrics.contacts === contacts &&
			metrics.bounces === bounces,
		'METRICS_COUNTS',
		'Metrics counts inconsistent'
	);
	add(
		court.image_width === 2746 &&
			court.image_height === 1536 &&
			court.calibration_status === 'approved',
		'COURT_CONTRACT',
		'Court calibration mismatch'
	);
	add(
		manifest.surface === 'unknown' &&
			session.status === 'partial' &&
			rally.status === 'partial' &&
			manifest.source_video.storage === 'external',
		'STAGE0B_STATUS',
		'Stage 0B status mismatch'
	);
	add(
		!JSON.stringify({ manifest, session, rally, events, track, court, metrics })
			.toLowerCase()
			.includes('synthetic'),
		'SYNTHETIC_MARK',
		'Synthetic mark forbidden'
	);
	return issues;
}
