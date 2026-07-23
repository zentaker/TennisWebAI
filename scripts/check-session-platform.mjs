const baseUrl = process.env.PUBLIC_SESSION_API_BASE_URL || 'http://localhost:8000';
try {
	const response = await fetch(`${baseUrl.replace(/\/$/, '')}/healthz`, {
		signal: AbortSignal.timeout(5000)
	});
	if (!response.ok) throw new Error(`HTTP_${response.status}`);
	console.log(`Session Platform online at ${baseUrl}`);
} catch {
	console.error(`Session Platform unavailable at ${baseUrl}`);
	process.exitCode = 1;
}
