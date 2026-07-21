import { loadBundleFiles } from './loadLocalFiles';

const fixtureRoot = '/fixtures/stage0b-analysis-bundle';

export async function loadIncludedFixture() {
	const files = await Promise.all(
		['manifest.json', 'session.json', 'rallies.json'].map(async (name) => {
			const response = await fetch(`${fixtureRoot}/${name}`);
			if (!response.ok) throw new Error(`Unable to load included ${name}`);
			return new File([await response.blob()], name, { type: 'application/json' });
		})
	);
	return loadBundleFiles(files, 'included-fixture');
}
