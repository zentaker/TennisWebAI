import type { AnalysisBundleManifestV1, FixtureSource } from './types';
import { loadBundleFiles } from './loadLocalFiles';
async function fetchFile(root: string, name: string) {
	const response = await fetch(`${root}/${name}`);
	if (!response.ok) throw new Error(`Unable to load included ${name}`);
	return new File([await response.blob()], name, {
		type: name.endsWith('.jsonl') ? 'application/jsonl' : 'application/json'
	});
}
export async function loadEmptyContractFixture() {
	const root = '/fixtures/stage0b-analysis-bundle';
	return loadBundleFiles(
		await Promise.all(
			['manifest.json', 'session.json', 'rallies.json'].map((name) => fetchFile(root, name))
		),
		'included-fixture'
	);
}
export async function loadRealSingleRallyFixture() {
	const root = '/fixtures/stage1b-real-single-rally';
	const manifestFile = await fetchFile(root, 'manifest.json');
	const manifest = JSON.parse(await manifestFile.text()) as AnalysisBundleManifestV1;
	const sourceFile = await fetchFile(root, 'FIXTURE_SOURCE.json');
	const source = JSON.parse(await sourceFile.text()) as FixtureSource;
	const declared = Object.values(manifest.files).map((entry) => entry.path);
	const names = [
		...new Set(['session.json', 'rallies.json', ...declared, ...source.evidence_files])
	];
	const rest = await Promise.all(names.map((name) => fetchFile(root, name)));
	return loadBundleFiles([manifestFile, sourceFile, ...rest], 'included-fixture');
}
export const loadIncludedFixture = loadEmptyContractFixture;
