import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AnalogClockComponent } from './analog-clock.component';
import { AnalogClockConfig, SecondHandMotion } from './analog-clock.interface';

const FAKE_TIMERS = {
	toFake: ['setTimeout', 'clearTimeout', 'setInterval', 'clearInterval', 'Date'] as (
		'setTimeout' | 'clearTimeout' | 'setInterval' | 'clearInterval' | 'Date'
	)[],
};

/** hands.secondMotion: how the second hand moves between two seconds */
describe('AnalogClockComponent second hand motion', () => {
	const CENTER = 100;
	const el = (fixture: ComponentFixture<AnalogClockComponent>) => fixture.nativeElement as HTMLElement;
	const at = (s: number, ms = 0, m = 0) => new Date(2024, 0, 15, 10, m, s, ms);

	function create(config: AnalogClockConfig): ComponentFixture<AnalogClockComponent> {
		const fixture = TestBed.createComponent(AnalogClockComponent);
		fixture.componentInstance.config = { size: 200, ...config };
		fixture.detectChanges();
		return fixture;
	}

	/** Where a classic hand points, as a position on the dial from 0 to 60 */
	function dialPosition(fixture: ComponentFixture<AnalogClockComponent>, hand: 'second' | 'minute'): number {
		const line = el(fixture).querySelector(`line.${hand}-hand`)!;
		const x = Number(line.getAttribute('x2')) - CENTER;
		const y = Number(line.getAttribute('y2')) - CENTER;
		const position = ((Math.atan2(y, x) * 180) / Math.PI + 90) / 6;
		return (position + 60) % 60;
	}

	/** Sets the clock of the test and lets the component draw one animation frame */
	function frameAt(fixture: ComponentFixture<AnalogClockComponent>, time: Date): void {
		vi.setSystemTime(time);
		(fixture.componentInstance as any).renderFrame();
	}

	const animates = (fixture: ComponentFixture<AnalogClockComponent>) =>
		(fixture.componentInstance as any).stopTicker !== undefined;

	beforeEach(() => {
		vi.useFakeTimers(FAKE_TIMERS);
		vi.setSystemTime(at(5));
	});

	afterEach(() => vi.unstubAllGlobals());

	describe('when it is not set', () => {
		it('should glide with smooth hands, as before', () => {
			const fixture = create({});
			expect(fixture.componentInstance.effectiveSecondMotion()).toBe('smooth');
			frameAt(fixture, at(5, 500));
			expect(dialPosition(fixture, 'second')).toBeCloseTo(5.5, 5);
			fixture.destroy();
		});

		it('should step without animation when smooth is false, as before', () => {
			const fixture = create({ hands: { smooth: false } });
			expect(fixture.componentInstance.effectiveSecondMotion()).toBe('step');
			expect(animates(fixture)).toBe(false);
			expect(dialPosition(fixture, 'second')).toBeCloseTo(5, 5);
			fixture.destroy();
		});

		it('should not ask for the reduced motion preference', () => {
			const matchMediaSpy = vi.fn(() => ({ matches: true }));
			vi.stubGlobal('matchMedia', matchMediaSpy);
			const smooth = create({});
			const stepping = create({ hands: { smooth: false } });
			const sword = create({ hands: { style: 'sword', secondMotion: 'smooth' } });
			expect(matchMediaSpy).not.toHaveBeenCalled();
			[smooth, stepping, sword].forEach((fixture) => fixture.destroy());
		});

		it('should ignore an unknown value', () => {
			const fixture = create({ hands: { smooth: false, secondMotion: 'wobble' as SecondHandMotion } });
			expect(fixture.componentInstance.effectiveSecondMotion()).toBe('step');
			expect(animates(fixture)).toBe(false);
			fixture.destroy();
		});
	});

	describe("'smooth' and 'step'", () => {
		it('should glide the second hand while the minute hand steps', () => {
			const fixture = create({ hands: { smooth: false, secondMotion: 'smooth' } });
			expect(animates(fixture)).toBe(true);
			frameAt(fixture, at(30, 500));
			expect(dialPosition(fixture, 'second')).toBeCloseTo(30.5, 5);
			expect(dialPosition(fixture, 'minute')).toBeCloseTo(0, 5);
			fixture.destroy();
		});

		it('should step the second hand while the minute hand glides', () => {
			const fixture = create({ hands: { secondMotion: 'step' } });
			expect(animates(fixture)).toBe(true);
			frameAt(fixture, at(30, 500));
			expect(dialPosition(fixture, 'second')).toBeCloseTo(30, 5);
			expect(dialPosition(fixture, 'minute')).toBeCloseTo(0.5, 5);
			fixture.destroy();
		});

		it('should not animate when nothing moves between seconds', () => {
			const fixture = create({ hands: { smooth: false, secondMotion: 'step' } });
			expect(animates(fixture)).toBe(false);
			fixture.destroy();
		});
	});

	describe("'glide'", () => {
		it('should rest on the second, then travel softly to the next one', () => {
			const fixture = create({ hands: { secondMotion: 'glide' } });
			const positionAt = (ms: number) => {
				frameAt(fixture, at(5, ms));
				return dialPosition(fixture, 'second');
			};

			expect(positionAt(0)).toBeCloseTo(5, 5);
			expect(positionAt(600)).toBeCloseTo(5, 5);
			// slow start, fastest halfway, slow arrival
			expect(positionAt(700)).toBeCloseTo(5.0625, 5);
			expect(positionAt(800)).toBeCloseTo(5.5, 5);
			expect(positionAt(900)).toBeCloseTo(5.9375, 5);
			frameAt(fixture, at(6, 0));
			expect(dialPosition(fixture, 'second')).toBeCloseTo(6, 5);
			fixture.destroy();
		});

		it('should animate even when smooth is false, while the minute hand steps', () => {
			const fixture = create({ hands: { smooth: false, secondMotion: 'glide' } });
			expect(animates(fixture)).toBe(true);
			frameAt(fixture, at(30, 800));
			expect(dialPosition(fixture, 'second')).toBeCloseTo(30.5, 5);
			expect(dialPosition(fixture, 'minute')).toBeCloseTo(0, 5);
			fixture.destroy();
		});

		it('should move shaped hands too', () => {
			const fixture = create({ hands: { style: 'sword', secondMotion: 'glide' } });
			frameAt(fixture, at(5, 800));
			expect(el(fixture).querySelector('g.second-hand')!.getAttribute('transform')).toContain('rotate(33)');
			fixture.destroy();
		});

		it('should rest on the second for a fixed time', () => {
			const fixture = create({ time: at(5, 800), hands: { secondMotion: 'glide' } });
			expect(animates(fixture)).toBe(false);
			expect(dialPosition(fixture, 'second')).toBeCloseTo(5, 5);
			fixture.destroy();
		});

		it('should only step when the user prefers reduced motion', () => {
			vi.stubGlobal('matchMedia', () => ({ matches: true }));
			const fixture = create({ hands: { secondMotion: 'glide' } });
			frameAt(fixture, at(5, 800));
			expect(dialPosition(fixture, 'second')).toBeCloseTo(5, 5);
			fixture.destroy();
		});
	});

	describe("'bounce'", () => {
		it('should snap to the second, swing past it, swing back and settle', () => {
			const fixture = create({ hands: { secondMotion: 'bounce' } });

			frameAt(fixture, at(5, 0));
			expect(dialPosition(fixture, 'second')).toBeCloseTo(5, 5);

			frameAt(fixture, at(5, 40));
			const past = dialPosition(fixture, 'second');
			expect(past).toBeGreaterThan(5.1);
			expect(past).toBeLessThan(5.2);

			frameAt(fixture, at(5, 140));
			const back = dialPosition(fixture, 'second');
			expect(back).toBeLessThan(4.97);
			expect(back).toBeGreaterThan(4.85);

			frameAt(fixture, at(5, 500));
			expect(dialPosition(fixture, 'second')).toBeCloseTo(5, 5);
			frameAt(fixture, at(5, 900));
			expect(dialPosition(fixture, 'second')).toBeCloseTo(5, 5);
			fixture.destroy();
		});

		it('should swing back below 12 when a new minute starts', () => {
			const fixture = create({ hands: { secondMotion: 'bounce' } });
			frameAt(fixture, at(0, 140, 1));
			const position = dialPosition(fixture, 'second');
			expect(position).toBeGreaterThan(59.85);
			expect(position).toBeLessThan(60);
			fixture.destroy();
		});

		it('should rest on the second in the template, between animation frames', () => {
			vi.setSystemTime(at(5, 40));
			const fixture = create({ hands: { secondMotion: 'bounce' } });
			expect(fixture.componentInstance.secondAngleValue()).toBeCloseTo(((5 * 6 - 90) * Math.PI) / 180, 10);
			fixture.destroy();
		});

		it('should rest on the second for a fixed time', () => {
			const fixture = create({ time: at(5, 40), hands: { secondMotion: 'bounce' } });
			expect(dialPosition(fixture, 'second')).toBeCloseTo(5, 5);
			fixture.destroy();
		});

		it('should only step when the user prefers reduced motion', () => {
			vi.stubGlobal('matchMedia', () => ({ matches: true }));
			const fixture = create({ hands: { secondMotion: 'bounce' } });
			frameAt(fixture, at(5, 40));
			expect(dialPosition(fixture, 'second')).toBeCloseTo(5, 5);
			fixture.destroy();
		});

		it('should work where matchMedia is a stub that returns nothing', () => {
			vi.stubGlobal('matchMedia', () => undefined);
			const fixture = create({ hands: { secondMotion: 'bounce' } });
			frameAt(fixture, at(5, 40));
			expect(dialPosition(fixture, 'second')).toBeGreaterThan(5.1);
			fixture.destroy();
		});

		it('should work where matchMedia does not exist', () => {
			vi.stubGlobal('matchMedia', undefined);
			const fixture = create({ hands: { secondMotion: 'bounce' } });
			frameAt(fixture, at(5, 40));
			expect(dialPosition(fixture, 'second')).toBeGreaterThan(5.1);
			fixture.destroy();
		});
	});

	describe('changing it', () => {
		it('should start and stop the animation through config', () => {
			const fixture = create({ hands: { smooth: false } });
			expect(animates(fixture)).toBe(false);

			fixture.componentRef.setInput('config', { hands: { secondMotion: 'glide' } });
			fixture.detectChanges();
			expect(animates(fixture)).toBe(true);

			fixture.componentRef.setInput('config', { hands: { secondMotion: 'step' } });
			fixture.detectChanges();
			expect(animates(fixture)).toBe(false);
			fixture.destroy();
		});

		it('should start and stop the animation through the hands input', () => {
			const fixture = TestBed.createComponent(AnalogClockComponent);
			fixture.componentRef.setInput('hands', { smooth: false });
			fixture.detectChanges();
			expect(animates(fixture)).toBe(false);

			fixture.componentRef.setInput('hands', { smooth: false, secondMotion: 'bounce' });
			fixture.detectChanges();
			expect(animates(fixture)).toBe(true);

			fixture.componentRef.setInput('hands', { smooth: false });
			fixture.detectChanges();
			expect(animates(fixture)).toBe(false);
			fixture.destroy();
		});
	});
});
