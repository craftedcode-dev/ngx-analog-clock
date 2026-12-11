import { NgZone } from '@angular/core';

/**
 * Internal shared tickers. Not part of the public API.
 *
 * All clocks on a page share one animation loop and one per-second timer. Both run outside
 * Angular (so they never keep the app from becoming stable, e.g. for hydration) and re-enter
 * each Angular zone once per update, notifying every clock of that zone together. A page with
 * many clocks therefore triggers one change detection per update instead of one per clock.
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

function createTicker(startLoop: StartLoop, stopLoop: () => void): Ticker {
	const listenersByZone = new Map<NgZone, Set<Listener>>();
	let generation = 0;
	let running = false;

	const notify = () => {
		listenersByZone.forEach((listeners, zone) => {
			zone.run(() => listeners.forEach(listener => listener()));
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
		}
	};
}

// ---- Animation loop: ~30 updates per second, on animation frames ----

const FRAME_INTERVAL = 1000 / 30;
let frameId: number | undefined;

const animationTicker = createTicker(
	(notify, isCurrent) => {
		let lastFrameTime = 0;
		const frame = (timestamp: number) => {
			if (timestamp - lastFrameTime >= FRAME_INTERVAL) {
				lastFrameTime = timestamp;
				notify();
			}
			if (isCurrent()) frameId = requestAnimationFrame(frame);
		};
		frameId = requestAnimationFrame(frame);
	},
	() => {
		if (frameId !== undefined) cancelAnimationFrame(frameId);
		frameId = undefined;
	}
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
		if (secondTimerId !== undefined) clearTimeout(secondTimerId);
		secondTimerId = undefined;
	}
);

/** Calls `listener` on every animation update (~30 per second) until the returned function is called */
export function subscribeToClockTicker(zone: NgZone, listener: Listener): () => void {
	return animationTicker.subscribe(zone, listener);
}

/** Calls `listener` right after every full second until the returned function is called */
export function subscribeToSecondTicker(zone: NgZone, listener: Listener): () => void {
	return secondTicker.subscribe(zone, listener);
}
