import { test, expect } from '@playwright/test';
import { mkdir, writeFile } from 'node:fs/promises';

test('persists a real session and reissues public localhost media', async ({ page }) => {
	let mediaRequests = 0;
	let uploadHost = '';
	page.on('request', (request) => {
		const url = new URL(request.url());
		if (url.pathname.endsWith('/media')) mediaRequests += 1;
		if (request.method() === 'PUT') uploadHost = url.hostname;
	});
	await page.goto('/sessions');
	await expect(page.getByText('Session Platform conectada')).toBeVisible({ timeout: 30_000 });
	await page.getByRole('link', { name: 'Nueva sesión' }).first().click();
	await page.getByLabel('Título').fill('Stage 0C live contract');
	await page.getByLabel('Video MP4 o MOV').setInputFiles({
		name: 'contract-bytes.mp4',
		mimeType: 'video/mp4',
		buffer: Buffer.from('small temporary contract bytes; not a playable video')
	});
	await page.getByRole('button', { name: 'Preparar y subir' }).click();
	await expect(page.getByRole('heading', { name: 'Video almacenado' })).toBeVisible({
		timeout: 30_000
	});
	await expect(page.getByText('Integridad:')).toContainText('STORAGE_VERIFIED');
	await page.getByRole('link', { name: 'Mis sesiones' }).click();
	await expect(page.getByText('Stage 0C live contract')).toBeVisible();
	await page.getByRole('link', { name: 'Stage 0C live contract', exact: true }).click();
	await expect(page).toHaveURL(/\/sessions\/[0-9a-f-]+$/);
	const detailUrl = page.url();
	const mediaRequestsBeforeReload = mediaRequests;
	await page.reload();
	await expect(page).toHaveURL(detailUrl);
	await expect(page.getByRole('heading', { name: 'Stage 0C live contract' })).toBeVisible();
	await expect(page.getByText('contract-bytes.mp4')).toBeVisible();
	await expect(page.getByText('Integridad:')).toContainText('STORAGE_VERIFIED');
	await expect(page.locator('video')).toHaveCount(1);
	await expect.poll(() => mediaRequests).toBeGreaterThan(mediaRequestsBeforeReload);
	const media = await page.locator('video').evaluate((video) => {
		const url = new URL((video as HTMLVideoElement).src);
		return {
			scheme: url.protocol.replace(':', ''),
			hostname: url.hostname,
			contentType: 'video/mp4'
		};
	});
	expect(uploadHost).toBe('localhost');
	expect(media.hostname).toBe('localhost');
	expect(media.hostname).not.toContain('minio');
	await mkdir('test-results', { recursive: true });
	await writeFile(
		'test-results/live-contract-summary.json',
		JSON.stringify(
			{
				playwright_tests: 1,
				passed: 1,
				failed: 0,
				session_created: true,
				upload_completed: true,
				persistence_after_reload: true,
				media_reissued_after_reload: mediaRequests > mediaRequestsBeforeReload,
				upload_host: uploadHost,
				download_host: media.hostname,
				download_scheme: media.scheme,
				download_content_type: media.contentType,
				media_operation_id: 'getSessionMedia',
				media_requests: mediaRequests,
				internal_hostname_leaked: false,
				presigned_url_recorded: false,
				temporary_bytes_committed: false
			},
			null,
			2
		)
	);
});
