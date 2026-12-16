import { HandStyle } from './analog-clock.interface';

/**
 * Internal geometry for shaped (non-classic) hands. Not part of the public API.
 *
 * Every shape is drawn in a local coordinate system: the pivot is at (0, 0) and the
 * hand points straight up, so the tip is at (0, -length). The component rotates and
 * translates the whole group into place.
 */

/**
 * How a part is painted: body/accent/lume/lumeglow/shade/sheen/glass are filled,
 * line/spill/glow/halo/core/glare/track are stroked.
 */
export type HandPartKind =
	| 'body'
	| 'accent'
	| 'lume'
	| 'lumeglow'
	| 'shade'
	| 'sheen'
	| 'glass'
	| 'line'
	| 'spill'
	| 'glow'
	| 'halo'
	| 'core'
	| 'glare'
	| 'track';

/** Blur filters defined in the component template */
export type HandPartFilter = 'bloom' | 'glow' | 'halo';

export interface HandPart {
	d: string;
	kind: HandPartKind;
	/** Stroke width for stroked parts */
	strokeWidth?: number;
	/** Blur filter applied to the part */
	filter?: HandPartFilter;
	/** Fades the part out toward the pivot through the mask defined in the component template */
	fade?: boolean;
}

export type ShapedHandStyle = Exclude<HandStyle, 'classic'>;

/** `angle` is the hand's current angle in degrees, clockwise from 12 */
type MainShape = (length: number, width: number, hand: 'hour' | 'minute', angle: number) => HandPart[];
type SecondShape = 'counterweight' | 'diver' | 'arrow' | 'ring' | 'neon' | 'glass' | 'segment' | 'fade' | 'arc';

/** Styles that need the blur filters */
export const GLOWING_HAND_STYLES: readonly ShapedHandStyle[] = ['neon', 'diver'];

/** Styles whose shape depends on the current angle, so their parts can't be cached across ticks */
export const ANGLE_DEPENDENT_HAND_STYLES: readonly ShapedHandStyle[] = ['arc'];

const r2 = (v: number) => Math.round(v * 100) / 100;

function poly(points: [number, number][]): string {
	return points.map(([x, y], i) => `${i === 0 ? 'M' : 'L'}${r2(x)} ${r2(y)}`).join(' ') + ' Z';
}

function circle(cx: number, cy: number, r: number): string {
	return `M${r2(cx - r)} ${r2(cy)} A${r2(r)} ${r2(r)} 0 1 0 ${r2(cx + r)} ${r2(cy)} A${r2(r)} ${r2(r)} 0 1 0 ${r2(cx - r)} ${r2(cy)} Z`;
}

function mirror(half: [number, number][]): [number, number][] {
	return [
		...half,
		...half
			.slice()
			.reverse()
			.filter(([x]) => x !== 0)
			.map(([x, y]) => [-x, y] as [number, number]),
	];
}

const body = (d: string): HandPart => ({ d, kind: 'body' });
const accent = (d: string): HandPart => ({ d, kind: 'accent' });
const line = (d: string, strokeWidth: number): HandPart => ({ d, kind: 'line', strokeWidth: r2(strokeWidth) });

/** Lume inlay with a soft glow under it, so it reads as luminous on dark dials */
const glowingLume = (...paths: string[]): HandPart[] => [
	...paths.map((d): HandPart => ({ d, kind: 'lumeglow', filter: 'halo' })),
	...paths.map((d): HandPart => ({ d, kind: 'lume' })),
];

/** Vertical pill from y1 (bottom) to y2 (top) with half-width r */
function pill(y1: number, y2: number, r: number): string {
	const bottom = Math.max(y1 - r, y2 + r);
	const top = y2 + r;
	return (
		`M${r2(-r)} ${r2(bottom)} L${r2(-r)} ${r2(top)} A${r2(r)} ${r2(r)} 0 0 1 ${r2(r)} ${r2(top)} ` +
		`L${r2(r)} ${r2(bottom)} A${r2(r)} ${r2(r)} 0 0 1 ${r2(-r)} ${r2(bottom)} Z`
	);
}

/** Frosted-glass pill with a crisp edge and a glare line */
const glassPill = (y1: number, y2: number, r: number, edge: number): HandPart[] => [
	{ d: pill(y1, y2, r), kind: 'glass', strokeWidth: r2(edge) },
	{
		d: `M${r2(-0.4 * r)} ${r2(Math.max(y1 - r, y2 + r))} L${r2(-0.4 * r)} ${r2(y2 + r)}`,
		kind: 'glare',
		strokeWidth: r2(Math.max(0.5, 0.25 * r)),
	},
];

/** `count` round-capped dashes between y = from and y = to (to is above from) */
function segments(from: number, to: number, count: number, stroke: number, gap: number): HandPart[] {
	const total = from - to;
	const length = (total - gap * (count - 1)) / count;
	if (length <= stroke) {
		return [line(`M0 ${r2(from - stroke / 2)} L0 ${r2(to + stroke / 2)}`, stroke)];
	}
	return Array.from({ length: count }, (_, i) => {
		const start = from - i * (length + gap) - stroke / 2;
		const end = start - length + stroke;
		return line(`M0 ${r2(start)} L0 ${r2(end)}`, stroke);
	});
}

/** Arc of radius r from 12 o'clock (in the hand's rotated frame) clockwise to the hand */
function progressArc(r: number, angle: number): string {
	const a = ((angle % 360) * Math.PI) / 180;
	const large = angle % 360 > 180 ? 1 : 0;
	return `M${r2(-r * Math.sin(a))} ${r2(-r * Math.cos(a))} A${r2(r)} ${r2(r)} 0 ${large} 1 0 ${r2(-r)}`;
}

/** Faint full ring, the arc that fills it, and a dot at the current position */
const arcHand = (r: number, stroke: number, angle: number): HandPart[] => [
	{ d: circle(0, 0, r), kind: 'track', strokeWidth: r2(stroke) },
	line(progressArc(r, angle), stroke),
	body(circle(0, -r, stroke * 0.85)),
];

/**
 * Neon tube, bottom to top: a wide bloom that lights up the dial, a soft glow, a tight halo,
 * the saturated glass tube and a thin hot core running through it.
 */
const neonTube = (d: string, tube: number): HandPart[] => [
	{ d, kind: 'spill', strokeWidth: r2(tube * 4), filter: 'bloom' },
	{ d, kind: 'glow', strokeWidth: r2(tube * 2.4), filter: 'glow' },
	{ d, kind: 'halo', strokeWidth: r2(tube * 1.5), filter: 'halo' },
	line(d, tube),
	{ d, kind: 'core', strokeWidth: r2(Math.max(0.5, tube * 0.3)) },
];

// Hour and minute hands. `L` is the length in px, `w` the configured width in px.
const MAIN_SHAPES: Record<ShapedHandStyle, MainShape> = {
	sword: (L, w) => [
		body(
			poly([
				[-0.3 * w, 0.1 * L],
				[-0.8 * w, -0.12 * L],
				[0, -L],
				[0.8 * w, -0.12 * L],
				[0.3 * w, 0.1 * L],
			]),
		),
	],

	leaf: (L, w) => [
		body(
			`M0 ${r2(0.12 * L)} ` +
				`C${r2(0.45 * w)} ${r2(0.1 * L)} ${r2(0.2 * w)} ${r2(-0.08 * L)} ${r2(0.3 * w)} ${r2(-0.16 * L)} ` +
				`C${r2(1.25 * w)} ${r2(-0.36 * L)} ${r2(0.75 * w)} ${r2(-0.78 * L)} 0 ${r2(-L)} ` +
				`C${r2(-0.75 * w)} ${r2(-0.78 * L)} ${r2(-1.25 * w)} ${r2(-0.36 * L)} ${r2(-0.3 * w)} ${r2(-0.16 * L)} ` +
				`C${r2(-0.2 * w)} ${r2(-0.08 * L)} ${r2(-0.45 * w)} ${r2(0.1 * L)} 0 ${r2(0.12 * L)} Z`,
		),
		{ d: `M0 ${r2(-0.18 * L)} L0 ${r2(-0.9 * L)}`, kind: 'glare', strokeWidth: r2(Math.max(0.5, 0.14 * w)) },
	],

	arrow: (L, w) => [
		body(
			poly(
				mirror([
					[0, -L],
					[0.9 * w, -0.7 * L],
					[0.25 * w, -0.72 * L],
					[0.25 * w, 0.1 * L],
				]),
			),
		),
	],

	pomme: (L, w) => {
		const cy = -0.72 * L;
		const outer = 0.95 * w;
		return [
			body(
				poly([
					[-0.25 * w, 0.1 * L],
					[-0.25 * w, cy + outer * 0.9],
					[0.25 * w, cy + outer * 0.9],
					[0.25 * w, 0.1 * L],
				]),
			),
			body(circle(0, cy, outer) + ' ' + circle(0, cy, 0.5 * w)),
			body(
				poly([
					[-0.3 * w, cy - outer * 0.9],
					[0, -L],
					[0.3 * w, cy - outer * 0.9],
				]),
			),
		];
	},

	// Tool-watch pair: a short broad arrow for the hour, a long sword for the minute
	diver: (L, w, hand) => {
		if (hand === 'hour') {
			return [
				body(
					poly(
						mirror([
							[0, -L],
							[1.1 * w, -0.66 * L],
							[0.7 * w, -0.64 * L],
							[0.7 * w, 0.15 * L],
						]),
					),
				),
				...glowingLume(
					poly([
						[-0.42 * w, -0.08 * L],
						[-0.42 * w, -0.58 * L],
						[0.42 * w, -0.58 * L],
						[0.42 * w, -0.08 * L],
					]),
					poly([
						[-0.62 * w, -0.69 * L],
						[0, -0.92 * L],
						[0.62 * w, -0.69 * L],
					]),
				),
			];
		}
		return [
			body(
				poly([
					[-0.55 * w, 0.15 * L],
					[-0.6 * w, -0.84 * L],
					[0, -L],
					[0.6 * w, -0.84 * L],
					[0.55 * w, 0.15 * L],
				]),
			),
			...glowingLume(
				poly([
					[-0.3 * w, -0.1 * L],
					[-0.33 * w, -0.82 * L],
					[0, -0.94 * L],
					[0.33 * w, -0.82 * L],
					[0.3 * w, -0.1 * L],
				]),
			),
		];
	},

	// Starts away from the pivot, clear of the second hand's ring, so the tubes look like they float
	neon: (L, w, hand) => neonTube(`M0 ${r2(-(hand === 'hour' ? 0.2 : 0.14) * L)} L0 ${r2(-L)}`, 0.8 * w),

	compass: (L, w) => [
		body(
			poly([
				[-0.75 * w, 0],
				[0, -L],
				[0.75 * w, 0],
			]),
		),
		accent(
			poly([
				[-0.75 * w, 0],
				[0, 0.22 * L],
				[0.75 * w, 0],
			]),
		),
	],

	// 1950s-60s dauphine: a long faceted triangle, one side catching the light
	dauphine: (L, w) => [
		body(
			poly([
				[-0.35 * w, 0.12 * L],
				[-0.75 * w, -0.05 * L],
				[0, -L],
				[0.75 * w, -0.05 * L],
				[0.35 * w, 0.12 * L],
			]),
		),
		{
			d: poly([
				[0, 0.12 * L],
				[-0.35 * w, 0.12 * L],
				[-0.75 * w, -0.05 * L],
				[0, -L],
			]),
			kind: 'shade',
		},
		{
			d: poly([
				[0, 0.12 * L],
				[0.35 * w, 0.12 * L],
				[0.75 * w, -0.05 * L],
				[0, -L],
			]),
			kind: 'sheen',
		},
	],

	// Smartwatch style: a thin stem from the pivot, then a wide rounded bar
	capsule: (L, w) => [
		body(
			poly([
				[-0.18 * w, 0.08 * L],
				[-0.18 * w, -0.3 * L],
				[0.18 * w, -0.3 * L],
				[0.18 * w, 0.08 * L],
			]),
		),
		body(pill(-0.25 * L, -L, 0.65 * w)),
	],

	// Frosted glass: translucent fill, crisp edge, a glare line
	glass: (L, w) => glassPill(0.1 * L, -L, 0.8 * w, Math.max(1, 0.18 * w)),

	segment: (L, w, hand) => segments(-0.1 * L, -L, hand === 'hour' ? 3 : 4, 0.9 * w, 0.6 * w),

	// Fades in from the pivot to a solid pointed tip
	fade: (L, w) => [
		{
			d: poly(
				mirror([
					[0, -L],
					[0.5 * w, -0.9 * L],
					[0.5 * w, 0.06 * L],
				]),
			),
			kind: 'body',
			fade: true,
		},
	],

	// Not a pointer: an arc fills from 12 o'clock to the current time
	arc: (L, w, _hand, angle) => arcHand(L, w, angle),
};

const SECOND_SHAPES: Record<ShapedHandStyle, SecondShape> = {
	sword: 'counterweight',
	leaf: 'counterweight',
	arrow: 'arrow',
	pomme: 'ring',
	diver: 'diver',
	neon: 'neon',
	compass: 'arrow',
	dauphine: 'counterweight',
	capsule: 'counterweight',
	glass: 'glass',
	segment: 'segment',
	fade: 'fade',
	arc: 'arc',
};

export const SHAPED_HAND_STYLES = Object.keys(MAIN_SHAPES) as ShapedHandStyle[];

export function isShapedHandStyle(style: unknown): style is ShapedHandStyle {
	return typeof style === 'string' && Object.prototype.hasOwnProperty.call(MAIN_SHAPES, style);
}

/** Hour or minute hand parts. `angle` is in degrees, clockwise from 12. */
export function buildMainHand(
	style: ShapedHandStyle,
	length: number,
	width: number,
	hand: 'hour' | 'minute',
	angle: number,
): HandPart[] {
	return MAIN_SHAPES[style](length, width, hand, angle);
}

/** Second hand parts. `withTail` adds the counterbalance behind the pivot. */
export function buildSecondHand(
	style: ShapedHandStyle,
	length: number,
	width: number,
	withTail: boolean,
	angle: number,
): HandPart[] {
	const L = length;
	const half = Math.max(0.5, 0.2 * width);
	const tail = withTail ? 0.2 * L : 0;
	const needle = (to: number) =>
		body(
			poly([
				[-half, tail],
				[-half, to],
				[half, to],
				[half, tail],
			]),
		);

	switch (SECOND_SHAPES[style]) {
		case 'counterweight': {
			const parts = [needle(-L)];
			if (withTail) parts.push(body(circle(0, 0.14 * L, 0.6 * width)));
			return parts;
		}

		case 'diver': {
			const parts = [needle(-L), body(circle(0, -0.72 * L, 0.95 * width))];
			if (withTail) parts.push(body(circle(0, 0.14 * L, 0.55 * width)));
			return [...parts, ...glowingLume(circle(0, -0.72 * L, 0.6 * width))];
		}

		case 'arrow':
			return [
				needle(-0.88 * L),
				body(
					poly([
						[-0.6 * width, -0.86 * L],
						[0, -L],
						[0.6 * width, -0.86 * L],
					]),
				),
			];

		case 'ring': {
			const r = 0.7 * width;
			return [needle(-L + 2 * r), line(circle(0, -L + r, r), Math.max(1, 0.3 * width))];
		}

		case 'neon': {
			// A tube ring around the pivot, with the hand (and its tail) running out of it
			const tube = Math.max(1, 0.55 * width);
			const ring = 0.08 * L + tube / 2;
			const tailTube = withTail ? ` M0 ${r2(ring)} L0 ${r2(tail)}` : '';
			return neonTube(`${circle(0, 0, ring)} M0 ${r2(-ring)} L0 ${r2(-L)}${tailTube}`, tube);
		}

		case 'glass':
			return [needle(-L), ...glassPill(-0.62 * L, -0.88 * L, 0.9 * width, Math.max(0.8, 0.25 * width))];

		case 'segment':
			return segments(-0.1 * L, -L, 5, Math.max(1, 0.5 * width), Math.max(1, 0.5 * width));

		case 'fade':
			return [
				{
					d: poly([
						[-half, tail],
						[-half * 1.6, -0.9 * L],
						[0, -L],
						[half * 1.6, -0.9 * L],
						[half, tail],
					]),
					kind: 'body',
					fade: true,
				},
			];

		case 'arc':
			return arcHand(L, Math.max(1, 0.5 * width), angle);
	}
}
