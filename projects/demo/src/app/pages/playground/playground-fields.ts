import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output } from '@angular/core';
import { toHex } from './playground-state';

/** Small form controls for the playground. Styles live in styles/_playground.scss. */

@Component({
	selector: 'pg-slider',
	standalone: true,
	changeDetection: ChangeDetectionStrategy.OnPush,
	template: `
		<label class="pg-field" [class.is-set]="isSet">
			<span class="pg-field-label">{{ label }}</span>
			<input
				type="range"
				[min]="min"
				[max]="max"
				[step]="step"
				[value]="value"
				[disabled]="disabled"
				[style.--fill]="fill"
				(input)="valueChange.emit(+$any($event.target).value)"
			/>
			<span class="pg-field-value">{{ display }}</span>
		</label>
	`,
})
export class PgSlider {
	@Input({ required: true }) label!: string;
	@Input({ required: true }) value!: number;
	@Input() min = 0;
	@Input() max = 1;
	@Input() step = 1;
	@Input() unit = '';
	@Input() disabled = false;
	/** true when the value is written in the config (not the library default) */
	@Input() isSet = false;
	@Output() valueChange = new EventEmitter<number>();

	get fill(): string {
		return `${((this.value - this.min) / (this.max - this.min)) * 100}%`;
	}

	get display(): string {
		const decimals = this.step < 0.1 ? 2 : this.step < 1 ? 1 : 0;
		return `${+Number(this.value).toFixed(decimals)}${this.unit}`;
	}
}

@Component({
	selector: 'pg-switch',
	standalone: true,
	changeDetection: ChangeDetectionStrategy.OnPush,
	template: `
		<label class="pg-field pg-switch-row" [class.is-set]="isSet">
			<span class="pg-field-label">{{ label }}</span>
			<button
				type="button"
				role="switch"
				class="pg-switch"
				[attr.aria-checked]="value"
				[disabled]="disabled"
				(click)="valueChange.emit(!value)"
			>
				<span></span>
			</button>
		</label>
	`,
})
export class PgSwitch {
	@Input({ required: true }) label!: string;
	@Input({ required: true }) value!: boolean;
	@Input() disabled = false;
	@Input() isSet = false;
	@Output() valueChange = new EventEmitter<boolean>();
}

@Component({
	selector: 'pg-segmented',
	standalone: true,
	changeDetection: ChangeDetectionStrategy.OnPush,
	template: `
		<div class="pg-field pg-seg-row" [class.is-set]="isSet">
			@if (label) {
				<span class="pg-field-label">{{ label }}</span>
			}
			<div class="pg-seg" role="radiogroup" [attr.aria-label]="label">
				@for (option of options; track option.value) {
					<button
						type="button"
						role="radio"
						[attr.aria-checked]="option.value === value"
						[class.active]="option.value === value"
						(click)="valueChange.emit(option.value)"
					>
						{{ option.label }}
					</button>
				}
			</div>
		</div>
	`,
})
export class PgSegmented {
	@Input() label = '';
	@Input({ required: true }) options!: { value: string; label: string }[];
	@Input({ required: true }) value!: string;
	@Input() isSet = false;
	@Output() valueChange = new EventEmitter<string>();
}

@Component({
	selector: 'pg-color',
	standalone: true,
	changeDetection: ChangeDetectionStrategy.OnPush,
	template: `
		<div class="pg-field pg-color" [class.is-set]="!!value">
			<span class="pg-field-label">{{ label }}</span>
			<label class="pg-swatch" [title]="'Pick ' + label">
				<span [style.background]="value || fallback"></span>
				<input type="color" [value]="hex" (input)="valueChange.emit($any($event.target).value)" />
			</label>
			<input
				class="pg-color-text"
				type="text"
				spellcheck="false"
				[value]="value ?? ''"
				[placeholder]="fallback"
				(change)="commit($any($event.target).value)"
			/>
			<button
				type="button"
				class="pg-clear"
				[class.hidden]="!value"
				(click)="valueChange.emit(undefined)"
				title="Use the theme color"
				aria-label="Use the theme color"
			>
				×
			</button>
		</div>
	`,
})
export class PgColor {
	@Input({ required: true }) label!: string;
	@Input() value: string | undefined;
	/** The theme color used while no value is set */
	@Input({ required: true }) fallback!: string;
	@Output() valueChange = new EventEmitter<string | undefined>();

	get hex(): string {
		return toHex(this.value || this.fallback);
	}

	commit(text: string): void {
		const value = text.trim();
		if (!value) {
			this.valueChange.emit(undefined);
		} else if (CSS.supports('color', value)) {
			this.valueChange.emit(value);
		}
	}
}
