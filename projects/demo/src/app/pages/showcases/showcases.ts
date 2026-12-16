import { Component, DestroyRef, ElementRef, HostListener, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { AnalogClockComponent, AnalogClockConfig } from 'ngx-analog-clock';
import { ClockConfigService } from '../../services/clock-config.service';
import { CodeBlock } from '../../shared/code-block';
import { configToSource } from '../../shared/highlight';

interface ShowcaseItem {
	title: string;
	key: string;
}
interface ShowcaseSection {
	id: string;
	title: string;
	lead: string;
	items: ShowcaseItem[];
}
interface ShowcaseCard {
	title: string;
	key: string;
	style: string;
	config: AnalogClockConfig;
	preview: AnalogClockConfig;
}

const VINTAGE_CSS = `
/* styles.scss: serif numerals used by customClass 'clock-vintage' */
.clock-vintage .hour-number,
.clock-vintage .clock-label {
  font-family: 'Iowan Old Style', Palatino, Georgia, serif;
}`;

@Component({
	selector: 'app-showcases',
	standalone: true,
	imports: [AnalogClockComponent, CodeBlock],
	templateUrl: './showcases.html',
	styleUrl: './showcases.scss',
})
export class Showcases {
	private readonly clockService = inject(ClockConfigService);
	private readonly router = inject(Router);
	private readonly host = inject(ElementRef<HTMLElement>);

	private readonly sections: ShowcaseSection[] = [
		{
			id: 'classic',
			title: 'Classic',
			lead: 'Watchmaking references: railway dials, dress watches, roman numerals and leaf hands.',
			items: [
				{ title: 'Swiss', key: 'minimalSwiss' },
				{ title: 'Ivory Leaf', key: 'handsLeafIvory' },
				{ title: 'Zen', key: 'minimalZen' },
				{ title: 'Ballet', key: 'pinkBallet' },
				{ title: 'Pomme', key: 'handsPomme' },
				{ title: 'Compass', key: 'handsCompass' },
				{ title: 'Vintage', key: 'vintageEnamel' },
				{ title: 'Dauphine', key: 'handsDauphine' },
				{ title: 'Diamond', key: 'elegantDiamond' },
				{ title: 'Military', key: 'classicBlackWhite' },
				{ title: 'Diver Polar', key: 'handsDiverPolar' },
				{ title: 'Wedgwood', key: 'blueWedgwood' },
				{ title: 'Railway', key: 'vintageRailway' },
				{ title: 'Emerald', key: 'classicEmerald' },
				{ title: 'Navy Dress', key: 'classicNavyDress' },
				{ title: 'Aviator', key: 'handsArrow' },
			],
		},
		{
			id: 'modern',
			title: 'Modern',
			lead: 'Gradients, glass, neon and progress rings for dashboards and bold interfaces.',
			items: [
				{ title: 'Aqua Glass', key: 'pastelAquaGlass' },
				{ title: 'Aurora', key: 'modernAuroraBorealis' },
				{ title: 'Ocean Breeze', key: 'softOceanBreeze' },
				{ title: 'Butter', key: 'pastelButter' },
				{ title: 'Sunset Glass', key: 'nmSunsetGlass' },
				{ title: 'Blush', key: 'pastelBlush' },
				{ title: 'Twilight', key: 'modernTwilight' },
				{ title: 'Rings', key: 'nmPastelRings' },
				{ title: 'Fern', key: 'handsLeaf' },
				{ title: 'Iceberg', key: 'modernIcebergBlue' },
				{ title: 'Brutalist', key: 'modernDarkBrutalist' },
				{ title: 'Bubblegum', key: 'softBubblegum' },
				{ title: 'Matrix', key: 'modernMatrix' },
				{ title: 'Miami Neon', key: 'nmMiami' },
				{ title: 'Ember', key: 'customTheme' },
				{ title: 'Ink', key: 'modernInk' },
			],
		},
		{
			id: 'themes',
			title: 'Base themes',
			lead: 'Light and dark work with no other options. Custom gives you full control over every color.',
			items: [
				{ title: 'Light', key: 'lightTheme' },
				{ title: 'Dark', key: 'darkTheme' },
				{ title: 'Custom', key: 'handsArc' },
			],
		},
		{
			id: 'world',
			title: 'World time',
			lead: 'Any IANA timezone, with an optional digital readout and label.',
			items: [
				{ title: 'New York', key: 'timezoneNewYork' },
				{ title: 'Sydney', key: 'timezoneSydney' },
				{ title: 'Paris', key: 'timezoneParis' },
				{ title: 'Cairo', key: 'timezoneCairo' },
			],
		},
	];

	readonly filters = [
		{ id: 'all', label: 'All' },
		...this.sections.map(({ id, title }) => ({ id, label: title })),
		{ id: 'custom-time', label: 'Custom time' },
	];
	readonly filter = signal('all');

	/** Apply a filter and bring its section to the top, right under the sticky filter bar. */
	selectFilter(id: string, chip: HTMLElement): void {
		this.filter.set(id);

		// Keep the chosen chip visible in the swipeable bar on phones
		const bar = chip.parentElement;
		if (bar && bar.scrollWidth > bar.clientWidth) {
			bar.scrollTo({ left: chip.offsetLeft - (bar.clientWidth - chip.offsetWidth) / 2, behavior: 'smooth' });
		}

		// Wait one frame for the filtered sections to render, then scroll to them
		requestAnimationFrame(() => {
			const root = this.host.nativeElement as HTMLElement;
			const body = root.querySelector('.sc-body') as HTMLElement | null;
			const filters = root.querySelector('.sc-filters') as HTMLElement | null;
			if (!body || !filters) return;
			const stickyTop = parseFloat(getComputedStyle(filters).top) || 0;
			const top = body.getBoundingClientRect().top + window.scrollY - stickyTop - filters.offsetHeight;
			window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
		});
	}

	private readonly allSections = this.sections.map((section) => ({
		...section,
		cards: section.items.map((item) => this.toCard(item)),
	}));
	readonly visibleSections = computed(() => {
		const filter = this.filter();
		return this.allSections.filter((section) => filter === 'all' || filter === section.id);
	});
	readonly showCustomTime = computed(() => this.filter() === 'all' || this.filter() === 'custom-time');
	readonly total = this.sections.reduce((sum, section) => sum + section.items.length, 0);

	// ---------- Code dialog ----------
	readonly open = signal<ShowcaseCard | null>(null);
	readonly openPreview = computed<AnalogClockConfig | null>(() => {
		const card = this.open();
		return card ? { ...card.config, size: 220, responsive: true } : null;
	});
	readonly openCode = computed(() => {
		const card = this.open();
		if (!card) return '';
		const source = `clock: AnalogClockConfig = ${configToSource(card.config)};`;
		return card.config.customClass === 'clock-vintage' ? `${source}\n${VINTAGE_CSS}` : source;
	});

	// ---------- Stopwatch (fixed-time mode) ----------
	private readonly elapsed = signal(0);
	readonly running = signal(true);
	readonly stopwatchTime = computed(() => new Date(2026, 0, 1, 0, 0, this.elapsed()));
	readonly stopwatchConfig = computed<AnalogClockConfig>(() => {
		const seconds = this.elapsed();
		const text = `${String(Math.floor(seconds / 60) % 60).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`;
		return {
			size: 200,
			responsive: true,
			ariaLabel: `Stopwatch: ${text}`,
			theme: 'custom',
			hands: {
				hour: { show: false },
				minute: { show: false },
				second: { show: true, length: 0.86, width: 2 },
				smooth: false,
			},
			display: { markers: 'lines', hourMarkerWidth: 2, minuteMarkerWidth: 1, showInnerRing: true },
			customColors: {
				background: '#ffffff',
				hands: { second: '#7c3aed' },
				markers: { hour: '#18181b', minute: 'rgba(24,24,27,0.25)' },
				center: { dot: '#7c3aed' },
				innerRing: 'rgba(24,24,27,0.08)',
				label: '#18181b',
			},
			label: { text, position: 'bottom' },
		};
	});
	readonly stopwatchCode = `
// The clock shows whatever Date you give it
elapsed = 0;
time = new Date(2026, 0, 1, 0, 0, 0);

timer = setInterval(() => {
  this.elapsed++;
  this.time = new Date(2026, 0, 1, 0, 0, this.elapsed);
}, 1000);

// template
<ngx-analog-clock [time]="time" [config]="stopwatch" />`;

	constructor() {
		const timer = setInterval(() => {
			if (this.running()) this.elapsed.update((value) => value + 1);
		}, 1000);
		inject(DestroyRef).onDestroy(() => clearInterval(timer));
	}

	toggleStopwatch(): void {
		this.running.update((value) => !value);
	}

	resetStopwatch(): void {
		this.elapsed.set(0);
	}

	showCode(card: ShowcaseCard): void {
		this.open.set(card);
	}

	@HostListener('document:keydown.escape')
	closeCode(): void {
		this.open.set(null);
	}

	customize(key: string, title?: string): void {
		this.clockService.setEditingKey(key, title);
		this.router.navigate(['/playground']);
	}

	private toCard({ title, key }: ShowcaseItem): ShowcaseCard {
		const config = this.clockService.getPreset(key) ?? this.clockService.presets.lightTheme;
		return {
			title,
			key,
			style: config.hands?.style ?? 'classic',
			config,
			preview: { ...config, size: 176, responsive: true },
		};
	}
}
