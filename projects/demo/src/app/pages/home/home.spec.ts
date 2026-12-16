import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideZonelessChangeDetection } from '@angular/core';
import { Home } from './home';

describe('Home', () => {
	beforeEach(() => {
		TestBed.configureTestingModule({
			imports: [Home],
			providers: [provideZonelessChangeDetection(), provideRouter([])],
		});
	});

	it('renders the hero clocks, at least 100 px each', () => {
		const fixture = TestBed.createComponent(Home);
		fixture.detectChanges();
		expect(fixture.componentInstance.heroClocks.length).toBe(5);
		expect(fixture.componentInstance.heroClocks.every((clock) => clock.size >= 100)).toBe(true);
		expect(fixture.nativeElement.querySelectorAll('ngx-analog-clock').length).toBeGreaterThan(5);
	});

	it('shows the default clock first, then the code of the selected design', () => {
		const home = TestBed.createComponent(Home).componentInstance;
		expect(home.componentCode()).toContain('<ngx-analog-clock />');
		home.selected.set('swiss');
		expect(home.componentCode()).toContain('clock: AnalogClockConfig = {');
	});

	it('recreates the preview clock when the design changes (hands.style must not leak)', () => {
		const fixture = TestBed.createComponent(Home);
		const home = fixture.componentInstance;
		home.selected.set('rings');
		fixture.detectChanges();
		const stage = () => fixture.nativeElement.querySelector('.preset-stage') as HTMLElement;
		expect(stage().querySelector('.hand-style-arc')).toBeTruthy();

		home.selected.set('swiss');
		fixture.detectChanges();
		expect(stage().querySelector('.hand-style-arc')).toBeNull();
	});
});
