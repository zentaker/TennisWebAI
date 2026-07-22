import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const dir = join(root, 'static/fixtures/stage1b-real-single-rally');
const source = JSON.parse(await readFile(join(dir, 'FIXTURE_SOURCE.json'), 'utf8'));
for (const [name, expected] of Object.entries(source.checksums)) {
	const digest = createHash('sha256')
		.update(await readFile(join(dir, name)))
		.digest('hex');
	if (digest !== expected) throw new Error(`Fixture checksum mismatch: ${name}`);
}
const manifest = JSON.parse(await readFile(join(dir, 'manifest.json'), 'utf8'));
if (manifest.bundle_fingerprint !== source.bundle_fingerprint)
	throw new Error('Fixture fingerprint provenance mismatch');
for (const name of [...source.bundle_files, ...source.evidence_files])
	await readFile(join(dir, name));
console.log(`fixture ${source.bundle_fingerprint}: verified`);
