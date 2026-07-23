import { test, expect } from '@playwright/test';
test('renders the honest Stage 0A viewer evidence', async ({ page }) => {
	await page.goto('/viewer');
	await page.getByRole('button', { name: 'Cargar fixture contractual vacía' }).click();
	await expect(page.getByText('Bundle VALID')).toBeVisible();
	await expect(page.getByTestId('packaging-status')).toHaveText('complete');
	await expect(page.getByTestId('session-status')).toHaveText('not_analyzed');
	await expect(page.getByTestId('rallies-count')).toHaveText('0');
	await expect(page.getByText('El video fuente es externo y no está adjunto.')).toBeVisible();
	for (const control of await page.locator('input[type=checkbox]').all())
		await expect(control).toBeDisabled();
	await expect(page.getByText('court_map.json no disponible.')).toBeVisible();
	await expect(page.getByText('events.jsonl no disponible.')).toBeVisible();
	await page.screenshot({ path: 'test-results/stage0a-viewer.png', fullPage: true });
});
