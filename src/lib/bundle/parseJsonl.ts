import type { BundleValidationIssue, ParsedJsonlResult } from './types';

export function parseJsonl<T>(
	bytes: Uint8Array,
	validate: (value: unknown) => boolean,
	allowEmpty = false
): ParsedJsonlResult<T> {
	const records: T[] = [];
	const issues: BundleValidationIssue[] = [];
	const text = new TextDecoder('utf-8', { fatal: true }).decode(bytes);
	const lines = text.split('\n');
	if (lines.at(-1) === '') lines.pop();
	lines.forEach((line, index) => {
		const number = index + 1;
		if (line.trim() === '') {
			if (!allowEmpty)
				issues.push({
					code: 'EMPTY_JSONL_RECORD',
					message: `Empty JSONL record at line ${number}`,
					path: `/${number}`
				});
			return;
		}
		let value: unknown;
		try {
			value = JSON.parse(line);
		} catch {
			issues.push({
				code: 'INVALID_JSONL',
				message: `Malformed JSON at line ${number}`,
				path: `/${number}`
			});
			return;
		}
		if (!validate(value)) {
			issues.push({
				code: 'INVALID_JSONL_RECORD',
				message: `Invalid JSONL record at line ${number}`,
				path: `/${number}`
			});
			return;
		}
		records.push(value as T);
	});
	return { records, issues };
}
