import { Component, computed, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AnalogClockComponent, AnalogClockConfig } from 'ngx-analog-clock';
import { HAND_STYLE_OPTIONS } from '../../configs/hand-styles';
import { CLOCK_PRESETS as DEMO_PRESETS } from '../../configs/clock-presets';
import { DESIGNS, DesignName } from '../../configs/designs';
import { configToSource, highlight } from '../../shared/highlight';

@Component({
	selector: 'app-home',
	standalone: true,
	imports: [RouterLink, AnalogClockComponent],
	templateUrl: './home.html',
	styleUrl: './home.scss'
})
export class Home {
	readonly installCode = 'npm install @craftedcode-dev/ngx-analog-clock';
	readonly copied = signal<string | null>(null);

	/**
	 * Hero row: the default light clock in the middle, designs around it.
	 * Sized to the window height so the whole row is visible without scrolling.
	 */
	private readonly heroScale = typeof window === 'undefined'
		? 1
		: Math.min(1, Math.max(0.6, (window.innerHeight - 440) / 280));

	readonly heroClocks: { config: AnalogClockConfig; size: number }[] = [
		{ config: DESIGNS.navyDress, size: 150 },
		{ config: DEMO_PRESETS.blueWedgwood, size: 190 },
		{ config: {}, size: 250 },
		{ config: DESIGNS.aquaGlass, size: 190 },
		{ config: DESIGNS.rings, size: 150 }
	].map(({ config, size }) => {
		// 100 px is the library minimum
		const scaled = Math.max(100, Math.round(size * this.heroScale));
		return { config: { ...config, size: scaled }, size: scaled };
	});

	readonly demoPresets: { name: DesignName | 'default'; label: string }[] = [
		{ name: 'default', label: 'Default' },
		{ name: 'swiss', label: 'Swiss' },
		{ name: 'navyDress', label: 'Navy Dress' },
		{ name: 'aquaGlass', label: 'Aqua Glass' },
		{ name: 'diverPolar', label: 'Diver Polar' },
		{ name: 'bubblegum', label: 'Bubblegum' },
		{ name: 'rings', label: 'Rings' },
		{ name: 'iceberg', label: 'Iceberg' }
	];

	/** 'default' is the plain clock with no config: the light theme */
	readonly selected = signal<DesignName | 'default'>('default');
	/**
	 * One-item list for @for: [config] merges hands/display with the previous value, so the clock
	 * is recreated per design. The key must live on the item, because @for re-reads the old item's key.
	 */
	readonly selectedClock = computed(() => {
		const name = this.selected();
		const config: AnalogClockConfig = name === 'default' ? { size: 260 } : { ...DESIGNS[name], size: 260 };
		return [{ name, config }];
	});

	readonly componentCode = computed(() => {
		const name = this.selected();
		if (name === 'default') {
			return `import { AnalogClockComponent } from '@craftedcode-dev/ngx-analog-clock';\n\n` +
				`@Component({\n` +
				`  imports: [AnalogClockComponent],\n` +
				`  template: \`<ngx-analog-clock />\`\n` +
				`})\n` +
				`export class MyClock {}`;
		}
		return `import { AnalogClockComponent, AnalogClockConfig }\n  from '@craftedcode-dev/ngx-analog-clock';\n\n` +
			`@Component({\n` +
			`  imports: [AnalogClockComponent],\n` +
			`  template: \`<ngx-analog-clock [config]="clock" />\`\n` +
			`})\n` +
			`export class MyClock {\n` +
			`  clock: AnalogClockConfig = ${configToSource(DESIGNS[name], 1)};\n` +
			`}`;
	});
	readonly componentCodeHtml = computed(() => highlight(this.componentCode()));

	readonly handStyles = HAND_STYLE_OPTIONS.map(option => ({ ...option, preview: { ...option.preview, size: 128 } }));

	readonly features = [
		{ title: '30 ready-made designs', text: 'Designer-tuned configs to copy into your app and tweak however you like.' },
		{ title: '14 hand styles', text: 'From classic and dauphine to neon tubes, frosted glass and progress arcs.' },
		{ title: 'Every detail configurable', text: 'Colors, gradients, markers, numerals, borders, digital readout and labels.' },
		{ title: 'Any timezone', text: 'IANA timezones, or drive the hands yourself with a fixed time for timers.' },
		{ title: 'Fast by design', text: 'Signals and OnPush, one shared animation loop, off-screen clocks pause.' },
		{ title: 'Angular 17 and up', text: 'Standalone, SSR-safe, fully typed, zero dependencies beyond Angular.' }
	];

	copy(text: string, key: string): void {
		navigator.clipboard?.writeText(text).then(() => {
			this.copied.set(key);
			setTimeout(() => this.copied.set(null), 1600);
		});
	}
}
