self.onmessage = async (event: MessageEvent<Blob>) => {
	try {
		const digest = await crypto.subtle.digest('SHA-256', await event.data.arrayBuffer());
		const value = [...new Uint8Array(digest)]
			.map((byte) => byte.toString(16).padStart(2, '0'))
			.join('');
		self.postMessage({ digest: value });
	} catch (error) {
		self.postMessage({ error: error instanceof Error ? error.message : 'Hashing failed' });
	}
};
