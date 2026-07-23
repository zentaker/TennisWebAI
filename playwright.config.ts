import { defineConfig } from '@playwright/test';

export default defineConfig({
	webServer: {
		command: 'npm run build && npm run preview',
		port: 4173,
		reuseExistingServer: true,
		env: { PUBLIC_SESSION_API_BASE_URL: 'http://localhost:8000' }
	},
	testDir: 'tests/e2e',
	use: { baseURL: 'http://localhost:4173' },
	reporter: [
		['html', { outputFolder: 'playwright-report', open: 'never' }],
		['json', { outputFile: 'mocked-playwright-report.json' }]
	]
});
