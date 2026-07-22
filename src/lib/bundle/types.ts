export type BundleStatus = 'processing' | 'complete' | 'partial' | 'failed';
export type AnalysisStatus = 'not_analyzed' | 'partial' | 'complete' | 'failed';
export type ProcessingProfile = 'FAST' | 'STANDARD' | 'TACTICAL';

export interface BundleFileEntry {
	path: string;
	required: boolean;
	producer: string;
	consumer: string;
	media_type: string;
	schema_version: string;
	size_bytes: number;
	allow_empty_jsonl?: boolean;
}

export interface SourceVideoReference {
	display_name: string;
	sha256: string;
	format: 'mp4' | 'mov';
	size_bytes: number;
	storage: 'external' | 'embedded';
	uri?: string;
}

export interface AnalysisBundleManifestV1 {
	schema_version: 'analysis_bundle.v1';
	core_version: string;
	session_id: string;
	created_at: string;
	source_video: SourceVideoReference;
	processing_profile: ProcessingProfile;
	surface: string;
	files: Record<string, BundleFileEntry>;
	capabilities: string[];
	limitations: string[];
	checksums: Record<string, string>;
	status: BundleStatus;
	bundle_fingerprint?: string;
}

export interface SessionV1 {
	schema_version: 'session.v1';
	session_id: string;
	source_video: Pick<SourceVideoReference, 'display_name' | 'sha256'>;
	surface: string;
	processing_profile: ProcessingProfile;
	status: AnalysisStatus;
	capabilities: string[];
	limitations: string[];
}

export interface RalliesV1 {
	schema_version: 'rallies.v1';
	session_id: string;
	status: AnalysisStatus;
	rallies: RallyRecordV1[];
}

export interface RallyRecordV1 {
	schema_version: 'rally_record.v1';
	rally_id: string;
	session_id: string;
	index: number;
	start_time_seconds: number;
	end_time_seconds: number;
	duration_seconds: number;
	source_start_frame: number;
	source_end_frame: number;
	status: 'complete' | 'partial' | 'invalid';
	event_count: number;
	ball_observation_count: number;
	contact_count: number;
	bounce_count: number;
	player_count: number;
	confidence: number | null;
	limitations: string[];
}
export interface EventV1 {
	schema_version: 'event.v1';
	event_id: string;
	rally_id: string;
	event_type: 'contact' | 'bounce' | 'serve' | 'out' | 'unknown';
	timestamp_seconds: number;
	frame_id: number;
	player: 'near' | 'far' | 'unknown';
	pixel: { x: number; y: number } | null;
	court_position?: unknown;
	confidence: number | null;
	provenance: Record<string, unknown>;
	labels: Record<string, unknown>;
	limitations: string[];
}
export interface BallTrackPointV1 {
	schema_version: 'ball_track_point.v1';
	rally_id: string;
	frame_id: number;
	timestamp_seconds: number;
	pixel_x: number | null;
	pixel_y: number | null;
	confidence: number;
	source: 'raw' | 'smoothed' | 'interpolated';
	visible: boolean;
	warnings: string[];
}
export interface CourtMapV1 {
	schema_version: 'court_map.v1';
	session_id: string;
	coordinate_system: 'image_pixels';
	court_coordinate_system: 'court_meters';
	image_width: number;
	image_height: number;
	court_polygon: number[][];
	net_line: number[][] | null;
	homography_pixel_to_court: number[][] | null;
	zones: Record<string, unknown>;
	provenance: string;
	calibration_status: 'approved' | 'partial' | 'synthetic' | 'unknown' | 'missing';
	limitations: string[];
}
export interface MetricsV1 {
	schema_version: 'metrics.v1';
	session_id: string;
	rally_id: string;
	duration_seconds: number;
	ball_observations: number;
	contacts: number;
	bounces: number;
	near_player_contacts: number;
	far_player_contacts: number;
	unknown_player_contacts: number;
	data_quality: 'high' | 'medium' | 'low' | 'unknown';
	limitations: string[];
}
export interface ParsedJsonlResult<T> {
	records: T[];
	issues: BundleValidationIssue[];
}
export interface EventTrackAlignmentRecord {
	event_id: string;
	alignment_quality:
		'detected_exact' | 'interpolated_exact' | 'missing_exact' | 'nearest_detected' | 'invalid';
	track_pixel_x: number | null;
	track_pixel_y: number | null;
	track_observation_source: string;
	timestamp_delta_seconds: number;
}
export interface EventTrackAlignment {
	event_count: number;
	maximum_timestamp_delta_seconds: number;
	summary: Record<string, number>;
	events: EventTrackAlignmentRecord[];
}
export interface AlignmentReport {
	checks_executed: number;
	checks_passed: number;
	checks_partial: number;
	checks_failed: number;
	event_track_summary: Record<string, number>;
}
export interface ReferenceSource {
	provenance: string;
	canonical_width: number;
	canonical_height: number;
	rally_id: string;
	session_id: string;
	surface: string;
}
export interface FixtureSource {
	source_repository: string;
	source_tag: string;
	source_commit: string;
	source_path: string;
	bundle_fingerprint: string;
	bundle_files: string[];
	evidence_files: string[];
	source_video_storage: 'external';
	video_included: false;
	release_gates: string[];
	checksums: Record<string, string>;
}
export interface SingleRallyAnalysis {
	rally: RallyRecordV1;
	events: EventV1[];
	ballTrack: BallTrackPointV1[];
	courtMap: CourtMapV1;
	metrics: MetricsV1;
}
export interface SingleRallyEvidence {
	fixtureSource?: FixtureSource;
	referenceSource?: ReferenceSource;
	alignmentReport?: AlignmentReport;
	eventTrackAlignment?: EventTrackAlignment;
	reports: Record<string, unknown>;
	missing: string[];
}

export type BundleLoadState =
	| 'IDLE'
	| 'LOADING'
	| 'VALID'
	| 'INVALID_SCHEMA'
	| 'INVALID_CHECKSUM'
	| 'INVALID_FINGERPRINT'
	| 'INCONSISTENT_BUNDLE'
	| 'MISSING_FILE'
	| 'DUPLICATE_FILE_PATH'
	| 'UNSAFE_FILE_PATH'
	| 'SOURCE_VIDEO_NOT_ATTACHED'
	| 'LOAD_FAILED';

export type VideoAttachmentState =
	| 'NOT_ATTACHED'
	| 'HASHING'
	| 'MATCHED'
	| 'NAME_MISMATCH'
	| 'CHECKSUM_MISMATCH'
	| 'UNSUPPORTED_FORMAT'
	| 'ATTACHMENT_ERROR';

export interface BundleValidationIssue {
	code: string;
	message: string;
	file?: string;
	path?: string;
}

export interface BundleValidationResult {
	valid: boolean;
	state: BundleLoadState;
	issues: BundleValidationIssue[];
}

export interface LoadedBundle {
	manifest: AnalysisBundleManifestV1;
	session: SessionV1;
	rallies: RalliesV1;
	files: Map<string, Uint8Array>;
	validation: BundleValidationResult;
	provenance: 'included-fixture' | 'local-directory' | 'drag-and-drop';
	analysis?: SingleRallyAnalysis;
	evidence?: SingleRallyEvidence;
}

export interface OverlayCapability {
	id: string;
	label: string;
	requiredFile: string;
	dataAvailable: boolean;
	implemented: boolean;
	enabled: boolean;
}
