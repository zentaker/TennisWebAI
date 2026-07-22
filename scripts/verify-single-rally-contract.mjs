import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const dir = join(root, 'src/lib/contracts/single-rally-v1');
const source = JSON.parse(await readFile(join(dir, 'CONTRACT_SOURCE.json'), 'utf8'));
for (const [name, expected] of Object.entries(source.files)) {
	const digest = createHash('sha256')
		.update(await readFile(join(dir, name)))
		.digest('hex');
	if (digest !== expected) throw new Error(`Single Rally contract checksum mismatch: ${name}`);
	console.log(`${name}: ${digest} verified`);
}
