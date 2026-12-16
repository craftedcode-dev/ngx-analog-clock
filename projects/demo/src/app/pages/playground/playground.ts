import { Component, DestroyRef, ElementRef, HostListener, computed, effect, inject, signal } from '@angular/core';
import { AnalogClockComponent, AnalogClockConfig, ClockMarkers, HandStyle } from 'ngx-analog-clock';
import { ClockConfigService } from '../../services/clock-config.service';
import { HAND_STYLE_OPTIONS } from '../../configs/hand-styles';
import { DESIGNS, DesignName } from '../../configs/designs';
import { CodeBlock } from '../../shared/code-block';
import { PgColor, PgSegmented, PgSlider, PgSwitch } from './playground-fields';
import {
	ColorKey,
	colorPath,
	componentCode,
	configCode,
	decodeConfig,
	designCheck,
	effectiveColor,
	dialColor,
	encodeConfig,
	expandForPreview,
	getPath,
	isValidTimezone,
	normalize,
	parseColor,
	setPath,
	setValue,
	valueOf,
} from './playground-state';

type Tab = 'start' | 'hands' | 'dial' | 'colors' | 'extras';
type HandKey = 'hour' | 'minute' | 'second';

const START: AnalogClockConfig = { size: 280 };
/** 10:10:30, the classic watch-photo pose: hands frame the logo and never overlap */
const POSE = new Date(2026, 0, 1, 10, 10, 30);

const BLANKS: { label: string; config: AnalogClockConfig }[] = [
	{ label: 'Light', config: {} },
	{ label: 'Dark', config: { theme: 'dark' } },
	{ label: 'Custom', config: { theme: 'custom' } },
];

const TIMEZONES = [
	'local',
	'UTC',
	'Europe/London',
	'Europe/Paris',
	'Europe/Berlin',
	'Europe/Belgrade',
	'Europe/Moscow',
	'America/New_York',
	'America/Chicago',
	'America/Denver',
	'America/Los_Angeles',
	'America/Sao_Paulo',
	'Asia/Dubai',
	'Asia/Kolkata',
	'Asia/Singapore',
	'Asia/Shanghai',
	'Asia/Tokyo',
	'Australia/Sydney',
	'Pacific/Auckland',
];

const titleCase = (name: string) => name.replace(/([A-Z])/g, ' $1').replace(/^./, (c) => c.toUpperCase());

@Component({
	selector: 'app-playground',
	standalone: true,
	imports: [AnalogClockComponent, CodeBlock, PgSlider, PgSwitch, PgSegmented, PgColor],
	templateUrl: './playground.html',
	styleUrl: './playground.scss',
})
export class Playground {
	private readonly clockService = inject(ClockConfigService);
	private readonly host = inject(ElementRef<HTMLElement>);

	readonly tabs: { id: Tab; label: string }[] = [
		{ id: 'start', label: 'Start' },
		{ id: 'hands', label: 'Hands' },
		{ id: 'dial', label: 'Dial' },
		{ id: 'colors', label: 'Colors' },
		{ id: 'extras', label: 'Extras' },
	];
	readonly tab = signal<Tab>('start');

	/** Switch tabs and show the new tab from its first option. */
	selectTab(id: Tab): void {
		this.tab.set(id);
		const root = this.host.nativeElement as HTMLElement;
		const panel = root.querySelector('.pg-panel') as HTMLElement | null;
		const tabs = root.querySelector('.pg-tabs') as HTMLElement | null;
		if (!panel || !tabs) return;

		// Desktop: the panel scrolls on its own
		panel.scrollTop = 0;

		// Phones: the page scrolls. If the panel start is hidden under the
		// pinned preview and tabs, bring it back right under the tabs.
		const hidden = tabs.getBoundingClientRect().bottom - panel.getBoundingClientRect().top;
		if (hidden > 0) window.scrollTo({ top: window.scrollY - hidden });
	}

	// ---------- State ----------
	readonly config = signal<AnalogClockConfig>(START);
	/** The config the user started from; Reset goes back to it */
	private origin: AnalogClockConfig = START;
	readonly originName = signal('Light');

	private readonly past = signal<AnalogClockConfig[]>([]);
	private readonly future = signal<AnalogClockConfig[]>([]);
	readonly canUndo = computed(() => this.past().length > 0);
	readonly canRedo = computed(() => this.future().length > 0);
	private lastPath = '';
	private lastEdit = 0;

	// ---------- Stage ----------
	readonly stage = signal<'light' | 'dark' | 'grid'>('light');
	readonly posed = signal(false);
	readonly stageOptions = [
		{ value: 'light', label: 'Light' },
		{ value: 'dark', label: 'Dark' },
		{ value: 'grid', label: 'Grid' },
	];

	/** Wrapped in an array so @for can recreate the clock on every change (see template) */
	readonly preview = computed(() => {
		const config = expandForPreview(this.config());
		return this.posed() ? { ...config, time: POSE } : config;
	});
	readonly smallPreviews = computed(() => [150, 100].map((size) => ({ size, config: { ...this.preview(), size } })));

	// ---------- Start tab ----------
	readonly blanks = BLANKS.map((blank) => ({
		...blank,
		preview: { ...blank.config, size: 100, responsive: true, time: POSE },
	}));
	readonly designs = (Object.keys(DESIGNS) as DesignName[]).map((name) => ({
		name,
		label: titleCase(name),
		config: DESIGNS[name] as AnalogClockConfig,
		preview: { ...DESIGNS[name], size: 100, responsive: true, time: POSE } as AnalogClockConfig,
	}));

	// ---------- Hands tab ----------
	readonly handKeys: HandKey[] = ['hour', 'minute', 'second'];
	readonly handTitles: Record<HandKey, string> = { hour: 'Hour hand', minute: 'Minute hand', second: 'Second hand' };
	readonly widthLimits: Record<HandKey, [number, number, number]> = {
		hour: [2, 15, 0.5],
		minute: [1, 10, 0.5],
		second: [1, 5, 0.25],
	};
	readonly styleOption = computed(() =>
		HAND_STYLE_OPTIONS.find((option) => option.value === this.val<HandStyle>('hands.style'))!,
	);
	readonly styleTiles = computed(() => {
		const { label, digitalDisplay, ...base } = expandForPreview(this.config());
		return HAND_STYLE_OPTIONS.map((option) => ({
			value: option.value,
			label: option.label,
			preview: {
				...base,
				size: 100,
				responsive: true,
				time: POSE,
				hands: { ...base.hands, style: option.value },
			} as AnalogClockConfig,
		}));
	});

	// ---------- Dial tab ----------
	readonly markerOptions: { value: ClockMarkers; label: string }[] = [
		{ value: 'lines', label: 'Lines' },
		{ value: 'dots', label: 'Dots' },
		{ value: 'numbers', label: 'Numbers' },
		{ value: 'lines-numbers', label: 'Lines + 12' },
		{ value: 'dots-numbers', label: 'Dots + 12' },
		{ value: 'none', label: 'None' },
	];
	readonly hasNumerals = computed(() => this.val<string>('display.markers').includes('numbers'));
	readonly hasMarkers = computed(() => !['none', 'numbers'].includes(this.val<string>('display.markers')));

	// ---------- Colors tab ----------
	readonly gradient = computed(() => this.config().customColors?.backgroundGradient);
	/** Swatches sit on the dial color, so transparent colors look like they will on the clock */
	readonly dial = computed(() => dialColor(this.config()));
	readonly hasGradient = computed(() => !!this.gradient());

	// ---------- Extras tab ----------
	readonly timezones = TIMEZONES;
	readonly timezoneText = signal('');
	readonly timezoneInvalid = computed(() => {
		const text = this.timezoneText().trim();
		return !!text && text !== 'local' && !isValidTimezone(text);
	});

	// ---------- Output ----------
	readonly codeTab = signal<'config' | 'component'>('config');
	readonly codeOptions = [
		{ value: 'config', label: 'Config' },
		{ value: 'component', label: 'Component' },
	];
	readonly code = computed(() =>
		this.codeTab() === 'config' ? configCode(this.config()) : componentCode(this.config()),
	);
	readonly notes = computed(() => designCheck(this.config()));
	readonly shareCopied = signal(false);

	constructor() {
		const editingKey = this.clockService.currentEditingKey;
		const shared =
			typeof location !== 'undefined' && location.hash.startsWith('#c=') ? decodeConfig(location.hash.slice(3)) : null;

		if (editingKey) {
			const config = this.clockService.getCurrentConfig() ?? START;
			this.begin({ size: START.size, ...config }, this.clockService.currentEditingName ?? titleCase(editingKey));
			this.tab.set('colors');
			this.clockService.clearEditingKey();
		} else if (shared) {
			this.begin(shared, 'Shared link');
			this.tab.set('hands');
		}
		this.timezoneText.set(this.config().timezone ?? '');

		// Keep the URL in sync, so a refresh keeps the work and the address is always shareable
		let timer: ReturnType<typeof setTimeout> | undefined;
		effect(() => {
			const hash = `#c=${encodeConfig(this.config())}`;
			clearTimeout(timer);
			// Full path: a bare '#…' resolves against <base href> and would point at the home page
			timer = setTimeout(
				() => history.replaceState(history.state, '', `${location.pathname}${location.search}${hash}`),
				250,
			);
		});
		inject(DestroyRef).onDestroy(() => clearTimeout(timer));
	}

	// ---------- Reading ----------
	/** Template helper: the value the clock uses (config value or library default) */
	// eslint-disable-next-line @typescript-eslint/no-explicit-any
	val<T = any>(path: string): T {
		return valueOf<T>(this.config(), path);
	}

	isSet(path: string): boolean {
		return getPath(this.config(), path) !== undefined;
	}

	color(key: ColorKey): string | undefined {
		return getPath(this.config(), colorPath(key)) as string | undefined;
	}

	fallback(key: ColorKey): string {
		return effectiveColor({ ...this.config(), customColors: undefined, digitalDisplay: undefined }, key);
	}

	// ---------- Writing ----------
	set(path: string, value: unknown): void {
		this.commit(setValue(this.config(), path, value), path);
	}

	setColor(key: ColorKey, value: string | undefined): void {
		this.commit(setPath(this.config(), colorPath(key), value), colorPath(key));
	}

	setStyle(style: HandStyle): void {
		this.set('hands.style', style);
	}

	/** Applies the suggested widths of the current hand style */
	applySuggestedWidths(): void {
		const [hour, minute, second] = this.styleOption().widths;
		let next = setValue(this.config(), 'hands.hour.width', hour);
		next = setValue(next, 'hands.minute.width', minute);
		next = setValue(next, 'hands.second.width', second);
		this.commit(next);
	}

	setMarkers(markers: string): void {
		this.set('display.markers', markers);
	}

	setDigital(enabled: boolean): void {
		this.commit(setPath(this.config(), 'digitalDisplay', enabled ? { enabled: true } : undefined));
	}

	setLabel(text: string): void {
		const label = this.config().label;
		const next = text ? { ...label, text } : undefined;
		this.commit(setPath(this.config(), 'label', next), 'label.text');
	}

	setTimezone(text: string): void {
		this.timezoneText.set(text);
		const zone = text.trim();
		if (!zone || zone === 'local') this.set('timezone', undefined);
		else if (isValidTimezone(zone)) this.set('timezone', zone);
	}

	setBackgroundMode(mode: string): void {
		const config = this.config();
		if (mode === 'gradient' && !this.hasGradient()) {
			const start = effectiveColor(config, 'background');
			let next = setPath(config, 'customColors.background', undefined);
			next = setPath(next, 'customColors.backgroundGradient', { type: 'radial', start, end: darken(start) });
			this.commit(next);
		} else if (mode === 'solid' && this.hasGradient()) {
			const start = config.customColors!.backgroundGradient!.start;
			let next = setPath(config, 'customColors.backgroundGradient', undefined);
			next = setPath(next, 'customColors.background', start);
			this.commit(next);
		}
	}

	setGradient(key: 'type' | 'start' | 'end' | 'angle', value: unknown): void {
		const path = `customColors.backgroundGradient.${key}`;
		if (key === 'start' || key === 'end') {
			// both stops are required: fall back to the dial color instead of removing one
			value ??= effectiveColor({ ...this.config(), customColors: undefined }, 'background');
		}
		this.commit(setPath(this.config(), path, key === 'angle' && value === 135 ? undefined : value), path);
	}

	clearColors(): void {
		const next = setPath(this.config(), 'customColors', undefined);
		this.commit(this.config().digitalDisplay ? setPath(next, 'digitalDisplay.color', undefined) : next);
	}

	load(config: AnalogClockConfig, name: string): void {
		const size = this.config().size ?? START.size;
		this.commit(normalize({ size, ...config }));
		this.origin = this.config();
		this.originName.set(name);
		this.timezoneText.set(this.config().timezone ?? '');
	}

	reset(): void {
		this.commit(this.origin);
		this.timezoneText.set(this.config().timezone ?? '');
	}

	undo(): void {
		const past = this.past();
		if (!past.length) return;
		this.future.update((future) => [this.config(), ...future]);
		this.config.set(past[past.length - 1]);
		this.past.set(past.slice(0, -1));
		this.lastPath = '';
		this.timezoneText.set(this.config().timezone ?? '');
	}

	redo(): void {
		const [next, ...rest] = this.future();
		if (!next) return;
		this.past.update((past) => [...past, this.config()]);
		this.config.set(next);
		this.future.set(rest);
		this.lastPath = '';
		this.timezoneText.set(this.config().timezone ?? '');
	}

	@HostListener('document:keydown', ['$event'])
	onKey(event: KeyboardEvent): void {
		const target = event.target as HTMLElement;
		if (!(event.metaKey || event.ctrlKey) || target.closest('input[type="text"], textarea')) return;
		const key = event.key.toLowerCase();
		if (key === 'z' && !event.shiftKey) {
			event.preventDefault();
			this.undo();
		} else if ((key === 'z' && event.shiftKey) || key === 'y') {
			event.preventDefault();
			this.redo();
		}
	}

	share(): void {
		const url = `${location.origin}${location.pathname}#c=${encodeConfig(this.config())}`;
		navigator.clipboard?.writeText(url).then(() => {
			this.shareCopied.set(true);
			setTimeout(() => this.shareCopied.set(false), 1600);
		});
	}

	private begin(config: AnalogClockConfig, name: string): void {
		config = normalize(config);
		this.config.set(config);
		this.origin = config;
		this.originName.set(name);
	}

	/** Every change goes through here. Quick edits of the same control merge into one undo step. */
	private commit(next: AnalogClockConfig, path = ''): void {
		const now = Date.now();
		const sameGesture = !!path && path === this.lastPath && now - this.lastEdit < 800;
		if (!sameGesture) {
			this.past.update((past) => [...past.slice(-99), this.config()]);
		}
		this.future.set([]);
		this.config.set(next);
		this.lastPath = path;
		this.lastEdit = now;
	}
}

/** A darker shade of a color for the default gradient end stop */
function darken(color: string): string {
	const rgba = parseColor(color);
	if (!rgba) return '#000000';
	const [r, g, b] = rgba.map((n, i) => (i < 3 ? Math.round(n * 0.78) : n));
	return '#' + [r, g, b].map((n) => n.toString(16).padStart(2, '0')).join('');
}
