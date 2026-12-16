import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideZonelessChangeDetection } from '@angular/core';
import { Playground } from './playground';
import {
	componentCode,
	configCode,
	contrast,
	decodeConfig,
	designCheck,
	encodeConfig,
	expandForPreview,
	normalize,
	setPath,
	setValue,
	toHex,
} from './playground-state';
import { ClockConfigService } from '../../services/clock-config.service';
import { DESIGNS } from '../../configs/designs';

describe('playground state', () => {
	it('setPath writes immutably and prunes empty objects', () => {
		const start = { hands: { hour: { width: 4 } } };
		const next = setPath(start, 'hands.hour.width', undefined);
		expect(next).toEqual({});
		expect(start).toEqual({ hands: { hour: { width: 4 } } });
	});

	it('setValue drops library defaults so the code stays minimal', () => {
		expect(setValue({}, 'hands.hour.length', 0.55)).toEqual({});
		expect(setValue({}, 'hands.hour.length', 0.5)).toEqual({ hands: { hour: { length: 0.5 } } });
		// size-based defaults are always kept
		expect(setValue({}, 'display.numberSize', 16)).toEqual({ display: { numberSize: 16 } });
	});

	it('normalize removes explicit defaults', () => {
		expect(
			normalize({ theme: 'light', hands: { smooth: true, style: 'classic' }, display: { markers: 'dots' } }),
		).toEqual({ display: { markers: 'dots' } });
	});

	it('share links round-trip, including non-ASCII text', () => {
		const config = { label: { text: 'Beograd · Ђ' }, timezone: 'Europe/Belgrade' };
		expect(decodeConfig(encodeConfig(config))).toEqual(config);
		expect(decodeConfig('%%%')).toBeNull();
		expect(decodeConfig(btoa('[1,2]'))).toBeNull();
	});

	it('expandForPreview spells out hands and display so [config] merging cannot keep stale values', () => {
		const preview = expandForPreview({});
		expect(preview.hands?.style).toBe('classic');
		expect(preview.hands?.hour).toEqual({ show: true, length: 0.55, width: 6 });
		expect('numberSize' in preview.display!).toBe(true);
		expect(preview.customColors).toEqual({});
	});

	it('colors: hex conversion and contrast', () => {
		expect(toHex('#abc')).toBe('#aabbcc');
		expect(toHex('rgba(255, 0, 0, 0.5)')).toBe('#ff0000');
		expect(contrast('#000000', '#ffffff')).toBeCloseTo(21, 0);
		expect(contrast('nope', '#ffffff')).toBeNull();
	});

	it('no built-in design gets a design check warning', () => {
		const flagged = Object.entries(DESIGNS)
			.filter(([, config]) => designCheck(config).some((note) => note.level === 'warn'))
			.map(([name]) => name);
		expect(flagged).toEqual([]);
	});

	it('design check warns about numerals, hierarchy, contrast and timezones', () => {
		expect(designCheck({})).toEqual([]);
		const texts = designCheck({
			timezone: 'Mars/Base',
			hands: { hour: { length: 0.8 }, minute: { length: 0.78 } },
			display: { markers: 'lines-numbers' },
			customColors: { background: '#ffffff', hands: { hour: '#f4f4f4' } },
		}).map((note) => note.text);
		expect(texts.some((t) => t.includes('numerals'))).toBe(true);
		expect(texts.some((t) => t.includes('as long as the minute hand'))).toBe(true);
		expect(texts.some((t) => t.includes('Low contrast'))).toBe(true);
		expect(texts.some((t) => t.includes('Mars/Base'))).toBe(true);
	});

	it('generates config and standalone component code', () => {
		expect(configCode({ size: 240 })).toBe('clock: AnalogClockConfig = { size: 240 };');
		const component = componentCode({ theme: 'dark' });
		expect(component).toContain("from '@craftedcode-dev/ngx-analog-clock'");
		expect(component).toContain('standalone: true');
		expect(component).toContain("clock: AnalogClockConfig = { theme: 'dark' };");
		expect(configCode({ customClass: 'clock-vintage' })).toContain('.clock-vintage .hour-number');
	});
});

describe('Playground', () => {
	beforeEach(() => {
		history.replaceState(null, '', location.pathname);
		TestBed.configureTestingModule({
			imports: [Playground],
			providers: [provideZonelessChangeDetection(), provideRouter([])],
		});
	});

	afterEach(() => history.replaceState(null, '', location.pathname));

	function create() {
		const fixture = TestBed.createComponent(Playground);
		fixture.detectChanges();
		return fixture;
	}

	it('starts from a light 280 px clock and renders it', () => {
		const fixture = create();
		expect(fixture.componentInstance.config()).toEqual({ size: 280 });
		expect(fixture.nativeElement.querySelector('.pg-canvas ngx-analog-clock svg')).toBeTruthy();
	});

	it('edits, undoes and redoes; quick edits of one control are one undo step', () => {
		const playground = create().componentInstance;
		playground.set('hands.hour.width', 7);
		playground.set('hands.hour.width', 8);
		playground.set('display.markers', 'dots');
		expect(playground.config()).toEqual({ size: 280, hands: { hour: { width: 8 } }, display: { markers: 'dots' } });

		playground.undo();
		expect(playground.config()).toEqual({ size: 280, hands: { hour: { width: 8 } } });
		playground.undo();
		expect(playground.config()).toEqual({ size: 280 });
		expect(playground.canUndo()).toBe(false);

		playground.redo();
		playground.redo();
		expect(playground.config().display?.markers).toBe('dots');
		expect(playground.canRedo()).toBe(false);
	});

	it('loads a design, keeps the size and resets back to it', () => {
		const playground = create().componentInstance;
		playground.set('size', 320);
		playground.load({ theme: 'dark', hands: { smooth: true, style: 'sword' } }, 'Test');
		expect(playground.config()).toEqual({ size: 320, theme: 'dark', hands: { style: 'sword' } });
		playground.set('theme', 'custom');
		playground.reset();
		expect(playground.config().theme).toBe('dark');
		expect(playground.originName()).toBe('Test');
	});

	it('switches the dial between solid and gradient without losing the color', () => {
		const playground = create().componentInstance;
		playground.setColor('background', '#336699');
		playground.setBackgroundMode('gradient');
		expect(playground.config().customColors).toEqual({
			backgroundGradient: { type: 'radial', start: '#336699', end: '#285077' },
		});
		playground.setBackgroundMode('solid');
		expect(playground.config().customColors).toEqual({ background: '#336699' });
	});

	it('only commits valid timezones and removes digital display and label cleanly', () => {
		const playground = create().componentInstance;
		playground.setTimezone('Europe/Bel');
		expect(playground.config().timezone).toBeUndefined();
		expect(playground.timezoneInvalid()).toBe(true);
		playground.setTimezone('Europe/Belgrade');
		expect(playground.config().timezone).toBe('Europe/Belgrade');

		playground.setDigital(true);
		playground.setLabel('Home');
		expect(playground.config().digitalDisplay).toEqual({ enabled: true });
		playground.setDigital(false);
		playground.setLabel('');
		expect(playground.config().digitalDisplay).toBeUndefined();
		expect(playground.config().label).toBeUndefined();
	});

	it('opens a shared link from the URL hash', () => {
		history.replaceState(null, '', `#c=${encodeConfig({ size: 240, hands: { style: 'leaf' } })}`);
		const playground = create().componentInstance;
		expect(playground.config()).toEqual({ size: 240, hands: { style: 'leaf' } });
		expect(playground.originName()).toBe('Shared link');
	});

	it('opens the showcase clock chosen with Customize', () => {
		const service = TestBed.inject(ClockConfigService);
		service.setEditingKey('nmMiami');
		const playground = create().componentInstance;
		expect(playground.config().hands?.style).toBe('neon');
		expect(playground.tab()).toBe('colors');
		expect(service.currentEditingKey).toBeNull();
	});

	it('names the showcase clock the way the showcase does', () => {
		const service = TestBed.inject(ClockConfigService);
		service.setEditingKey('classicBlackWhite', 'Military');
		expect(create().componentInstance.originName()).toBe('Military');
		expect(service.currentEditingName).toBeNull();

		service.setEditingKey('nmMiami');
		expect(create().componentInstance.originName()).toBe('Nm Miami');
	});
});
