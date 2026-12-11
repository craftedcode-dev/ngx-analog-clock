/// <reference types="jasmine" />

import { TestBed } from '@angular/core/testing';
import { NgZone } from '@angular/core';
import { subscribeToClockTicker, subscribeToSecondTicker } from './clock-ticker';

describe('clock tickers', () => {
	let zone: NgZone;
	const wait = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

	beforeEach(() => {
		zone = TestBed.inject(NgZone);
	});

	afterEach(() => jasmine.clock().uninstall());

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
			const runSpy = spyOn(zone, 'run').and.callThrough();
			let a = 0;
			let b = 0;
			const stopA = subscribeToClockTicker(zone, () => a++);
			const stopB = subscribeToClockTicker(zone, () => b++);
			await wait(200);
			stopA();
			stopB();
			expect(a).toBeGreaterThan(0);
			expect(Math.abs(a - b)).toBeLessThanOrEqual(1);
			expect(runSpy.calls.count()).toBeLessThanOrEqual(Math.max(a, b) + 1);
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
			const rafSpy = spyOn(window, 'requestAnimationFrame').and.callThrough();
			await wait(200);
			stop();
			expect(rafSpy.calls.count()).toBeLessThan(30);
		});

		it('should stop requesting frames after the last listener leaves', async () => {
			const stop = subscribeToClockTicker(zone, () => {});
			await wait(50);
			stop();
			const rafSpy = spyOn(window, 'requestAnimationFrame').and.callThrough();
			await wait(100);
			expect(rafSpy).not.toHaveBeenCalled();
		});
	});

	describe('second ticker', () => {
		it('should fire right after every full second', () => {
			jasmine.clock().install();
			jasmine.clock().mockDate(new Date(2024, 0, 15, 10, 0, 0, 250));
			const seconds: number[] = [];
			const stop = subscribeToSecondTicker(zone, () => seconds.push(new Date().getSeconds()));

			jasmine.clock().tick(749);
			expect(seconds).toEqual([]);
			jasmine.clock().tick(1);
			expect(seconds).toEqual([1]);
			jasmine.clock().tick(2000);
			expect(seconds).toEqual([1, 2, 3]);
			stop();
		});

		it('should fire once per second for any number of listeners', () => {
			jasmine.clock().install();
			jasmine.clock().mockDate(new Date(2024, 0, 15, 10, 0, 0, 0));
			const runSpy = spyOn(zone, 'run').and.callThrough();
			const counts = [0, 0, 0];
			const stops = counts.map((_, i) => subscribeToSecondTicker(zone, () => counts[i]++));

			jasmine.clock().tick(3000);
			stops.forEach(stop => stop());
			expect(counts).toEqual([3, 3, 3]);
			expect(runSpy).toHaveBeenCalledTimes(3);
		});

		it('should not fire twice for the same second after a late timer', () => {
			jasmine.clock().install();
			jasmine.clock().mockDate(new Date(2024, 0, 15, 10, 0, 0, 900));
			const seconds: number[] = [];
			const stop = subscribeToSecondTicker(zone, () => seconds.push(new Date().getSeconds()));

			// The page was busy: the timer fires 600ms late, then the next one is aligned again
			jasmine.clock().mockDate(new Date(2024, 0, 15, 10, 0, 1, 500));
			jasmine.clock().tick(100);
			expect(seconds).toEqual([1]);
			jasmine.clock().tick(900);
			expect(seconds).toEqual([1, 2]);
			stop();
		});

		it('should stop after the last listener leaves and restart for a new one', () => {
			jasmine.clock().install();
			jasmine.clock().mockDate(new Date(2024, 0, 15, 10, 0, 0, 0));
			let a = 0;
			const stopA = subscribeToSecondTicker(zone, () => a++);
			jasmine.clock().tick(1000);
			stopA();
			jasmine.clock().tick(3000);
			expect(a).toBe(1);

			let b = 0;
			const stopB = subscribeToSecondTicker(zone, () => b++);
			jasmine.clock().tick(2000);
			stopB();
			expect(b).toBe(2);
		});
	});
});
