/**
 * Tiny syntax highlighter for the demo's code samples (TypeScript, HTML templates, shell).
 * Returns HTML with <span class="t-*"> tokens; colors live in styles.scss (.code .t-*).
 */
const TOKEN = new RegExp(
	[
		'(\\/\\/[^\\n]*|<!--[\\s\\S]*?-->)', // 1 comment
		'(\'(?:[^\'\\\\\\n]|\\\\.)*\'|"(?:[^"\\\\\\n]|\\\\.)*"|`[^`]*`)', // 2 string
		'(<\\/?[a-zA-Z][\\w-]*|\\/?>)', // 3 tag
		'(\\[[\\w.]+\\]|\\([\\w.]+\\))(?==)', // 4 angular binding
		'\\b(import|from|export|const|let|class|readonly|interface|type|new|return|true|false|null|undefined|npm|install)\\b', // 5 keyword
		'\\b(\\d+(?:\\.\\d+)?)\\b', // 6 number
		'\\b([a-zA-Z_]\\w*)(?=\\s*:)', // 7 property
	].join('|'),
	'g',
);

const CLASSES = ['', 't-c', 't-s', 't-t', 't-a', 't-k', 't-n', 't-p'];

const escape = (text: string) => text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

export function highlight(code: string): string {
	let html = '';
	let last = 0;
	for (const match of code.matchAll(TOKEN)) {
		const group = match.findIndex((value, i) => i > 0 && value !== undefined);
		html += escape(code.slice(last, match.index)) + `<span class="${CLASSES[group]}">${escape(match[0])}</span>`;
		last = match.index! + match[0].length;
	}
	return html + escape(code.slice(last));
}

/** Turns a config object into readable TypeScript object-literal source */
export function configToSource(value: unknown, indent = 0): string {
	const pad = '  '.repeat(indent);
	if (typeof value === 'string') return `'${value}'`;
	if (typeof value !== 'object' || value === null) return String(value);
	const entries = Object.entries(value as Record<string, unknown>).filter(([, v]) => v !== undefined);
	if (entries.length === 0) return '{}';
	const flat = entries.every(([, v]) => typeof v !== 'object' || v === null);
	if (flat && entries.length <= 3) return `{ ${entries.map(([k, v]) => `${k}: ${configToSource(v)}`).join(', ')} }`;
	return `{\n${entries.map(([k, v]) => `${pad}  ${k}: ${configToSource(v, indent + 1)}`).join(',\n')}\n${pad}}`;
}
