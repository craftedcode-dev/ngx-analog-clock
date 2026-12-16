import { ChangeDetectionStrategy, Component, Input, computed, signal } from '@angular/core';
import { highlight } from './highlight';

/** Dark code sample with a file name and a copy button. Styling lives in styles.scss (.code). */
@Component({
	selector: 'app-code',
	standalone: true,
	changeDetection: ChangeDetectionStrategy.OnPush,
	template: `
		<div class="code">
			<div class="code-head">
				<span>{{ title }}</span>
				<button class="copy" type="button" (click)="copy()">{{ copied() ? 'Copied' : 'Copy' }}</button>
			</div>
			<pre [innerHTML]="html()"></pre>
		</div>
	`,
})
export class CodeBlock {
	private readonly source = signal('');

	@Input() title = '';
	@Input({ required: true }) set code(value: string) {
		this.source.set(value.trim());
	}

	readonly html = computed(() => highlight(this.source()));
	readonly copied = signal(false);

	copy(): void {
		navigator.clipboard?.writeText(this.source()).then(() => {
			this.copied.set(true);
			setTimeout(() => this.copied.set(false), 1600);
		});
	}
}
