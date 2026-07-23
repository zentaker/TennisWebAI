import { env } from '$env/dynamic/public';
import { dev } from '$app/environment';
import { SessionApiError } from './errors';
import type {
	AnalysisRun,
	Artifact,
	MediaResponse,
	Session,
	SessionCreate,
	SessionFilters,
	SessionPage,
	UploadComplete,
	UploadCompleteResponse,
	UploadInitiate,
	UploadResponse
} from './types';

export const resolveSessionApiBaseUrl = (
	configured = env.PUBLIC_SESSION_API_BASE_URL,
	isDevelopment = dev
): string => {
	if (configured) return configured.replace(/\/$/, '');
	return isDevelopment ? 'http://localhost:8000' : '';
};

type RequestOptions = {
	method?: 'GET' | 'POST';
	body?: unknown;
	signal?: AbortSignal;
};

const readResponse = async <T>(response: Response, requestId: string): Promise<T> => {
	const payload: unknown = await response.json().catch(() => null);
	if (!response.ok) {
		const envelope = payload as {
			error?: {
				code?: string;
				message?: string;
				details?: Record<string, unknown>;
				request_id?: string;
			};
		};
		throw new SessionApiError(
			response.status,
			envelope?.error?.code ?? 'SESSION_API_ERROR',
			envelope?.error?.message ?? 'Session Platform request failed',
			envelope?.error?.details ?? {},
			envelope?.error?.request_id ?? response.headers.get('x-request-id') ?? requestId
		);
	}
	return payload as T;
};

export class SessionApiClient {
	readonly baseUrl: string;

	constructor(
		baseUrl = resolveSessionApiBaseUrl(),
		private readonly fetcher: typeof fetch = fetch,
		private readonly timeoutMs = 12_000
	) {
		this.baseUrl = baseUrl;
	}

	private async request<T>(path: string, options: RequestOptions = {}): Promise<T> {
		if (!this.baseUrl) {
			throw new SessionApiError(
				0,
				'SESSION_API_NOT_CONFIGURED',
				'Session Platform is not configured'
			);
		}
		const controller = new AbortController();
		const timeout = setTimeout(() => controller.abort(), this.timeoutMs);
		const requestId = crypto.randomUUID();
		const onAbort = () => controller.abort();
		options.signal?.addEventListener('abort', onAbort, { once: true });
		try {
			const response = await this.fetcher(`${this.baseUrl}${path}`, {
				method: options.method ?? 'GET',
				headers: {
					'Content-Type': 'application/json',
					'X-Request-ID': requestId
				},
				body: options.body === undefined ? undefined : JSON.stringify(options.body),
				signal: controller.signal
			});
			return await readResponse<T>(response, requestId);
		} catch (error) {
			if (error instanceof SessionApiError) throw error;
			const code = controller.signal.aborted ? 'SESSION_API_TIMEOUT' : 'SESSION_API_OFFLINE';
			throw new SessionApiError(0, code, 'Session Platform is unavailable', {}, requestId);
		} finally {
			clearTimeout(timeout);
			options.signal?.removeEventListener('abort', onAbort);
		}
	}

	health(signal?: AbortSignal) {
		return this.request<Record<string, string>>('/healthz', { signal });
	}

	createSession(input: SessionCreate) {
		return this.request<Session>('/api/v1/sessions', { method: 'POST', body: input });
	}

	listSessions(filters: SessionFilters) {
		const query = new URLSearchParams({ limit: String(filters.limit), order: filters.order });
		if (filters.cursor) query.set('cursor', filters.cursor);
		if (filters.status) query.set('status', filters.status);
		return this.request<SessionPage>(`/api/v1/sessions?${query}`);
	}

	getSession(sessionId: string) {
		return this.request<Session>(`/api/v1/sessions/${encodeURIComponent(sessionId)}`);
	}

	initiateVideoUpload(sessionId: string, input: UploadInitiate) {
		return this.request<UploadResponse>(
			`/api/v1/sessions/${encodeURIComponent(sessionId)}/uploads`,
			{
				method: 'POST',
				body: input
			}
		);
	}

	completeVideoUpload(sessionId: string, videoId: string, input: UploadComplete) {
		return this.request<UploadCompleteResponse>(
			`/api/v1/sessions/${encodeURIComponent(sessionId)}/uploads/${encodeURIComponent(videoId)}/complete`,
			{ method: 'POST', body: input }
		);
	}

	getSessionMedia(sessionId: string) {
		return this.request<MediaResponse>(`/api/v1/sessions/${encodeURIComponent(sessionId)}/media`);
	}

	listAnalysisRuns(sessionId: string) {
		return this.request<AnalysisRun[]>(
			`/api/v1/sessions/${encodeURIComponent(sessionId)}/analysis-runs`
		);
	}

	listArtifacts(sessionId: string) {
		return this.request<Artifact[]>(`/api/v1/sessions/${encodeURIComponent(sessionId)}/artifacts`);
	}
}

export const sessionApi = new SessionApiClient();
