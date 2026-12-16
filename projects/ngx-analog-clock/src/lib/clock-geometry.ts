import { ClockMarkers, NumberStyle } from './analog-clock.interface';

/**
 * Internal dial geometry and size rules of the clock. Not part of the public API.
 * Everything here is a pure function of the clock's size and options.
 */

export interface Position {
	x: number;
	y: number;
}

export interface MarkerCoords {
	x1: number;
	y1: number;
	x2: number;
	y2: number;
}

export interface NumberLabel extends Position {
	text: string;
}

export interface FaceGeometry {
	hourLines: MarkerCoords[];
	cardinalLines: MarkerCoords[];
	minuteLines: MarkerCoords[];
	hourDots: Position[];
	cardinalDots: Position[];
	minuteDots: Position[];
	numbers: NumberLabel[];
	cardinalNumbers: NumberLabel[];
}

/** The size widths and font sizes are tuned for; responsive clocks are drawn at it */
export const REFERENCE_SIZE = 200;

/** Defaults come in three steps: up to 150 px, up to 250 px, and larger */
export type SizeTier = 'small' | 'medium' | 'large';

export function sizeTier(size: number): SizeTier {
	if (size <= 150) return 'small';
	return size <= 250 ? 'medium' : 'large';
}

/** Picks the value of a size tier */
export function bySize<T>(tier: SizeTier, small: T, medium: T, large: T): T {
	if (tier === 'small') return small;
	return tier === 'medium' ? medium : large;
}

export function clamp(value: number, min: number, max: number): number {
	return Math.min(Math.max(value, min), max);
}

/** Hours that get a regular marker; 12, 3, 6 and 9 get a cardinal one */
export const HOUR_MARKERS: readonly number[] = [1, 2, 4, 5, 7, 8, 10, 11];
export const CARDINAL_MARKERS: readonly number[] = [0, 3, 6, 9];
export const NUMBER_HOURS: readonly number[] = Array.from({ length: 12 }, (_, i) => i);
/** Minutes that get a minute marker: all that are not on an hour marker */
export const MINUTE_MARKERS: readonly number[] = Array.from({ length: 60 }, (_, i) => i).filter((m) => m % 5 !== 0);

const ROMAN_NUMERALS: Record<number, string> = {
	1: 'I',
	2: 'II',
	3: 'III',
	4: 'IV',
	5: 'V',
	6: 'VI',
	7: 'VII',
	8: 'VIII',
	9: 'IX',
	10: 'X',
	11: 'XI',
	12: 'XII',
};

/** Radius of the dial: numerals on the rim need a little more room around it */
export function dialRadius(size: number, markers: ClockMarkers): number {
	const hasNumbers = markers === 'numbers' || markers === 'lines-numbers';
	return size / 2 - (hasNumbers ? 15 : 10);
}

/**
 * The point at `angle` radians (0 points to 3 o'clock), `share` of the radius away from the center.
 * A negative share lies on the opposite side.
 */
export function pointAt(center: number, angle: number, radius: number, share: number): Position {
	return { x: center + Math.cos(angle) * radius * share, y: center + Math.sin(angle) * radius * share };
}

/** Angle in radians of position `index` on a dial divided into hours or minutes */
function dialAngle(index: number, isHour: boolean): number {
	return (index * (isHour ? 30 : 6) - 90) * (Math.PI / 180);
}

/** Line marker from just inside the rim to the rim */
export function markerCoords(center: number, radius: number, index: number, isHour: boolean): MarkerCoords {
	const angle = dialAngle(index, isHour);
	const outerLength = isHour ? 0.85 : 0.95;

	return {
		x1: center + Math.cos(angle) * radius * outerLength,
		y1: center + Math.sin(angle) * radius * outerLength,
		x2: center + Math.cos(angle) * radius,
		y2: center + Math.sin(angle) * radius,
	};
}

export function dotPosition(center: number, radius: number, index: number, isHour: boolean): Position {
	const angle = dialAngle(index, isHour);
	const positionMultiplier = 0.92;

	return {
		x: center + Math.cos(angle) * radius * positionMultiplier,
		y: center + Math.sin(angle) * radius * positionMultiplier,
	};
}

/** How far from the center numerals sit, as a share of the radius */
export function numberPositionMultiplier(markers: ClockMarkers, tier: SizeTier): number {
	if (markers === 'lines-numbers' || markers === 'dots-numbers') return bySize(tier, 0.68, 0.7, 0.72);
	return bySize(tier, 0.85, 0.87, 0.88);
}

/** The numeral for an hour (0 is shown as 12) */
export function numberText(hour: number, style: NumberStyle): string {
	const displayHour = hour === 0 ? 12 : hour;
	return style === 'roman' ? ROMAN_NUMERALS[displayHour] : displayHour.toString();
}

/** Positions of all markers and numerals of a dial */
export function buildFaceGeometry(
	center: number,
	radius: number,
	multiplier: number,
	numberStyle: NumberStyle,
	withMinutes: boolean,
): FaceGeometry {
	const minutes = withMinutes ? MINUTE_MARKERS : [];
	const numberLabel = (hour: number): NumberLabel => {
		const angle = dialAngle(hour === 0 ? 12 : hour, true);
		return {
			x: center + Math.cos(angle) * radius * multiplier,
			y: center + Math.sin(angle) * radius * multiplier,
			text: numberText(hour, numberStyle),
		};
	};

	return {
		hourLines: HOUR_MARKERS.map((hour) => markerCoords(center, radius, hour, true)),
		cardinalLines: CARDINAL_MARKERS.map((hour) => markerCoords(center, radius, hour, true)),
		minuteLines: minutes.map((minute) => markerCoords(center, radius, minute, false)),
		hourDots: HOUR_MARKERS.map((hour) => dotPosition(center, radius, hour, true)),
		cardinalDots: CARDINAL_MARKERS.map((hour) => dotPosition(center, radius, hour === 0 ? 12 : hour, true)),
		minuteDots: minutes.map((minute) => dotPosition(center, radius, minute, false)),
		numbers: NUMBER_HOURS.map(numberLabel),
		cardinalNumbers: CARDINAL_MARKERS.map(numberLabel),
	};
}

/** Start and end of a linear gradient at `angle` degrees, in percent of the dial */
export function linearGradientCoordinates(angle: number): { x1: string; y1: string; x2: string; y2: string } {
	const radians = (angle - 90) * (Math.PI / 180);
	const x = Math.cos(radians);
	const y = Math.sin(radians);

	return {
		x1: `${50 - x * 50}%`,
		y1: `${50 - y * 50}%`,
		x2: `${50 + x * 50}%`,
		y2: `${50 + y * 50}%`,
	};
}

/** Clockwise degrees from 12 o'clock for a hand angle in radians */
export function toClockDegrees(angle: number): number {
	return Math.round(((angle * 180) / Math.PI + 90) * 1000) / 1000;
}
