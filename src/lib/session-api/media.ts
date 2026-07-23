import type { MediaResponse } from './types';

export class SessionMediaState {
	media: MediaResponse | null = null;
	loading = false;
	error = '';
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
