import { TestBed } from '@angular/core/testing';
import { NgZone } from '@angular/core';
import { subscribeToClockTicker, subscribeToSecondTicker } from './clock-ticker';

/** Like the Jasmine clock these tests were written for: timers and Date are faked, animation frames and promises stay real */
const FAKE_TIMERS = {
	toFake: ['setTimeout', 'clearTimeout', 'setInterval', 'clearInterval', 'Date'] as (
		'setTimeout' | 'clearTimeout' | 'setInterval' | 'clearInterval' | 'Date'
	)[],
};

describe('clock tickers', () => {
	let zone: NgZone;
	const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

	beforeEach(() => {
		zone = TestBed.inject(NgZone);
	});

	afterEach(() => vi.useRealTimers());

	describe('animation ticker', () => {
		it('should update about 30 times per second', async () => {
			let calls = 0;
			const stop = subscribeToClockTicker(zone, () => calls++);
			await wait(500);
			stop();
			expect(calls).toBeGreaterThanOrEqual(5);
			expect(calls).toBeLessThanOrEqual(20);
		});

		it('should notify all listeners in one pass per zone', async () => {
			const runSpy = vi.spyOn(zone, 'run');
			let a = 0;
			let b = 0;
			const stopA = subscribeToClockTicker(zone, () => a++);
			const stopB = subscribeToClockTicker(zone, () => b++);
			await wait(200);
			stopA();
			stopB();
			expect(a).toBeGreaterThan(0);
			expect(Math.abs(a - b)).toBeLessThanOrEqual(1);
			expect(runSpy.mock.calls.length).toBeLessThanOrEqual(Math.max(a, b) + 1);
		});

		it('should allow unsubscribing twice', () => {
			const stop = subscribeToClockTicker(zone, () => {});
			stop();
			expect(() => stop()).not.toThrow();
		});

		it('should keep other listeners running when one unsubscribes while being notified', async () => {
			let other = 0;
			const stopSelf: () => void = subscribeToClockTicker(zone, () => stopSelf());
			const stopOther = subscribeToClockTicker(zone, () => other++);
			await wait(200);
			const before = other;
			await wait(200);
			stopOther();
			expect(before).toBeGreaterThan(0);
			expect(other).toBeGreaterThan(before);
		});

		it('should run a single loop when a listener resubscribes while being notified', async () => {
			let stop: () => void = () => {};
			let resubscribed = false;
			stop = subscribeToClockTicker(zone, function listener() {
				if (!resubscribed) {
					resubscribed = true;
					stop();
					stop = subscribeToClockTicker(zone, listener);
				}
			});
			await wait(50);
			const rafSpy = vi.spyOn(window, 'requestAnimationFrame');
			await wait(200);
			stop();
			expect(rafSpy.mock.calls.length).toBeLessThan(30);
		});

		it('should stop requesting frames after the last listener leaves', async () => {
			const stop = subscribeToClockTicker(zone, () => {});
			await wait(50);
			stop();
			const rafSpy = vi.spyOn(window, 'requestAnimationFrame');
			await wait(100);
			expect(rafSpy).not.toHaveBeenCalled();
		});
	});

	describe('second ticker', () => {
		it('should fire right after every full second', () => {
			vi.useFakeTimers(FAKE_TIMERS);
			vi.setSystemTime(new Date(2024, 0, 15, 10, 0, 0, 250));
			const seconds: number[] = [];
			const stop = subscribeToSecondTicker(zone, () => seconds.push(new Date().getSeconds()));

			vi.advanceTimersByTime(749);
			expect(seconds).toEqual([]);
			vi.advanceTimersByTime(1);
			expect(seconds).toEqual([1]);
			vi.advanceTimersByTime(2000);
			expect(seconds).toEqual([1, 2, 3]);
			stop();
		});

		it('should fire once per second for any number of listeners', () => {
			vi.useFakeTimers(FAKE_TIMERS);
			vi.setSystemTime(new Date(2024, 0, 15, 10, 0, 0, 0));
			const runSpy = vi.spyOn(zone, 'run');
			const counts = [0, 0, 0];
			const stops = counts.map((_, i) => subscribeToSecondTicker(zone, () => counts[i]++));

			vi.advanceTimersByTime(3000);
			stops.forEach((stop) => stop());
			expect(counts).toEqual([3, 3, 3]);
			expect(runSpy).toHaveBeenCalledTimes(3);
		});

		it('should not fire twice for the same second after a late timer', () => {
			vi.useFakeTimers(FAKE_TIMERS);
			vi.setSystemTime(new Date(2024, 0, 15, 10, 0, 0, 900));
			const seconds: number[] = [];
			const stop = subscribeToSecondTicker(zone, () => seconds.push(new Date().getSeconds()));

			// The page was busy: the timer fires 600ms late, then the next one is aligned again
			vi.setSystemTime(new Date(2024, 0, 15, 10, 0, 1, 500));
			vi.advanceTimersByTime(100);
			expect(seconds).toEqual([1]);
			vi.advanceTimersByTime(900);
			expect(seconds).toEqual([1, 2]);
			stop();
		});

		it('should stop after the last listener leaves and restart for a new one', () => {
			vi.useFakeTimers(FAKE_TIMERS);
			vi.setSystemTime(new Date(2024, 0, 15, 10, 0, 0, 0));
			let a = 0;
			const stopA = subscribeToSecondTicker(zone, () => a++);
			vi.advanceTimersByTime(1000);
			stopA();
			vi.advanceTimersByTime(3000);
			expect(a).toBe(1);

			let b = 0;
			const stopB = subscribeToSecondTicker(zone, () => b++);
			vi.advanceTimersByTime(2000);
			stopB();
			expect(b).toBe(2);
		});
	});
});
