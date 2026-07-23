import { test, expect } from '@playwright/test';
test('renders the approved real rally without video frames', async ({ page }) => {
	await page.goto('/viewer');
	await page.getByRole('button', { name: 'Cargar rally real aprobado' }).click();
	await expect(page.getByText('Bundle VALID')).toBeVisible();
	await expect(
		page.getByText('1c0bd683ea349b682be852d02fe7917bea181d8daad42aa97737578d8ceb8009')
	).toBeVisible();
	await expect(page.getByText('rally_001').first()).toBeVisible();
	await expect(page.getByText('527', { exact: true }).first()).toBeVisible();
	await expect(page.locator('[data-testid=timeline-event]')).toHaveCount(10);
	await expect(page.getByTestId('diagnostic-court-map')).toBeVisible();
	await expect(
		page.getByText('Mapa diagnóstico en píxeles canónicos; no es line calling competitivo.')
	).toBeVisible();
	await page.getByRole('button', { name: 'Metrics' }).click();
	await expect(page.getByText('383', { exact: true })).toBeVisible();
	await expect(page.getByText('19', { exact: true })).toBeVisible();
	await expect(page.getByText('125', { exact: true })).toBeVisible();
	await page.getByRole('button', { name: 'Data quality' }).click();
	await expect(page.getByText('partial / partial')).toBeVisible();
	await expect(page.locator('.quality dd').filter({ hasText: /^unknown$/ })).toBeVisible();
	await expect(page.getByText('El video fuente es externo y no está adjunto.')).toBeVisible();
	for (const control of await page.locator('input[type=checkbox]').all())
		await expect(control).toBeDisabled();
	const event = page.locator('[data-testid=timeline-event]').nth(2);
	await event.click();
	await expect(event).toHaveClass(/selected/);
	await page.screenshot({ path: 'test-results/stage0b-real-rally.png', fullPage: true });
});
