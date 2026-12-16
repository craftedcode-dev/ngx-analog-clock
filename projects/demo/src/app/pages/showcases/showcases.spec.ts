import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideZonelessChangeDetection } from '@angular/core';
import { Showcases } from './showcases';

describe('Showcases', () => {
	beforeEach(() => {
		TestBed.configureTestingModule({
			imports: [Showcases],
			providers: [provideZonelessChangeDetection(), provideRouter([])],
		});
	});

	it('renders every showcase clock with a real config', () => {
		const fixture = TestBed.createComponent(Showcases);
		fixture.detectChanges();
		const showcases = fixture.componentInstance;
		expect(fixture.nativeElement.querySelectorAll('.sc-card').length).toBe(showcases.total);
		// a missing preset key would fall back to the light theme silently
		const cards = showcases.visibleSections().flatMap((section) => section.cards);
		expect(cards.filter((card) => Object.keys(card.config).length <= 1).map((card) => card.title)).toEqual([
			'Light',
			'Dark',
		]);
	});

	it('filters sections', () => {
		const fixture = TestBed.createComponent(Showcases);
		fixture.componentInstance.filter.set('modern');
		fixture.detectChanges();
		expect(fixture.componentInstance.visibleSections().map((section) => section.id)).toEqual(['modern']);
		expect(fixture.componentInstance.showCustomTime()).toBe(false);
	});

	it('shows the code with the CSS a design needs', () => {
		const showcases = TestBed.createComponent(Showcases).componentInstance;
		const vintage = showcases.visibleSections()[0].cards.find((card) => card.title === 'Vintage')!;
		showcases.showCode(vintage);
		expect(showcases.openCode()).toContain("customClass: 'clock-vintage'");
		expect(showcases.openCode()).toContain('.clock-vintage .hour-number');
		showcases.closeCode();
		expect(showcases.open()).toBeNull();
	});
});
