import { TestBed } from '@angular/core/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { Docs } from './docs';

describe('Docs', () => {
	beforeEach(() => {
		TestBed.configureTestingModule({
			imports: [Docs],
			providers: [provideZonelessChangeDetection()],
		});
	});

	it('renders every navigation section', () => {
		const fixture = TestBed.createComponent(Docs);
		fixture.detectChanges();
		const element = fixture.nativeElement as HTMLElement;
		const ids = Array.from(element.querySelectorAll('section[id]')).map((section) => section.id);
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

	it('puts the chosen section in the address', () => {
		const fixture = TestBed.createComponent(Docs);
		fixture.detectChanges();
		const before = location.href;
		fixture.componentInstance.scrollTo('timezones');
		expect(location.hash).toBe('#timezones');
		expect(fixture.componentInstance.active()).toBe('timezones');
		history.replaceState(history.state, '', before);
	});

	it('opens the section named in the address', async () => {
		const before = location.href;
		history.replaceState(history.state, '', `${location.pathname}${location.search}#fixed-time`);
		const fixture = TestBed.createComponent(Docs);
		fixture.detectChanges();
		await new Promise((resolve) => setTimeout(resolve));
		expect(fixture.componentInstance.active()).toBe('fixed-time');
		history.replaceState(history.state, '', before);
	});

	it('ignores an address that names no section', async () => {
		const before = location.href;
		history.replaceState(history.state, '', `${location.pathname}${location.search}#nope`);
		const fixture = TestBed.createComponent(Docs);
		fixture.detectChanges();
		await new Promise((resolve) => setTimeout(resolve));
		expect(fixture.componentInstance.active()).not.toBe('nope');
		history.replaceState(history.state, '', before);
	});
});
