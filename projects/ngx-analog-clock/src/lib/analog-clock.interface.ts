export type ClockTheme = 'light' | 'dark' | 'custom';
export type ClockMarkers = 'lines' | 'numbers' | 'dots' | 'lines-numbers' | 'dots-numbers' | 'none';
export type LabelPosition = 'top' | 'bottom';
export type TimeFormat = '12h' | '24h';
export type NumberStyle = 'arabic' | 'roman';
export type NumberWeight = 'light' | 'normal' | 'bold';
export type SecondHandMotion = 'smooth' | 'step' | 'glide' | 'bounce';
export type HandStyle =
	| 'classic'
	| 'sword'
	| 'leaf'
	| 'arrow'
	| 'pomme'
	| 'diver'
	| 'neon'
	| 'compass'
	| 'dauphine'
	| 'capsule'
	| 'glass'
	| 'segment'
	| 'fade'
	| 'arc';

export interface IndividualHandConfig {
	/** Show this hand (default: true) */
	show?: boolean;

	/** Hand length as percentage of radius (0-1, default varies by hand) */
	length?: number;

	/** Hand width in pixels (default: hour 6, minute 6, second 4; limits: hour 2-15, minute 1-10, second 1-5) */
	width?: number;
}

export interface HandConfig {
	/** Hour hand configuration */
	hour?: IndividualHandConfig;

	/** Minute hand configuration */
	minute?: IndividualHandConfig;

	/** Second hand configuration */
	second?: IndividualHandConfig;

	/** Enable smooth animation for clock hands (default: true) */
	smooth?: boolean;

	/**
	 * How the second hand moves. When it is not set the second hand follows `smooth`.
	 * - 'smooth': glides continuously
	 * - 'step': jumps once per second
	 * - 'glide': rests on each second, then travels softly to the next one (a step without the jerk)
	 * - 'bounce': jumps once per second and swings briefly before it settles, like a quartz wall clock
	 *
	 * The hour and minute hands keep following `smooth`.
	 */
	secondMotion?: SecondHandMotion;

	/**
	 * Shape of all three hands (default: 'classic').
	 * 'classic' keeps the original rounded line hands. Other styles draw shaped hands;
	 * for them `width` scales the shape and `length` sets where the tip ends.
	 */
	style?: HandStyle;
}

export interface DisplayConfig {
	/** Marker type - lines, numbers, dots, lines-numbers, dots-numbers, none (default: 'lines') */
	markers?: ClockMarkers;

	/** Show border/glow ring (default: false) */
	showBorder?: boolean;

	/** Border width in pixels (min: 1, max: 10, default: responsive based on size) */
	borderWidth?: number;

	/** Show inner ring (default: false) */
	showInnerRing?: boolean;

	/** Show center ring around center dot (default: false) */
	showCenterRing?: boolean;

	/** Number style - arabic (1,2,3) or roman (I,II,III) (default: 'arabic') */
	numberStyle?: NumberStyle;

	/** Number font size in pixels (min: 8, max: 32, default: responsive - 12/16/20 for 'numbers', 10/14/16 otherwise) */
	numberSize?: number;

	/** Number font weight - light (300), normal (400), bold (700) (default: 'normal') */
	numberWeight?: NumberWeight;

	/** Hour marker width/size in pixels - works for both lines and dots (lines: min 1, max 10, default 3; dots: min 1, max 8, default responsive 2-4) */
	hourMarkerWidth?: number;

	/** Minute marker width/size in pixels - works for both lines and dots (lines: min 0 to hide, max 5, default 1; dots: min 0.5, max 4, default responsive 1-1.5) */
	minuteMarkerWidth?: number;
}

export interface LabelConfig {
	/** Label text to display on clock */
	text: string;

	/** Label position - top or bottom (default: 'top') */
	position?: LabelPosition;
}

export interface DigitalDisplayConfig {
	/** Enable digital time display (default: false) */
	enabled: boolean;

	/** Time format - 12h or 24h (default: '24h') */
	format?: TimeFormat;

	/** Show seconds in digital time (default: true) */
	showSeconds?: boolean;

	/** Show date below time (default: false) */
	showDate?: boolean;

	/** Custom color for digital display (optional) */
	color?: string;
}

/** Background gradient configuration */
export interface GradientConfig {
	/** Gradient type - linear (directional) or radial (center to edges) */
	type?: 'linear' | 'radial';

	/** Start color (center color for radial gradients) */
	start: string;

	/** End color (edge color for radial gradients) */
	end: string;

	/** Gradient angle in degrees (0-360, only for linear gradients, default: 135) */
	angle?: number;
}

export interface ClockCustomColors {
	/** Clock background color (solid) */
	background?: string;

	/** Background gradient (overrides solid background if provided) */
	backgroundGradient?: GradientConfig;

	/** Border/glow ring color */
	border?: string;

	/** Hand colors */
	hands?: {
		hour?: string;
		minute?: string;
		second?: string;
		/** Lume (luminous inlay) color for the diver hand style */
		lume?: string;
	};

	/** Marker colors */
	markers?: {
		hour?: string;
		minute?: string;
		numbers?: string;
	};

	/** Center dot colors */
	center?: {
		dot?: string;
		ring?: string;
	};

	/** Inner ring color */
	innerRing?: string;

	/** Label text color */
	label?: string;
}

export interface AnalogClockConfig {
	/** Clock size in pixels (min: 100, default: 200) */
	size?: number;

	/** Clock theme - light, dark or custom (default: 'light') */
	theme?: ClockTheme;

	/**
	 * Scale the clock as a whole (default: false).
	 * The clock is drawn as designed for 200 px and scaled to `size`, so hands, markers and numerals
	 * keep their proportions at any size: widths and font sizes then mean "px on a 200 px clock".
	 * It also shrinks to its container when there is less room than `size`, e.g. on a phone,
	 * and may be smaller than 100 px. It never grows beyond `size`.
	 */
	responsive?: boolean;

	/** Timezone - 'local' or IANA timezone string like 'Europe/Belgrade' (default: 'local') */
	timezone?: string;

	/** Hand configuration */
	hands?: HandConfig;

	/** Display elements configuration */
	display?: DisplayConfig;

	/** Custom colors - works with any theme! */
	customColors?: ClockCustomColors;

	/** Label configuration (optional) */
	label?: LabelConfig;

	/** Digital display configuration (optional) */
	digitalDisplay?: DigitalDisplayConfig;

	/** Manual time mode - if provided, clock shows this time instead of realtime (optional) */
	time?: Date;

	/**
	 * Text read by screen readers instead of the default "Current time: 14:30" (optional).
	 * `{time}` is replaced by the displayed time, e.g. 'Trenutno vreme: {time}' or 'Stopwatch: {time}'.
	 * A text without `{time}` is used as it is.
	 */
	ariaLabel?: string;

	/** Custom CSS class to apply to the clock container for advanced styling (optional) */
	customClass?: string;
}
