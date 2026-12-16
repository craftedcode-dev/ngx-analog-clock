import { SecondHandMotion, TimeFormat } from './analog-clock.interface';

/**
 * Internal time maths of the clock. Not part of the public API.
 *
 * The clock works with "wall-clock milliseconds": an instant shifted so that its UTC fields
 * read as the time to show. That keeps every calculation free of the local timezone.
 */

export interface HandAngles {
	hour: number;
	minute: number;
	second: number;
}

const DAY_MS = 86_400_000;
const TO_RADIANS = Math.PI / 180;

/** How long a 'glide' second hand travels to the next second, in milliseconds; it rests for the remainder */
const GLIDE_MS = 400;
/** How long a 'bounce' second hand keeps swinging after its jump, in milliseconds */
const BOUNCE_MS = 500;
/** First swing past the second, in seconds on the dial before damping (about 0.8 degrees at its peak) */
const BOUNCE_REACH = 0.22;

export const SECOND_HAND_MOTIONS: readonly SecondHandMotion[] = ['smooth', 'step', 'glide', 'bounce'];

/** Milliseconds to add to an instant so that its UTC fields read as the local wall-clock time */
export function localWallOffset(epochMs: number): number {
	return -new Date(epochMs).getTimezoneOffset() * 60_000;
}

/**
 * Position of the second hand, in seconds, `ms` milliseconds into second `seconds`.
 * `live` is false for a clock that is not animating (fixed time, out of view, server):
 * a gliding or bouncing hand then rests on its second.
 */
function secondHandPosition(seconds: number, ms: number, motion: SecondHandMotion, live: boolean): number {
	if (motion === 'smooth') return seconds + ms / 1000;
	if (motion === 'glide' && live && ms > 1000 - GLIDE_MS) {
		// Leaves early, speeds up and slows down, and arrives exactly when the next second starts
		const progress = (ms - (1000 - GLIDE_MS)) / GLIDE_MS;
		return seconds + (progress < 0.5 ? 4 * progress ** 3 : 1 - (2 - 2 * progress) ** 3 / 2);
	}
	if (motion === 'bounce' && live && ms < BOUNCE_MS) {
		// The hand snaps to the new second and rings like a spring: past it, back, and to rest
		const progress = ms / BOUNCE_MS;
		return seconds + BOUNCE_REACH * Math.exp(-5 * progress) * Math.sin(5 * Math.PI * progress);
	}
	return seconds;
}

/**
 * Hand angles in radians (0 points to 3 o'clock) for a wall-clock time in milliseconds.
 * Smooth hands move continuously; otherwise the minute hand steps. The second hand moves as `motion` says.
 */
export function handAngles(wallMs: number, smooth: boolean, motion: SecondHandMotion, live: boolean): HandAngles {
	const dayMs = ((wallMs % DAY_MS) + DAY_MS) % DAY_MS;
	const totalSeconds = Math.floor(dayMs / 1000);
	const seconds = totalSeconds % 60;
	const minutes = Math.floor(totalSeconds / 60) % 60;
	const hours = Math.floor(totalSeconds / 3600) % 12;

	return {
		hour: ((hours + minutes / 60) * 30 - 90) * TO_RADIANS,
		minute: ((smooth ? minutes + seconds / 60 : minutes) * 6 - 90) * TO_RADIANS,
		second: (secondHandPosition(seconds, dayMs % 1000, motion, live) * 6 - 90) * TO_RADIANS,
	};
}

/** Formatter that reads the wall-clock fields of an instant in `timezone`; throws for an unknown timezone */
export function createTimezoneFormatter(timezone: string): Intl.DateTimeFormat {
	return new Intl.DateTimeFormat('en-US', {
		timeZone: timezone,
		year: 'numeric',
		month: '2-digit',
		day: '2-digit',
		hour: '2-digit',
		minute: '2-digit',
		second: '2-digit',
		hour12: false,
	});
}

/**
 * Milliseconds to add to an instant so that its UTC fields read as the wall-clock time of the
 * formatter's timezone. The time is never turned into a local Date on the way, so it is right even
 * when that wall-clock time does not exist locally (the hour skipped when summer time starts).
 */
export function timezoneWallOffset(instant: number, formatter: Intl.DateTimeFormat): number {
	const fields: Record<string, number> = {};
	for (const part of formatter.formatToParts(instant)) {
		if (part.type !== 'literal') fields[part.type] = parseInt(part.value, 10);
	}

	// Some engines write midnight as hour 24
	const wall = Date.UTC(
		fields['year'],
		fields['month'] - 1,
		fields['day'],
		fields['hour'] % 24,
		fields['minute'],
		fields['second'],
	);
	// The formatter drops the milliseconds, so they are dropped from the instant as well
	return wall - Math.floor(instant / 1000) * 1000;
}

/** The Date that `tick` carries for a wall-clock time: its local fields hold the time of the clock */
export function wallToLocalDate(wallMs: number): Date {
	const wall = new Date(wallMs);
	return new Date(
		wall.getUTCFullYear(),
		wall.getUTCMonth(),
		wall.getUTCDate(),
		wall.getUTCHours(),
		wall.getUTCMinutes(),
		wall.getUTCSeconds(),
	);
}

/** Text of the digital readout for a wall-clock time, e.g. "14:30:05" or "02:30 PM" */
export function formatDigitalTime(wall: Date, format: TimeFormat, showSeconds: boolean): string {
	const hours = wall.getUTCHours();
	const minutes = wall.getUTCMinutes().toString().padStart(2, '0');
	const seconds = wall.getUTCSeconds().toString().padStart(2, '0');

	if (format === '12h') {
		const hours12 = (hours % 12 || 12).toString().padStart(2, '0');
		const ampm = hours >= 12 ? 'PM' : 'AM';
		return showSeconds ? `${hours12}:${minutes}:${seconds} ${ampm}` : `${hours12}:${minutes} ${ampm}`;
	}

	const hoursStr = hours.toString().padStart(2, '0');
	return showSeconds ? `${hoursStr}:${minutes}:${seconds}` : `${hoursStr}:${minutes}`;
}

/** Date line of the digital readout for a wall-clock time, e.g. "Jan 15, 2024" */
export function formatDigitalDate(wall: Date): string {
	// The wall-clock time is held in the UTC fields, so it is formatted as UTC
	return wall.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric', timeZone: 'UTC' });
}

/** The time as screen readers hear it, e.g. "14:30" or "2:30 PM" */
export function formatSpokenTime(wall: Date, format: TimeFormat | undefined): string {
	const hours = wall.getUTCHours();
	const minutes = wall.getUTCMinutes().toString().padStart(2, '0');

	if (format === '12h') {
		const hours12 = hours % 12 || 12;
		const ampm = hours >= 12 ? 'PM' : 'AM';
		return `${hours12}:${minutes} ${ampm}`;
	}
	return `${hours}:${minutes}`;
}
