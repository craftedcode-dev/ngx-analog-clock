/// <reference types="jasmine" />

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { EventEmitter } from '@angular/core';
import { AnalogClockComponent } from './analog-clock.component';
import { AnalogClockConfig, GradientConfig, HandConfig, ClockCustomColors } from './analog-clock.interface';

/**
 * Locks in the public behavior of the component: API surface, inputs, defaults, validation,
 * size-dependent values, time formatting and colors. These must not change between releases.
 */
describe('AnalogClockComponent public behavior', () => {
	beforeEach(async () => {
		await TestBed.configureTestingModule({ imports: [AnalogClockComponent] }).compileComponents();
	});

	afterEach(() => jasmine.clock().uninstall());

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
				'getMarkerX1', 'getMarkerY1', 'getMarkerX2', 'getMarkerY2', 'getDotX', 'getDotY',
				'getNumberX', 'getNumberY', 'getNumberDisplay', 'customStyles', 'getGradientCoordinates',
				'getRadialGradientCoordinates', 'getGradientStartColor', 'getGradientEndColor', 'getCircleFill',
				'hasBackgroundGradient', 'getGradientType', 'isLinearGradient', 'isRadialGradient', 'getAriaLabel',
				'hourHandX', 'hourHandY', 'minuteHandX', 'minuteHandY', 'secondHandX', 'secondHandY',
				'secondHandTailX', 'secondHandTailY', 'secondAngleValue',
				'effectiveShowHour', 'effectiveShowMinute', 'effectiveShowSecond', 'effectiveSmoothHands',
				'effectiveMarkers', 'effectiveShowBorder', 'effectiveShowInnerRing', 'effectiveShowCenterRing',
				'effectiveNumberStyle', 'effectiveLabelText', 'effectiveLabelPosition',
				'effectiveHourHandLength', 'effectiveMinuteHandLength', 'effectiveSecondHandLength',
				'hourHandWidth', 'minuteHandWidth', 'secondHandWidth', 'hourMarkerWidth', 'minuteMarkerWidth',
				'hourDotRadius', 'minuteDotRadius', 'numberFontSize', 'numberFontWeight', 'fontSize',
				'numberPositionMultiplier', 'labelFontSize', 'labelY', 'centerDotRadius', 'centerDotInnerRadius',
				'borderWidth', 'digitalTime', 'digitalDate', 'center', 'radius', 'isSmall', 'isMedium',
				'displayHourMarkers', 'cardinalMarkers', 'displayNumbers', 'minutes', 'ngOnInit', 'ngOnChanges', 'ngOnDestroy'
			];
			const missing = members.filter(name => typeof component[name] !== 'function');
			expect(missing).toEqual([]);
			expect(component.tick).toEqual(jasmine.any(EventEmitter));
			expect(component.hourChange).toEqual(jasmine.any(EventEmitter));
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
			expect(c.effectiveSmoothHands()).toBeTrue();
			expect(c.effectiveMarkers()).toBe('lines');
			expect(c.effectiveShowBorder()).toBeFalse();
			expect(c.effectiveShowInnerRing()).toBeFalse();
			expect(c.effectiveShowCenterRing()).toBeFalse();
			expect(c.effectiveNumberStyle()).toBe('arabic');
			expect(c.effectiveLabelPosition()).toBe('top');
			expect(c.effectiveHandStyle()).toBe('classic');
			expect([c.effectiveHourHandLength(), c.effectiveMinuteHandLength(), c.effectiveSecondHandLength()]).toEqual([0.55, 0.7, 0.8]);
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
		it('should place the 12 o\'clock marker straight up', () => {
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
			const angle = (195 - 90) * Math.PI / 180;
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
			const fixture = createWithInputs({ hands: { second: { show: false }, smooth: false }, display: { markers: 'dots', showInnerRing: true } });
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
			jasmine.clock().install();
			jasmine.clock().mockDate(new Date('2024-06-01T12:00:00Z'));
			const fixture = createWithInputs({ timezone: 'UTC', hands: { smooth: false }, digitalDisplay: { enabled: true, showSeconds: false } });
			expect(fixture.componentInstance.digitalTime()).toBe('12:00');

			fixture.componentRef.setInput('timezone', 'Asia/Tokyo');
			fixture.detectChanges();
			expect(fixture.componentInstance.digitalTime()).toBe('21:00');
			fixture.destroy();
		});

		it('should validate size when the size input changes', () => {
			const warn = spyOn(console, 'warn');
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
			const warn = spyOn(console, 'warn');
			const fixture = createComponent({ size: 50 });
			expect(warn).toHaveBeenCalledWith(jasmine.stringMatching('size must be at least 100px'));
			expect(fixture.componentInstance.center()).toBe(50);
		});

		it('should fall back to the current time for an invalid date', () => {
			const error = spyOn(console, 'error');
			const fixture = createComponent({ time: new Date('not a date') });
			expect(error).toHaveBeenCalledWith(jasmine.stringMatching('Invalid Date'));
			expect(fixture.componentInstance.getAriaLabel()).not.toContain('NaN');
		});

		it('should fall back to local time for an unknown timezone', () => {
			const error = spyOn(console, 'error');
			const fixture = createComponent({ timezone: 'Mars/Olympus_Mons', hands: { smooth: false } });
			expect(error).toHaveBeenCalledWith('Invalid timezone:', 'Mars/Olympus_Mons');
			expect((fixture.componentInstance as any).timezoneOffset()).toBe(0);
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
			const c = createComponent({ hands: { hour: { length: 2 }, minute: { length: -1 }, second: { length: 0.5 } } }).componentInstance;
			expect([c.effectiveHourHandLength(), c.effectiveMinuteHandLength(), c.effectiveSecondHandLength()]).toEqual([1, 0, 0.5]);
		});

		it('should clamp hand widths', () => {
			const wide = createComponent({ hands: { hour: { width: 20 }, minute: { width: 20 }, second: { width: 9 } } }).componentInstance;
			expect([wide.hourHandWidth(), wide.minuteHandWidth(), wide.secondHandWidth()]).toEqual([15, 10, 5]);
			const thin = createComponent({ hands: { hour: { width: 0 }, minute: { width: 0 }, second: { width: 0 } } }).componentInstance;
			expect([thin.hourHandWidth(), thin.minuteHandWidth(), thin.secondHandWidth()]).toEqual([2, 1, 1]);
		});

		it('should clamp marker sizes', () => {
			const big = createComponent({ display: { hourMarkerWidth: 20, minuteMarkerWidth: 9, numberSize: 50, borderWidth: 20 } }).componentInstance;
			expect([big.hourMarkerWidth(), big.minuteMarkerWidth(), big.hourDotRadius(), big.minuteDotRadius()]).toEqual([10, 5, 8, 4]);
			expect([big.numberFontSize(), big.borderWidth()]).toEqual([32, 10]);

			const small = createComponent({ display: { hourMarkerWidth: 0, minuteMarkerWidth: -1, numberSize: 2, borderWidth: 0 } }).componentInstance;
			expect([small.hourMarkerWidth(), small.minuteMarkerWidth(), small.hourDotRadius(), small.minuteDotRadius()]).toEqual([1, 0, 1, 0.5]);
			expect([small.numberFontSize(), small.borderWidth()]).toEqual([8, 1]);
		});
	});

	describe('size-dependent defaults', () => {
		const sizes = [120, 200, 300];
		const values = (config: AnalogClockConfig, read: (c: AnalogClockComponent) => unknown) =>
			sizes.map(size => read(createComponent({ ...config, size }).componentInstance));

		it('should size numbers', () => {
			expect(values({ display: { markers: 'numbers' } }, c => c.numberFontSize())).toEqual([12, 16, 20]);
			expect(values({ display: { markers: 'lines-numbers' } }, c => c.numberFontSize())).toEqual([10, 14, 16]);
		});

		it('should position numbers', () => {
			expect(values({ display: { markers: 'numbers' } }, c => c.numberPositionMultiplier())).toEqual([0.85, 0.87, 0.88]);
			expect(values({ display: { markers: 'lines-numbers' } }, c => c.numberPositionMultiplier())).toEqual([0.68, 0.70, 0.72]);
			expect(values({ display: { markers: 'dots-numbers' } }, c => c.numberPositionMultiplier())).toEqual([0.68, 0.70, 0.72]);
			expect(values({}, c => c.numberPositionMultiplier())).toEqual([0.85, 0.87, 0.88]);
		});

		it('should size text, center dot, border and dots', () => {
			expect(values({}, c => c.fontSize())).toEqual([10, 14, 16]);
			expect(values({}, c => c.labelFontSize())).toEqual([10, 12, 14]);
			expect(values({}, c => c.centerDotRadius())).toEqual([5, 6, 8]);
			expect(values({}, c => c.centerDotInnerRadius())).toEqual([3, 4, 5]);
			expect(values({}, c => c.borderWidth())).toEqual([2, 3, 4]);
			expect(values({}, c => c.hourDotRadius())).toEqual([2, 3, 4]);
			expect(values({}, c => c.minuteDotRadius())).toEqual([0, 1, 1.5]);
		});

		it('should treat 150px and less as small and up to 250px as medium', () => {
			expect(values({}, c => [c.isSmall(), c.isMedium()])).toEqual([[true, false], [false, true], [false, false]]);
			expect(createComponent({ size: 150 }).componentInstance.isSmall()).toBeTrue();
			expect(createComponent({ size: 250 }).componentInstance.isMedium()).toBeTrue();
		});

		it('should skip minute markers on small clocks', () => {
			expect(values({}, c => c.minutes().length)).toEqual([0, 48, 48]);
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

			const withDate = createComponent({ time: at(3), digitalDisplay: { enabled: true, showDate: true, color: 'rgb(255, 0, 0)' } });
			expect(el(withDate).querySelector('.digital-date')!.textContent).toBe('Jan 15, 2024');
			expect((el(withDate).querySelector('.digital-display') as HTMLElement).style.color).toBe('rgb(255, 0, 0)');
		});

		it('should render arabic and roman numerals', () => {
			const text = (fixture: ComponentFixture<AnalogClockComponent>) =>
				Array.from(el(fixture).querySelectorAll('.hour-number')).map(n => n.textContent!.trim());
			expect(text(createComponent({ display: { markers: 'numbers' } })))
				.toEqual(['12', '1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11']);
			expect(text(createComponent({ display: { markers: 'numbers', numberStyle: 'roman' } })))
				.toEqual(['XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI']);
			expect(text(createComponent({ display: { markers: 'lines-numbers' } }))).toEqual(['12', '3', '6', '9']);
			expect(text(createComponent({ display: { markers: 'dots-numbers', numberStyle: 'roman' } }))).toEqual(['XII', 'III', 'VI', 'IX']);
		});

		it('should render nothing on the dial for markers none', () => {
			const fixture = createComponent({ display: { markers: 'none' } });
			expect(el(fixture).querySelectorAll('.hour-marker, .minute-marker, .hour-dot, .minute-dot, .hour-number').length).toBe(0);
		});
	});

	describe('outputs', () => {
		it('should emit tick and hourChange for a manual time', () => {
			const fixture = TestBed.createComponent(AnalogClockComponent);
			const ticks: Date[] = [];
			const hours: number[] = [];
			fixture.componentInstance.tick.subscribe(t => ticks.push(t));
			fixture.componentInstance.hourChange.subscribe(h => hours.push(h));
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

		it('should emit hourChange once when the real time crosses the hour', () => {
			jasmine.clock().install();
			jasmine.clock().mockDate(new Date(2024, 0, 15, 10, 59, 58, 500));
			const fixture = createComponent({ hands: { smooth: false } });
			const hours: number[] = [];
			fixture.componentInstance.hourChange.subscribe(h => hours.push(h));

			jasmine.clock().tick(5000);
			expect(hours).toEqual([11]);
			fixture.destroy();
		});

		it('should not update the time early when the timer wakes up before the full second', () => {
			jasmine.clock().install();
			jasmine.clock().mockDate(new Date(2024, 0, 15, 10, 0, 0, 500));
			const fixture = createComponent({ hands: { smooth: false } });
			const ticks: Date[] = [];
			fixture.componentInstance.tick.subscribe(t => ticks.push(t));

			// Move the wall clock back so the timer fires while it is still 10:00:00
			jasmine.clock().mockDate(new Date(2024, 0, 15, 10, 0, 0, 200));
			jasmine.clock().tick(500);
			expect(ticks.length).toBe(0);

			jasmine.clock().tick(300);
			expect(ticks.map(t => t.getSeconds())).toEqual([1]);
			fixture.destroy();
		});
	});

	describe('custom colors', () => {
		it('should map every custom color to its CSS variable', () => {
			const fixture = createComponent({
				theme: 'custom',
				customColors: {
					background: '#010101', border: '#020202', innerRing: '#030303', label: '#040404',
					hands: { hour: '#050505', minute: '#060606', second: '#070707', lume: '#080808' },
					markers: { hour: '#090909', minute: '#101010', numbers: '#111111' },
					center: { dot: '#121212', ring: '#131313' }
				}
			});
			const style = el(fixture).querySelector('svg')!.style;
			const vars: Record<string, string> = {
				'--clock-bg': '#010101', '--border-color': '#020202', '--inner-ring-color': '#030303', '--label-color': '#040404',
				'--hour-hand-color': '#050505', '--minute-hand-color': '#060606', '--second-hand-color': '#070707', '--hand-lume-color': '#080808',
				'--hour-marker-color': '#090909', '--minute-marker-color': '#101010', '--number-color': '#111111',
				'--center-dot-color': '#121212', '--center-dot-outer-color': '#131313'
			};
			Object.entries(vars).forEach(([name, value]) => expect(style.getPropertyValue(name)).withContext(name).toBe(value));
		});

		it('should not set CSS variables without custom colors', () => {
			expect(createComponent({}).componentInstance.customStyles()).toEqual({});
		});

		it('should prefer a background gradient over a background color', () => {
			const fixture = createComponent({
				customColors: { background: '#ff0000', backgroundGradient: { type: 'linear', start: '#000000', end: '#ffffff' } }
			});
			const c = fixture.componentInstance;
			expect(c.customStyles()['--clock-bg']).toBeUndefined();
			expect(c.getCircleFill()).toBe(`url(#${c.gradientId})`);
			expect(el(fixture).querySelector('.clock-face')!.getAttribute('fill')).toBe(`url(#${c.gradientId})`);
		});

		it('should not fill the face without a gradient', () => {
			const fixture = createComponent({ customColors: { background: '#ff0000' } });
			expect(fixture.componentInstance.getCircleFill()).toBeUndefined();
			expect(el(fixture).querySelector('.clock-face')!.hasAttribute('fill')).toBeFalse();
			expect(el(fixture).querySelector('linearGradient, radialGradient')).toBeNull();
		});

		it('should point linear gradients by angle', () => {
			const coords = (angle?: number) => {
				const c = createComponent({ customColors: { backgroundGradient: { type: 'linear', start: '#000', end: '#fff', angle } } }).componentInstance;
				const g = c.getGradientCoordinates();
				return [g.x1, g.y1, g.x2, g.y2].map(v => Math.round(parseFloat(v) * 100) / 100);
			};
			expect(coords(0)).toEqual([50, 100, 50, 0]);
			expect(coords(90)).toEqual([0, 50, 100, 50]);
			expect(coords(undefined)).toEqual([14.64, 14.64, 85.36, 85.36]);
		});

		it('should render the gradient stops and default to linear', () => {
			const fixture = createComponent({ customColors: { backgroundGradient: { start: '#123456', end: '#abcdef' } as GradientConfig } });
			const c = fixture.componentInstance;
			expect(c.getGradientType()).toBe('linear');
			const stops = Array.from(el(fixture).querySelectorAll('linearGradient stop')).map(s => s.getAttribute('stop-color'));
			expect(stops).toEqual(['#123456', '#abcdef']);
		});

		it('should render radial gradients centered', () => {
			const fixture = createComponent({ customColors: { backgroundGradient: { type: 'radial', start: '#000', end: '#fff' } } });
			const c = fixture.componentInstance;
			expect(c.isRadialGradient()).toBeTrue();
			expect(c.isLinearGradient()).toBeFalse();
			const radial = el(fixture).querySelector('radialGradient')!;
			expect([radial.getAttribute('cx'), radial.getAttribute('cy'), radial.getAttribute('r')]).toEqual(['50%', '50%', '50%']);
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
});
