import type { MediaResponse } from './types';

export class SessionMediaState {
	media = $state<MediaResponse | null>(null);
	loading = $state(false);
	error = $state('');
	private refreshed = false;

	async load(loader: () => Promise<MediaResponse>) {
		this.loading = true;
		this.error = '';
		try {
			this.media = await loader();
			return this.media;
		} catch {
			this.error = 'MEDIA_UNAVAILABLE';
			return null;
		} finally {
			this.loading = false;
		}
	}

	async refreshOnce(loader: () => Promise<MediaResponse>) {
		if (this.refreshed) return null;
		this.refreshed = true;
		return this.load(loader);
	}

	clear() {
		this.media = null;
	}
}
