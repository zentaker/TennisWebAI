import { defineConfig } from '@playwright/test';

export default defineConfig({
	testDir: 'tests/live',
	use: { baseURL: 'http://localhost:5173' },
	reporter: [
		['html', { outputFolder: 'playwright-live-report', open: 'never' }],
		['json', { outputFile: 'live-playwright-report.json' }]
	],
	workers: 1
});
