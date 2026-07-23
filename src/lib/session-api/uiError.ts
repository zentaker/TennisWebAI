import { SessionApiError } from './errors';
import type { UploadOperation } from './uploadMachine.svelte';

export type SessionUiError = {
	code: string;
	message: string;
	requestId?: string;
	retryOperation?: UploadOperation;
};

const messages: Record<string, string> = {
	SESSION_API_OFFLINE: 'Session Platform no está disponible.',
	SESSION_API_TIMEOUT: 'Session Platform tardó demasiado en responder.',
	VIDEO_SIZE_EXCEEDED: 'El video supera el límite aceptado por Session Platform.',
	STORAGE_SIGNING_FAILED: 'No fue posible preparar el almacenamiento temporal.',
	SOURCE_VIDEO_ALREADY_EXISTS: 'La sesión ya tiene un video fuente.',
	UPLOAD_METADATA_MISMATCH: 'Los metadatos del upload no coinciden.',
	UPLOAD_SHA_MISMATCH: 'La integridad declarada no coincide con el objeto almacenado.',
	STORAGE_OBJECT_MISSING: 'El objeto almacenado no está disponible.',
	STORAGE_OBJECT_MISMATCH: 'El objeto almacenado no coincide con la confirmación.',
	UPLOAD_RECOVERY_NOT_AVAILABLE_IN_SESSION_API_V1:
		'La sesión conserva su registro, pero Session API V1 todavía no permite renovar o cancelar este upload.'
};

export const toSessionUiError = (
	error: unknown,
	retryOperation?: UploadOperation
): SessionUiError => {
	if (error instanceof SessionApiError) {
		return {
			code: error.code,
			message: messages[error.code] ?? error.message,
			requestId: error.requestId || undefined,
			retryOperation
		};
	}
	const code = error instanceof Error ? error.message : 'SESSION_WORKFLOW_FAILED';
	return {
		code,
		message: messages[code] ?? 'No se pudo completar esta operación.',
		retryOperation
	};
};
