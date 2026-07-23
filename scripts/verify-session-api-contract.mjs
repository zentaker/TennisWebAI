import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';

const root = new URL('../src/lib/contracts/session-api-v1/', import.meta.url);
const source = JSON.parse(await readFile(new URL('CONTRACT_SOURCE.json', root), 'utf8'));
const metadataBytes = await readFile(new URL('SESSION_API_SOURCE.json', root));
const metadata = JSON.parse(metadataBytes.toString('utf8'));
const openapiBytes = await readFile(new URL('session_api_v1.openapi.json', root));
const openapi = JSON.parse(openapiBytes.toString('utf8'));
const sha256 = createHash('sha256').update(openapiBytes).digest('hex');
const operations = Object.values(openapi.paths).flatMap((path) =>
	Object.values(path).map((operation) => operation.operationId)
);
const assertions = [
	[source.source_tag, 'tennisai-session-platform-v1.0.0', 'source tag'],
	[source.source_tag_target, 'b3703003fe2aa23f8703097b0dc155c7825f5363', 'tag target'],
	[source.openapi_sha256, sha256, 'OpenAPI source SHA'],
	[metadata.sha256, sha256, 'metadata SHA'],
	[source.api_source_commit, metadata.source_commit, 'API source commit'],
	[source.gate, 'SESSION_PLATFORM_API_V1_FROZEN', 'contract gate'],
	[metadata.gate, 'SESSION_PLATFORM_API_V1_FROZEN', 'metadata gate'],
	[
		JSON.stringify([...source.paths].sort()),
		JSON.stringify(Object.keys(openapi.paths).sort()),
		'paths'
	],
	[
		JSON.stringify([...source.operation_ids].sort()),
		JSON.stringify(operations.sort()),
		'operation IDs'
	],
	[
		JSON.stringify([...metadata.endpoints].sort()),
		JSON.stringify([...source.paths].sort()),
		'metadata paths'
	],
	[
		JSON.stringify([...metadata.operation_ids].sort()),
		JSON.stringify([...source.operation_ids].sort()),
		'metadata operations'
	]
];
for (const [actual, expected, label] of assertions) {
	if (actual !== expected) throw new Error(`${label} mismatch`);
}
if (source.paths.length !== 8 || source.operation_ids.length !== 9) {
	throw new Error('Session API V1 must contain exactly eight paths and nine operation IDs');
}
console.log(`Session API V1 ${sha256}: 8 paths, 9 operation IDs verified`);
