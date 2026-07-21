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
	rallies: unknown[];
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
}

export interface OverlayCapability {
	id: string;
	label: string;
	requiredFile: string;
	enabled: boolean;
}
