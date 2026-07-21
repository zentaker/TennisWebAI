import { defineConfig } from 'vitest/config';
import { sveltekit } from '@sveltejs/kit/vite';

export default defineConfig({
	plugins: [sveltekit()],
	test: {
		expect: { requireAssertions: true },
		projects: [
			{
				extends: './vite.config.ts',
				test: {
					name: 'unit',
					environment: 'jsdom',
					setupFiles: ['./src/test-setup.ts'],
					include: ['src/**/*.{test,spec}.{js,ts}']
				}
			}
		]
	}
});
