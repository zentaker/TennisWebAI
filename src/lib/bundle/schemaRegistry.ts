import Ajv2020 from 'ajv/dist/2020.js';
import addFormats from 'ajv-formats';
import manifestSchema from '$lib/contracts/analysis-bundle-v1/analysis_bundle_manifest.schema.json';
import sessionSchema from '$lib/contracts/analysis-bundle-v1/session_v1.schema.json';
import ralliesSchema from '$lib/contracts/analysis-bundle-v1/rallies_v1.schema.json';
import rallyRecordSchema from '$lib/contracts/single-rally-v1/rally_record_v1.schema.json';
import eventSchema from '$lib/contracts/single-rally-v1/event_v1.schema.json';
import ballTrackPointSchema from '$lib/contracts/single-rally-v1/ball_track_point_v1.schema.json';
import courtMapSchema from '$lib/contracts/single-rally-v1/court_map_v1.schema.json';
import metricsSchema from '$lib/contracts/single-rally-v1/metrics_v1.schema.json';

export const ajv = new Ajv2020({ allErrors: true, strict: true, strictTypes: false });
addFormats(ajv);
export const validators = {
	manifest: ajv.compile(manifestSchema),
	session: ajv.compile(sessionSchema),
	rallies: ajv.compile(ralliesSchema),
	rallyRecord: ajv.compile(rallyRecordSchema),
	event: ajv.compile(eventSchema),
	ballTrackPoint: ajv.compile(ballTrackPointSchema),
	courtMap: ajv.compile(courtMapSchema),
	metrics: ajv.compile(metricsSchema)
};
