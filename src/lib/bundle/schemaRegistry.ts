import Ajv2020 from 'ajv/dist/2020.js';
import addFormats from 'ajv-formats';
import manifestSchema from '$lib/contracts/analysis-bundle-v1/analysis_bundle_manifest.schema.json';
import sessionSchema from '$lib/contracts/analysis-bundle-v1/session_v1.schema.json';
import ralliesSchema from '$lib/contracts/analysis-bundle-v1/rallies_v1.schema.json';

export const ajv = new Ajv2020({ allErrors: true, strict: true, strictTypes: false });
addFormats(ajv);
export const validators = {
	manifest: ajv.compile(manifestSchema),
	session: ajv.compile(sessionSchema),
	rallies: ajv.compile(ralliesSchema)
};
