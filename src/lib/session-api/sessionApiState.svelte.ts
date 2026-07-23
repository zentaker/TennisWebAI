import type { Session, SessionFilters, SessionPage } from './types';

export type PlatformHealth = 'checking' | 'online' | 'offline' | 'error';

export class SessionApiState {
	health = $state<PlatformHealth>('checking');
	healthMessage = $state('');
	page = $state<SessionPage>({ items: [] });
	selectedSession = $state<Session | null>(null);
	filters = $state<SessionFilters>({ limit: 12, order: 'newest' });
	cursorHistory = $state<string[]>([]);
	loading = $state(false);
	error = $state('');

	resetPagination() {
		this.filters.cursor = undefined;
		this.cursorHistory = [];
	}
}

export const sessionApiState = new SessionApiState();
