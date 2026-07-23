import { test, expect } from '@playwright/test';

test('persists a real session and reissues public localhost media', async ({ page }) => {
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
	await page.getByText('Stage 0C live contract').click();
	await page.reload();
	await expect(page.getByText('contract-bytes.mp4')).toBeVisible();
	const mediaHostIsPublicLocalhost = await page.locator('video').evaluate((video) => {
		const host = new URL((video as HTMLVideoElement).src).hostname;
		return host === 'localhost' && !host.includes('minio');
	});
	expect(mediaHostIsPublicLocalhost).toBe(true);
});
