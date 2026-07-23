import { execFileSync } from 'node:child_process';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const schema = join(root, 'src/lib/contracts/session-api-v1/session_api_v1.openapi.json');
const generated = join(root, 'src/lib/session-api/generated.ts');
const verify = process.argv.includes('--verify');
const temporary = verify ? await mkdtemp(join(tmpdir(), 'session-api-types-')) : null;
const output = temporary ? join(temporary, 'generated.ts') : generated;
try {
	execFileSync(
		process.execPath,
		[join(root, 'node_modules/openapi-typescript/bin/cli.js'), schema, '--output', output],
		{
			stdio: 'inherit'
		}
	);
	execFileSync(
		process.execPath,
		[
			join(root, 'node_modules/prettier/bin/prettier.cjs'),
			'--config',
			join(root, 'prettier.config.js'),
			'--write',
			output
		],
		{ stdio: 'inherit' }
	);
	if (verify && (await readFile(output, 'utf8')) !== (await readFile(generated, 'utf8'))) {
		throw new Error('generated.ts differs from the frozen OpenAPI output');
	}
	console.log(
		verify
			? 'Generated Session API TypeScript verified'
			: 'Generated Session API TypeScript updated'
	);
} finally {
	if (temporary) await rm(temporary, { recursive: true });
}
