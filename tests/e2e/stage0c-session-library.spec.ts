import { test, expect, type Page } from '@playwright/test';

const sessionId = '11111111-1111-4111-8111-111111111111';
const videoId = '22222222-2222-4222-8222-222222222222';
const now = '2026-07-22T17:00:00Z';

test('creates, uploads, persists, and reopens a session', async ({ page }) => {
	let created = false;
	let uploadedBytes = 0;
	let mediaRequests = 0;
	await mockSessionApi(
		page,
		() => created,
		(value) => (created = value),
		(size) => (uploadedBytes = size),
		() => (mediaRequests += 1)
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
	await expect.poll(() => uploadedBytes).toBeGreaterThan(0);
	await page.screenshot({ path: 'test-results/stage0c-session-detail.png', fullPage: true });
	const beforeReload = mediaRequests;
	await page.reload();
	await expect.poll(() => mediaRequests).toBeGreaterThan(beforeReload);
	await expect(page.getByText('sample.mp4')).toBeVisible();
	await page.getByRole('link', { name: 'Mis sesiones' }).click();
	await expect(page.getByText('Entrenamiento persistente')).toBeVisible();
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
	setUploadedBytes: (size: number) => void,
	countMedia: () => void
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
			setCreated(true);
			return route.fulfill({ status: 201, json: { ...session(), status: 'DRAFT', video: null } });
		}
		if (path.endsWith('/uploads') && request.method() === 'POST')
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
		if (path === '/mock-upload' && request.method() === 'PUT') {
			setUploadedBytes(request.postDataBuffer()?.byteLength ?? 0);
			return route.fulfill({ status: 200 });
		}
		if (path.endsWith('/complete'))
			return route.fulfill({
				json: { video_id: videoId, status: 'UPLOADED', integrity_status: 'STORAGE_VERIFIED' }
			});
		if (path === `/api/v1/sessions/${sessionId}`) return route.fulfill({ json: session() });
		if (path.endsWith('/analysis-runs')) return route.fulfill({ json: [] });
		if (path.endsWith('/artifacts')) return route.fulfill({ json: [] });
		if (path.endsWith('/media')) {
			countMedia();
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
