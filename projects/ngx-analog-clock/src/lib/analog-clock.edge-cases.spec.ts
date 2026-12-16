import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Component, NgZone } from '@angular/core';
import { AnalogClockComponent } from './analog-clock.component';
import { AnalogClockConfig } from './analog-clock.interface';
import { subscribeToSecondTicker } from './clock-ticker';

/** Rare paths and safety guards that the behavior specs do not reach */
describe('AnalogClockComponent edge cases', () => {
	const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
	const at = (h: number, m = 0, s = 0) => new Date(2024, 0, 15, h, m, s);
	const el = (fixture: ComponentFixture<AnalogClockComponent>) => fixture.nativeElement as HTMLElement;

	function create(config: AnalogClockConfig): ComponentFixture<AnalogClockComponent> {
		const fixture = TestBed.createComponent(AnalogClockComponent);
		fixture.componentInstance.config = config;
		fixture.detectChanges();
		return fixture;
	}

	/** Replaces IntersectionObserver so a test can report visibility itself */
	function fakeIntersectionObserver() {
		const callbacks: ((entries: Partial<IntersectionObserverEntry>[]) => void)[] = [];
		class FakeObserver {
			constructor(callback: (entries: Partial<IntersectionObserverEntry>[]) => void) {
				callbacks.push(callback);
			}
			observe(): void {}
			disconnect(): void {}
		}
		vi.stubGlobal('IntersectionObserver', FakeObserver);
		return {
			report: (entries: Partial<IntersectionObserverEntry>[]) => callbacks.forEach((callback) => callback(entries)),
		};
	}

	afterEach(() => vi.unstubAllGlobals());

	describe('geometry helpers', () => {
		it('should give the second hand angle in radians', () => {
			const component = create({ time: at(12, 0, 15), hands: { smooth: false } }).componentInstance;
			// 15 s points to 3 o'clock, which is angle 0
			expect(component.secondAngleValue()).toBeCloseTo(0, 10);
		});

		it('should return no shaped hands for the classic style', () => {
			expect(create({ time: at(3, 0) }).componentInstance.shapedHands()).toEqual([]);
		});

		it('should leave out a hidden hand of a shaped style', () => {
			const fixture = create({ time: at(3, 0), hands: { style: 'sword', minute: { show: false } } });
			expect(fixture.componentInstance.shapedHands().map((hand) => hand.key)).toEqual(['hour', 'second']);
			expect(el(fixture).querySelector('g.minute-hand')).toBeFalsy();
		});

		it('should place the label closer to the center on a small clock', () => {
			const small = create({ size: 120, time: at(3, 0), label: { text: 'A' } }).componentInstance;
			const large = create({ size: 300, time: at(3, 0), label: { text: 'A' } }).componentInstance;
			// share of the radius between the center and the label
			const share = (clock: AnalogClockComponent) => (clock.center() - clock.labelY()) / clock.radius();
			expect(share(small)).toBeCloseTo(0.35, 10);
			expect(share(large)).toBeCloseTo(0.4, 10);
		});

		it('should start the shape cache over when it grows past its limit', () => {
			const fixture = create({ time: at(3, 0), hands: { style: 'sword' } });
			const cache = (fixture.componentInstance as any).shapedPartsCache as Map<string, unknown>;
			let largest = 0;
			for (let i = 0; i < 40; i++) {
				fixture.componentRef.setInput('config', { hands: { hour: { width: 2 + i * 0.25 } } });
				fixture.detectChanges();
				largest = Math.max(largest, cache.size);
			}
			expect(largest).toBeGreaterThan(30);
			expect(cache.size).toBeLessThan(largest);
			expect(el(fixture).querySelector('g.hour-hand path')!.getAttribute('d')).not.toMatch(/NaN|undefined/);
		});
	});

	describe('input changes', () => {
		it('should keep the animation running when hands change but smooth does not', () => {
			const fixture = TestBed.createComponent(AnalogClockComponent);
			fixture.componentRef.setInput('hands', { smooth: true });
			fixture.detectChanges();
			const component = fixture.componentInstance as any;
			const ticker = component.stopTicker;
			expect(ticker).toBeDefined();

			fixture.componentRef.setInput('hands', { smooth: true, hour: { width: 9 } });
			fixture.detectChanges();
			expect(component.stopTicker).toBe(ticker);
			fixture.destroy();
		});

		it('should run as a live clock when the time input is bound to undefined from the start', () => {
			@Component({ standalone: true, imports: [AnalogClockComponent], template: `<ngx-analog-clock [time]="time" />` })
			class Host {
				time: Date | undefined = undefined;
			}

			const fixture = TestBed.createComponent(Host);
			fixture.detectChanges();
			const now = new Date();
			const label = (fixture.nativeElement as HTMLElement)
				.querySelector('.clock-container')!
				.getAttribute('aria-label');
			expect(label).toBe(`Current time: ${now.getHours()}:${now.getMinutes().toString().padStart(2, '0')}`);
			fixture.destroy();
		});

		it('should switch a live clock to a fixed time given through config', () => {
			const fixture = create({ hands: { smooth: false } });
			const component = fixture.componentInstance as any;
			expect(component.stopSecondTicker).toBeDefined();

			fixture.componentRef.setInput('config', { time: at(4, 20) });
			fixture.detectChanges();
			expect(fixture.componentInstance.getAriaLabel()).toBe('Current time: 4:20');
			expect(component.stopSecondTicker).toBeUndefined();
		});
	});

	describe('visibility', () => {
		it('should ignore a visibility report without entries', () => {
			const observer = fakeIntersectionObserver();
			const fixture = create({});
			const component = fixture.componentInstance as any;
			expect(() => observer.report([])).not.toThrow();
			expect(component.visible).toBe(true);
			expect(component.stopTicker).toBeDefined();
			fixture.destroy();
		});

		it('should only remember the visibility of a clock that is not animating', () => {
			const observer = fakeIntersectionObserver();
			const fixture = create({ hands: { smooth: false } });
			const component = fixture.componentInstance as any;

			observer.report([{ isIntersecting: false }]);
			expect(component.visible).toBe(false);
			expect(component.stopTicker).toBeUndefined();

			observer.report([{ isIntersecting: true }]);
			expect(component.visible).toBe(true);
			expect(component.stopTicker).toBeUndefined();
			fixture.destroy();
		});

		it('should pause and resume an animating clock', () => {
			const observer = fakeIntersectionObserver();
			const fixture = create({});
			const component = fixture.componentInstance as any;

			observer.report([{ isIntersecting: false }]);
			expect(component.stopTicker).toBeUndefined();
			observer.report([{ isIntersecting: true }]);
			expect(component.stopTicker).toBeDefined();
			fixture.destroy();
		});

		it('should never hold two animation subscriptions', async () => {
			const fixture = create({});
			const component = fixture.componentInstance as any;
			const ticker = component.stopTicker;
			component.subscribeToAnimation();
			expect(component.stopTicker).toBe(ticker);

			fixture.destroy();
			const frames = vi.spyOn(window, 'requestAnimationFrame');
			await wait(100);
			expect(frames).not.toHaveBeenCalled();
		});
	});

	describe('drawing between template updates', () => {
		it('should not draw a hand whose element is still of the old kind', () => {
			const fixture = create({ time: at(3, 0) });
			const component = fixture.componentInstance as any;
			const line = el(fixture).querySelector('line.hour-hand')!;
			const before = line.getAttribute('x2');

			// The style changed, but the template has not rendered the shaped hands yet
			fixture.componentInstance.hands = { style: 'sword' };
			component.handElements = undefined;
			expect(() => component.renderFrame()).not.toThrow();
			expect(line.getAttribute('transform')).toBeNull();
			expect(line.getAttribute('x2')).toBe(before);
		});

		it('should leave an arc hand alone when its paths do not match the shape', () => {
			const fixture = create({ time: at(3, 0), hands: { style: 'arc' } });
			const component = fixture.componentInstance as any;
			const hand = el(fixture).querySelector('g.second-hand')!;
			hand.removeChild(hand.lastElementChild!);
			const remaining = Array.from(hand.children).map((path) => path.getAttribute('d'));

			component.handElements = undefined;
			expect(() => component.renderFrame()).not.toThrow();
			expect(Array.from(hand.children).map((path) => path.getAttribute('d'))).toEqual(remaining);
		});
	});

	describe('second ticker', () => {
		it('should not schedule another update when its last listener leaves while being notified', () => {
			vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'Date'] });
			vi.setSystemTime(new Date(2024, 0, 15, 10, 0, 0, 500));
			const zone = TestBed.inject(NgZone);
			let calls = 0;
			const stop: () => void = subscribeToSecondTicker(zone, () => {
				calls++;
				stop();
			});

			vi.advanceTimersByTime(600);
			expect(calls).toBe(1);
			expect(vi.getTimerCount()).toBe(0);

			vi.advanceTimersByTime(3000);
			expect(calls).toBe(1);
		});
	});
});
