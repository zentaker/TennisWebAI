import type { components } from './generated';

export type Session = components['schemas']['SessionResponse'];
export type SessionPage = components['schemas']['SessionPage'];
export type SessionCreate = components['schemas']['SessionCreate'];
export type SessionStatus = components['schemas']['SessionStatus'];
export type ProcessingProfile = components['schemas']['ProcessingProfile'];
export type Surface = components['schemas']['Surface'];
export type UploadInitiate = components['schemas']['UploadInitiate'];
export type UploadResponse = components['schemas']['UploadResponse'];
export type UploadComplete = components['schemas']['UploadComplete'];
export type UploadCompleteResponse = components['schemas']['UploadCompleteResponse'];
export type MediaResponse = components['schemas']['MediaResponse'];
export type AnalysisRun = components['schemas']['AnalysisRunResponse'];
export type Artifact = components['schemas']['ArtifactResponse'];
export type VideoContentType = components['schemas']['VideoContentType'];
export type SessionFilters = {
	limit: number;
	cursor?: string;
	status?: SessionStatus;
	order: 'newest' | 'oldest';
};

export const SESSION_STATUS_LABELS: Record<SessionStatus, string> = {
	DRAFT: 'Borrador',
	AWAITING_UPLOAD: 'Esperando video',
	UPLOADING: 'Subiendo video',
	UPLOADED: 'Video almacenado',
	QUEUED: 'En cola',
	PROCESSING: 'Analizando',
	COMPLETE: 'Análisis completo',
	PARTIAL: 'Análisis parcial',
	FAILED: 'Error'
};

export const MEDIA_SESSION_STATUSES = new Set<SessionStatus>([
	'UPLOADED',
	'QUEUED',
	'PROCESSING',
	'COMPLETE',
	'PARTIAL'
]);
