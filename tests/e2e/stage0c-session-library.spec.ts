import { test, expect, type Page } from '@playwright/test';

const sessionId = '11111111-1111-4111-8111-111111111111';
const videoId = '22222222-2222-4222-8222-222222222222';
const now = '2026-07-22T17:00:00Z';

test('creates, uploads, persists, and reopens a session', async ({ page }) => {
	let created = false;
	const counters = {
		createSessionCalls: 0,
		initiateUploadCalls: 0,
		putCalls: 0,
		completeUploadCalls: 0,
		getSessionCalls: 0,
		mediaCalls: 0,
		uploadedBytes: 0
	};
	await mockSessionApi(
		page,
		() => created,
		(value) => (created = value),
		counters
	);
	await page.goto('/sessions');
	await expect(page.getByText('Session Platform conectada')).toBeVisible();
	await expect(page.getByText('Todavía no hay sesiones')).toBeVisible();
	await page.screenshot({ path: 'test-results/stage0c-session-library.png', fullPage: true });
	await page.getByRole('link', { name: 'Nueva sesión' }).first().click();
	await page.getByLabel('Título').fill('Entrenamiento persistente');
	await page.getByLabel('Video MP4 o MOV').setInputFiles({
		name: 'sample.mp4',
		mimeType: 'video/mp4',
		buffer: Buffer.from('temporary-upload-bytes')
	});
	await page.getByRole('button', { name: 'Preparar y subir' }).click();
	await expect(page).toHaveURL(new RegExp(`/sessions/${sessionId}$`), { timeout: 20_000 });
	await expect(page.getByRole('heading', { name: 'Video almacenado' })).toBeVisible();
	await expect(page.getByText('Integridad:')).toContainText('STORAGE_VERIFIED');
	await expect(page.getByText('No existen ejecuciones de análisis.')).toBeVisible();
	await expect(page.getByText('No existen artifacts de análisis.')).toBeVisible();
	await expect.poll(() => counters.uploadedBytes).toBeGreaterThan(0);
	await page.screenshot({ path: 'test-results/stage0c-session-detail.png', fullPage: true });
	const beforeReload = counters.mediaCalls;
	await page.reload();
	await expect.poll(() => counters.mediaCalls).toBeGreaterThan(beforeReload);
	await expect(page.getByText('sample.mp4')).toBeVisible();
	await page.getByRole('link', { name: 'Mis sesiones' }).click();
	await expect(page.getByText('Entrenamiento persistente')).toBeVisible();
	expect(counters).toMatchObject({
		createSessionCalls: 1,
		initiateUploadCalls: 1,
		putCalls: 1,
		completeUploadCalls: 1,
		getSessionCalls: 3
	});
	expect(counters.mediaCalls).toBeGreaterThanOrEqual(2);
	expect(counters.mediaCalls).toBeLessThanOrEqual(4);
});

test('keeps stored media visible when runs and artifacts fail', async ({ page }) => {
	const counters = {
		createSessionCalls: 0,
		initiateUploadCalls: 0,
		putCalls: 0,
		completeUploadCalls: 0,
		getSessionCalls: 0,
		mediaCalls: 0,
		uploadedBytes: 0
	};
	await mockSessionApi(
		page,
		() => true,
		() => undefined,
		counters,
		{ failRuns: true, failArtifacts: true }
	);
	await page.goto(`/sessions/${sessionId}`);
	await expect(page.locator('video')).toHaveCount(1);
	await expect(page.getByText('No se pudieron cargar las ejecuciones de análisis.')).toBeVisible();
	await expect(page.getByText('No se pudieron cargar los artifacts.')).toBeVisible();
	expect(counters.mediaCalls).toBeGreaterThanOrEqual(1);
	expect(counters.mediaCalls).toBeLessThanOrEqual(2);
});

test('shows an offline platform without blocking the Stage 0B viewer', async ({ page }) => {
	await page.route('http://localhost:8000/**', (route) => route.abort());
	await page.goto('/sessions');
	await expect(page.getByText(/Session Platform no disponible/)).toBeVisible();
	await page.screenshot({ path: 'test-results/stage0c-platform-offline.png', fullPage: true });
	await page.getByRole('link', { name: 'Visor de bundles' }).click();
	await expect(page.getByRole('button', { name: 'Cargar rally real aprobado' })).toBeVisible();
});

async function mockSessionApi(
	page: Page,
	isCreated: () => boolean,
	setCreated: (value: boolean) => void,
	counters: {
		createSessionCalls: number;
		initiateUploadCalls: number;
		putCalls: number;
		completeUploadCalls: number;
		getSessionCalls: number;
		mediaCalls: number;
		uploadedBytes: number;
	},
	options: { failRuns?: boolean; failArtifacts?: boolean } = {}
) {
	const session = () => ({
		id: sessionId,
		title: 'Entrenamiento persistente',
		status: 'UPLOADED',
		processing_profile: 'STANDARD',
		surface: 'unknown',
		created_at: now,
		updated_at: now,
		bundle_fingerprint: null,
		latest_analysis_run: null,
		video: {
			id: videoId,
			display_name: 'sample.mp4',
			content_type: 'video/mp4',
			size_bytes: 22,
			integrity_status: 'STORAGE_VERIFIED',
			sha256: 'a'.repeat(64)
		}
	});
	await page.route('http://localhost:8000/**', async (route) => {
		const request = route.request();
		const url = new URL(request.url());
		const path = url.pathname;
		if (path === '/healthz') return route.fulfill({ json: { status: 'ok' } });
		if (path === '/api/v1/sessions' && request.method() === 'GET')
			return route.fulfill({ json: { items: isCreated() ? [session()] : [], next_cursor: null } });
		if (path === '/api/v1/sessions' && request.method() === 'POST') {
			counters.createSessionCalls += 1;
			setCreated(true);
			return route.fulfill({ status: 201, json: { ...session(), status: 'DRAFT', video: null } });
		}
		if (path.endsWith('/uploads') && request.method() === 'POST') {
			counters.initiateUploadCalls += 1;
			return route.fulfill({
				status: 201,
				json: {
					video_id: videoId,
					object_key: 'private',
					upload_url: 'http://localhost:8000/mock-upload',
					method: 'PUT',
					required_headers: { 'Content-Type': 'video/mp4' },
					expires_at: '2099-01-01T00:00:00Z'
				}
			});
		}
		if (path === '/mock-upload' && request.method() === 'PUT') {
			counters.putCalls += 1;
			counters.uploadedBytes = request.postDataBuffer()?.byteLength ?? 0;
			return route.fulfill({ status: 200 });
		}
		if (path.endsWith('/complete')) {
			counters.completeUploadCalls += 1;
			return route.fulfill({
				json: { video_id: videoId, status: 'UPLOADED', integrity_status: 'STORAGE_VERIFIED' }
			});
		}
		if (path === `/api/v1/sessions/${sessionId}`) {
			counters.getSessionCalls += 1;
			return route.fulfill({ json: session() });
		}
		if (path.endsWith('/analysis-runs'))
			return options.failRuns
				? route.fulfill({
						status: 500,
						json: { error: { code: 'RUNS_FAILED', message: 'runs failed', request_id: 'runs' } }
					})
				: route.fulfill({ json: [] });
		if (path.endsWith('/artifacts'))
			return options.failArtifacts
				? route.fulfill({
						status: 500,
						json: {
							error: {
								code: 'ARTIFACTS_FAILED',
								message: 'artifacts failed',
								request_id: 'artifacts'
							}
						}
					})
				: route.fulfill({ json: [] });
		if (path.endsWith('/media')) {
			counters.mediaCalls += 1;
			return route.fulfill({
				json: {
					download_url: 'http://localhost:8000/mock-media',
					expires_at: '2099-01-01T00:00:00Z',
					content_type: 'video/mp4',
					size_bytes: 22,
					integrity_status: 'STORAGE_VERIFIED',
					sha256: 'a'.repeat(64)
				}
			});
		}
		if (path === '/mock-media')
			return route.fulfill({ status: 200, contentType: 'video/mp4', body: '' });
		return route.fulfill({
			status: 404,
			json: { error: { code: 'NOT_FOUND', message: 'not found', request_id: 'mock' } }
		});
	});
}
