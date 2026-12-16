import { AnalogClockConfig, ClockTheme, HandStyle, SecondHandMotion } from 'ngx-analog-clock';
import { configToSource } from '../../shared/highlight';

/**
 * Pure helpers for the playground: reading and writing config paths, defaults,
 * code generation, share links and design checks. No Angular in here.
 */

type Json = Record<string, unknown>;

// ---------- Paths ----------

export function getPath(config: AnalogClockConfig, path: string): unknown {
	return path
		.split('.')
		.reduce<unknown>((node, key) => (node && typeof node === 'object' ? (node as Json)[key] : undefined), config);
}

/**
 * Immutable set. `undefined` removes the key, and objects left empty are removed too,
 * so the generated code only contains what the user actually chose.
 */
export function setPath(config: AnalogClockConfig, path: string, value: unknown): AnalogClockConfig {
	const write = (node: Json | undefined, keys: string[]): Json | undefined => {
		const [key, ...rest] = keys;
		const copy: Json = { ...(node ?? {}) };
		const next = rest.length ? write(copy[key] as Json | undefined, rest) : value;
		if (next === undefined) delete copy[key];
		else copy[key] = next;
		return Object.keys(copy).length ? copy : undefined;
	};
	return (write(config as Json, path.split('.')) ?? {}) as AnalogClockConfig;
}

// ---------- Defaults (what the library uses when a key is missing) ----------

export const DEFAULTS: Record<string, unknown> = {
	size: 200,
	theme: 'light',
	timezone: 'local',
	responsive: false,
	'hands.style': 'classic',
	'hands.smooth': true,
	// '' = not set: the second hand follows hands.smooth
	'hands.secondMotion': '',
	'hands.hour.show': true,
	'hands.hour.length': 0.55,
	'hands.hour.width': 6,
	'hands.minute.show': true,
	'hands.minute.length': 0.7,
	'hands.minute.width': 6,
	'hands.second.show': true,
	'hands.second.length': 0.8,
	'hands.second.width': 4,
	'display.markers': 'lines',
	'display.numberStyle': 'arabic',
	'display.numberWeight': 'normal',
	'display.hourMarkerWidth': 3,
	'display.minuteMarkerWidth': 1,
	'display.showBorder': false,
	'display.borderWidth': 3,
	'display.numberSize': 16,
	'display.showInnerRing': false,
	'display.showCenterRing': false,
	'digitalDisplay.format': '24h',
	'digitalDisplay.showSeconds': true,
	'digitalDisplay.showDate': false,
	'label.position': 'top',
};

/** Keys whose library default depends on the clock size: never dropped from the code */
const SIZE_DEPENDENT = new Set(['display.borderWidth', 'display.numberSize']);

/** Writes a value, dropping it when it equals the library default */
export function setValue(config: AnalogClockConfig, path: string, value: unknown): AnalogClockConfig {
	const isDefault = !SIZE_DEPENDENT.has(path) && path in DEFAULTS && DEFAULTS[path] === value;
	return setPath(config, path, isDefault || value === '' ? undefined : value);
}

/** Drops every value that equals the library default, e.g. after loading a design */
export function normalize(config: AnalogClockConfig): AnalogClockConfig {
	return Object.keys(DEFAULTS).reduce(
		(next, path) =>
			!SIZE_DEPENDENT.has(path) && getPath(next, path) === DEFAULTS[path] ? setPath(next, path, undefined) : next,
		config,
	);
}

export function valueOf<T>(config: AnalogClockConfig, path: string): T {
	return (getPath(config, path) ?? DEFAULTS[path]) as T;
}

// ---------- Theme colors (mirrors the library SCSS fallbacks) ----------

export type ColorKey =
	| 'background'
	| 'border'
	| 'innerRing'
	| 'label'
	| 'digital'
	| 'hands.hour'
	| 'hands.minute'
	| 'hands.second'
	| 'hands.lume'
	| 'markers.hour'
	| 'markers.minute'
	| 'markers.numbers'
	| 'center.dot'
	| 'center.ring';

const THEME_COLORS: Record<ClockTheme, Record<ColorKey, string>> = {
	light: {
		background: '#ffffff',
		border: '#e8eaed',
		innerRing: '#f1f3f4',
		label: '#4a4a4a',
		digital: '#3c4043',
		'hands.hour': '#4a4a4a',
		'hands.minute': '#5a5a5a',
		'hands.second': '#ff6b6b',
		'hands.lume': '#f3efd6',
		'markers.hour': '#020000',
		'markers.minute': 'rgba(92, 92, 92, 0.3)',
		'markers.numbers': '#1f1f1f',
		'center.dot': '#ff6b6b',
		'center.ring': '#ff6b6b',
	},
	dark: {
		background: '#222222',
		border: '#3c4043',
		innerRing: '#5f6368',
		label: '#b0b0b0',
		digital: '#e8eaed',
		'hands.hour': '#e0e0e0',
		'hands.minute': '#e0e0e0',
		'hands.second': '#4da6ff',
		'hands.lume': '#b9f5a4',
		'markers.hour': '#ffffff',
		'markers.minute': '#ffffff',
		'markers.numbers': '#f5f5f5',
		'center.dot': '#4da6ff',
		'center.ring': '#4da6ff',
	},
	custom: {
		background: '#ffffff',
		border: '#e8eaed',
		innerRing: '#f1f3f4',
		label: '#5f6368',
		digital: '#3c4043',
		'hands.hour': '#202124',
		'hands.minute': '#5f6368',
		'hands.second': '#d93025',
		'hands.lume': '#f3efd6',
		'markers.hour': '#5f6368',
		'markers.minute': '#5f6368',
		'markers.numbers': '#3c4043',
		'center.dot': '#d93025',
		'center.ring': '#d93025',
	},
};

const NEON_HANDS: Record<ClockTheme, [string, string, string]> = {
	light: ['#ff1f6b', '#00b4d8', '#ff8a00'],
	dark: ['#ff2a6d', '#05d9e8', '#f9f871'],
	custom: ['#ff1f6b', '#00b4d8', '#ff8a00'],
};

/** Config path of a color key */
export function colorPath(key: ColorKey): string {
	return key === 'digital' ? 'digitalDisplay.color' : `customColors.${key}`;
}

/** The color the clock actually uses for a key: the custom value, or the theme fallback */
export function effectiveColor(config: AnalogClockConfig, key: ColorKey): string {
	const own = getPath(config, colorPath(key)) as string | undefined;
	if (own) return own;
	const theme = valueOf<ClockTheme>(config, 'theme');
	const hand = ['hands.hour', 'hands.minute', 'hands.second'].indexOf(key);
	if (hand >= 0 && valueOf<HandStyle>(config, 'hands.style') === 'neon') return NEON_HANDS[theme][hand];
	if (key === 'center.dot' || key === 'center.ring') {
		const second = getPath(config, 'customColors.hands.second') as string | undefined;
		if (second && theme === 'custom') return second;
	}
	return THEME_COLORS[theme][key];
}

// ---------- Colors ----------

type Rgba = [number, number, number, number];

export function parseColor(value: string): Rgba | null {
	const v = value.trim().toLowerCase();
	const hex = /^#([0-9a-f]{3,8})$/.exec(v);
	if (hex) {
		let h = hex[1];
		if (h.length === 3 || h.length === 4) h = [...h].map((c) => c + c).join('');
		if (h.length !== 6 && h.length !== 8) return null;
		const n = (i: number) => parseInt(h.slice(i, i + 2), 16);
		return [n(0), n(2), n(4), h.length === 8 ? n(6) / 255 : 1];
	}
	const rgb = /^rgba?\(([^)]+)\)$/.exec(v);
	if (rgb) {
		const parts = rgb[1]
			.split(/[\s,/]+/)
			.filter(Boolean)
			.map(Number);
		if (parts.length < 3 || parts.some(isNaN)) return null;
		return [parts[0], parts[1], parts[2], parts[3] ?? 1];
	}
	if (v === 'white') return [255, 255, 255, 1];
	if (v === 'black') return [0, 0, 0, 1];
	return null;
}

/** #rrggbb for <input type="color"> (alpha is dropped) */
export function toHex(value: string): string {
	const rgba = parseColor(value);
	if (!rgba) return '#000000';
	return (
		'#' +
		rgba
			.slice(0, 3)
			.map((n) => Math.round(n).toString(16).padStart(2, '0'))
			.join('')
	);
}

function luminance([r, g, b]: Rgba): number {
	const channel = (c: number) => {
		const s = c / 255;
		return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
	};
	return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
}

function blend(top: Rgba, bottom: Rgba): Rgba {
	const a = top[3];
	return [0, 1, 2].map((i) => top[i] * a + bottom[i] * (1 - a)).concat(1) as Rgba;
}

export function contrast(foreground: string, background: string): number | null {
	const bg = parseColor(background);
	const fg = parseColor(foreground);
	if (!bg || !fg) return null;
	const a = luminance(blend(fg, bg));
	const b = luminance(bg);
	return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}

/** The dial color used for contrast checks: solid background, or the middle of the gradient */
export function dialColor(config: AnalogClockConfig): string {
	const gradient = config.customColors?.backgroundGradient;
	if (gradient) {
		const start = parseColor(gradient.start);
		const end = parseColor(gradient.end);
		if (start && end) {
			// radial: most of the visible dial is closer to the edge color
			const t = gradient.type === 'radial' ? 0.65 : 0.5;
			const mix = [0, 1, 2].map((i) => Math.round(start[i] * (1 - t) + end[i] * t));
			return `rgb(${mix.join(',')})`;
		}
	}
	return effectiveColor(config, 'background');
}

// ---------- Design check ----------

export interface DesignNote {
	level: 'warn' | 'tip';
	text: string;
}

const NUMERAL_MARKERS = ['numbers', 'lines-numbers', 'dots-numbers'];

export function designCheck(config: AnalogClockConfig): DesignNote[] {
	const notes: DesignNote[] = [];
	const v = <T>(path: string) => valueOf<T>(config, path);
	const style = v<HandStyle>('hands.style');
	const markers = v<string>('display.markers');
	const numerals = NUMERAL_MARKERS.includes(markers);
	const hourShown = v<boolean>('hands.hour.show');
	const minuteShown = v<boolean>('hands.minute.show');
	const size = v<number>('size');

	if (numerals && minuteShown && v<number>('hands.minute.length') > 0.72) {
		notes.push({
			level: 'warn',
			text: `The minute hand (${v<number>('hands.minute.length')}) may run into the numerals. Keep it at 0.72 or less.`,
		});
	}
	if (hourShown && minuteShown && v<number>('hands.hour.length') >= v<number>('hands.minute.length')) {
		notes.push({
			level: 'warn',
			text: 'The hour hand is as long as the minute hand. Make it shorter so the time reads at a glance.',
		});
	}
	if (
		style !== 'arc' &&
		hourShown &&
		v<boolean>('hands.second.show') &&
		v<number>('hands.second.width') > v<number>('hands.hour.width')
	) {
		notes.push({
			level: 'warn',
			text: 'The second hand is heavier than the hour hand. Keep it thin, it is the accent.',
		});
	}

	const dial = dialColor(config);
	if (hourShown && style !== 'neon') {
		const ratio = contrast(effectiveColor(config, 'hands.hour'), dial);
		if (ratio !== null && ratio < 3) {
			notes.push({
				level: 'warn',
				text: `Low contrast between the hour hand and the dial (${ratio.toFixed(1)}:1). Aim for 3:1 or more.`,
			});
		}
	}
	if (numerals) {
		const ratio = contrast(effectiveColor(config, 'markers.numbers'), dial);
		if (ratio !== null && ratio < 3) {
			notes.push({ level: 'warn', text: `Numerals are hard to read on this dial (${ratio.toFixed(1)}:1).` });
		}
	}

	if (size < 150 && (numerals || (markers !== 'none' && v<number>('display.minuteMarkerWidth') > 0))) {
		notes.push({
			level: 'tip',
			text: "Below 150 px, use 'dots' or 'none' and hide minute markers (minuteMarkerWidth: 0).",
		});
	}
	if (numerals && (style === 'neon' || style === 'arc')) {
		notes.push({ level: 'tip', text: `The ${style} style reads best without numerals. Try 'dots' or 'none'.` });
	}
	if (config.customColors?.background && config.customColors.backgroundGradient) {
		notes.push({ level: 'tip', text: 'backgroundGradient wins over background, so the solid color is unused.' });
	}
	if (
		config.customColors &&
		valueOf<ClockTheme>(config, 'theme') !== 'custom' &&
		(config.customColors.background || config.customColors.backgroundGradient)
	) {
		notes.push({
			level: 'tip',
			text: "With your own background, set theme: 'custom' so no theme color is left behind.",
		});
	}
	if (config.digitalDisplay && !config.digitalDisplay.color && valueOf<ClockTheme>(config, 'theme') === 'dark') {
		notes.push({
			level: 'tip',
			text: 'The digital time sits under the dial, on your page. In the dark theme it is light grey, so on a light page set digitalDisplay.color.',
		});
	}
	const timezone = config.timezone;
	if (timezone && timezone !== 'local' && !isValidTimezone(timezone)) {
		notes.push({
			level: 'warn',
			text: `'${timezone}' is not a valid IANA timezone. The clock falls back to local time.`,
		});
	}
	return notes;
}

export function isValidTimezone(zone: string): boolean {
	try {
		new Intl.DateTimeFormat('en-US', { timeZone: zone });
		return true;
	} catch {
		return false;
	}
}

// ---------- Code ----------

const VINTAGE_CSS = `
/* styles.scss: the serif numerals used by customClass 'clock-vintage' */
.clock-vintage .hour-number,
.clock-vintage .clock-label {
  font-family: 'Iowan Old Style', Palatino, Georgia, serif;
}`;

export function configCode(config: AnalogClockConfig): string {
	const css = config.customClass === 'clock-vintage' ? `\n${VINTAGE_CSS}` : '';
	return `clock: AnalogClockConfig = ${configToSource(config)};${css}`;
}

export function componentCode(config: AnalogClockConfig): string {
	const body = configToSource(config, 1);
	const css = config.customClass === 'clock-vintage' ? `\n${VINTAGE_CSS}` : '';
	return `import { Component } from '@angular/core';
import { AnalogClockComponent, AnalogClockConfig } from '@craftedcode-dev/ngx-analog-clock';

@Component({
  selector: 'app-clock',
  standalone: true,
  imports: [AnalogClockComponent],
  template: \`<ngx-analog-clock [config]="clock" />\`
})
export class ClockComponent {
  clock: AnalogClockConfig = ${body};
}${css}`;
}

// ---------- Share links ----------

export function encodeConfig(config: AnalogClockConfig): string {
	const json = JSON.stringify(config);
	const base64 = btoa(String.fromCharCode(...new TextEncoder().encode(json)));
	return base64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

export function decodeConfig(value: string): AnalogClockConfig | null {
	try {
		const base64 = value.replace(/-/g, '+').replace(/_/g, '/');
		const bytes = Uint8Array.from(atob(base64), (c) => c.charCodeAt(0));
		const parsed = JSON.parse(new TextDecoder().decode(bytes));
		return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? (parsed as AnalogClockConfig) : null;
	} catch {
		return null;
	}
}

const DISPLAY_KEYS = [
	'markers',
	'numberStyle',
	'numberSize',
	'numberWeight',
	'hourMarkerWidth',
	'minuteMarkerWidth',
	'showBorder',
	'borderWidth',
	'showInnerRing',
	'showCenterRing',
];

/**
 * The preview gets every hands/display key spelled out: [config] merges those two objects
 * with the previous value, so a removed key must be written back as its default.
 */
export function expandForPreview(config: AnalogClockConfig): AnalogClockConfig {
	const hand = (key: 'hour' | 'minute' | 'second') => ({
		show: valueOf<boolean>(config, `hands.${key}.show`),
		length: valueOf<number>(config, `hands.${key}.length`),
		width: valueOf<number>(config, `hands.${key}.width`),
	});
	return {
		...config,
		hands: {
			style: valueOf<HandStyle>(config, 'hands.style'),
			smooth: valueOf<boolean>(config, 'hands.smooth'),
			secondMotion: getPath(config, 'hands.secondMotion') as SecondHandMotion | undefined,
			hour: hand('hour'),
			minute: hand('minute'),
			second: hand('second'),
		},
		// explicit undefined keys override the merged previous value, so size-based defaults come back
		display: Object.fromEntries(DISPLAY_KEYS.map((key) => [key, getPath(config, `display.${key}`)])),
		customColors: config.customColors ?? {},
	};
}
