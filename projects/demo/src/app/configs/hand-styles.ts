import { AnalogClockConfig, HandStyle } from 'ngx-analog-clock';

export interface HandStyleOption {
	value: HandStyle;
	label: string;
	description: string;
	usesLume?: boolean;
	/** Recommended hour / minute / second widths in px (at the default 200px size) */
	widths: [number, number, number];
	/** Short design advice: what dial and markers the style pairs with */
	tip: string;
	/** A small, well-tuned example used in the style gallery and docs */
	preview: AnalogClockConfig;
}

const dark = (
	style: HandStyle,
	w: [number, number, number],
	second: string,
	extra: Partial<AnalogClockConfig['customColors']> = {},
): AnalogClockConfig => ({
	theme: 'custom',
	hands: {
		style,
		hour: { length: 0.5, width: w[0] },
		minute: { length: 0.76, width: w[1] },
		second: { length: 0.86, width: w[2] },
	},
	display: { markers: 'dots', hourMarkerWidth: 2, minuteMarkerWidth: 0 },
	customColors: {
		backgroundGradient: { type: 'radial', start: '#2a2a36', end: '#121219' },
		hands: { hour: '#f2f2f5', minute: '#f2f2f5', second },
		markers: { hour: 'rgba(255,255,255,0.35)' },
		center: { dot: second },
		...extra,
	},
});

const light = (
	style: HandStyle,
	w: [number, number, number],
	ink: string,
	second: string,
	background: string,
): AnalogClockConfig => ({
	theme: 'custom',
	hands: {
		style,
		hour: { length: 0.5, width: w[0] },
		minute: { length: 0.76, width: w[1] },
		second: { length: 0.86, width: w[2] },
	},
	display: { markers: 'lines', hourMarkerWidth: 2, minuteMarkerWidth: 0.5 },
	customColors: {
		background,
		hands: { hour: ink, minute: ink, second },
		markers: { hour: ink, minute: 'rgba(0,0,0,0.25)' },
		center: { dot: second },
	},
});

export const HAND_STYLE_OPTIONS: HandStyleOption[] = [
	{
		value: 'classic',
		label: 'Classic',
		widths: [6, 6, 4],
		description: 'The original rounded line hands (default).',
		tip: 'Works on any dial. Thin widths (4/3/1) look refined, thick ones (7/7/5) look bold and playful.',
		preview: light('classic', [5, 4, 1.5], '#1c1c22', '#e5484d', '#f4f4f5'),
	},
	{
		value: 'sword',
		label: 'Sword',
		widths: [7, 6, 2],
		description: 'Tapered blade, widest just past the pivot.',
		tip: 'Sporty and classic. Pair with lines or lines-numbers and a contrasting second hand.',
		preview: dark('sword', [7, 6, 2], '#ff8a3d'),
	},
	{
		value: 'leaf',
		label: 'Leaf',
		widths: [7, 6, 2],
		description: 'Curved leaf (feuille) silhouette.',
		tip: 'Elegant and calm. Best on light, warm dials (cream, sage, blush) with thin line markers.',
		preview: light('leaf', [7, 6, 1.5], '#2e4636', '#c2703d', '#e6ebe1'),
	},
	{
		value: 'arrow',
		label: 'Arrow',
		widths: [8, 7, 3],
		description: 'Slim shaft with an arrowhead tip.',
		tip: 'Pilot / outdoor look. Pair with numerals and a bright accent color.',
		preview: dark('arrow', [8, 7, 3], '#ffb703', { hands: { hour: '#ffb703', minute: '#ffb703', second: '#fb8500' } }),
	},
	{
		value: 'pomme',
		label: 'Pomme',
		widths: [6, 5, 3],
		description: 'Breguet-style hollow apple near the tip.',
		tip: 'Pure classic. Use blue or black hands on ivory, ideally with Roman numerals.',
		preview: light('pomme', [6, 5, 1.5], '#1d3a8a', '#1d3a8a', '#fbf8f1'),
	},
	{
		value: 'diver',
		label: 'Diver',
		widths: [8, 7, 3],
		usesLume: true,
		description: 'Tool-watch pair: broad arrow hour, sword minute, glowing lume.',
		tip: 'Set customColors.hands.lume. Bold dot markers and an orange or red second hand complete the look.',
		preview: dark('diver', [8, 7, 3], '#ff5a1f', {
			hands: { hour: '#f2f2f5', minute: '#f2f2f5', second: '#ff5a1f', lume: '#bfeee0' },
		}),
	},
	{
		value: 'neon',
		label: 'Neon',
		widths: [10, 9, 4.5],
		description: 'Glowing neon tubes with a light bloom and a ring around the pivot.',
		tip: 'Needs a dark dial. Use saturated colors (pink, cyan, amber), skip numerals and keep markers faint.',
		preview: {
			theme: 'custom',
			hands: {
				style: 'neon',
				hour: { length: 0.5, width: 10 },
				minute: { length: 0.72, width: 9 },
				second: { length: 0.86, width: 4.5 },
			},
			display: { markers: 'dots', hourMarkerWidth: 2, minuteMarkerWidth: 0 },
			customColors: {
				backgroundGradient: { type: 'radial', start: '#231040', end: '#08040f' },
				hands: { hour: '#ff3cac', minute: '#2bd2ff', second: '#ffb347' },
				markers: { hour: 'rgba(255,255,255,0.3)' },
				center: { dot: '#ffffff' },
			},
		},
	},
	{
		value: 'compass',
		label: 'Compass',
		widths: [8, 7, 3],
		description: 'Two-tone compass needle.',
		tip: 'Give hour and minute different colors (e.g. red and navy) on a parchment or light dial.',
		preview: {
			...light('compass', [8, 7, 2], '#1d3557', '#1d3557', '#f0ead6'),
			customColors: {
				background: '#f0ead6',
				hands: { hour: '#b23a48', minute: '#1d3557', second: '#1d3557' },
				markers: { hour: '#1d3557', minute: 'rgba(0,0,0,0.25)' },
				center: { dot: '#1d3557' },
			},
		},
	},
	{
		value: 'dauphine',
		label: 'Dauphine',
		widths: [5, 4.5, 1.2],
		description: 'Faceted 1960s triangles that catch the light.',
		tip: 'Dress-watch style. Silver or gold hands on a deep gradient dial, with a thin border.',
		preview: {
			theme: 'custom',
			hands: {
				style: 'dauphine',
				hour: { length: 0.5, width: 5 },
				minute: { length: 0.76, width: 4.5 },
				second: { length: 0.86, width: 1.2 },
			},
			display: { markers: 'lines', hourMarkerWidth: 2.5, minuteMarkerWidth: 0.5 },
			customColors: {
				backgroundGradient: { type: 'radial', start: '#2b4a80', end: '#0e1d3a' },
				hands: { hour: '#e7eaef', minute: '#e7eaef', second: '#e7eaef' },
				markers: { hour: '#e7eaef', minute: 'rgba(231,234,239,0.45)' },
				center: { dot: '#e7eaef' },
			},
		},
	},
	{
		value: 'capsule',
		label: 'Capsule',
		widths: [7, 6, 1.5],
		description: 'Smartwatch style: thin stem, wide rounded bar.',
		tip: 'Modern and clean. Great on flat or pastel dials and on true black with a bright second hand.',
		preview: dark('capsule', [7, 6, 1.5], '#ff9f0a'),
	},
	{
		value: 'glass',
		label: 'Glass',
		widths: [9, 8, 3],
		description: 'Frosted translucent hands with a crisp edge.',
		tip: 'Needs a colorful gradient behind it so the frosting shows. White or deep green hands work best.',
		preview: {
			theme: 'custom',
			hands: {
				style: 'glass',
				hour: { length: 0.5, width: 9 },
				minute: { length: 0.74, width: 8 },
				second: { length: 0.86, width: 3 },
			},
			display: { markers: 'dots', hourMarkerWidth: 2.5, minuteMarkerWidth: 0 },
			customColors: {
				backgroundGradient: { type: 'linear', start: '#ff7e5f', end: '#feb47b', angle: 135 },
				hands: { hour: '#ffffff', minute: '#ffffff', second: '#ffffff' },
				markers: { hour: 'rgba(255,255,255,0.8)' },
				center: { dot: '#ffffff' },
			},
		},
	},
	{
		value: 'segment',
		label: 'Segment',
		widths: [8, 7, 1.5],
		description: 'Hands built from rounded dashes.',
		tip: 'Bold and graphic. Use widths of 7+ and flat, saturated dials. Shorten the minute hand (0.7) when using numerals.',
		preview: dark('segment', [8, 7, 1.5], '#c6ff3d'),
	},
	{
		value: 'fade',
		label: 'Fade',
		widths: [10, 8, 2],
		description: 'Hands that fade in from the center to a solid tip.',
		tip: 'Sleek and layered. Use widths of 8+ on gradients or light grey; keep markers minimal.',
		preview: {
			theme: 'custom',
			hands: {
				style: 'fade',
				hour: { length: 0.52, width: 10 },
				minute: { length: 0.8, width: 8 },
				second: { length: 0.88, width: 2 },
			},
			display: { markers: 'lines', hourMarkerWidth: 2, minuteMarkerWidth: 0 },
			customColors: {
				backgroundGradient: { type: 'linear', start: '#312e81', end: '#db2777', angle: 200 },
				hands: { hour: '#ffffff', minute: '#ffffff', second: '#fde68a' },
				markers: { hour: 'rgba(255,255,255,0.45)' },
				center: { dot: '#ffffff' },
			},
		},
	},
	{
		value: 'arc',
		label: 'Arc',
		widths: [9, 6, 9],
		description: "Progress arcs that fill from 12 o'clock instead of pointers.",
		tip: "Activity-ring look. Give each ring its own color and hide markers (markers: 'none').",
		preview: {
			theme: 'custom',
			hands: {
				style: 'arc',
				hour: { length: 0.5, width: 9 },
				minute: { length: 0.7, width: 8 },
				second: { length: 0.9, width: 8 },
			},
			display: { markers: 'none' },
			customColors: {
				background: '#000000',
				hands: { hour: '#00d8ff', minute: '#a6ff00', second: '#fa114f' },
				center: { dot: '#ffffff' },
			},
		},
	},
];
