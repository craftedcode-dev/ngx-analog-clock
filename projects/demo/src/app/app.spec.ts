import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideZonelessChangeDetection } from '@angular/core';
import { AppComponent } from './app';

describe('AppComponent', () => {
	beforeEach(() => {
		TestBed.configureTestingModule({
			imports: [AppComponent],
			providers: [provideZonelessChangeDetection(), provideRouter([])],
		});
	});

	it('renders the navigation and footer links', () => {
		const fixture = TestBed.createComponent(AppComponent);
		fixture.detectChanges();
		const text = (fixture.nativeElement as HTMLElement).textContent ?? '';
		for (const link of ['Docs', 'Showcases', 'Playground', 'llms.txt']) {
			expect(text).toContain(link);
		}
	});
});
