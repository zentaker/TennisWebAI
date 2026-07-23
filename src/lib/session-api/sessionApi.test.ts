import { describe, expect, it, vi } from 'vitest';

vi.mock('$env/dynamic/public', () => ({ env: {} }));
vi.mock('$app/environment', () => ({ dev: true }));

import { SessionApiClient, resolveSessionApiBaseUrl } from './client';
import { SessionApiError } from './errors';
import { MEDIA_SESSION_STATUSES, SESSION_STATUS_LABELS } from './types';

const jsonResponse = (body: unknown, status = 200, headers: Record<string, string> = {}) =>
	new Response(JSON.stringify(body), {
		status,
		headers: { 'Content-Type': 'application/json', ...headers }
	});

describe('Session API client', () => {
	it('resolves configured, development, and production base URLs', () => {
		expect(resolveSessionApiBaseUrl('https://sessions.example/', false)).toBe(
			'https://sessions.example'
		);
		expect(resolveSessionApiBaseUrl('', true)).toBe('http://localhost:8000');
		expect(resolveSessionApiBaseUrl('', false)).toBe('');
	});

	it('sends typed session operations with a request ID', async () => {
		const fetcher = vi.fn<(input: RequestInfo | URL, init?: RequestInit) => Promise<Response>>(
			async () => jsonResponse({ items: [], next_cursor: null })
		);
		const client = new SessionApiClient('http://platform.test', fetcher as unknown as typeof fetch);
		await expect(client.listSessions({ limit: 12, order: 'newest' })).resolves.toEqual({
			items: [],
			next_cursor: null
		});
		const [url, init] = fetcher.mock.calls[0];
		expect(url).toContain('/api/v1/sessions?limit=12&order=newest');
		expect(init?.headers).toMatchObject({ 'Content-Type': 'application/json' });
		expect((init?.headers as Record<string, string>)['X-Request-ID']).toMatch(/^[0-9a-f-]+$/);
	});

	it('preserves the Core error envelope and request ID', async () => {
		const fetcher = vi.fn<(input: RequestInfo | URL, init?: RequestInit) => Promise<Response>>(
			async () =>
				jsonResponse(
					{
						error: {
							code: 'SESSION_NOT_FOUND',
							message: 'missing',
							details: { id: 'x' },
							request_id: 'req-7'
						}
					},
					404
				)
		);
		const client = new SessionApiClient('http://platform.test', fetcher as unknown as typeof fetch);
		const failure = await client.getSession('x').catch((error: unknown) => error);
		expect(failure).toBeInstanceOf(SessionApiError);
		expect(failure).toMatchObject({ status: 404, code: 'SESSION_NOT_FOUND', requestId: 'req-7' });
	});

	it('maps every session status honestly and only reopens compatible media', () => {
		expect(SESSION_STATUS_LABELS.UPLOADED).toBe('Video almacenado');
		expect(SESSION_STATUS_LABELS.COMPLETE).toBe('Análisis completo');
		expect(Object.keys(SESSION_STATUS_LABELS)).toHaveLength(9);
		expect(MEDIA_SESSION_STATUSES.has('UPLOADED')).toBe(true);
		expect(MEDIA_SESSION_STATUSES.has('DRAFT')).toBe(false);
	});
});
