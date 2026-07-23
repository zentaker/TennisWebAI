export class SessionApiError extends Error {
	constructor(
		public readonly status: number,
		public readonly code: string,
		message: string,
		public readonly details: Record<string, unknown> = {},
		public readonly requestId = ''
	) {
		super(message);
		this.name = 'SessionApiError';
	}
}
