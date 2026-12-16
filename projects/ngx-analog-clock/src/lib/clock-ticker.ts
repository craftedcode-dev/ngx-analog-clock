import { NgZone } from '@angular/core';

/**
 * Internal shared tickers. Not part of the public API.
 *
 * All clocks on a page share one animation loop and one per-second timer. Both run outside
 * Angular, so they never keep the app from becoming stable (e.g. for hydration).
 *
 * The animation loop also notifies its listeners outside Angular: they move the hands by writing
 * to the DOM, so an animation frame never causes a change detection. The per-second timer
 * re-enters each Angular zone once per update and notifies every clock of that zone together,
 * so a page with many clocks triggers one change detection per second instead of one per clock.
 * Each ticker stops as soon as its last listener unsubscribes.
 */

type Listener = () => void;

/**
 * Starts a timer loop that calls `notify` on every update. `isCurrent()` turns false once
 * the loop was stopped, so a loop that was stopped while notifying does not reschedule.
 */
type StartLoop = (notify: () => void, isCurrent: () => boolean) => void;

interface Ticker {
	subscribe(zone: NgZone, listener: Listener): () => void;
}

function createTicker(startLoop: StartLoop, stopLoop: () => void, notifyInZone: boolean): Ticker {
	const listenersByZone = new Map<NgZone, Set<Listener>>();
	let generation = 0;
	let running = false;

	const notify = () => {
		listenersByZone.forEach((listeners, zone) => {
			if (notifyInZone) zone.run(() => listeners.forEach((listener) => listener()));
			else listeners.forEach((listener) => listener());
		});
	};

	return {
		subscribe(zone, listener) {
			let listeners = listenersByZone.get(zone);
			if (!listeners) {
				listeners = new Set();
				listenersByZone.set(zone, listeners);
			}
			listeners.add(listener);

			if (!running) {
				running = true;
				const loop = ++generation;
				zone.runOutsideAngular(() => startLoop(notify, () => loop === generation));
			}

			return () => {
				const current = listenersByZone.get(zone);
				if (!current?.delete(listener)) return;

				if (current.size === 0) listenersByZone.delete(zone);
				if (listenersByZone.size === 0 && running) {
					running = false;
					generation++;
					stopLoop();
				}
			};
		},
	};
}

// ---- Animation loop: ~30 updates per second, on animation frames ----

const FRAME_INTERVAL = 1000 / 30;
/**
 * Frame timestamps jitter around the display's refresh interval. Without a tolerance a frame
 * that arrives a fraction of a millisecond early is skipped, and a 60 Hz display gets about
 * 20 uneven updates per second instead of 30.
 */
const FRAME_TOLERANCE = 4;
let frameId = 0;

const animationTicker = createTicker(
	(notify, isCurrent) => {
		let lastFrameTime = 0;
		const frame = (timestamp: number) => {
			if (timestamp - lastFrameTime >= FRAME_INTERVAL - FRAME_TOLERANCE) {
				lastFrameTime = timestamp;
				notify();
			}
			if (isCurrent()) frameId = requestAnimationFrame(frame);
		};
		frameId = requestAnimationFrame(frame);
	},
	() => {
		cancelAnimationFrame(frameId);
	},
	false,
);

// ---- Second timer: fires right after every full second ----

let secondTimerId: ReturnType<typeof setTimeout> | undefined;

const secondTicker = createTicker(
	(notify, isCurrent) => {
		// Listeners already show the second the loop starts in
		let lastSecond = Math.floor(Date.now() / 1000);
		const scheduleNext = () => {
			secondTimerId = setTimeout(onTimer, 1000 - (Date.now() % 1000));
		};
		const onTimer = () => {
			const second = Math.floor(Date.now() / 1000);
			if (second === lastSecond) {
				// Woke up just before the full second; updating now would show the old second again
				scheduleNext();
				return;
			}
			lastSecond = second;
			notify();
			if (isCurrent()) scheduleNext();
		};
		scheduleNext();
	},
	() => {
		clearTimeout(secondTimerId);
	},
	true,
);

/** Calls `listener` outside Angular on every animation update (~30 per second) until the returned function is called */
export function subscribeToClockTicker(zone: NgZone, listener: Listener): () => void {
	return animationTicker.subscribe(zone, listener);
}

/** Calls `listener` right after every full second until the returned function is called */
export function subscribeToSecondTicker(zone: NgZone, listener: Listener): () => void {
	return secondTicker.subscribe(zone, listener);
}
