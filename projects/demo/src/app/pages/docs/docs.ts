import { AfterViewInit, Component, ElementRef, OnDestroy, effect, inject, signal } from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { AnalogClockComponent, AnalogClockConfig } from 'ngx-analog-clock';
import { DESIGNS, DesignName } from '../../configs/designs';
import { configToSource } from '../../shared/highlight';
import { HAND_STYLE_OPTIONS } from '../../configs/hand-styles';
import { CodeBlock } from '../../shared/code-block';
import { DESIGN_GUIDE } from '../../configs/design-guide';

interface ApiRow {
	name: string;
	type: string;
	def: string;
	desc: string;
}

@Component({
	selector: 'app-docs',
	standalone: true,
	imports: [NgTemplateOutlet, AnalogClockComponent, CodeBlock],
	templateUrl: './docs.html',
	styleUrl: './docs.scss',
})
export class Docs implements AfterViewInit, OnDestroy {
	private readonly host = inject(ElementRef<HTMLElement>);
	private observer?: IntersectionObserver;

	readonly nav = [
		{
			group: 'Getting started',
			items: [
				{ id: 'install', label: 'Installation' },
				{ id: 'first-clock', label: 'Your first clock' },
				{ id: 'configure', label: 'Configure' },
				{ id: 'designs', label: 'Ready-made designs' },
			],
		},
		{
			group: 'Design',
			items: [
				{ id: 'hand-styles', label: 'Hand styles' },
				{ id: 'design-guide', label: 'Design guide' },
				{ id: 'recipe', label: 'Recipe: from scratch' },
			],
		},
		{
			group: 'API',
			items: [
				{ id: 'inputs', label: 'Inputs & outputs' },
				{ id: 'config', label: 'AnalogClockConfig' },
				{ id: 'hands-api', label: 'hands' },
				{ id: 'display-api', label: 'display' },
				{ id: 'colors-api', label: 'customColors' },
				{ id: 'extras-api', label: 'digitalDisplay & label' },
			],
		},
		{
			group: 'Guides',
			items: [
				{ id: 'timezones', label: 'Timezones' },
				{ id: 'fixed-time', label: 'Fixed time & timers' },
				{ id: 'styling', label: 'Themes & CSS' },
				{ id: 'performance', label: 'Performance & SSR' },
				{ id: 'ai', label: 'For AI assistants' },
			],
		},
	];

	readonly active = signal('install');

	constructor() {
		// Keep the active chip of the mobile section bar in view (horizontal scroll only)
		effect(() => {
			const id = this.active();
			const track = this.host.nativeElement.querySelector('.toc-track') as HTMLElement | null;
			const chip = track?.querySelector(`[data-id="${id}"]`) as HTMLElement | null;
			if (!track || !chip || track.offsetParent === null) return;
			const left = chip.offsetLeft - (track.clientWidth - chip.offsetWidth) / 2;
			track.scrollTo({ left: Math.max(0, left), behavior: 'smooth' });
		});
	}

	// ---------- Code samples ----------
	readonly code = {
		install: `npm install @craftedcode-dev/ngx-analog-clock`,
		first: `
import { Component } from '@angular/core';
import { AnalogClockComponent }
  from '@craftedcode-dev/ngx-analog-clock';

@Component({
  selector: 'app-root',
  imports: [AnalogClockComponent],
  template: \`<ngx-analog-clock />\`
})
export class App {}`,
		configure: `
import { AnalogClockConfig }
  from '@craftedcode-dev/ngx-analog-clock';

clock: AnalogClockConfig = {
  size: 240,
  theme: 'dark',
  hands: { style: 'capsule' },
  display: { markers: 'dots' },
  digitalDisplay: { enabled: true, format: '24h' }
};

// template
<ngx-analog-clock [config]="clock" />`,
		inputs: `
<ngx-analog-clock
  [size]="160"
  theme="dark"
  timezone="Asia/Tokyo" />`,
		designs: `
import { AnalogClockConfig }
  from '@craftedcode-dev/ngx-analog-clock';

// 1. Click a design below: its config is copied
// 2. Paste it into your component
clock: AnalogClockConfig = {
  theme: 'custom',
  hands: { style: 'neon', ... },
  ...
};

// 3. Add your own size, timezone or tweaks
clock: AnalogClockConfig = {
  ...pasted,
  size: 300,
  timezone: 'Europe/Paris'
};`,
		recipe: `
// 1. Mood: calm, premium, dark
//    → deep navy radial dial
// 2. One accent: warm gold
//    → hands, markers and bezel
// 3. Hierarchy: short wide hour,
//    long slimmer minute, hairline second
// 4. Markers: dots, minute dots hidden,
//    no numerals (the leaf hands are the focus)
const midnightGold: AnalogClockConfig = {
  theme: 'custom',
  hands: {
    style: 'leaf',
    hour: { length: 0.52, width: 7 },
    minute: { length: 0.78, width: 6 },
    second: { length: 0.86, width: 1.5 }
  },
  display: {
    markers: 'dots',
    hourMarkerWidth: 3,
    minuteMarkerWidth: 0,
    showBorder: true,
    borderWidth: 3
  },
  customColors: {
    backgroundGradient: {
      type: 'radial',
      start: '#1d2f55',
      end: '#0a1428'
    },
    border: '#c9a959',
    hands: {
      hour: '#e3c77a',
      minute: '#e3c77a',
      second: '#e3c77a'
    },
    markers: { hour: '#e3c77a' },
    center: { dot: '#e3c77a' }
  }
};`,
		timezones: `
<ngx-analog-clock [config]="{
  timezone: 'America/New_York',
  label: { text: 'New York' }
}" />
<ngx-analog-clock [config]="{
  timezone: 'Europe/Belgrade',
  label: { text: 'Belgrade' }
}" />
<ngx-analog-clock [config]="{
  timezone: 'Asia/Tokyo',
  label: { text: 'Tokyo' }
}" />`,
		fixedTime: `
// Show a fixed time: the hands stay put
clock = {
  size: 200,
  time: new Date(2024, 0, 1, 10, 9, 30)
};

// Countdown: pass a new Date on every change
remaining = 25 * 60;
timer = setInterval(() => {
  this.remaining--;
  const min = Math.floor(this.remaining / 60);
  const sec = this.remaining % 60;
  this.clock = {
    ...this.clock,
    time: new Date(0, 0, 0, 0, min, sec)
  };
}, 1000);`,
		switching: `
<!-- a new config object creates a new clock,
     so nothing carries over from the
     previous design -->
@for (config of [clock]; track config) {
  <ngx-analog-clock [config]="config" />
}`,
		events: `
<ngx-analog-clock
  (tick)="onTick($event)"
  (hourChange)="onHour($event)" />`,
		styling: `
// customClass is added to the clock container
clock = {
  display: { markers: 'lines-numbers' },
  customClass: 'serif-clock'
};

/* global styles.scss */
.serif-clock .hour-number {
  font-family: Georgia, 'Times New Roman', serif;
}`,
	};

	// ---------- Designs gallery ----------
	readonly designs = (Object.keys(DESIGNS) as DesignName[]).map((name) => ({
		name,
		config: { ...DESIGNS[name], size: 112, responsive: true } as AnalogClockConfig,
	}));
	readonly copiedDesign = signal<string | null>(null);

	readonly handStyles = HAND_STYLE_OPTIONS.map((option) => ({
		...option,
		preview: { ...option.preview, size: 116, responsive: true },
	}));

	// ---------- API tables ----------
	readonly inputs: ApiRow[] = [
		{
			name: 'config',
			type: 'Partial<AnalogClockConfig>',
			def: '—',
			desc: 'All options in one object. hands and display are merged with earlier values, other keys replace them. A key that is left out or undefined keeps its value; remove an option through its own input.',
		},
		{ name: 'size', type: 'number', def: '200', desc: 'Width and height in px. Minimum 100.' },
		{
			name: 'theme',
			type: "'light' | 'dark' | 'custom'",
			def: "'light'",
			desc: "Base colors. Use 'custom' when you set your own background.",
		},
		{ name: 'timezone', type: 'string', def: "'local'", desc: "IANA name, e.g. 'Europe/Belgrade'." },
		{ name: 'time', type: 'Date', def: '—', desc: 'Show this time instead of the live clock.' },
		{ name: 'hands', type: 'HandConfig', def: '{}', desc: 'Hand style, lengths, widths and animation.' },
		{ name: 'display', type: 'DisplayConfig', def: '{}', desc: 'Markers, numerals, rings and border.' },
		{ name: 'customColors', type: 'ClockCustomColors', def: '—', desc: 'Colors and gradient. Works with every theme.' },
		{ name: 'label', type: 'LabelConfig', def: '—', desc: 'Text shown on the dial.' },
		{ name: 'digitalDisplay', type: 'DigitalDisplayConfig', def: '—', desc: 'Digital time and date under the clock.' },
		{ name: 'customClass', type: 'string', def: '—', desc: 'CSS class added to the clock container.' },
		{
			name: 'ariaLabel',
			type: 'string',
			def: "'Current time: {time}'",
			desc: "Text for screen readers. {time} is replaced by the displayed time, e.g. 'Stopwatch: {time}'.",
		},
		{
			name: 'responsive',
			type: 'boolean',
			def: 'false',
			desc: 'Scale the clock as a whole: it is drawn as designed for 200 px and scaled to size, so hands, markers and numerals keep their proportions. It shrinks when its container is narrower and may be smaller than 100 px.',
		},
	];

	readonly outputs: ApiRow[] = [
		{
			name: 'tick',
			type: 'Date',
			def: '',
			desc: 'Every second with the displayed time; in fixed-time mode, whenever time changes.',
		},
		{ name: 'hourChange', type: 'number', def: '', desc: 'When the hour changes (0–23), and once on start.' },
	];

	readonly handRows: ApiRow[] = [
		{ name: 'style', type: 'HandStyle', def: "'classic'", desc: 'Shape of all three hands. See Hand styles.' },
		{ name: 'smooth', type: 'boolean', def: 'true', desc: 'Sweep continuously. false ticks once per second.' },
		{
			name: 'secondMotion',
			type: "'smooth' | 'step' | 'glide' | 'bounce'",
			def: 'follows smooth',
			desc: 'How the second hand moves: smooth glides, step jumps once per second, glide rests on each second and travels softly to the next one, bounce jumps and swings briefly like a quartz wall clock. The hour and minute hands keep following smooth.',
		},
		{ name: 'hour.length', type: 'number (0–1)', def: '0.55', desc: 'Tip position as a share of the radius.' },
		{ name: 'minute.length', type: 'number (0–1)', def: '0.7', desc: '' },
		{ name: 'second.length', type: 'number (0–1)', def: '0.8', desc: '' },
		{ name: 'hour.width', type: 'number (2–15)', def: '6', desc: 'Width in px. Shaped styles scale with it.' },
		{ name: 'minute.width', type: 'number (1–10)', def: '6', desc: '' },
		{ name: 'second.width', type: 'number (1–5)', def: '4', desc: '' },
		{ name: '*.show', type: 'boolean', def: 'true', desc: 'Hide a hand, e.g. second: { show: false }.' },
	];

	readonly displayRows: ApiRow[] = [
		{
			name: 'markers',
			type: "'lines' | 'dots' | 'numbers' | 'lines-numbers' | 'dots-numbers' | 'none'",
			def: "'lines'",
			desc: 'Hour and minute markers. *-numbers show 12, 3, 6, 9.',
		},
		{ name: 'numberStyle', type: "'arabic' | 'roman'", def: "'arabic'", desc: '' },
		{ name: 'numberSize', type: 'number (8–32)', def: 'by size', desc: 'Font size of numerals in px.' },
		{ name: 'numberWeight', type: "'light' | 'normal' | 'bold'", def: "'normal'", desc: '' },
		{ name: 'hourMarkerWidth', type: 'number', def: '3', desc: 'Line width or dot radius of hour markers.' },
		{ name: 'minuteMarkerWidth', type: 'number', def: '1', desc: '0 hides minute lines.' },
		{ name: 'showBorder', type: 'boolean', def: 'false', desc: 'Ring around the dial.' },
		{ name: 'borderWidth', type: 'number (1–10)', def: 'by size', desc: '' },
		{ name: 'showInnerRing', type: 'boolean', def: 'false', desc: 'Thin ring inside the markers.' },
		{ name: 'showCenterRing', type: 'boolean', def: 'false', desc: 'Ring around the center dot.' },
	];

	readonly colorRows: ApiRow[] = [
		{ name: 'background', type: 'string', def: 'theme', desc: 'Solid dial color.' },
		{
			name: 'backgroundGradient',
			type: 'GradientConfig',
			def: '—',
			desc: "{ type: 'linear' | 'radial', start, end, angle? }. Wins over background. Angle defaults to 135.",
		},
		{
			name: 'hands',
			type: '{ hour, minute, second, lume }',
			def: 'theme',
			desc: 'lume colors the luminous inlays of the diver style.',
		},
		{ name: 'markers', type: '{ hour, minute, numbers }', def: 'theme', desc: '' },
		{ name: 'center', type: '{ dot, ring }', def: 'theme', desc: '' },
		{ name: 'border', type: 'string', def: 'theme', desc: 'Color of the border ring.' },
		{ name: 'innerRing', type: 'string', def: 'theme', desc: '' },
		{ name: 'label', type: 'string', def: 'theme', desc: '' },
	];

	readonly extraRows: ApiRow[] = [
		{ name: 'digitalDisplay.enabled', type: 'boolean', def: '—', desc: 'Required. Turns the digital readout on.' },
		{ name: 'digitalDisplay.format', type: "'12h' | '24h'", def: "'24h'", desc: '' },
		{ name: 'digitalDisplay.showSeconds', type: 'boolean', def: 'true', desc: '' },
		{ name: 'digitalDisplay.showDate', type: 'boolean', def: 'false', desc: '' },
		{ name: 'digitalDisplay.color', type: 'string', def: 'theme', desc: '' },
		{ name: 'label.text', type: 'string', def: '—', desc: 'Required.' },
		{ name: 'label.position', type: "'top' | 'bottom'", def: "'top'", desc: '' },
	];

	readonly guide = DESIGN_GUIDE;

	copyDesign(name: DesignName): void {
		navigator.clipboard?.writeText(configToSource(DESIGNS[name])).then(() => {
			this.copiedDesign.set(name);
			setTimeout(() => this.copiedDesign.set(null), 1400);
		});
	}

	scrollTo(id: string): void {
		this.host.nativeElement.querySelector(`#${id}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
		this.active.set(id);
		// Put the section in the address, so it can be shared. Full path: a bare '#…' resolves against <base href>
		history.replaceState(history.state, '', `${location.pathname}${location.search}#${id}`);
	}

	/** Opens the section named in the address (/docs#timezones), once the page is laid out. */
	private openLinkedSection(): void {
		const id = location.hash.slice(1);
		if (!this.nav.some((group) => group.items.some((item) => item.id === id))) return;
		// After the app has reset the scroll position for the new page
		setTimeout(() => {
			this.host.nativeElement.querySelector(`#${id}`)?.scrollIntoView({ block: 'start' });
			this.active.set(id);
		});
	}

	ngAfterViewInit(): void {
		this.openLinkedSection();
		if (typeof IntersectionObserver === 'undefined') return;
		this.observer = new IntersectionObserver(
			(entries) => {
				const visible = entries
					.filter((e) => e.isIntersecting)
					.sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
				if (visible.length) this.active.set(visible[0].target.id);
			},
			{ rootMargin: '-80px 0px -70% 0px' },
		);
		this.host.nativeElement.querySelectorAll('section[id]').forEach((el: Element) => this.observer!.observe(el));
	}

	ngOnDestroy(): void {
		this.observer?.disconnect();
	}
}
