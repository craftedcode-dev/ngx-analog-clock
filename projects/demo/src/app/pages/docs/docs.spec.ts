import { TestBed } from '@angular/core/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { Docs } from './docs';

describe('Docs', () => {
	beforeEach(() => {
		TestBed.configureTestingModule({
			imports: [Docs],
			providers: [provideZonelessChangeDetection()]
		});
	});

	it('renders every navigation section', () => {
		const fixture = TestBed.createComponent(Docs);
		fixture.detectChanges();
		const element = fixture.nativeElement as HTMLElement;
		const ids = Array.from(element.querySelectorAll('section[id]')).map(section => section.id);
		for (const id of ['install', 'designs', 'hand-styles', 'design-guide', 'inputs', 'ai']) {
			expect(ids).toContain(id);
		}
	});

	it('shows all 30 ready-made designs', () => {
		const fixture = TestBed.createComponent(Docs);
		fixture.detectChanges();
		expect(fixture.componentInstance.designs.length).toBe(30);
		expect(fixture.nativeElement.querySelectorAll('.preset-grid ngx-analog-clock').length).toBe(30);
	});
});
