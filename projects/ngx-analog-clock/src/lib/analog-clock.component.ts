import {
	Component,
	Input,
	OnInit,
	OnDestroy,
	OnChanges,
	AfterViewChecked,
	SimpleChanges,
	signal,
	computed,
	Output,
	EventEmitter,
	ChangeDetectionStrategy,
	NgZone,
	inject,
	PLATFORM_ID,
	ElementRef,
} from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import {
	ClockTheme,
	ClockCustomColors,
	DigitalDisplayConfig,
	AnalogClockConfig,
	HandConfig,
	DisplayConfig,
	LabelConfig,
	HandStyle,
	SecondHandMotion,
} from './analog-clock.interface';
import {
	ANGLE_DEPENDENT_HAND_STYLES,
	GLOWING_HAND_STYLES,
	HandPart,
	HandPartFilter,
	ShapedHandStyle,
	buildMainHand,
	buildSecondHand,
	isShapedHandStyle,
} from './hand-shapes';
import { subscribeToClockTicker, subscribeToSecondTicker } from './clock-ticker';
import {
	CARDINAL_MARKERS,
	FaceGeometry,
	HOUR_MARKERS,
	MINUTE_MARKERS,
	MarkerCoords,
	NUMBER_HOURS,
	Position,
	REFERENCE_SIZE,
	buildFaceGeometry,
	bySize,
	clamp,
	dialRadius,
	dotPosition,
	linearGradientCoordinates,
	markerCoords,
	numberPositionMultiplier,
	numberText,
	pointAt,
	sizeTier,
	toClockDegrees,
} from './clock-geometry';
import {
	HandAngles,
	SECOND_HAND_MOTIONS,
	createTimezoneFormatter,
	formatDigitalDate,
	formatDigitalTime,
	formatSpokenTime,
	handAngles,
	localWallOffset,
	timezoneWallOffset,
	wallToLocalDate,
} from './clock-time';

interface ShapedHand {
	key: 'hour' | 'minute' | 'second';
	cssClass: string;
	transform: string;
	parts: HandPart[];
}

/** Hand elements of the rendered clock and the angles they were last drawn at */
interface HandElements {
	hour: Element | null;
	minute: Element | null;
	second: Element | null;
	tail: Element | null;
	drawn: HandAngles;
}

@Component({
	selector: 'ngx-analog-clock',
	standalone: true,
	imports: [CommonModule],
	templateUrl: './analog-clock.component.html',
	styleUrl: './analog-clock.component.scss',
	changeDetection: ChangeDetectionStrategy.OnPush,
	host: { '[class.ngx-analog-clock-responsive]': 'responsive' },
})
export class AnalogClockComponent implements OnInit, OnDestroy, OnChanges, AfterViewChecked {
	secondHandTailPosition = computed(() => {
		const angle = this.secondAngle();
		const tailLength = 0.2;
		return pointAt(this.center(), angle, this.radius(), -tailLength);
	});

	// Inputs are stored in signals so derived values (marker geometry, styles, hands)
	// are computed once per change instead of on every animation frame.
	private readonly sizeInput = signal<number>(200);
	private readonly themeInput = signal<ClockTheme>('light');
	private readonly timezoneInput = signal<string>('local');
	private readonly timeInput = signal<Date | undefined>(undefined);
	private readonly customClassInput = signal<string | undefined>(undefined);
	private readonly handsInput = signal<HandConfig>({});
	private readonly displayInput = signal<DisplayConfig>({});
	private readonly customColorsInput = signal<ClockCustomColors | undefined>(undefined);
	private readonly labelInput = signal<LabelConfig | undefined>(undefined);
	private readonly digitalDisplayInput = signal<DigitalDisplayConfig | undefined>(undefined);
	private readonly responsiveInput = signal<boolean>(false);
	private readonly ariaLabelInput = signal<string | undefined>(undefined);

	@Input() set size(value: number) {
		this.sizeInput.set(value);
	}
	get size(): number {
		return this.sizeInput();
	}

	@Input() set theme(value: ClockTheme) {
		this.themeInput.set(value);
	}
	get theme(): ClockTheme {
		return this.themeInput();
	}

	@Input() set timezone(value: string) {
		this.timezoneInput.set(value);
	}
	get timezone(): string {
		return this.timezoneInput();
	}

	@Input() set time(value: Date | undefined) {
		this.timeInput.set(value);
	}
	get time(): Date | undefined {
		return this.timeInput();
	}

	@Input() set customClass(value: string | undefined) {
		this.customClassInput.set(value);
	}
	get customClass(): string | undefined {
		return this.customClassInput();
	}

	@Input() set hands(value: HandConfig) {
		this.handsInput.set(value);
	}
	get hands(): HandConfig {
		return this.handsInput();
	}

	@Input() set display(value: DisplayConfig) {
		this.displayInput.set(value);
	}
	get display(): DisplayConfig {
		return this.displayInput();
	}

	@Input() set customColors(value: ClockCustomColors | undefined) {
		this.customColorsInput.set(value);
	}
	get customColors(): ClockCustomColors | undefined {
		return this.customColorsInput();
	}

	@Input() set label(value: LabelConfig | undefined) {
		this.labelInput.set(value);
	}
	get label(): LabelConfig | undefined {
		return this.labelInput();
	}

	@Input() set digitalDisplay(value: DigitalDisplayConfig | undefined) {
		this.digitalDisplayInput.set(value);
	}
	get digitalDisplay(): DigitalDisplayConfig | undefined {
		return this.digitalDisplayInput();
	}

	/**
	 * Scale the clock as a whole (default: false). It is drawn as designed for 200 px and scaled to `size`,
	 * so hands, markers and numerals keep their proportions, and it shrinks when its container is narrower.
	 */
	@Input() set responsive(value: boolean) {
		this.responsiveInput.set(!!value);
	}
	get responsive(): boolean {
		return this.responsiveInput();
	}

	/**
	 * Text read by screen readers instead of "Current time: 14:30".
	 * `{time}` is replaced by the displayed time, e.g. "Trenutno vreme: {time}" or "Stopwatch: {time}".
	 */
	@Input() set ariaLabel(value: string | undefined) {
		this.ariaLabelInput.set(value);
	}
	get ariaLabel(): string | undefined {
		return this.ariaLabelInput();
	}

	@Input() set config(value: Partial<AnalogClockConfig>) {
		if (!value) return;

		const prevSmooth = this.hands.smooth;
		const prevMotion = this.hands.secondMotion;
		const prevTime = this.time;
		const prevTimezone = this.timezone;

		if (value.size !== undefined) this.size = value.size;
		if (value.theme !== undefined) this.theme = value.theme;
		if (value.timezone !== undefined) this.timezone = value.timezone;
		if (value.time !== undefined) this.time = value.time;
		if (value.customColors !== undefined) this.customColors = value.customColors;
		if (value.customClass !== undefined) this.customClass = value.customClass;
		if (value.responsive !== undefined) this.responsive = value.responsive;
		if (value.ariaLabel !== undefined) this.ariaLabel = value.ariaLabel;

		if (value.hands) this.hands = { ...this.hands, ...value.hands };
		if (value.display) this.display = { ...this.display, ...value.display };
		if (value.label) this.label = value.label;
		if (value.digitalDisplay) this.digitalDisplay = value.digitalDisplay;

		this.validateInputs();

		if (!this.initialized) {
			// Before ngOnInit only store the values; ngOnInit starts the clock.
			return;
		}

		if (this.time && !this.isSameTime(prevTime, this.time)) {
			this.stopAnimation();
			this.setManualTime(this.time);
			return;
		}

		if (this.timezone !== prevTimezone && !this.time) {
			this.updateTime();
		}

		if ((prevSmooth !== this.hands.smooth || prevMotion !== this.hands.secondMotion) && !this.time) {
			this.restartAnimation();
		}
	}

	@Output() tick = new EventEmitter<Date>();
	@Output() hourChange = new EventEmitter<number>();

	/** The `size` input after validation (at least 100) */
	private validatedSize = signal(200);
	/**
	 * The size the clock is drawn for. A responsive clock is always drawn for the reference size
	 * and scaled to its box, so hands, markers and numerals keep their proportions at any size.
	 */
	private sizeSignal = computed(() => (this.responsiveInput() ? REFERENCE_SIZE : this.validatedSize()));
	/** The time last emitted through `tick` */
	private baseTime = signal(new Date());
	/** Wall-clock time of the last update, as milliseconds whose UTC fields hold the time to show */
	private baseWall = signal(0);
	/** The instant the template was last rendered for; smooth hands in between are drawn by renderFrame() */
	private animationTime = signal(Date.now());
	/** Milliseconds added to an instant to get the wall-clock time of the configured timezone */
	private wallOffset = signal(0);
	private lastEmittedHour?: number;
	/** Hand elements of the current view; looked up again after every template update */
	private handElements?: HandElements;
	/** True while the hands in the DOM were last drawn by renderFrame() instead of the template */
	private frameDrawn = false;
	/** Unsubscribes from the shared animation loop while the hands animate */
	private stopTicker?: () => void;
	/** Unsubscribes from the shared per-second timer while the clock follows the real time */
	private stopSecondTicker?: () => void;
	/** True when the user asked the system for less motion: a gliding or bouncing second hand then steps */
	private reducedMotion = false;
	/** True while smooth hands should move (they only use the animation loop while visible) */
	private animating = false;
	/** False while the clock is scrolled out of view or hidden; then it only updates once per second */
	private visible = true;
	private visibilityObserver?: IntersectionObserver;
	private readonly hostElement = inject(ElementRef);
	private initialized = false;
	private readonly ngZone = inject(NgZone);
	/** On the server the clock renders the current time once, without timers or animation */
	private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));
	private timezoneFormatter?: { timezone: string; formatter: Intl.DateTimeFormat };

	/** The size the clock is drawn for: the validated size, or 200 for a responsive clock */
	renderSize = () => this.sizeSignal();

	/**
	 * Width and height of the clock's box: the size that was asked for. Below the minimum
	 * the clock is still drawn for 100 px and scaled down into this box.
	 */
	boxSize = () => {
		const size = this.size;
		return Number.isFinite(size) && size > 0 ? size : this.sizeSignal();
	};

	/** The time to show. Read it through its UTC fields: they hold the wall-clock time of the clock. */
	private currentTime = computed(
		() => new Date(this.effectiveSmoothHands() ? this.animationTime() + this.wallOffset() : this.baseWall()),
	);

	private angles = computed(() =>
		handAngles(this.currentTime().getTime(), this.effectiveSmoothHands(), this.effectiveSecondMotion(), false),
	);

	displayHourMarkers = computed(() => [...HOUR_MARKERS]);
	cardinalMarkers = computed(() => [...CARDINAL_MARKERS]);
	displayNumbers = computed(() => [...NUMBER_HOURS]);
	minutes = computed(() => (this.isSmall() ? [] : [...MINUTE_MARKERS]));

	center = computed(() => this.sizeSignal() / 2);
	radius = computed(() => dialRadius(this.sizeSignal(), this.effectiveMarkers()));

	/** Size-dependent defaults come in three steps: small, medium and large */
	private tier = computed(() => sizeTier(this.sizeSignal()));
	isSmall = computed(() => this.tier() === 'small');
	isMedium = computed(() => this.tier() === 'medium');

	private hourAngle = computed(() => this.angles().hour);
	private minuteAngle = computed(() => this.angles().minute);
	private secondAngle = computed(() => this.angles().second);

	private getHandPosition(angle: number, length: number): Position {
		return pointAt(this.center(), angle, this.radius(), length);
	}

	hourHandPosition = computed(() => this.getHandPosition(this.hourAngle(), this.effectiveHourHandLength()));
	minuteHandPosition = computed(() => this.getHandPosition(this.minuteAngle(), this.effectiveMinuteHandLength()));
	secondHandPosition = computed(() => this.getHandPosition(this.secondAngle(), this.effectiveSecondHandLength()));

	hourHandX = () => this.hourHandPosition().x;
	hourHandY = () => this.hourHandPosition().y;
	minuteHandX = () => this.minuteHandPosition().x;
	minuteHandY = () => this.minuteHandPosition().y;
	secondHandX = () => this.secondHandPosition().x;
	secondHandY = () => this.secondHandPosition().y;
	secondHandTailX = () => this.secondHandTailPosition().x;
	secondHandTailY = () => this.secondHandTailPosition().y;
	secondAngleValue = () => this.secondAngle();

	private getMarkerCoords(index: number, isHour: boolean): MarkerCoords {
		return markerCoords(this.center(), this.radius(), index, isHour);
	}

	getMarkerX1 = (index: number, isHour: boolean) => this.getMarkerCoords(index, isHour).x1;
	getMarkerY1 = (index: number, isHour: boolean) => this.getMarkerCoords(index, isHour).y1;
	getMarkerX2 = (index: number, isHour: boolean) => this.getMarkerCoords(index, isHour).x2;
	getMarkerY2 = (index: number, isHour: boolean) => this.getMarkerCoords(index, isHour).y2;

	private getDotPosition(index: number, isHour: boolean): Position {
		return dotPosition(this.center(), this.radius(), index, isHour);
	}

	getDotX = (index: number, isHour: boolean) => this.getDotPosition(index, isHour).x;
	getDotY = (index: number, isHour: boolean) => this.getDotPosition(index, isHour).y;

	private faceGeometryCache?: { key: string; value: FaceGeometry };

	/**
	 * Positions of all markers and numbers. They only change with size and display options,
	 * so they are reused between animation frames instead of being recalculated per element.
	 * The cache key is built from current values on every call, so the result always matches
	 * what the individual getters would return.
	 */
	faceGeometry(): FaceGeometry {
		const multiplier = this.numberPositionMultiplier();
		const key = `${this.center()}|${this.radius()}|${multiplier}|${this.effectiveNumberStyle()}|${this.isSmall()}`;
		const cached = this.faceGeometryCache;
		if (cached && cached.key === key) return cached.value;

		const value = buildFaceGeometry(
			this.center(),
			this.radius(),
			multiplier,
			this.effectiveNumberStyle(),
			!this.isSmall(),
		);
		this.faceGeometryCache = { key, value };
		return value;
	}

	private getNumberPosition(hour: number): Position {
		const angle = (hour * 30 - 90) * (Math.PI / 180);
		return pointAt(this.center(), angle, this.radius(), this.numberPositionMultiplier());
	}

	getNumberX(hour: number): number {
		return this.getNumberPosition(hour).x;
	}

	getNumberY(hour: number): number {
		return this.getNumberPosition(hour).y;
	}

	private validateHandLength(length: number | undefined, defaultValue: number): number {
		return length === undefined ? defaultValue : clamp(length, 0, 1);
	}

	private validateHandWidth(width: number | undefined, min: number, max: number, defaultValue: number): number {
		return width === undefined ? defaultValue : clamp(width, min, max);
	}

	effectiveShowHour = () => this.hands.hour?.show ?? true;
	effectiveShowMinute = () => this.hands.minute?.show ?? true;
	effectiveShowSecond = () => this.hands.second?.show ?? true;
	effectiveSmoothHands = () => this.hands.smooth ?? true;
	/** How the second hand moves: `hands.secondMotion`, or what `hands.smooth` says when it is not set */
	effectiveSecondMotion = (): SecondHandMotion => {
		const motion = this.hands.secondMotion;
		if (motion !== undefined && SECOND_HAND_MOTIONS.includes(motion)) return motion;
		return this.effectiveSmoothHands() ? 'smooth' : 'step';
	};
	/** True when a hand moves between two seconds, so the clock needs the animation loop */
	private needsAnimation = () => this.effectiveSmoothHands() || this.effectiveSecondMotion() !== 'step';
	effectiveMarkers = () => this.display.markers ?? 'lines';
	effectiveShowBorder = () => {
		if (this.display.showBorder !== undefined) {
			return this.display.showBorder;
		}
		return false;
	};
	effectiveShowInnerRing = () => this.display.showInnerRing ?? false;
	effectiveShowCenterRing = () => this.display.showCenterRing ?? false;
	effectiveNumberStyle = () => this.display.numberStyle ?? 'arabic';
	effectiveHandStyle = (): HandStyle => {
		const style = this.hands.style;
		if (style === undefined || style === 'classic') return 'classic';
		if (isShapedHandStyle(style)) return style;

		if (this.warnedHandStyle !== style) {
			console.warn(`ngx-analog-clock: unknown hands.style "${style}". Using "classic" instead.`);
			this.warnedHandStyle = style;
		}
		return 'classic';
	};
	isClassicHands = () => this.effectiveHandStyle() === 'classic';
	effectiveLabelText = () => this.label?.text;
	effectiveLabelPosition = () => this.label?.position ?? 'top';

	effectiveHourHandLength = () => this.validateHandLength(this.hands.hour?.length, 0.55);

	effectiveMinuteHandLength = () => this.validateHandLength(this.hands.minute?.length, 0.7);

	effectiveSecondHandLength = () => this.validateHandLength(this.hands.second?.length, 0.8);

	hourHandWidth(): number {
		return this.validateHandWidth(this.hands.hour?.width, 2, 15, 6);
	}

	minuteHandWidth(): number {
		return this.validateHandWidth(this.hands.minute?.width, 1, 10, 6);
	}

	secondHandWidth(): number {
		return this.validateHandWidth(this.hands.second?.width, 1, 5, 4);
	}

	private warnedHandStyle?: string;
	private shapedPartsCache = new Map<string, HandPart[]>();

	private getShapedParts(
		key: ShapedHand['key'],
		style: ShapedHandStyle,
		length: number,
		width: number,
		degrees: number,
	): HandPart[] {
		const withTail = key === 'second' && !this.isSmall();
		if (ANGLE_DEPENDENT_HAND_STYLES.includes(style)) {
			// The shape changes with every angle, so caching it would only fill the cache
			const angle = ((degrees % 360) + 360) % 360;
			return key === 'second'
				? buildSecondHand(style, length, width, withTail, angle)
				: buildMainHand(style, length, width, key, angle);
		}

		const angle = 0;
		const cacheKey = `${key}|${style}|${length}|${width}|${withTail}|${angle}`;
		let parts = this.shapedPartsCache.get(cacheKey);

		if (!parts) {
			parts =
				key === 'second'
					? buildSecondHand(style, length, width, withTail, angle)
					: buildMainHand(style, length, width, key, angle);

			if (this.shapedPartsCache.size > 30) this.shapedPartsCache.clear();
			this.shapedPartsCache.set(cacheKey, parts);
		}
		return parts;
	}

	glowFilterId = 'clock-glow-' + Math.random().toString(36).slice(2, 11);

	usesGlowFilters(): boolean {
		return (GLOWING_HAND_STYLES as readonly HandStyle[]).includes(this.effectiveHandStyle());
	}

	private readonly glowBlursValue = computed(() => {
		const size = this.sizeSignal();
		return [
			{ kind: 'bloom' as HandPartFilter, deviation: Math.round(Math.max(4, size * 0.04) * 100) / 100 },
			{ kind: 'glow' as HandPartFilter, deviation: Math.round(Math.max(2, size * 0.014) * 100) / 100 },
			{ kind: 'halo' as HandPartFilter, deviation: Math.round(Math.max(0.8, size * 0.005) * 100) / 100 },
		];
	});

	/** Blur amounts for the glow filters (neon tubes, glowing lume), scaled with the clock size */
	glowBlurs(): { kind: HandPartFilter; deviation: number }[] {
		return this.glowBlursValue();
	}

	private shapedTransform(center: number, degrees: number): string {
		return `translate(${center} ${center}) rotate(${degrees})`;
	}

	/** Hands to draw when hands.style is not 'classic' */
	shapedHands(): ShapedHand[] {
		const style = this.effectiveHandStyle();
		if (style === 'classic') return [];

		const center = this.center();
		const radius = this.radius();
		const hands: ShapedHand[] = [];

		const add = (key: ShapedHand['key'], angle: number, length: number, width: number) => {
			const degrees = toClockDegrees(angle);
			hands.push({
				key,
				cssClass: `shaped-hand ${key}-hand hand-style-${style}`,
				transform: this.shapedTransform(center, degrees),
				parts: this.getShapedParts(key, style, radius * length, width, degrees),
			});
		};

		if (this.effectiveShowHour()) add('hour', this.hourAngle(), this.effectiveHourHandLength(), this.hourHandWidth());
		if (this.effectiveShowMinute())
			add('minute', this.minuteAngle(), this.effectiveMinuteHandLength(), this.minuteHandWidth());
		if (this.effectiveShowSecond())
			add('second', this.secondAngle(), this.effectiveSecondHandLength(), this.secondHandWidth());

		return hands;
	}

	hourMarkerWidth(): number {
		const customWidth = this.display.hourMarkerWidth;
		return customWidth !== undefined ? clamp(customWidth, 1, 10) : 3;
	}

	minuteMarkerWidth(): number {
		const customWidth = this.display.minuteMarkerWidth;
		return customWidth !== undefined ? clamp(customWidth, 0, 5) : 1;
	}

	hourDotRadius(): number {
		const customSize = this.display.hourMarkerWidth;
		return customSize !== undefined ? clamp(customSize, 1, 8) : bySize(this.tier(), 2, 3, 4);
	}

	minuteDotRadius(): number {
		const customSize = this.display.minuteMarkerWidth;
		return customSize !== undefined ? clamp(customSize, 0.5, 4) : bySize(this.tier(), 0, 1, 1.5);
	}

	numberFontSize(): number {
		const customSize = this.display.numberSize;
		if (customSize !== undefined) return clamp(customSize, 8, 32);

		return this.effectiveMarkers() === 'numbers' ? bySize(this.tier(), 12, 16, 20) : bySize(this.tier(), 10, 14, 16);
	}

	numberFontWeight(): string {
		const weight = this.display.numberWeight;

		if (weight === 'light') return '300';
		if (weight === 'bold') return '700';
		return '400';
	}

	fontSize(): number {
		return bySize(this.tier(), 10, 14, 16);
	}

	numberPositionMultiplier(): number {
		return numberPositionMultiplier(this.effectiveMarkers(), this.tier());
	}

	labelFontSize(): number {
		return bySize(this.tier(), 10, 12, 14);
	}

	labelY(): number {
		const offset = this.radius() * (this.isSmall() ? 0.35 : 0.4);
		return this.effectiveLabelPosition() === 'bottom' ? this.center() + offset : this.center() - offset;
	}

	centerDotRadius(): number {
		return bySize(this.tier(), 5, 6, 8);
	}

	centerDotInnerRadius(): number {
		return bySize(this.tier(), 3, 4, 5);
	}

	borderWidth(): number {
		const customWidth = this.display.borderWidth;
		return customWidth !== undefined ? clamp(customWidth, 1, 10) : bySize(this.tier(), 2, 3, 4);
	}

	customStyles(): Record<string, string> {
		if (!this.customColors) return {};

		const styles: Record<string, string> = {};

		if (this.customColors.background && !this.customColors.backgroundGradient) {
			styles['--clock-bg'] = this.customColors.background;
		}

		if (this.customColors.border) styles['--border-color'] = this.customColors.border;

		if (this.customColors.hands?.hour) styles['--hour-hand-color'] = this.customColors.hands.hour;
		if (this.customColors.hands?.minute) styles['--minute-hand-color'] = this.customColors.hands.minute;
		if (this.customColors.hands?.second) styles['--second-hand-color'] = this.customColors.hands.second;
		if (this.customColors.hands?.lume) styles['--hand-lume-color'] = this.customColors.hands.lume;

		if (this.customColors.markers?.hour) styles['--hour-marker-color'] = this.customColors.markers.hour;
		if (this.customColors.markers?.minute) styles['--minute-marker-color'] = this.customColors.markers.minute;
		if (this.customColors.markers?.numbers) styles['--number-color'] = this.customColors.markers.numbers;

		if (this.customColors.center?.dot) styles['--center-dot-color'] = this.customColors.center.dot;
		if (this.customColors.center?.ring) styles['--center-dot-outer-color'] = this.customColors.center.ring;

		if (this.customColors.innerRing) styles['--inner-ring-color'] = this.customColors.innerRing;
		if (this.customColors.label) styles['--label-color'] = this.customColors.label;

		return styles;
	}

	hasBackgroundGradient(): boolean {
		return !!this.customColors?.backgroundGradient;
	}

	getGradientType(): 'linear' | 'radial' {
		return this.customColors?.backgroundGradient?.type ?? 'linear';
	}

	isLinearGradient(): boolean {
		return this.getGradientType() === 'linear';
	}

	isRadialGradient(): boolean {
		return this.getGradientType() === 'radial';
	}

	gradientId = 'clock-bg-gradient-' + Math.random().toString(36).slice(2, 11);

	private gradientCoordinatesCache?: { angle: number; value: { x1: string; y1: string; x2: string; y2: string } };

	getGradientCoordinates(): { x1: string; y1: string; x2: string; y2: string } {
		const angle = this.customColors?.backgroundGradient?.angle ?? 135;
		const cached = this.gradientCoordinatesCache;
		if (cached && cached.angle === angle) return cached.value;

		const value = linearGradientCoordinates(angle);
		this.gradientCoordinatesCache = { angle, value };
		return value;
	}

	getRadialGradientCoordinates(): { cx: string; cy: string; r: string } {
		return {
			cx: '50%',
			cy: '50%',
			r: '50%',
		};
	}

	getGradientStartColor(): string {
		return this.customColors?.backgroundGradient?.start ?? '#000000';
	}

	getGradientEndColor(): string {
		return this.customColors?.backgroundGradient?.end ?? '#ffffff';
	}

	getCircleFill(): string | undefined {
		if (this.hasBackgroundGradient()) {
			return `url(#${this.gradientId})`;
		}
		return undefined;
	}

	digitalTime = computed(() => {
		const digital = this.digitalDisplay;
		if (!digital?.enabled) return '';
		return formatDigitalTime(this.currentTime(), digital.format || '24h', digital.showSeconds ?? true);
	});

	digitalDate = computed(() => {
		if (!this.digitalDisplay?.enabled || !this.digitalDisplay?.showDate) return '';
		return formatDigitalDate(this.currentTime());
	});

	getNumberDisplay(hour: number): string {
		return numberText(hour, this.effectiveNumberStyle());
	}

	getAriaLabel(): string {
		const shown = formatSpokenTime(this.currentTime(), this.digitalDisplay?.format);
		const custom = this.ariaLabel;
		if (custom === undefined) return `Current time: ${shown}`;
		return custom.split('{time}').join(shown);
	}

	ngOnInit(): void {
		this.initialized = true;
		this.validateInputs();
		this.observeVisibility();

		if (!this.time) {
			this.updateTime();
			this.startTimeUpdates();
			this.startAnimation();
		} else {
			this.setManualTime(this.time);
		}
	}

	ngOnChanges(changes: SimpleChanges): void {
		if (changes['size']) {
			this.validateInputs();
		}

		if (changes['timezone'] && !this.time) {
			this.updateTime();
		}

		if (changes['hands'] && !changes['hands'].firstChange) {
			const prevHands = changes['hands'].previousValue as HandConfig;
			const currHands = changes['hands'].currentValue as HandConfig;

			const changed = prevHands?.smooth !== currHands?.smooth || prevHands?.secondMotion !== currHands?.secondMotion;
			if (changed && !this.time) {
				this.restartAnimation();
			}
		}

		if (changes['time']) {
			if (this.time) {
				this.stopAnimation();
				this.setManualTime(this.time);
			} else if (!changes['time'].firstChange) {
				this.updateTime();
				this.startTimeUpdates();
				this.startAnimation();
			}
		}
	}

	ngAfterViewChecked(): void {
		// The template may have replaced or moved the hands, so they are looked up again
		this.handElements = undefined;

		if (this.stopTicker) {
			this.renderFrame();
		} else if (this.frameDrawn) {
			// The animation stopped: put the hands back where the template has them
			this.frameDrawn = false;
			this.drawHands(this.angles());
		}
	}

	ngOnDestroy(): void {
		this.stopAnimation();
		this.visibilityObserver?.disconnect();
		this.visibilityObserver = undefined;
		this.handElements = undefined;
	}

	/**
	 * Smooth hands of a clock that is out of view (scrolled away, hidden tab panel, display: none)
	 * are not animated; the clock keeps updating once per second so its time and outputs stay current.
	 */
	private observeVisibility(): void {
		if (!this.isBrowser || typeof IntersectionObserver === 'undefined') return;

		this.ngZone.runOutsideAngular(() => {
			this.visibilityObserver = new IntersectionObserver((entries) => {
				const entry = entries[entries.length - 1];
				if (entry) this.setVisible(entry.isIntersecting);
			});
			this.visibilityObserver.observe(this.hostElement.nativeElement);
		});
	}

	private setVisible(visible: boolean): void {
		if (this.visible === visible) return;
		this.visible = visible;
		if (!this.animating) return;

		if (visible) {
			this.subscribeToAnimation();
			this.renderFrame();
		} else {
			this.stopTicker?.();
			this.stopTicker = undefined;
		}
	}

	private subscribeToAnimation(): void {
		if (this.stopTicker) return;
		this.stopTicker = subscribeToClockTicker(this.ngZone, () => this.renderFrame());
	}

	/**
	 * Moves animated hands to the current time by writing to the hand elements directly.
	 * It runs on every animation update, outside Angular and without change detection:
	 * the template only renders once per second and when an input changes.
	 */
	private renderFrame(): void {
		this.frameDrawn = true;
		this.drawHands(
			handAngles(
				Date.now() + this.wallOffset(),
				this.effectiveSmoothHands(),
				this.effectiveSecondMotion(),
				!this.reducedMotion,
			),
		);
	}

	private drawHands(angles: HandAngles): void {
		const elements = (this.handElements ??= this.findHandElements());
		const drawn = elements.drawn;

		if (elements.hour && angles.hour !== drawn.hour) {
			this.drawHand(elements.hour, 'hour', angles.hour, this.effectiveHourHandLength(), this.hourHandWidth());
		}
		if (elements.minute && angles.minute !== drawn.minute) {
			this.drawHand(elements.minute, 'minute', angles.minute, this.effectiveMinuteHandLength(), this.minuteHandWidth());
		}
		if (elements.second && angles.second !== drawn.second) {
			this.drawHand(elements.second, 'second', angles.second, this.effectiveSecondHandLength(), this.secondHandWidth());
			if (elements.tail) this.drawLine(elements.tail, angles.second, -0.2);
		}
		elements.drawn = angles;
	}

	private findHandElements(): HandElements {
		const host = this.hostElement.nativeElement as Element;
		return {
			hour: host.querySelector('.hour-hand'),
			minute: host.querySelector('.minute-hand'),
			second: host.querySelector('.second-hand'),
			tail: host.querySelector('.second-hand-tail'),
			drawn: { hour: NaN, minute: NaN, second: NaN },
		};
	}

	private drawHand(element: Element, key: ShapedHand['key'], angle: number, length: number, width: number): void {
		const style = this.effectiveHandStyle();
		const isLine = element.tagName.toLowerCase() === 'line';

		// Between an input change and the next template update the element can still be of the old kind
		if (isLine !== (style === 'classic')) return;

		if (style === 'classic') {
			this.drawLine(element, angle, length);
			return;
		}

		const degrees = toClockDegrees(angle);
		element.setAttribute('transform', this.shapedTransform(this.center(), degrees));

		if (ANGLE_DEPENDENT_HAND_STYLES.includes(style)) {
			const parts = this.getShapedParts(key, style, this.radius() * length, width, degrees);
			const paths = element.children;
			if (paths.length !== parts.length) return;
			for (let i = 0; i < parts.length; i++) {
				paths[i].setAttribute('d', parts[i].d);
			}
		}
	}

	private drawLine(element: Element, angle: number, length: number): void {
		const center = this.center();
		const reach = this.radius() * length;
		element.setAttribute('x2', String(center + Math.cos(angle) * reach));
		element.setAttribute('y2', String(center + Math.sin(angle) * reach));
	}

	private isSameTime(a: Date | undefined, b: Date | undefined): boolean {
		if (!a || !b) return a === b;
		return a.getTime() === b.getTime();
	}

	private validateInputs(): void {
		const size = this.size;
		const validSize = Number.isFinite(size) ? Math.max(100, size) : 200;
		// A responsive clock is scaled as a whole, so it has no minimum size
		if (validSize !== size && !(this.responsive && size > 0)) {
			console.warn(`ngx-analog-clock: size must be at least 100px. Using ${validSize} instead of ${size}.`);
		}
		this.validatedSize.set(validSize);
	}

	private setManualTime(time: Date): void {
		const valid = time instanceof Date && !isNaN(time.getTime());
		if (!valid) {
			console.error('ngx-analog-clock: Invalid Date provided to time input. Falling back to current time.');
			time = new Date();
		}

		// A fixed time is shown as given: its local fields, whatever the timezone option is
		const instant = time.getTime();
		const offset = localWallOffset(instant);
		this.wallOffset.set(offset);
		this.baseWall.set(instant + offset);
		this.animationTime.set(instant);
		this.baseTime.set(time);

		if (valid) this.emitTime(time, time.getHours());
	}

	/** Emits `tick` and, when the hour changed, `hourChange` */
	private emitTime(time: Date, hour: number): void {
		this.tick.emit(time);

		if (this.lastEmittedHour !== hour) {
			this.lastEmittedHour = hour;
			this.hourChange.emit(hour);
		}
	}

	private startTimeUpdates(): void {
		this.stopSecondTicker?.();
		this.stopSecondTicker = undefined;
		if (!this.isBrowser) return;

		// Updates right after every full second, so non-smooth hands move exactly with the real time.
		// It also keeps the digital time, the aria label and out-of-view smooth clocks current.
		this.stopSecondTicker = subscribeToSecondTicker(this.ngZone, () => this.updateTime());
	}

	private startAnimation(): void {
		// Never keep two subscriptions, the old one would keep running after destroy
		this.stopTicker?.();
		this.stopTicker = undefined;
		this.animating = false;

		if (!this.isBrowser || !this.needsAnimation()) {
			return;
		}

		// Only clocks that use the new motions ask, so existing clocks never touch matchMedia
		// (tests of host apps often replace it with a stub that returns nothing)
		const motion = this.effectiveSecondMotion();
		this.reducedMotion =
			(motion === 'glide' || motion === 'bounce') &&
			typeof matchMedia === 'function' &&
			!!matchMedia('(prefers-reduced-motion: reduce)')?.matches;

		this.animating = true;
		if (this.visible) this.subscribeToAnimation();
	}

	private restartAnimation(): void {
		this.stopTicker?.();
		this.stopTicker = undefined;
		this.animating = false;

		if (this.needsAnimation()) {
			this.startAnimation();
		}
	}

	private stopAnimation(): void {
		this.stopTicker?.();
		this.stopTicker = undefined;
		this.animating = false;
		this.stopSecondTicker?.();
		this.stopSecondTicker = undefined;
	}

	/** Creating a formatter is expensive, so it is reused while the timezone stays the same */
	private getTimezoneFormatter(timezone: string): Intl.DateTimeFormat {
		if (this.timezoneFormatter?.timezone !== timezone) {
			this.timezoneFormatter = { timezone, formatter: createTimezoneFormatter(timezone) };
		}
		return this.timezoneFormatter.formatter;
	}

	private updateTime(): void {
		const now = Date.now();
		let offset = localWallOffset(now);
		let emitted = new Date(now);

		if (this.timezone !== 'local') {
			try {
				offset = timezoneWallOffset(now, this.getTimezoneFormatter(this.timezone));
				// `tick` carries the time of the timezone in the local fields of the Date
				emitted = wallToLocalDate(now + offset);
			} catch {
				console.error('Invalid timezone:', this.timezone);
			}
		}

		this.wallOffset.set(offset);
		this.baseWall.set(now + offset);
		this.animationTime.set(now);
		this.baseTime.set(emitted);
		this.emitTime(emitted, new Date(now + offset).getUTCHours());
	}
}
