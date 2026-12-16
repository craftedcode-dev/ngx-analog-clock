import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Component, EventEmitter, NgZone } from '@angular/core';
import { AnalogClockComponent } from './analog-clock.component';
import { AnalogClockConfig, GradientConfig, HandConfig, ClockCustomColors } from './analog-clock.interface';

/** Like the Jasmine clock these tests were written for: timers and Date are faked, animation frames and promises stay real */
const FAKE_TIMERS = {
	toFake: ['setTimeout', 'clearTimeout', 'setInterval', 'clearInterval', 'Date'] as (
		'setTimeout' | 'clearTimeout' | 'setInterval' | 'clearInterval' | 'Date'
	)[],
};

/**
 * Locks in the public behavior of the component: API surface, inputs, defaults, validation,
 * size-dependent values, time formatting and colors. These must not change between releases.
 */
describe('AnalogClockComponent public behavior', () => {
	beforeEach(async () => {
		await TestBed.configureTestingModule({ imports: [AnalogClockComponent] }).compileComponents();
	});

	afterEach(() => vi.useRealTimers());

	function createComponent(config: AnalogClockConfig): ComponentFixture<AnalogClockComponent> {
		const fixture = TestBed.createComponent(AnalogClockComponent);
		fixture.componentInstance.config = config;
		fixture.detectChanges();
		return fixture;
	}

	function createWithInputs(inputs: Record<string, unknown>): ComponentFixture<AnalogClockComponent> {
		const fixture = TestBed.createComponent(AnalogClockComponent);
		Object.entries(inputs).forEach(([name, value]) => fixture.componentRef.setInput(name, value));
		fixture.detectChanges();
		return fixture;
	}

	/** Re-renders the way an animation frame does: a signal read by the template changes */
	function rerender(fixture: ComponentFixture<AnalogClockComponent>): void {
		const component = fixture.componentInstance as any;
		component.animationTime.set(component.animationTime() + 1);
		fixture.detectChanges();
	}

	const el = (fixture: ComponentFixture<AnalogClockComponent>) => fixture.nativeElement as HTMLElement;
	const num = (element: Element | null, attr: string) => parseFloat(element!.getAttribute(attr)!);
	const at = (h: number, m = 0, s = 0) => new Date(2024, 0, 15, h, m, s);

	describe('API surface', () => {
		it('should keep all public members', () => {
			const component = createComponent({}).componentInstance as any;
			const members = [
				'getMarkerX1',
				'getMarkerY1',
				'getMarkerX2',
				'getMarkerY2',
				'getDotX',
				'getDotY',
				'getNumberX',
				'getNumberY',
				'getNumberDisplay',
				'customStyles',
				'getGradientCoordinates',
				'getRadialGradientCoordinates',
				'getGradientStartColor',
				'getGradientEndColor',
				'getCircleFill',
				'hasBackgroundGradient',
				'getGradientType',
				'isLinearGradient',
				'isRadialGradient',
				'getAriaLabel',
				'hourHandX',
				'hourHandY',
				'minuteHandX',
				'minuteHandY',
				'secondHandX',
				'secondHandY',
				'secondHandTailX',
				'secondHandTailY',
				'secondAngleValue',
				'effectiveShowHour',
				'effectiveShowMinute',
				'effectiveShowSecond',
				'effectiveSmoothHands',
				'effectiveMarkers',
				'effectiveShowBorder',
				'effectiveShowInnerRing',
				'effectiveShowCenterRing',
				'effectiveNumberStyle',
				'effectiveLabelText',
				'effectiveLabelPosition',
				'effectiveHourHandLength',
				'effectiveMinuteHandLength',
				'effectiveSecondHandLength',
				'hourHandWidth',
				'minuteHandWidth',
				'secondHandWidth',
				'hourMarkerWidth',
				'minuteMarkerWidth',
				'hourDotRadius',
				'minuteDotRadius',
				'numberFontSize',
				'numberFontWeight',
				'fontSize',
				'numberPositionMultiplier',
				'labelFontSize',
				'labelY',
				'centerDotRadius',
				'centerDotInnerRadius',
				'borderWidth',
				'digitalTime',
				'digitalDate',
				'center',
				'radius',
				'isSmall',
				'isMedium',
				'displayHourMarkers',
				'cardinalMarkers',
				'displayNumbers',
				'minutes',
				'ngOnInit',
				'ngOnChanges',
				'ngOnDestroy',
			];
			const missing = members.filter((name) => typeof component[name] !== 'function');
			expect(missing).toEqual([]);
			expect(component.tick).toEqual(expect.any(EventEmitter));
			expect(component.hourChange).toEqual(expect.any(EventEmitter));
			expect(typeof component.gradientId).toBe('string');
		});

		it('should keep the default input values', () => {
			const component = TestBed.createComponent(AnalogClockComponent).componentInstance;
			expect(component.size).toBe(200);
			expect(component.theme).toBe('light');
			expect(component.timezone).toBe('local');
			expect(component.time).toBeUndefined();
			expect(component.customClass).toBeUndefined();
			expect(component.hands).toEqual({});
			expect(component.display).toEqual({});
			expect(component.customColors).toBeUndefined();
			expect(component.label).toBeUndefined();
			expect(component.digitalDisplay).toBeUndefined();
		});

		it('should keep the default behavior', () => {
			const c = createComponent({}).componentInstance;
			expect(c.effectiveSmoothHands()).toBe(true);
			expect(c.effectiveMarkers()).toBe('lines');
			expect(c.effectiveShowBorder()).toBe(false);
			expect(c.effectiveShowInnerRing()).toBe(false);
			expect(c.effectiveShowCenterRing()).toBe(false);
			expect(c.effectiveNumberStyle()).toBe('arabic');
			expect(c.effectiveLabelPosition()).toBe('top');
			expect(c.effectiveHandStyle()).toBe('classic');
			expect([c.effectiveHourHandLength(), c.effectiveMinuteHandLength(), c.effectiveSecondHandLength()]).toEqual([
				0.55, 0.7, 0.8,
			]);
			expect([c.hourHandWidth(), c.minuteHandWidth(), c.secondHandWidth()]).toEqual([6, 6, 4]);
			expect([c.hourMarkerWidth(), c.minuteMarkerWidth()]).toEqual([3, 1]);
		});

		it('should return the same marker, dot and number positions as rendered', () => {
			const lines = createComponent({ size: 300, time: at(3) });
			const c = lines.componentInstance;
			const cardinal = el(lines).querySelector('.cardinal-marker')!;
			expect(num(cardinal, 'x1')).toBeCloseTo(c.getMarkerX1(0, true), 6);
			expect(num(cardinal, 'y1')).toBeCloseTo(c.getMarkerY1(0, true), 6);
			expect(num(cardinal, 'x2')).toBeCloseTo(c.getMarkerX2(0, true), 6);
			expect(num(cardinal, 'y2')).toBeCloseTo(c.getMarkerY2(0, true), 6);
			const minute = el(lines).querySelector('.minute-marker')!;
			expect(num(minute, 'x1')).toBeCloseTo(c.getMarkerX1(1, false), 6);

			const dots = createComponent({ size: 300, display: { markers: 'dots-numbers' } });
			const d = dots.componentInstance;
			expect(num(el(dots).querySelector('.hour-dot')!, 'cx')).toBeCloseTo(d.getDotX(1, true), 6);
			expect(num(el(dots).querySelector('.cardinal-dot')!, 'cy')).toBeCloseTo(d.getDotY(12, true), 6);
			const number = el(dots).querySelector('.cardinal-number')!;
			expect(num(number, 'x')).toBeCloseTo(d.getNumberX(12), 6);
			expect(num(number, 'y')).toBeCloseTo(d.getNumberY(12), 6);
		});
	});

	describe('geometry', () => {
		it("should place the 12 o'clock marker straight up", () => {
			const fixture = createComponent({ size: 200 });
			const marker = el(fixture).querySelector('.cardinal-marker')!;
			// center 100, radius 90, hour markers start at 85% of the radius
			expect(num(marker, 'x1')).toBeCloseTo(100, 6);
			expect(num(marker, 'y1')).toBeCloseTo(23.5, 6);
			expect(num(marker, 'y2')).toBeCloseTo(10, 6);
		});

		it('should use a smaller radius when numbers are shown', () => {
			expect(createComponent({ size: 200 }).componentInstance.radius()).toBe(90);
			expect(createComponent({ size: 200, display: { markers: 'numbers' } }).componentInstance.radius()).toBe(85);
			expect(createComponent({ size: 200, display: { markers: 'lines-numbers' } }).componentInstance.radius()).toBe(85);
			expect(createComponent({ size: 200, display: { markers: 'dots-numbers' } }).componentInstance.radius()).toBe(90);
		});

		it('should point the hands at 3:00', () => {
			const c = createComponent({ size: 200, time: at(3) }).componentInstance;
			expect(c.hourHandX()).toBeCloseTo(100 + 90 * 0.55, 6);
			expect(c.hourHandY()).toBeCloseTo(100, 6);
			expect(c.minuteHandX()).toBeCloseTo(100, 6);
			expect(c.minuteHandY()).toBeCloseTo(100 - 90 * 0.7, 6);
			expect(c.secondHandY()).toBeCloseTo(100 - 90 * 0.8, 6);
			expect(c.secondHandTailY()).toBeCloseTo(100 + 90 * 0.2, 6);
		});

		it('should move the hour hand between hours', () => {
			const c = createComponent({ size: 200, time: at(6, 30) }).componentInstance;
			// half past six: hour hand at 195 degrees from 12
			const angle = ((195 - 90) * Math.PI) / 180;
			expect(c.hourHandX()).toBeCloseTo(100 + Math.cos(angle) * 90 * 0.55, 6);
			expect(c.hourHandY()).toBeCloseTo(100 + Math.sin(angle) * 90 * 0.55, 6);
		});

		it('should reuse marker positions until size or display options change', () => {
			const fixture = createComponent({ size: 200 });
			const c = fixture.componentInstance;
			const first = c.faceGeometry();
			rerender(fixture);
			expect(c.faceGeometry()).toBe(first);

			fixture.componentRef.setInput('config', { size: 300 });
			fixture.detectChanges();
			expect(c.faceGeometry()).not.toBe(first);
			expect(c.faceGeometry().cardinalLines[0].y2).toBeCloseTo(10, 6);
		});

		it('should update the dial when the markers change after the first render', () => {
			const fixture = createWithInputs({ size: 200, display: { markers: 'lines' } });
			fixture.componentRef.setInput('display', { markers: 'numbers' });
			fixture.detectChanges();
			expect(fixture.componentInstance.radius()).toBe(85);
			expect(num(el(fixture).querySelector('.clock-face'), 'r')).toBe(85);
			expect(el(fixture).querySelectorAll('.hour-number').length).toBe(12);
		});
	});

	describe('individual inputs', () => {
		it('should apply size', () => {
			const fixture = createWithInputs({ size: 300 });
			const svg = el(fixture).querySelector('svg')!;
			expect(svg.getAttribute('width')).toBe('300');
			expect(svg.getAttribute('viewBox')).toBe('0 0 300 300');
			expect(fixture.componentInstance.center()).toBe(150);
		});

		it('should apply theme', () => {
			const fixture = createWithInputs({ theme: 'dark' });
			expect(el(fixture).querySelector('svg')!.classList).toContain('dark-theme');
			fixture.componentRef.setInput('theme', 'light');
			fixture.detectChanges();
			expect(el(fixture).querySelector('svg')!.classList).toContain('light-theme');
		});

		it('should apply customClass to the container and the svg', () => {
			const fixture = createWithInputs({ customClass: 'my-clock' });
			expect(el(fixture).querySelector('.clock-container')!.classList).toContain('my-clock');
			expect(el(fixture).querySelector('svg')!.classList).toContain('my-clock');
		});

		it('should apply customClass through config', () => {
			const fixture = createComponent({ customClass: 'from-config' });
			expect(el(fixture).querySelector('svg')!.classList).toContain('from-config');
		});

		it('should apply label with position', () => {
			const fixture = createWithInputs({ label: { text: 'ROME', position: 'bottom' } });
			const label = el(fixture).querySelector('.clock-label')!;
			expect(label.textContent!.trim()).toBe('ROME');
			expect(num(label, 'y')).toBeGreaterThan(fixture.componentInstance.center());
		});

		it('should place a top label above the center', () => {
			const c = createWithInputs({ label: { text: 'A' } }).componentInstance;
			expect(c.labelY()).toBeCloseTo(100 - 90 * 0.4, 6);
		});

		it('should apply hands and display inputs', () => {
			const fixture = createWithInputs({
				hands: { second: { show: false }, smooth: false },
				display: { markers: 'dots', showInnerRing: true },
			});
			expect(el(fixture).querySelector('.second-hand')).toBeNull();
			expect(el(fixture).querySelector('.inner-ring')).not.toBeNull();
			expect(el(fixture).querySelectorAll('.hour-dot').length).toBe(12);
		});

		it('should restart animation when smooth changes through the hands input', () => {
			const fixture = createWithInputs({ hands: { smooth: true } });
			const c = fixture.componentInstance as any;
			expect(c.stopTicker).toBeDefined();
			fixture.componentRef.setInput('hands', { smooth: false });
			fixture.detectChanges();
			expect(c.stopTicker).toBeUndefined();
			fixture.componentRef.setInput('hands', { smooth: true });
			fixture.detectChanges();
			expect(c.stopTicker).toBeDefined();
			fixture.destroy();
		});

		it('should go back to the real time when the time input is cleared', () => {
			const fixture = createWithInputs({ time: at(3) });
			const c = fixture.componentInstance as any;
			expect(c.stopSecondTicker).toBeUndefined();

			fixture.componentRef.setInput('time', undefined);
			fixture.detectChanges();
			expect(c.stopSecondTicker).toBeDefined();
			expect(Math.abs(c.animationTime() - Date.now())).toBeLessThan(1000);
			fixture.destroy();
		});

		it('should follow the timezone input', () => {
			vi.useFakeTimers(FAKE_TIMERS);
			vi.setSystemTime(new Date('2024-06-01T12:00:00Z'));
			const fixture = createWithInputs({
				timezone: 'UTC',
				hands: { smooth: false },
				digitalDisplay: { enabled: true, showSeconds: false },
			});
			expect(fixture.componentInstance.digitalTime()).toBe('12:00');

			fixture.componentRef.setInput('timezone', 'Asia/Tokyo');
			fixture.detectChanges();
			expect(fixture.componentInstance.digitalTime()).toBe('21:00');
			fixture.destroy();
		});

		it('should validate size when the size input changes', () => {
			const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
			const fixture = createWithInputs({ size: 200 });
			fixture.componentRef.setInput('size', 40);
			fixture.detectChanges();
			expect(warn).toHaveBeenCalled();
			expect(fixture.componentInstance.center()).toBe(50);
		});
	});

	describe('changing config objects in place', () => {
		// Older apps mutate the objects they pass in; the clock has always shown such changes
		// on its next render, so it must keep doing that.
		it('should show a hand style changed in place', () => {
			const hands: HandConfig = {};
			const fixture = createWithInputs({ hands });
			expect(el(fixture).querySelector('.shaped-hand')).toBeNull();

			hands.style = 'sword';
			rerender(fixture);
			expect(el(fixture).querySelectorAll('.shaped-hand').length).toBe(3);
			fixture.destroy();
		});

		it('should show colors changed in place', () => {
			const customColors: ClockCustomColors = { hands: { hour: '#111111' } };
			const fixture = createWithInputs({ theme: 'custom', customColors });
			customColors.hands!.hour = '#222222';
			rerender(fixture);
			expect(el(fixture).querySelector('svg')!.style.getPropertyValue('--hour-hand-color')).toBe('#222222');
		});

		it('should show a gradient angle changed in place', () => {
			const gradient: GradientConfig = { type: 'linear', start: '#000', end: '#fff', angle: 90 };
			const fixture = createWithInputs({ customColors: { backgroundGradient: gradient } });
			gradient.angle = 180;
			rerender(fixture);
			const coords = fixture.componentInstance.getGradientCoordinates();
			expect(parseFloat(coords.y1)).toBeCloseTo(0, 6);
			expect(parseFloat(coords.y2)).toBeCloseTo(100, 6);
		});

		it('should show a number style changed in place', () => {
			const display = { markers: 'numbers' as const, numberStyle: 'arabic' as const };
			const fixture = createWithInputs({ display });
			(display as any).numberStyle = 'roman';
			rerender(fixture);
			expect(el(fixture).querySelector('.hour-number')!.textContent!.trim()).toBe('XII');
		});
	});

	describe('validation', () => {
		it('should use at least 100px and warn about smaller sizes', () => {
			const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
			const fixture = createComponent({ size: 50 });
			expect(warn).toHaveBeenCalledWith(expect.stringMatching('size must be at least 100px'));
			expect(fixture.componentInstance.center()).toBe(50);
		});

		it('should fall back to the current time for an invalid date', () => {
			const error = vi.spyOn(console, 'error').mockImplementation(() => {});
			const fixture = createComponent({ time: new Date('not a date') });
			expect(error).toHaveBeenCalledWith(expect.stringMatching('Invalid Date'));
			expect(fixture.componentInstance.getAriaLabel()).not.toContain('NaN');
		});

		it('should fall back to local time for an unknown timezone', () => {
			const error = vi.spyOn(console, 'error').mockImplementation(() => {});
			const fixture = createComponent({ timezone: 'Mars/Olympus_Mons', hands: { smooth: false } });
			expect(error).toHaveBeenCalledWith('Invalid timezone:', 'Mars/Olympus_Mons');
			const now = new Date();
			expect(fixture.componentInstance.getAriaLabel()).toBe(
				`Current time: ${now.getHours()}:${now.getMinutes().toString().padStart(2, '0')}`,
			);
			fixture.destroy();
		});

		it('should ignore an empty config', () => {
			const fixture = TestBed.createComponent(AnalogClockComponent);
			expect(() => {
				fixture.componentInstance.config = undefined as any;
				fixture.componentInstance.config = null as any;
				fixture.detectChanges();
			}).not.toThrow();
			expect(fixture.componentInstance.size).toBe(200);
		});

		it('should clamp hand lengths to 0-1', () => {
			const c = createComponent({
				hands: { hour: { length: 2 }, minute: { length: -1 }, second: { length: 0.5 } },
			}).componentInstance;
			expect([c.effectiveHourHandLength(), c.effectiveMinuteHandLength(), c.effectiveSecondHandLength()]).toEqual([
				1, 0, 0.5,
			]);
		});

		it('should clamp hand widths', () => {
			const wide = createComponent({
				hands: { hour: { width: 20 }, minute: { width: 20 }, second: { width: 9 } },
			}).componentInstance;
			expect([wide.hourHandWidth(), wide.minuteHandWidth(), wide.secondHandWidth()]).toEqual([15, 10, 5]);
			const thin = createComponent({
				hands: { hour: { width: 0 }, minute: { width: 0 }, second: { width: 0 } },
			}).componentInstance;
			expect([thin.hourHandWidth(), thin.minuteHandWidth(), thin.secondHandWidth()]).toEqual([2, 1, 1]);
		});

		it('should clamp marker sizes', () => {
			const big = createComponent({
				display: { hourMarkerWidth: 20, minuteMarkerWidth: 9, numberSize: 50, borderWidth: 20 },
			}).componentInstance;
			expect([big.hourMarkerWidth(), big.minuteMarkerWidth(), big.hourDotRadius(), big.minuteDotRadius()]).toEqual([
				10, 5, 8, 4,
			]);
			expect([big.numberFontSize(), big.borderWidth()]).toEqual([32, 10]);

			const small = createComponent({
				display: { hourMarkerWidth: 0, minuteMarkerWidth: -1, numberSize: 2, borderWidth: 0 },
			}).componentInstance;
			expect([
				small.hourMarkerWidth(),
				small.minuteMarkerWidth(),
				small.hourDotRadius(),
				small.minuteDotRadius(),
			]).toEqual([1, 0, 1, 0.5]);
			expect([small.numberFontSize(), small.borderWidth()]).toEqual([8, 1]);
		});
	});

	describe('size-dependent defaults', () => {
		const sizes = [120, 200, 300];
		const values = (config: AnalogClockConfig, read: (c: AnalogClockComponent) => unknown) =>
			sizes.map((size) => read(createComponent({ ...config, size }).componentInstance));

		it('should size numbers', () => {
			expect(values({ display: { markers: 'numbers' } }, (c) => c.numberFontSize())).toEqual([12, 16, 20]);
			expect(values({ display: { markers: 'lines-numbers' } }, (c) => c.numberFontSize())).toEqual([10, 14, 16]);
		});

		it('should position numbers', () => {
			expect(values({ display: { markers: 'numbers' } }, (c) => c.numberPositionMultiplier())).toEqual([
				0.85, 0.87, 0.88,
			]);
			expect(values({ display: { markers: 'lines-numbers' } }, (c) => c.numberPositionMultiplier())).toEqual([
				0.68, 0.7, 0.72,
			]);
			expect(values({ display: { markers: 'dots-numbers' } }, (c) => c.numberPositionMultiplier())).toEqual([
				0.68, 0.7, 0.72,
			]);
			expect(values({}, (c) => c.numberPositionMultiplier())).toEqual([0.85, 0.87, 0.88]);
		});

		it('should give the numeral of an hour in the chosen style', () => {
			expect(values({}, (c) => [0, 3, 11].map((hour) => c.getNumberDisplay(hour)))[0]).toEqual(['12', '3', '11']);
			expect(
				values({ display: { numberStyle: 'roman' } }, (c) => [0, 4, 9].map((hour) => c.getNumberDisplay(hour)))[0],
			).toEqual(['XII', 'IV', 'IX']);
		});

		it('should size text, center dot, border and dots', () => {
			expect(values({}, (c) => c.fontSize())).toEqual([10, 14, 16]);
			expect(values({}, (c) => c.labelFontSize())).toEqual([10, 12, 14]);
			expect(values({}, (c) => c.centerDotRadius())).toEqual([5, 6, 8]);
			expect(values({}, (c) => c.centerDotInnerRadius())).toEqual([3, 4, 5]);
			expect(values({}, (c) => c.borderWidth())).toEqual([2, 3, 4]);
			expect(values({}, (c) => c.hourDotRadius())).toEqual([2, 3, 4]);
			expect(values({}, (c) => c.minuteDotRadius())).toEqual([0, 1, 1.5]);
		});

		it('should treat 150px and less as small and up to 250px as medium', () => {
			expect(values({}, (c) => [c.isSmall(), c.isMedium()])).toEqual([
				[true, false],
				[false, true],
				[false, false],
			]);
			expect(createComponent({ size: 150 }).componentInstance.isSmall()).toBe(true);
			expect(createComponent({ size: 250 }).componentInstance.isMedium()).toBe(true);
		});

		it('should skip minute markers on small clocks', () => {
			expect(values({}, (c) => c.minutes().length)).toEqual([0, 48, 48]);
			expect(values({}, (c) => c.displayHourMarkers())[0]).toEqual([1, 2, 4, 5, 7, 8, 10, 11]);
			expect(values({}, (c) => c.cardinalMarkers())[0]).toEqual([0, 3, 6, 9]);
			expect(values({}, (c) => c.displayNumbers())[0]).toEqual([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]);
			expect(values({}, (c) => c.minutes().slice(0, 6))[1]).toEqual([1, 2, 3, 4, 6, 7]);
			expect(el(createComponent({ size: 120 })).querySelectorAll('.minute-marker').length).toBe(0);
			expect(el(createComponent({ size: 200 })).querySelectorAll('.minute-marker').length).toBe(48);
		});

		it('should map number weights', () => {
			expect(createComponent({ display: { numberWeight: 'light' } }).componentInstance.numberFontWeight()).toBe('300');
			expect(createComponent({ display: { numberWeight: 'normal' } }).componentInstance.numberFontWeight()).toBe('400');
			expect(createComponent({ display: { numberWeight: 'bold' } }).componentInstance.numberFontWeight()).toBe('700');
		});
	});

	describe('time formatting', () => {
		const digital = (time: Date, format: '12h' | '24h', showSeconds = true) =>
			createComponent({ time, digitalDisplay: { enabled: true, format, showSeconds } }).componentInstance;

		it('should format 24h time', () => {
			expect(digital(at(15, 5, 9), '24h').digitalTime()).toBe('15:05:09');
			expect(digital(at(15, 5, 9), '24h', false).digitalTime()).toBe('15:05');
			expect(digital(at(0, 0, 0), '24h').digitalTime()).toBe('00:00:00');
		});

		it('should format 12h time', () => {
			expect(digital(at(15, 5, 9), '12h').digitalTime()).toBe('03:05:09 PM');
			expect(digital(at(15, 5, 9), '12h', false).digitalTime()).toBe('03:05 PM');
			expect(digital(at(0, 0, 0), '12h').digitalTime()).toBe('12:00:00 AM');
			expect(digital(at(12, 30, 0), '12h').digitalTime()).toBe('12:30:00 PM');
		});

		it('should use 24h by default', () => {
			const c = createComponent({ time: at(15, 5, 9), digitalDisplay: { enabled: true } }).componentInstance;
			expect(c.digitalTime()).toBe('15:05:09');
		});

		it('should describe the time for screen readers', () => {
			expect(digital(at(15, 5), '24h').getAriaLabel()).toBe('Current time: 15:05');
			expect(digital(at(15, 5), '12h').getAriaLabel()).toBe('Current time: 3:05 PM');
			expect(digital(at(0, 7), '12h').getAriaLabel()).toBe('Current time: 12:07 AM');
			const fixture = createComponent({ time: at(9, 41) });
			expect(el(fixture).querySelector('.clock-container')!.getAttribute('aria-label')).toBe('Current time: 9:41');
		});

		it('should render nothing for a disabled digital display', () => {
			const fixture = createComponent({ time: at(3), digitalDisplay: { enabled: false, showDate: true } });
			expect(fixture.componentInstance.digitalTime()).toBe('');
			expect(fixture.componentInstance.digitalDate()).toBe('');
			expect(el(fixture).querySelector('.digital-display')).toBeNull();
		});

		it('should show the date only when asked', () => {
			const fixture = createComponent({ time: at(3), digitalDisplay: { enabled: true } });
			expect(el(fixture).querySelector('.digital-date')).toBeNull();
			expect(fixture.componentInstance.digitalDate()).toBe('');

			const withDate = createComponent({
				time: at(3),
				digitalDisplay: { enabled: true, showDate: true, color: 'rgb(255, 0, 0)' },
			});
			expect(el(withDate).querySelector('.digital-date')!.textContent).toBe('Jan 15, 2024');
			expect((el(withDate).querySelector('.digital-display') as HTMLElement).style.color).toBe('rgb(255, 0, 0)');
		});

		it('should render arabic and roman numerals', () => {
			const text = (fixture: ComponentFixture<AnalogClockComponent>) =>
				Array.from(el(fixture).querySelectorAll('.hour-number')).map((n) => n.textContent!.trim());
			expect(text(createComponent({ display: { markers: 'numbers' } }))).toEqual([
				'12',
				'1',
				'2',
				'3',
				'4',
				'5',
				'6',
				'7',
				'8',
				'9',
				'10',
				'11',
			]);
			expect(text(createComponent({ display: { markers: 'numbers', numberStyle: 'roman' } }))).toEqual([
				'XII',
				'I',
				'II',
				'III',
				'IV',
				'V',
				'VI',
				'VII',
				'VIII',
				'IX',
				'X',
				'XI',
			]);
			expect(text(createComponent({ display: { markers: 'lines-numbers' } }))).toEqual(['12', '3', '6', '9']);
			expect(text(createComponent({ display: { markers: 'dots-numbers', numberStyle: 'roman' } }))).toEqual([
				'XII',
				'III',
				'VI',
				'IX',
			]);
		});

		it('should render nothing on the dial for markers none', () => {
			const fixture = createComponent({ display: { markers: 'none' } });
			expect(
				el(fixture).querySelectorAll('.hour-marker, .minute-marker, .hour-dot, .minute-dot, .hour-number').length,
			).toBe(0);
		});
	});

	describe('outputs', () => {
		it('should emit tick and hourChange for a manual time', () => {
			const fixture = TestBed.createComponent(AnalogClockComponent);
			const ticks: Date[] = [];
			const hours: number[] = [];
			fixture.componentInstance.tick.subscribe((t) => ticks.push(t));
			fixture.componentInstance.hourChange.subscribe((h) => hours.push(h));
			fixture.componentInstance.config = { time: at(7, 15) };
			fixture.detectChanges();
			expect(ticks).toEqual([at(7, 15)]);
			expect(hours).toEqual([7]);

			fixture.componentRef.setInput('time', at(7, 45));
			fixture.detectChanges();
			expect(hours).toEqual([7]);
			fixture.componentRef.setInput('time', at(8, 0));
			fixture.detectChanges();
			expect(hours).toEqual([7, 8]);
		});

		it('should emit the first tick and hourChange synchronously while the clock starts', () => {
			const fixture = TestBed.createComponent(AnalogClockComponent);
			const ticks: Date[] = [];
			const hours: number[] = [];
			fixture.componentInstance.tick.subscribe((t) => ticks.push(t));
			fixture.componentInstance.hourChange.subscribe((h) => hours.push(h));
			fixture.detectChanges();
			expect(ticks.length).toBe(1);
			expect(hours).toEqual([new Date().getHours()]);
			fixture.destroy();
		});

		it('should emit hourChange once when the real time crosses the hour', () => {
			vi.useFakeTimers(FAKE_TIMERS);
			vi.setSystemTime(new Date(2024, 0, 15, 10, 59, 58, 500));
			const fixture = createComponent({ hands: { smooth: false } });
			const hours: number[] = [];
			fixture.componentInstance.hourChange.subscribe((h) => hours.push(h));

			vi.advanceTimersByTime(5000);
			expect(hours).toEqual([11]);
			fixture.destroy();
		});

		it('should not update the time early when the timer wakes up before the full second', () => {
			vi.useFakeTimers(FAKE_TIMERS);
			vi.setSystemTime(new Date(2024, 0, 15, 10, 0, 0, 500));
			const fixture = createComponent({ hands: { smooth: false } });
			const ticks: Date[] = [];
			fixture.componentInstance.tick.subscribe((t) => ticks.push(t));

			// Move the wall clock back so the timer fires while it is still 10:00:00
			vi.setSystemTime(new Date(2024, 0, 15, 10, 0, 0, 200));
			vi.advanceTimersByTime(500);
			expect(ticks.length).toBe(0);

			vi.advanceTimersByTime(300);
			expect(ticks.map((t) => t.getSeconds())).toEqual([1]);
			fixture.destroy();
		});
	});

	describe('custom colors', () => {
		it('should map every custom color to its CSS variable', () => {
			const fixture = createComponent({
				theme: 'custom',
				customColors: {
					background: '#010101',
					border: '#020202',
					innerRing: '#030303',
					label: '#040404',
					hands: { hour: '#050505', minute: '#060606', second: '#070707', lume: '#080808' },
					markers: { hour: '#090909', minute: '#101010', numbers: '#111111' },
					center: { dot: '#121212', ring: '#131313' },
				},
			});
			const style = el(fixture).querySelector('svg')!.style;
			const vars: Record<string, string> = {
				'--clock-bg': '#010101',
				'--border-color': '#020202',
				'--inner-ring-color': '#030303',
				'--label-color': '#040404',
				'--hour-hand-color': '#050505',
				'--minute-hand-color': '#060606',
				'--second-hand-color': '#070707',
				'--hand-lume-color': '#080808',
				'--hour-marker-color': '#090909',
				'--minute-marker-color': '#101010',
				'--number-color': '#111111',
				'--center-dot-color': '#121212',
				'--center-dot-outer-color': '#131313',
			};
			Object.entries(vars).forEach(([name, value]) => expect(style.getPropertyValue(name), name).toBe(value));
		});

		it('should not set CSS variables without custom colors', () => {
			expect(createComponent({}).componentInstance.customStyles()).toEqual({});
		});

		it('should prefer a background gradient over a background color', () => {
			const fixture = createComponent({
				customColors: {
					background: '#ff0000',
					backgroundGradient: { type: 'linear', start: '#000000', end: '#ffffff' },
				},
			});
			const c = fixture.componentInstance;
			expect(c.customStyles()['--clock-bg']).toBeUndefined();
			expect(c.getCircleFill()).toBe(`url(#${c.gradientId})`);
			expect(el(fixture).querySelector('.clock-face')!.getAttribute('fill')).toBe(`url(#${c.gradientId})`);
		});

		it('should not fill the face without a gradient', () => {
			const fixture = createComponent({ customColors: { background: '#ff0000' } });
			expect(fixture.componentInstance.getCircleFill()).toBeUndefined();
			expect(el(fixture).querySelector('.clock-face')!.hasAttribute('fill')).toBe(false);
			expect(el(fixture).querySelector('linearGradient, radialGradient')).toBeNull();
		});

		it('should point linear gradients by angle', () => {
			const coords = (angle?: number) => {
				const c = createComponent({
					customColors: { backgroundGradient: { type: 'linear', start: '#000', end: '#fff', angle } },
				}).componentInstance;
				const g = c.getGradientCoordinates();
				return [g.x1, g.y1, g.x2, g.y2].map((v) => Math.round(parseFloat(v) * 100) / 100);
			};
			expect(coords(0)).toEqual([50, 100, 50, 0]);
			expect(coords(90)).toEqual([0, 50, 100, 50]);
			expect(coords(undefined)).toEqual([14.64, 14.64, 85.36, 85.36]);
		});

		it('should render the gradient stops and default to linear', () => {
			const fixture = createComponent({
				customColors: { backgroundGradient: { start: '#123456', end: '#abcdef' } as GradientConfig },
			});
			const c = fixture.componentInstance;
			expect(c.getGradientType()).toBe('linear');
			const stops = Array.from(el(fixture).querySelectorAll('linearGradient stop')).map((s) =>
				s.getAttribute('stop-color'),
			);
			expect(stops).toEqual(['#123456', '#abcdef']);
		});

		it('should render radial gradients centered', () => {
			const fixture = createComponent({
				customColors: { backgroundGradient: { type: 'radial', start: '#000', end: '#fff' } },
			});
			const c = fixture.componentInstance;
			expect(c.isRadialGradient()).toBe(true);
			expect(c.isLinearGradient()).toBe(false);
			const radial = el(fixture).querySelector('radialGradient')!;
			expect([radial.getAttribute('cx'), radial.getAttribute('cy'), radial.getAttribute('r')]).toEqual([
				'50%',
				'50%',
				'50%',
			]);
		});

		it('should fall back to black and white gradient stops', () => {
			const c = createComponent({ customColors: { backgroundGradient: {} as GradientConfig } }).componentInstance;
			expect(c.getGradientStartColor()).toBe('#000000');
			expect(c.getGradientEndColor()).toBe('#ffffff');
		});

		it('should give every clock its own gradient and filter ids', () => {
			const a = createComponent({}).componentInstance;
			const b = createComponent({}).componentInstance;
			expect(a.gradientId).not.toBe(b.gradientId);
			expect(a.glowFilterId).not.toBe(b.glowFilterId);
			expect(a.gradientId).toMatch(/^clock-bg-gradient-[a-z0-9]+$/);
		});
	});

	describe('shaped hand cache', () => {
		it('should keep the part cache bounded', () => {
			const fixture = createComponent({ hands: { style: 'arc' }, time: at(3) });
			for (let minute = 0; minute < 60; minute++) {
				fixture.componentRef.setInput('time', at(3, minute, minute));
				fixture.detectChanges();
			}
			expect((fixture.componentInstance as any).shapedPartsCache.size).toBeLessThanOrEqual(31);
		});
	});

	describe('time, timezone and size fixes', () => {
		const label = (fixture: ComponentFixture<AnalogClockComponent>) =>
			el(fixture).querySelector('.clock-container')!.getAttribute('aria-label');

		it('should show a manual time unshifted after the clock ran in another timezone', () => {
			const fixture = createWithInputs({ timezone: 'Pacific/Kiritimati' });
			fixture.componentRef.setInput('time', at(3, 0));
			fixture.detectChanges();
			expect(label(fixture)).toBe('Current time: 3:00');
			expect(fixture.componentInstance.digitalTime()).toBe('');
			fixture.destroy();
		});

		it('should show the timezone time even when it does not exist locally (summer time gap)', () => {
			vi.useFakeTimers(FAKE_TIMERS);
			// Every whole hour of two days: wherever the tests run, a local summer-time gap cannot hide a wrong hour
			for (let hour = 0; hour < 48; hour++) {
				const instant = Date.UTC(2026, 2, 28, hour, 30, 15);
				vi.setSystemTime(new Date(instant));
				const fixture = createComponent({
					timezone: 'Asia/Tokyo',
					hands: { smooth: hour % 2 === 0 },
					digitalDisplay: { enabled: true },
				});
				const tokyo = new Date(instant + 9 * 3600_000);
				const expected = `${String(tokyo.getUTCHours()).padStart(2, '0')}:30:15`;
				expect(fixture.componentInstance.digitalTime(), `UTC hour ${hour}`).toBe(expected);
				fixture.destroy();
			}
		});

		it('should not lag behind by the milliseconds of the moment a timezone clock starts', () => {
			vi.useFakeTimers(FAKE_TIMERS);
			vi.setSystemTime(new Date(Date.UTC(2024, 0, 15, 12, 0, 5, 900)));
			const fixture = createComponent({ size: 200, timezone: 'UTC' });
			// 5.9 s after the minute the second hand is at 35.4 degrees
			const hand = el(fixture).querySelector('.second-hand')!;
			const angle = (Math.atan2(num(hand, 'x2') - 100, 100 - num(hand, 'y2')) * 180) / Math.PI;
			expect(angle).toBeCloseTo(35.4, 1);
			fixture.destroy();
		});

		it('should keep the requested box below the minimum size and scale the clock into it', () => {
			vi.spyOn(console, 'warn').mockImplementation(() => {});
			const fixture = createWithInputs({ size: 60 });
			const container = el(fixture).querySelector('.clock-container') as HTMLElement;
			const svg = el(fixture).querySelector('svg')!;
			// The box is as large as asked for, as in earlier versions
			expect(container.style.width).toBe('60px');
			expect(container.style.height).toBe('60px');
			expect(svg.getAttribute('width')).toBe('60');
			expect(svg.getAttribute('height')).toBe('60');
			// The clock is drawn for 100 px and scaled down, instead of being cut off
			expect(svg.getAttribute('viewBox')).toBe('0 0 100 100');
			expect(num(el(fixture).querySelector('.clock-face'), 'cx')).toBe(50);
		});

		it('should not change box or viewBox for sizes from the minimum up', () => {
			for (const size of [100, 150, 200, 333]) {
				const fixture = createWithInputs({ size });
				const svg = el(fixture).querySelector('svg')!;
				expect((el(fixture).querySelector('.clock-container') as HTMLElement).style.width).toBe(`${size}px`);
				expect(svg.getAttribute('width')).toBe(`${size}`);
				expect(svg.getAttribute('viewBox')).toBe(`0 0 ${size} ${size}`);
			}
		});

		it('should use the default size for a size that is not a number', () => {
			vi.spyOn(console, 'warn').mockImplementation(() => {});
			const fixture = createWithInputs({ size: NaN });
			expect(el(fixture).querySelector('svg')!.getAttribute('viewBox')).toBe('0 0 200 200');
			expect(el(fixture).innerHTML).not.toContain('NaN');
		});
	});

	describe('removing options', () => {
		it('should keep every option that a new config leaves out or sets to undefined', () => {
			const fixture = createComponent({
				time: at(3, 0),
				label: { text: 'A' },
				theme: 'dark',
				size: 240,
				customColors: { background: 'red' },
			});
			fixture.componentRef.setInput('config', {
				label: undefined,
				theme: undefined,
				size: undefined,
				time: undefined,
				customColors: undefined,
			});
			fixture.detectChanges();
			expect(fixture.componentInstance.label).toEqual({ text: 'A' });
			expect(fixture.componentInstance.theme).toBe('dark');
			expect(fixture.componentInstance.size).toBe(240);
			expect(fixture.componentInstance.customColors).toEqual({ background: 'red' });
			expect(fixture.componentInstance.getAriaLabel()).toBe('Current time: 3:00');
		});

		it('should remove an option through its own input', () => {
			const fixture = createWithInputs({
				time: at(3, 0),
				label: { text: 'A' },
				digitalDisplay: { enabled: true },
				hands: { smooth: false },
			});
			expect(el(fixture).querySelector('.clock-label')).toBeTruthy();
			fixture.componentRef.setInput('label', undefined);
			fixture.componentRef.setInput('digitalDisplay', undefined);
			fixture.componentRef.setInput('time', undefined);
			fixture.detectChanges();
			expect(el(fixture).querySelector('.clock-label')).toBeFalsy();
			expect(el(fixture).querySelector('.digital-display')).toBeFalsy();
			const now = new Date();
			expect(fixture.componentInstance.getAriaLabel()).toBe(
				`Current time: ${now.getHours()}:${now.getMinutes().toString().padStart(2, '0')}`,
			);
			fixture.destroy();
		});
	});

	describe('animation without change detection', () => {
		const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

		it('should move smooth classic hands between template updates', async () => {
			const fixture = createComponent({ size: 200 });
			const before = el(fixture).querySelector('.second-hand')!.getAttribute('x2');
			await wait(200);
			// no detectChanges(): the hands are drawn by the animation loop itself
			expect(el(fixture).querySelector('.second-hand')!.getAttribute('x2')).not.toBe(before);
			fixture.destroy();
		});

		it('should move smooth shaped hands between template updates', async () => {
			const fixture = createComponent({ size: 200, hands: { style: 'sword' } });
			const before = el(fixture).querySelector('g.second-hand')!.getAttribute('transform');
			await wait(200);
			expect(el(fixture).querySelector('g.second-hand')!.getAttribute('transform')).not.toBe(before);
			fixture.destroy();
		});

		it('should redraw the arc of the arc style on every update', async () => {
			const fixture = createComponent({ size: 200, hands: { style: 'arc' } });
			const arc = () => el(fixture).querySelector('g.second-hand path.hand-line')!.getAttribute('d');
			const before = arc();
			await wait(200);
			expect(arc()).not.toBe(before);
			expect(arc()).not.toMatch(/NaN|undefined/);
			fixture.destroy();
		});

		it('should not enter the Angular zone or run change detection for animation frames', async () => {
			@Component({ standalone: true, imports: [AnalogClockComponent], template: `{{ check() }}<ngx-analog-clock />` })
			class Host {
				checks = 0;
				check(): string {
					this.checks++;
					return '';
				}
			}

			const fixture = TestBed.createComponent(Host);
			fixture.autoDetectChanges();
			const run = vi.spyOn(TestBed.inject(NgZone), 'run');

			// Start right after a full second, so the per-second timer does not fire while measuring
			await wait(1000 - (Date.now() % 1000) + 50);
			run.mockClear();
			const checks = fixture.componentInstance.checks;
			const before = fixture.nativeElement.querySelector('.second-hand').getAttribute('x2');
			await wait(400);

			expect(fixture.nativeElement.querySelector('.second-hand').getAttribute('x2')).not.toBe(before);
			expect(run).not.toHaveBeenCalled();
			expect(fixture.componentInstance.checks).toBe(checks);
			fixture.destroy();
		});

		it('should put the hands back on the template position when smooth is turned off', async () => {
			vi.useFakeTimers(FAKE_TIMERS);
			vi.setSystemTime(new Date(2024, 0, 15, 10, 0, 20, 0));
			const fixture = createComponent({ size: 200 });
			vi.useRealTimers();
			await wait(150);

			vi.useFakeTimers(FAKE_TIMERS);
			vi.setSystemTime(new Date(2024, 0, 15, 10, 0, 20, 0));
			fixture.componentRef.setInput('hands', { smooth: false });
			fixture.detectChanges();
			// 20 s: the second hand points to 4 o'clock (120 degrees)
			const hand = el(fixture).querySelector('.second-hand')!;
			const angle = (Math.atan2(num(hand, 'x2') - 100, 100 - num(hand, 'y2')) * 180) / Math.PI;
			expect(angle).toBeCloseTo(120, 3);
			fixture.destroy();
		});
	});

	describe('responsive', () => {
		/** Renders a clock inside a parent of the given width and returns the rendered sizes */
		function render(parentWidth: number, config: AnalogClockConfig, parentStyle = '') {
			const fixture = TestBed.createComponent(AnalogClockComponent);
			const parent = document.createElement('div');
			parent.style.cssText = `width: ${parentWidth}px; ${parentStyle}`;
			document.body.appendChild(parent);
			parent.appendChild(fixture.nativeElement);
			fixture.componentInstance.config = config;
			fixture.detectChanges();
			const svg = el(fixture).querySelector('svg')!.getBoundingClientRect();
			const host = el(fixture).getBoundingClientRect();
			const result = { fixture, width: svg.width, height: svg.height, hostWidth: host.width };
			return {
				...result,
				cleanup: () => {
					fixture.destroy();
					parent.remove();
				},
			};
		}

		it('should be off by default and keep the fixed size even when the container is narrower', () => {
			const clock = render(150, { size: 300 });
			expect(clock.fixture.componentInstance.responsive).toBe(false);
			expect(clock.width).toBe(300);
			expect(clock.height).toBe(300);
			expect(el(clock.fixture).classList.contains('ngx-analog-clock-responsive')).toBe(false);
			expect(el(clock.fixture).querySelector('.clock-container')!.classList.contains('clock-responsive')).toBe(false);
			clock.cleanup();
		});

		it('should shrink to a narrower container and stay round', () => {
			const clock = render(150, { size: 300, responsive: true });
			expect(clock.width).toBeCloseTo(150, 0);
			expect(clock.height).toBeCloseTo(150, 0);
			expect(clock.hostWidth).toBeCloseTo(150, 0);
			// Drawn for the reference size and scaled as a whole
			expect(el(clock.fixture).querySelector('svg')!.getAttribute('viewBox')).toBe('0 0 200 200');
			clock.cleanup();
		});

		it('should not grow beyond its size in a wider container', () => {
			const clock = render(800, { size: 240, responsive: true });
			expect(clock.width).toBeCloseTo(240, 0);
			expect(clock.height).toBeCloseTo(240, 0);
			expect(clock.hostWidth).toBeCloseTo(240, 0);
			clock.cleanup();
		});

		it('should shrink inside flex and grid containers', () => {
			for (const style of [
				'display: flex;',
				'display: flex; justify-content: center;',
				'display: grid;',
				'display: grid; justify-items: center;',
			]) {
				const clock = render(160, { size: 320, responsive: true }, style);
				expect(clock.width, style).toBeCloseTo(160, 0);
				expect(clock.height, style).toBeCloseTo(160, 0);
				clock.cleanup();
			}
		});

		it('should shrink below the minimum size', () => {
			const clock = render(70, { responsive: true });
			expect(clock.width).toBeCloseTo(70, 0);
			expect(clock.height).toBeCloseTo(70, 0);
			clock.cleanup();
		});

		it('should draw the same clock at every size, so hands, markers and numerals stay in proportion', () => {
			const drawing = (size: number) => {
				const clock = render(1000, {
					size,
					responsive: true,
					time: at(10, 10, 30),
					display: { markers: 'lines-numbers', showBorder: true },
					label: { text: 'A' },
				});
				const markup = el(clock.fixture)
					.querySelector('svg')!
					.innerHTML.replace(/clock-[a-z-]*[a-z0-9]{9}/g, 'id');
				const result = {
					markup,
					width: clock.width,
					viewBox: el(clock.fixture).querySelector('svg')!.getAttribute('viewBox'),
				};
				clock.cleanup();
				return result;
			};
			const reference = drawing(200);
			for (const size of [60, 100, 150, 320]) {
				const scaled = drawing(size);
				expect(scaled.width, `${size}`).toBeCloseTo(size, 0);
				expect(scaled.viewBox, `${size}`).toBe('0 0 200 200');
				expect(scaled.markup, `${size}`).toBe(reference.markup);
			}
		});

		it('should draw exactly what a fixed 200 px clock draws', () => {
			const markup = (config: AnalogClockConfig) => {
				const clock = render(1000, { time: at(10, 10, 30), hands: { style: 'sword' }, ...config });
				const html = el(clock.fixture)
					.querySelector('svg')!
					.innerHTML.replace(/clock-[a-z-]*[a-z0-9]{9}/g, 'id');
				clock.cleanup();
				return html;
			};
			expect(markup({ size: 120, responsive: true })).toBe(markup({ size: 200 }));
		});

		it('should not warn about the minimum size', () => {
			const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
			const clock = render(1000, { size: 60, responsive: true });
			expect(warn).not.toHaveBeenCalled();
			expect(clock.width).toBeCloseTo(60, 0);
			clock.cleanup();
		});

		it('should work as its own input and switch at runtime', () => {
			const fixture = createWithInputs({ size: 300, responsive: true });
			const container = el(fixture).querySelector('.clock-container') as HTMLElement;
			expect(container.style.maxWidth).toBe('300px');
			expect(container.style.width).toBe('');

			fixture.componentRef.setInput('responsive', false);
			fixture.detectChanges();
			expect(container.style.width).toBe('300px');
			expect(container.style.height).toBe('300px');
			expect(container.style.maxWidth).toBe('');
		});

		it('should scale the digital display with the clock', () => {
			const sizes = (width: number, responsive: boolean) => {
				const clock = render(1000, {
					size: width,
					responsive,
					time: at(3, 0),
					digitalDisplay: { enabled: true, showDate: true },
				});
				const px = (selector: string) =>
					parseFloat(getComputedStyle(el(clock.fixture).querySelector(selector)!).fontSize);
				const result = { time: px('.digital-time'), date: px('.digital-date') };
				clock.cleanup();
				return result;
			};
			// At 200 px a responsive clock has the sizes of a fixed one
			expect(sizes(200, true).time).toBeCloseTo(18, 1);
			expect(sizes(200, true).date).toBeCloseTo(12, 1);
			// and they follow the clock
			expect(sizes(100, true).time).toBeCloseTo(9, 1);
			expect(sizes(100, true).date).toBeCloseTo(6, 1);
			expect(sizes(300, true).time).toBeCloseTo(27, 1);
			// A fixed clock keeps its sizes
			expect(sizes(200, false)).toEqual({ time: 18, date: 12 });
			expect(sizes(300, false)).toEqual({ time: 18, date: 12 });
		});

		it('should keep the digital display under a shrunken clock', () => {
			const clock = render(150, { size: 300, responsive: true, time: at(3, 0), digitalDisplay: { enabled: true } });
			const svg = el(clock.fixture).querySelector('svg')!.getBoundingClientRect();
			const digital = el(clock.fixture).querySelector('.digital-display')!.getBoundingClientRect();
			expect(digital.top).toBeGreaterThanOrEqual(svg.bottom);
			expect(digital.width).toBeCloseTo(150, 0);
			clock.cleanup();
		});
	});

	describe('ariaLabel', () => {
		const label = (fixture: ComponentFixture<AnalogClockComponent>) =>
			el(fixture).querySelector('.clock-container')!.getAttribute('aria-label');

		it('should keep the default text when it is not set', () => {
			expect(label(createComponent({ time: at(14, 5) }))).toBe('Current time: 14:05');
			expect(label(createComponent({ time: at(14, 5), digitalDisplay: { enabled: true, format: '12h' } }))).toBe(
				'Current time: 2:05 PM',
			);
		});

		it('should replace {time} with the displayed time', () => {
			expect(label(createComponent({ time: at(14, 5), ariaLabel: 'Trenutno vreme: {time}' }))).toBe(
				'Trenutno vreme: 14:05',
			);
			expect(label(createComponent({ time: at(0, 7), ariaLabel: '{time} on the stopwatch ({time})' }))).toBe(
				'0:07 on the stopwatch (0:07)',
			);
			expect(
				label(
					createComponent({
						time: at(14, 5),
						ariaLabel: 'Vreme: {time}',
						digitalDisplay: { enabled: true, format: '12h' },
					}),
				),
			).toBe('Vreme: 2:05 PM');
		});

		it('should use a text without {time} as it is, also an empty one', () => {
			expect(label(createComponent({ time: at(14, 5), ariaLabel: 'Office clock' }))).toBe('Office clock');
			expect(label(createComponent({ time: at(14, 5), ariaLabel: '' }))).toBe('');
		});

		it('should work as its own input, follow the time and go back to the default', () => {
			const fixture = createWithInputs({ time: at(9, 30), ariaLabel: 'Sat: {time}' });
			expect(label(fixture)).toBe('Sat: 9:30');

			fixture.componentRef.setInput('time', at(9, 31));
			fixture.detectChanges();
			expect(label(fixture)).toBe('Sat: 9:31');

			fixture.componentRef.setInput('ariaLabel', undefined);
			fixture.detectChanges();
			expect(label(fixture)).toBe('Current time: 9:31');
		});
	});
});
