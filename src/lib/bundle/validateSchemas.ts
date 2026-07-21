import type { BundleValidationIssue } from './types';
import { validators } from './schemaRegistry';

export function validateSchemas(values: Record<'manifest' | 'session' | 'rallies', unknown>) {
	const issues: BundleValidationIssue[] = [];
	for (const name of ['manifest', 'session', 'rallies'] as const) {
		if (!validators[name](values[name])) {
			for (const error of validators[name].errors ?? []) {
				issues.push({
					code: 'INVALID_SCHEMA',
					file: `${name}.json`,
					path: error.instancePath,
					message: error.message ?? 'Schema validation failed'
				});
			}
		}
	}
	return issues;
}
