import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NgZone, PLATFORM_ID } from '@angular/core';
import { AnalogClockComponent } from './analog-clock.component';
import { AnalogClockConfig, HandStyle } from './analog-clock.interface';
import { SHAPED_HAND_STYLES } from './hand-shapes';

/** Like the Jasmine clock these tests were written for: timers and Date are faked, animation frames and promises stay real */
const FAKE_TIMERS = {
	toFake: ['setTimeout', 'clearTimeout', 'setInterval', 'clearInterval', 'Date'] as (
		'setTimeout' | 'clearTimeout' | 'setInterval' | 'clearInterval' | 'Date'
	)[],
};

describe('AnalogClockComponent', () => {
	beforeEach(async () => {
		await TestBed.configureTestingModule({
			imports: [AnalogClockComponent],
		}).compileComponents();
	});

	function createComponent(config: AnalogClockConfig): ComponentFixture<AnalogClockComponent> {
		const fixture = TestBed.createComponent(AnalogClockComponent);
		fixture.componentInstance.config = config;
		fixture.detectChanges();
		return fixture;
	}

	it('should create', () => {
		const fixture = createComponent({ size: 200, theme: 'light', timezone: 'local' });
		expect(fixture.componentInstance).toBeTruthy();
	});

	it('should render SVG element', () => {
		const fixture = createComponent({ size: 200, theme: 'light', timezone: 'local' });
		expect(fixture.nativeElement.querySelector('svg.analog-clock')).toBeTruthy();
	});

	it('should apply light theme', () => {
		const fixture = createComponent({ size: 200, theme: 'light', timezone: 'local' });
		expect(fixture.nativeElement.querySelector('svg.light-theme')).toBeTruthy();
	});

	it('should apply dark theme', () => {
		const fixture = createComponent({ size: 200, theme: 'dark', timezone: 'local' });
		expect(fixture.nativeElement.querySelector('svg.dark-theme')).toBeTruthy();
	});

	it('should apply custom theme', () => {
		const fixture = createComponent({ size: 200, theme: 'custom', timezone: 'local' });
		expect(fixture.nativeElement.querySelector('svg.custom-theme')).toBeTruthy();
	});

	it('should render all hands by default', () => {
		const fixture = createComponent({ size: 200, theme: 'light', timezone: 'local' });
		expect(fixture.nativeElement.querySelector('.hour-hand')).toBeTruthy();
		expect(fixture.nativeElement.querySelector('.minute-hand')).toBeTruthy();
		expect(fixture.nativeElement.querySelector('.second-hand')).toBeTruthy();
	});

	it('should hide hour hand', () => {
		const fixture = createComponent({
			size: 200,
			theme: 'light',
			timezone: 'local',
			hands: { hour: { show: false } },
		});
		expect(fixture.nativeElement.querySelector('.hour-hand')).toBeFalsy();
	});

	it('should hide minute hand', () => {
		const fixture = createComponent({
			size: 200,
			theme: 'light',
			timezone: 'local',
			hands: { minute: { show: false } },
		});
		expect(fixture.nativeElement.querySelector('.minute-hand')).toBeFalsy();
	});

	it('should hide second hand', () => {
		const fixture = createComponent({
			size: 200,
			theme: 'light',
			timezone: 'local',
			hands: { second: { show: false } },
		});
		expect(fixture.nativeElement.querySelector('.second-hand')).toBeFalsy();
	});

	it('should render hour markers with lines', () => {
		const fixture = createComponent({
			size: 200,
			theme: 'light',
			timezone: 'local',
			display: { markers: 'lines' },
		});
		expect(fixture.nativeElement.querySelectorAll('.hour-marker').length).toBeGreaterThan(0);
	});

	it('should render numbers markers', () => {
		const fixture = createComponent({
			size: 200,
			theme: 'light',
			timezone: 'local',
			display: { markers: 'numbers' },
		});
		expect(fixture.nativeElement.querySelectorAll('.hour-number').length).toBeGreaterThan(0);
	});

	it('should render lines-numbers markers and numbers', () => {
		const fixture = createComponent({
			size: 200,
			theme: 'light',
			timezone: 'local',
			display: { markers: 'lines-numbers' },
		});
		expect(fixture.nativeElement.querySelectorAll('.hour-marker').length).toBeGreaterThan(0);
		expect(fixture.nativeElement.querySelectorAll('.hour-number').length).toBeGreaterThan(0);
	});

	it('should render border when enabled', () => {
		const fixture = createComponent({
			size: 200,
			theme: 'light',
			timezone: 'local',
			display: { showBorder: true },
		});
		expect(fixture.nativeElement.querySelector('.glow-ring')).toBeTruthy();
	});

	it('should render inner ring when enabled', () => {
		const fixture = createComponent({
			size: 200,
			theme: 'light',
			timezone: 'local',
			display: { showInnerRing: true },
		});
		expect(fixture.nativeElement.querySelector('.inner-ring')).toBeTruthy();
	});

	it('should render center ring when enabled', () => {
		const fixture = createComponent({
			size: 200,
			theme: 'light',
			timezone: 'local',
			display: { showCenterRing: true },
		});
		expect(fixture.nativeElement.querySelector('.center-dot-outer')).toBeTruthy();
	});

	it('should render digital display', () => {
		const fixture = createComponent({
			size: 200,
			theme: 'light',
			timezone: 'local',
			digitalDisplay: { enabled: true },
		});
		expect(fixture.nativeElement.querySelector('.digital-display')).toBeTruthy();
	});

	it('should show date in digital display', () => {
		const fixture = createComponent({
			size: 200,
			theme: 'light',
			timezone: 'local',
			digitalDisplay: { enabled: true, showDate: true },
		});
		expect(fixture.nativeElement.querySelector('.digital-date')).toBeTruthy();
	});

	it('should render label', () => {
		const fixture = createComponent({
			size: 200,
			theme: 'light',
			timezone: 'local',
			label: { text: 'TEST', position: 'top' },
		});
		const label = fixture.nativeElement.querySelector('.clock-label');
		expect(label).toBeTruthy();
		expect(label.textContent.trim()).toBe('TEST');
	});

	it('should render linear gradient', () => {
		const fixture = createComponent({
			size: 200,
			theme: 'light',
			timezone: 'local',
			customColors: {
				backgroundGradient: { type: 'linear', start: '#fff', end: '#000' },
			},
		});
		expect(fixture.nativeElement.querySelector('linearGradient')).toBeTruthy();
	});

	it('should render radial gradient', () => {
		const fixture = createComponent({
			size: 200,
			theme: 'light',
			timezone: 'local',
			customColors: {
				backgroundGradient: { type: 'radial', start: '#fff', end: '#000' },
			},
		});
		expect(fixture.nativeElement.querySelector('radialGradient')).toBeTruthy();
	});

	it('should accept custom time', () => {
		const fixture = createComponent({ size: 200, theme: 'light', timezone: 'local' });
		const customTime = new Date(2024, 0, 1, 12, 0, 0);
		fixture.componentInstance.time = customTime;
		fixture.detectChanges();
		expect(fixture.componentInstance.time).toBe(customTime);
	});

	it('should apply smooth class when enabled', () => {
		const fixture = createComponent({
			size: 200,
			theme: 'light',
			timezone: 'local',
			hands: { smooth: true },
		});
		expect(fixture.nativeElement.querySelector('.hour-hand.smooth')).toBeTruthy();
	});

	it('should have correct size', () => {
		const fixture = createComponent({ size: 300, theme: 'light', timezone: 'local' });
		const svg = fixture.nativeElement.querySelector('svg');
		expect(svg.getAttribute('width')).toBe('300');
		expect(svg.getAttribute('height')).toBe('300');
	});

	it('should cleanup on destroy', () => {
		const fixture = createComponent({ size: 200, theme: 'light', timezone: 'local' });
		fixture.componentInstance.ngOnDestroy();
		expect(fixture.componentInstance).toBeTruthy();
	});

	it('should render dot markers', () => {
		const fixture = createComponent({
			size: 200,
			theme: 'light',
			timezone: 'local',
			display: { markers: 'dots' },
		});
		expect(fixture.nativeElement.querySelectorAll('.hour-dot').length).toBeGreaterThan(0);
	});

	it('should render minute dots on medium+ clocks', () => {
		const fixture = createComponent({
			size: 250,
			theme: 'light',
			timezone: 'local',
			display: { markers: 'dots' },
		});
		expect(fixture.nativeElement.querySelectorAll('.minute-dot').length).toBeGreaterThan(0);
	});

	it('should not render minute dots on small clocks', () => {
		const fixture = createComponent({
			size: 120,
			theme: 'light',
			timezone: 'local',
			display: { markers: 'dots' },
		});
		expect(fixture.nativeElement.querySelectorAll('.minute-dot').length).toBe(0);
	});

	it('should render cardinal dots with special styling', () => {
		const fixture = createComponent({
			size: 200,
			theme: 'light',
			timezone: 'local',
			display: { markers: 'dots' },
		});
		expect(fixture.nativeElement.querySelectorAll('.cardinal-dot').length).toBe(4);
	});

	it('should render dots-numbers combination', () => {
		const fixture = createComponent({
			size: 250,
			theme: 'light',
			timezone: 'local',
			display: { markers: 'dots-numbers' },
		});
		expect(fixture.nativeElement.querySelectorAll('.hour-dot').length).toBeGreaterThan(0);
		expect(fixture.nativeElement.querySelectorAll('.hour-number').length).toBeGreaterThan(0);
	});

	it('should render minute dots in dots-numbers mode', () => {
		const fixture = createComponent({
			size: 250,
			theme: 'light',
			timezone: 'local',
			display: { markers: 'dots-numbers' },
		});
		expect(fixture.nativeElement.querySelectorAll('.minute-dot').length).toBeGreaterThan(0);
	});

	it('should use hourMarkerWidth for dot size', () => {
		const fixture = createComponent({
			size: 200,
			theme: 'light',
			timezone: 'local',
			display: { markers: 'dots', hourMarkerWidth: 5 },
		});
		const hourDot = fixture.nativeElement.querySelector('.hour-dot:not(.cardinal-dot)');
		expect(hourDot).toBeTruthy();
		expect(fixture.componentInstance.hourDotRadius()).toBe(5);
	});

	it('should use minuteMarkerWidth for minute dot size', () => {
		const fixture = createComponent({
			size: 250,
			theme: 'light',
			timezone: 'local',
			display: { markers: 'dots', minuteMarkerWidth: 2 },
		});
		expect(fixture.componentInstance.minuteDotRadius()).toBe(2);
	});

	describe('hand styles', () => {
		const fixedTime = new Date(2024, 0, 15, 3, 0, 0);
		const shapedStyles: HandStyle[] = [
			'sword',
			'leaf',
			'arrow',
			'pomme',
			'diver',
			'neon',
			'compass',
			'dauphine',
			'capsule',
			'glass',
			'segment',
			'fade',
			'arc',
		];

		function svgMarkup(config: AnalogClockConfig): string {
			const fixture = createComponent(config);
			return (fixture.nativeElement as HTMLElement)
				.querySelector('svg')!
				.innerHTML.replace(/clock-bg-gradient-[a-z0-9]+/g, 'GRAD');
		}

		it('should have 13 shaped styles besides classic', () => {
			expect(new Set(shapedStyles).size).toBe(13);
			expect((SHAPED_HAND_STYLES as HandStyle[]).slice().sort()).toEqual(shapedStyles.slice().sort());
		});

		it('should render classic line hands when style is not set', () => {
			const fixture = createComponent({ size: 200, time: fixedTime });
			const el: HTMLElement = fixture.nativeElement;
			expect(el.querySelector('line.hour-hand')).toBeTruthy();
			expect(el.querySelector('line.minute-hand')).toBeTruthy();
			expect(el.querySelector('line.second-hand')).toBeTruthy();
			expect(el.querySelector('line.second-hand-tail')).toBeTruthy();
			expect(el.querySelector('.shaped-hand')).toBeFalsy();
		});

		it('should render identical markup for style "classic" and no style', () => {
			for (const theme of ['light', 'dark', 'custom'] as const) {
				for (const size of [120, 200, 300]) {
					const base: AnalogClockConfig = { size, theme, time: fixedTime, hands: { smooth: false } };
					const withStyle: AnalogClockConfig = { ...base, hands: { smooth: false, style: 'classic' } };
					expect(svgMarkup(withStyle)).toBe(svgMarkup(base));
				}
			}
		});

		it('should fall back to classic for an unknown style', () => {
			const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
			const fixture = createComponent({ size: 200, time: fixedTime, hands: { style: 'bogus' as HandStyle } });
			expect(fixture.nativeElement.querySelector('line.hour-hand')).toBeTruthy();
			expect(fixture.nativeElement.querySelector('.shaped-hand')).toBeFalsy();
			expect(warn).toHaveBeenCalled();
		});

		shapedStyles.forEach((style) => {
			it(`should render "${style}" hands as shaped paths`, () => {
				const fixture = createComponent({ size: 200, time: fixedTime, hands: { style } });
				const el: HTMLElement = fixture.nativeElement;

				expect(el.querySelector('line.hour-hand')).toBeFalsy();
				expect(el.querySelector('line.second-hand-tail')).toBeFalsy();
				expect(el.querySelectorAll('g.shaped-hand').length).toBe(3);
				expect(el.querySelectorAll(`g.hand-style-${style}`).length).toBe(3);

				for (const key of ['hour', 'minute', 'second']) {
					const group = el.querySelector(`g.shaped-hand.${key}-hand`);
					expect(group, key).toBeTruthy();
					expect(group!.querySelectorAll('path').length, key).toBeGreaterThan(0);
				}
				expect(el.querySelector('.center-dot')).toBeTruthy();
			});
		});

		it('should produce finite path data for every style, size and width', () => {
			for (const style of shapedStyles) {
				for (const size of [100, 200, 400]) {
					for (const width of [1, 6, 15]) {
						for (const length of [0.1, 0.55, 1]) {
							const fixture = createComponent({
								size,
								time: fixedTime,
								hands: {
									style,
									hour: { width, length },
									minute: { width, length },
									second: { width, length },
								},
							});
							const paths = fixture.nativeElement.querySelectorAll('g.shaped-hand path');
							expect(paths.length).toBeGreaterThan(0);
							paths.forEach((p: Element) => {
								const d = p.getAttribute('d') ?? '';
								expect(d.length, `${style} ${size} ${width}`).toBeGreaterThan(0);
								expect(d, `${style} ${size} ${width}`).not.toMatch(/NaN|Infinity|undefined/);
							});
						}
					}
				}
			}
		});

		it('should rotate shaped hands to the current time', () => {
			const fixture = createComponent({ size: 200, time: fixedTime, hands: { style: 'sword', smooth: false } });
			const hour = fixture.nativeElement.querySelector('g.shaped-hand.hour-hand');
			const minute = fixture.nativeElement.querySelector('g.shaped-hand.minute-hand');
			expect(hour.getAttribute('transform')).toBe('translate(100 100) rotate(90)');
			expect(minute.getAttribute('transform')).toBe('translate(100 100) rotate(0)');
		});

		it('should respect show flags with shaped hands', () => {
			const fixture = createComponent({
				size: 200,
				time: fixedTime,
				hands: { style: 'leaf', hour: { show: false }, second: { show: false } },
			});
			const el: HTMLElement = fixture.nativeElement;
			expect(el.querySelector('g.shaped-hand.hour-hand')).toBeFalsy();
			expect(el.querySelector('g.shaped-hand.minute-hand')).toBeTruthy();
			expect(el.querySelector('g.shaped-hand.second-hand')).toBeFalsy();
		});

		it('should scale shaped hands with width and length', () => {
			const narrow = createComponent({
				size: 200,
				time: fixedTime,
				hands: { style: 'sword', hour: { width: 4, length: 0.5 } },
			});
			const wide = createComponent({
				size: 200,
				time: fixedTime,
				hands: { style: 'sword', hour: { width: 10, length: 0.8 } },
			});
			const box = (f: ComponentFixture<AnalogClockComponent>) =>
				(f.nativeElement.querySelector('g.hour-hand path') as SVGPathElement).getBBox();
			expect(box(wide).width).toBeGreaterThan(box(narrow).width);
			expect(box(wide).height).toBeGreaterThan(box(narrow).height);
		});

		it('should add the counterweight tail only on non-small clocks', () => {
			const small = createComponent({ size: 120, time: fixedTime, hands: { style: 'sword' } });
			const large = createComponent({ size: 300, time: fixedTime, hands: { style: 'sword' } });
			expect(small.nativeElement.querySelectorAll('g.second-hand path').length).toBe(1);
			expect(large.nativeElement.querySelectorAll('g.second-hand path').length).toBe(2);
		});

		it('should render lume parts and apply the lume color', () => {
			const fixture = createComponent({
				size: 200,
				theme: 'custom',
				time: fixedTime,
				hands: { style: 'diver' },
				customColors: { hands: { lume: 'rgb(1, 2, 3)' } },
			});
			const lume = fixture.nativeElement.querySelector('g.hour-hand path.hand-lume') as SVGPathElement;
			expect(lume).toBeTruthy();
			expect(getComputedStyle(lume).fill).toBe('rgb(1, 2, 3)');
		});

		it('should draw diver hour and minute hands with different shapes', () => {
			const fixture = createComponent({ size: 200, time: fixedTime, hands: { style: 'diver' } });
			const el: HTMLElement = fixture.nativeElement;
			// Hour: broad arrow with separate stem and head lume plots; minute: one lume strip
			expect(el.querySelectorAll('g.hour-hand path.hand-lume').length).toBe(2);
			expect(el.querySelectorAll('g.minute-hand path.hand-lume').length).toBe(1);
			expect(el.querySelector('g.second-hand path.hand-lume')).toBeTruthy();
		});

		it('should make diver lume glow through the halo filter', () => {
			const fixture = createComponent({ size: 200, time: fixedTime, hands: { style: 'diver' } });
			const el: HTMLElement = fixture.nativeElement;
			const glow = el.querySelector('g.hour-hand path.hand-lumeglow')!;
			const filterId = glow.getAttribute('filter')!.replace(/^url\(#|\)$/g, '');
			expect(filterId).toMatch(/-halo$/);
			expect(el.querySelector(`filter[id="${filterId}"]`)).toBeTruthy();
			expect(el.querySelector('g.hour-hand path.hand-lume')!.getAttribute('filter')).toBeNull();
		});

		it('should render neon as layered tubes blurred by their own filters', () => {
			const fixture = createComponent({ size: 200, time: fixedTime, hands: { style: 'neon' } });
			const el: HTMLElement = fixture.nativeElement;
			const filterIds = Array.from(el.querySelectorAll('defs filter')).map((f) => f.getAttribute('id')!);
			expect(filterIds.length).toBe(3);

			const hour = el.querySelector('g.hour-hand')!;
			// Layers bottom to top: bloom lighting the dial, glow, halo, tube, core
			const kinds = Array.from(hour.querySelectorAll('path')).map((p) => p.getAttribute('class'));
			expect(kinds).toEqual(['hand-spill', 'hand-glow', 'hand-halo', 'hand-line', 'hand-core']);
			const widths = Array.from(hour.querySelectorAll('path')).map((p) => parseFloat(p.getAttribute('stroke-width')!));
			expect(widths).toEqual(widths.slice().sort((a, b) => b - a));

			// Each blurred layer points at an existing filter, the bloom being the widest blur
			const filterOf = (kind: string) =>
				hour
					.querySelector(`path.hand-${kind}`)!
					.getAttribute('filter')!
					.replace(/^url\(#|\)$/g, '');
			expect(filterOf('spill')).toMatch(/-bloom$/);
			expect(filterOf('glow')).toMatch(/-glow$/);
			expect(filterOf('halo')).toMatch(/-halo$/);
			const deviation = (id: string) =>
				parseFloat(el.querySelector(`filter[id="${id}"] feGaussianBlur`)!.getAttribute('stdDeviation')!);
			expect(deviation(filterOf('spill'))).toBeGreaterThan(deviation(filterOf('glow')));
			expect(deviation(filterOf('glow'))).toBeGreaterThan(deviation(filterOf('halo')));
			expect(hour.querySelector('path.hand-line')!.getAttribute('filter')).toBeNull();
			expect(hour.querySelector('path.hand-core')!.getAttribute('filter')).toBeNull();
		});

		it('should run the neon second hand out of a tube ring around the pivot', () => {
			const fixture = createComponent({ size: 200, time: fixedTime, hands: { style: 'neon' } });
			const second = fixture.nativeElement.querySelector('g.second-hand');
			const d: string = second.querySelector('path.hand-line').getAttribute('d');
			// Ring (two arcs), the hand and its tail
			expect((d.match(/A/g) || []).length).toBe(2);
			expect((d.match(/M/g) || []).length).toBe(3);

			const small = createComponent({ size: 100, time: fixedTime, hands: { style: 'neon' } });
			const smallD: string = small.nativeElement.querySelector('g.second-hand path.hand-line').getAttribute('d');
			expect((smallD.match(/M/g) || []).length).toBe(2);
		});

		it('should shade one dauphine facet and light the other', () => {
			const fixture = createComponent({ size: 200, time: fixedTime, hands: { style: 'dauphine' } });
			const hour = fixture.nativeElement.querySelector('g.hour-hand');
			expect(hour.querySelector('path.hand-shade')).toBeTruthy();
			expect(hour.querySelector('path.hand-sheen')).toBeTruthy();
		});

		it("should fill the arc from 12 o'clock to the current time", () => {
			const at = (time: Date) => {
				const fixture = createComponent({ size: 200, time, hands: { style: 'arc', smooth: false } });
				const minute = fixture.nativeElement.querySelector('g.minute-hand');
				expect(minute.querySelector('path.hand-track')).toBeTruthy();
				return minute.querySelector('path.hand-line').getAttribute('d') as string;
			};
			// 3:15 → a quarter arc (small-arc flag 0); 3:45 → three quarters (large-arc flag 1)
			expect(at(new Date(2024, 0, 15, 3, 15, 0))).toMatch(/ 0 0 1 0 /);
			expect(at(new Date(2024, 0, 15, 3, 45, 0))).toMatch(/ 0 1 1 0 /);
		});

		it('should fade the fade style through a gradient mask', () => {
			const fixture = createComponent({ size: 200, time: fixedTime, hands: { style: 'fade' } });
			const el: HTMLElement = fixture.nativeElement;
			const maskRef = el.querySelector('g.hour-hand path')!.getAttribute('mask')!;
			const maskId = maskRef.replace(/^url\(#|\)$/g, '');
			expect(el.querySelector(`mask[id="${maskId}"]`)).toBeTruthy();

			const other = createComponent({ size: 200, time: fixedTime, hands: { style: 'sword' } });
			expect(other.nativeElement.querySelector('defs mask')).toBeFalsy();
		});

		it('should draw glass hands with a translucent fill and a solid edge', () => {
			const fixture = createComponent({ size: 200, time: fixedTime, hands: { style: 'glass' } });
			const glass = fixture.nativeElement.querySelector('g.hour-hand path.hand-glass') as SVGPathElement;
			const style = getComputedStyle(glass);
			expect(Number(style.fillOpacity)).toBeLessThan(0.5);
			expect(Number(style.strokeOpacity)).toBeGreaterThan(0.5);
		});

		it('should split segment hands into dashes', () => {
			const fixture = createComponent({ size: 300, time: fixedTime, hands: { style: 'segment' } });
			expect(fixture.nativeElement.querySelectorAll('g.hour-hand path').length).toBe(3);
			expect(fixture.nativeElement.querySelectorAll('g.minute-hand path').length).toBe(4);
		});

		it('should not add glow filters for styles that do not glow', () => {
			for (const style of ['classic', 'sword', 'pomme'] as const) {
				const fixture = createComponent({ size: 200, time: fixedTime, hands: { style } });
				expect(fixture.nativeElement.querySelectorAll('defs filter').length, style).toBe(0);
			}
		});

		it('should color shaped hands with custom hand colors', () => {
			const fixture = createComponent({
				size: 200,
				theme: 'custom',
				time: fixedTime,
				hands: { style: 'sword' },
				customColors: { hands: { hour: 'rgb(10, 20, 30)', second: 'rgb(200, 0, 0)' } },
			});
			const hourBody = fixture.nativeElement.querySelector('g.hour-hand path.hand-body') as SVGPathElement;
			const secondBody = fixture.nativeElement.querySelector('g.second-hand path.hand-body') as SVGPathElement;
			expect(getComputedStyle(hourBody).fill).toBe('rgb(10, 20, 30)');
			expect(getComputedStyle(secondBody).fill).toBe('rgb(200, 0, 0)');
		});

		it('should switch between classic and shaped hands at runtime', () => {
			const fixture = createComponent({ size: 200, time: fixedTime });
			fixture.componentRef.setInput('config', { hands: { style: 'pomme' } });
			fixture.detectChanges();
			expect(fixture.nativeElement.querySelector('line.hour-hand')).toBeFalsy();
			expect(fixture.nativeElement.querySelector('g.hand-style-pomme')).toBeTruthy();

			fixture.componentRef.setInput('config', { hands: { style: 'classic' } });
			fixture.detectChanges();
			expect(fixture.nativeElement.querySelector('line.hour-hand')).toBeTruthy();
			expect(fixture.nativeElement.querySelector('.shaped-hand')).toBeFalsy();
		});
	});
	describe('timing and timezone fixes', () => {
		const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

		it('should not leave an animation loop running after destroy when smooth is set through config', async () => {
			const fixture = createComponent({ size: 200, hands: { smooth: true } });
			await wait(50);
			fixture.destroy();

			const rafSpy = vi.spyOn(window, 'requestAnimationFrame');
			await wait(100);
			expect(rafSpy).not.toHaveBeenCalled();
		});

		it('should run a single animation loop', async () => {
			const rafSpy = vi.spyOn(window, 'requestAnimationFrame');
			const fixture = createComponent({ size: 200, hands: { smooth: true } });
			rafSpy.mockClear();
			await wait(200);
			const calls = rafSpy.mock.calls.length;
			fixture.destroy();
			// One loop schedules about one frame per display refresh (~12 in 200ms at 60Hz)
			expect(calls).toBeGreaterThan(0);
			expect(calls).toBeLessThan(40);
		});

		it('should schedule animation frames outside the Angular zone', () => {
			const fixture = TestBed.createComponent(AnalogClockComponent);
			const zone = (fixture.componentInstance as any).ngZone as NgZone;
			let outside = false;
			const scheduled: boolean[] = [];
			vi.spyOn(zone, 'runOutsideAngular').mockImplementation(<T>(fn: () => T): T => {
				outside = true;
				try {
					return fn();
				} finally {
					outside = false;
				}
			});
			vi.spyOn(window, 'requestAnimationFrame').mockImplementation(() => {
				scheduled.push(outside);
				return 1;
			});

			fixture.componentInstance.config = { size: 200, hands: { smooth: true } };
			fixture.detectChanges();

			expect(scheduled.length).toBe(1);
			expect(scheduled[0]).toBe(true);
			fixture.destroy();
		});

		it('should share one animation loop between many clocks', async () => {
			const rafSpy = vi.spyOn(window, 'requestAnimationFrame');
			const fixtures = Array.from({ length: 10 }, () => createComponent({ size: 200, hands: { smooth: true } }));
			rafSpy.mockClear();
			await wait(200);
			const calls = rafSpy.mock.calls.length;
			fixtures.forEach((f) => f.destroy());
			// Ten separate loops would schedule ~120 frames in 200ms
			expect(calls).toBeGreaterThan(0);
			expect(calls).toBeLessThan(40);

			rafSpy.mockClear();
			await wait(100);
			expect(rafSpy).not.toHaveBeenCalled();
		});

		it('should keep the shared loop running while another clock is still smooth', async () => {
			const first = createComponent({ size: 200, hands: { smooth: true } });
			const second = createComponent({ size: 200, hands: { smooth: true } });
			first.destroy();
			const before = second.nativeElement.querySelector('.second-hand').getAttribute('x2');
			await wait(250);
			second.detectChanges();
			const after = second.nativeElement.querySelector('.second-hand').getAttribute('x2');
			second.destroy();
			expect(after).not.toBe(before);
		});

		it('should keep moving smooth hands', async () => {
			const fixture = createComponent({ size: 200, hands: { smooth: true } });
			const before = fixture.nativeElement.querySelector('.second-hand').getAttribute('x2');
			await wait(250);
			fixture.detectChanges();
			const after = fixture.nativeElement.querySelector('.second-hand').getAttribute('x2');
			fixture.destroy();
			expect(after).not.toBe(before);
		});

		it('should show the date of the configured timezone in the digital display', () => {
			vi.useFakeTimers(FAKE_TIMERS);
			try {
				// 23:30 in Sydney (UTC+11), still January 15th there
				vi.setSystemTime(new Date('2024-01-15T12:30:00Z'));
				const fixture = createComponent({
					size: 200,
					timezone: 'Australia/Sydney',
					hands: { smooth: false },
					digitalDisplay: { enabled: true, showDate: true },
				});
				expect(fixture.componentInstance.digitalDate()).toBe('Jan 15, 2024');
				expect(fixture.componentInstance.digitalTime()).toBe('23:30:00');
				fixture.destroy();
			} finally {
				vi.useRealTimers();
			}
		});

		it('should apply a new time passed through config after init', () => {
			const fixture = createComponent({ size: 200, time: new Date(2024, 0, 15, 3, 0, 0) });
			expect(fixture.componentInstance.getAriaLabel()).toBe('Current time: 3:00');

			fixture.componentRef.setInput('config', { time: new Date(2024, 0, 15, 9, 45, 0) });
			fixture.detectChanges();
			expect(fixture.componentInstance.getAriaLabel()).toBe('Current time: 9:45');
		});

		it('should not emit tick again when config is set with the same time', () => {
			const fixture = createComponent({ size: 200, time: new Date(2024, 0, 15, 3, 0, 0) });
			const tickSpy = vi.spyOn(fixture.componentInstance.tick, 'emit').mockImplementation(() => {});
			fixture.componentRef.setInput('config', { time: new Date(2024, 0, 15, 3, 0, 0), theme: 'dark' });
			fixture.detectChanges();
			expect(tickSpy).not.toHaveBeenCalled();
		});

		it('should keep a manual time when the timezone changes', () => {
			const fixture = TestBed.createComponent(AnalogClockComponent);
			fixture.componentRef.setInput('time', new Date(2024, 0, 15, 3, 0, 0));
			fixture.detectChanges();
			expect(fixture.componentInstance.getAriaLabel()).toBe('Current time: 3:00');

			fixture.componentRef.setInput('timezone', 'Asia/Tokyo');
			fixture.detectChanges();
			expect(fixture.componentInstance.getAriaLabel()).toBe('Current time: 3:00');
		});

		it('should switch timezone right away when it changes through config', () => {
			const fixture = createComponent({ size: 200, timezone: 'UTC', hands: { smooth: false } });
			const utcHour = new Date().getUTCHours();
			expect(fixture.componentInstance.getAriaLabel()).toContain(`Current time: ${utcHour}:`);

			fixture.componentRef.setInput('config', { timezone: 'Asia/Kolkata' });
			fixture.detectChanges();
			const kolkata = new Intl.DateTimeFormat('en-US', {
				timeZone: 'Asia/Kolkata',
				hour: 'numeric',
				hourCycle: 'h23',
			}).format(new Date());
			expect(fixture.componentInstance.getAriaLabel()).toContain(`Current time: ${parseInt(kolkata, 10)}:`);
			fixture.destroy();
		});

		it('should reuse the timezone formatter between updates', () => {
			const fixture = createComponent({ size: 200, timezone: 'Europe/Paris', hands: { smooth: false } });
			const component = fixture.componentInstance as any;
			const first = component.getTimezoneFormatter('Europe/Paris');
			component.updateTime();
			expect(component.getTimezoneFormatter('Europe/Paris')).toBe(first);
			expect(component.getTimezoneFormatter('Asia/Tokyo')).not.toBe(first);
			fixture.destroy();
		});
	});
	describe('second timer and visibility', () => {
		const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

		afterEach(() => vi.useRealTimers());

		it('should move non-smooth hands right after the full second', () => {
			vi.useFakeTimers(FAKE_TIMERS);
			vi.setSystemTime(new Date(2024, 0, 15, 10, 0, 5, 300));
			const fixture = createComponent({ size: 200, hands: { smooth: false } });
			const ticks: Date[] = [];
			fixture.componentInstance.tick.subscribe((t) => ticks.push(t));

			vi.advanceTimersByTime(690);
			expect(ticks.length).toBe(0);

			vi.advanceTimersByTime(20);
			expect(ticks.length).toBe(1);
			expect(ticks[0].getSeconds()).toBe(6);
			fixture.destroy();
		});

		it('should emit tick exactly once per second', () => {
			vi.useFakeTimers(FAKE_TIMERS);
			vi.setSystemTime(new Date(2024, 0, 15, 10, 0, 0, 0));
			const fixture = createComponent({ size: 200, hands: { smooth: false } });
			const seconds: number[] = [];
			fixture.componentInstance.tick.subscribe((t) => seconds.push(t.getSeconds()));

			vi.advanceTimersByTime(3000);
			expect(seconds).toEqual([1, 2, 3]);
			fixture.destroy();
		});

		it('should share one second timer between many clocks', () => {
			vi.useFakeTimers(FAKE_TIMERS);
			vi.setSystemTime(new Date(2024, 0, 15, 10, 0, 0, 500));
			const fixtures = Array.from({ length: 5 }, () => createComponent({ size: 200, hands: { smooth: false } }));
			const zone = (fixtures[0].componentInstance as any).ngZone as NgZone;
			const runSpy = vi.spyOn(zone, 'run');
			const ticks: number[] = [];
			fixtures.forEach((f, i) => f.componentInstance.tick.subscribe(() => ticks.push(i)));

			vi.advanceTimersByTime(1000);
			// All five clocks are updated together in one pass (Angular itself may add one more call);
			// separate timers would re-enter the zone once per clock
			expect(runSpy.mock.calls.length).toBeLessThanOrEqual(2);
			expect(ticks).toEqual([0, 1, 2, 3, 4]);
			fixtures.forEach((f) => f.destroy());
		});

		it('should stop the second timer when the last clock is destroyed', () => {
			vi.useFakeTimers(FAKE_TIMERS);
			vi.setSystemTime(new Date(2024, 0, 15, 10, 0, 0, 500));
			const first = createComponent({ size: 200, hands: { smooth: false } });
			const second = createComponent({ size: 200, hands: { smooth: false } });
			const zone = (second.componentInstance as any).ngZone as NgZone;
			const ticks: Date[] = [];
			second.componentInstance.tick.subscribe((t) => ticks.push(t));

			first.destroy();
			vi.advanceTimersByTime(1000);
			expect(ticks.length).toBe(1);

			second.destroy();
			const runSpy = vi.spyOn(zone, 'run');
			vi.advanceTimersByTime(3000);
			expect(runSpy).not.toHaveBeenCalled();
		});

		it('should pause the animation of a clock that is not visible and resume it when shown again', async () => {
			const fixture = createComponent({ size: 200, hands: { smooth: true } });
			const component = fixture.componentInstance as any;
			expect(component.stopTicker).toBeDefined();

			fixture.nativeElement.style.display = 'none';
			await wait(100);
			expect(component.stopTicker).toBeUndefined();

			fixture.nativeElement.style.display = '';
			await wait(100);
			expect(component.stopTicker).toBeDefined();
			fixture.destroy();
		});

		it('should keep a hidden smooth clock updating once per second', async () => {
			const fixture = createComponent({ size: 200, hands: { smooth: true } });
			const component = fixture.componentInstance as any;
			fixture.nativeElement.style.display = 'none';
			await wait(100);
			const before = component.animationTime();
			await wait(1100);
			expect(component.animationTime()).toBeGreaterThan(before);
			fixture.destroy();
		});

		it('should not animate a hidden clock after its smooth setting is turned back on', async () => {
			const fixture = createComponent({ size: 200, hands: { smooth: true } });
			const component = fixture.componentInstance as any;
			fixture.nativeElement.style.display = 'none';
			await wait(100);

			fixture.componentRef.setInput('config', { hands: { smooth: false } });
			fixture.componentRef.setInput('config', { hands: { smooth: true } });
			fixture.detectChanges();
			expect(component.stopTicker).toBeUndefined();

			fixture.nativeElement.style.display = '';
			await wait(100);
			expect(component.stopTicker).toBeDefined();
			fixture.destroy();
		});

		it('should stop observing visibility when destroyed', () => {
			const fixture = createComponent({ size: 200 });
			const observer = (fixture.componentInstance as any).visibilityObserver as IntersectionObserver;
			const disconnect = vi.spyOn(observer, 'disconnect');
			fixture.destroy();
			expect(disconnect).toHaveBeenCalled();
		});
	});

	describe('server-side rendering', () => {
		beforeEach(() => {
			TestBed.overrideProvider(PLATFORM_ID, { useValue: 'server' });
		});

		// Angular itself may use requestAnimationFrame/setInterval for scheduling, so the clock's own handles are checked
		const timers = (fixture: ComponentFixture<AnalogClockComponent>) => {
			const component = fixture.componentInstance as any;
			return { frame: component.stopTicker, interval: component.stopSecondTicker };
		};

		it('should render the current time without starting timers or animation frames', () => {
			const fixture = createComponent({ size: 200, hands: { smooth: true } });

			expect(timers(fixture)).toEqual({ frame: undefined, interval: undefined });
			const now = new Date();
			expect(fixture.componentInstance.getAriaLabel()).toBe(
				`Current time: ${now.getHours()}:${now.getMinutes().toString().padStart(2, '0')}`,
			);
			expect(fixture.nativeElement.querySelector('.hour-hand')).toBeTruthy();
		});

		it('should not start timers when smooth changes or the time is cleared', () => {
			const fixture = TestBed.createComponent(AnalogClockComponent);
			fixture.componentRef.setInput('time', new Date(2024, 0, 15, 3, 0, 0));
			fixture.detectChanges();
			fixture.componentRef.setInput('config', { hands: { smooth: false } });
			fixture.componentRef.setInput('time', undefined);
			fixture.detectChanges();

			expect(timers(fixture)).toEqual({ frame: undefined, interval: undefined });
			expect(fixture.componentInstance.getAriaLabel()).toContain('Current time:');
		});

		it('should render shaped hands and the timezone time on the server', () => {
			const fixture = createComponent({ size: 200, timezone: 'UTC', hands: { style: 'diver', smooth: false } });
			expect(fixture.nativeElement.querySelectorAll('.shaped-hand').length).toBe(3);
			expect(fixture.componentInstance.getAriaLabel()).toContain(`Current time: ${new Date().getUTCHours()}:`);
		});
	});
});
