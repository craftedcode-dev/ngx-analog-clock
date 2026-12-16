import { AnalogClockConfig } from 'ngx-analog-clock';

// ========== THEMES (3) ==========
const lightTheme: AnalogClockConfig = { theme: 'light' };
const darkTheme: AnalogClockConfig = { theme: 'dark' };

const customTheme: AnalogClockConfig = {
	theme: 'custom',
	hands: {
		hour: { length: 0.7, width: 7 },
		minute: { length: 0.8, width: 4 },
		second: { length: 0.9, width: 5 },
	},
	display: {
		markers: 'none',
		showBorder: false,
		showInnerRing: false,
		showCenterRing: false,
		borderWidth: 0,
	},
	customColors: {
		backgroundGradient: {
			type: 'radial',
			start: '#4a0034',
			end: '#0a0000',
		},
		border: '#ff007f',
		hands: {
			hour: '#ff6a00',
			minute: '#ff6a00',
			second: '#ff007f',
		},
		markers: {
			hour: '#ff6a00',
			minute: '#ff2e63',
		},
		center: {
			dot: '#ff007f',
			ring: '#ff6a00',
		},
		innerRing: '#ff2e63',
	},
};

// ========== CLASSIC (12) ==========
const minimalSwiss: AnalogClockConfig = {
	theme: 'custom',
	hands: {
		hour: { length: 0.65, width: 4 },
		minute: { length: 0.75, width: 3 },
		second: { length: 0.9, width: 1 },
		smooth: false,
	},
	display: {
		markers: 'lines',
		showBorder: true,
		showInnerRing: false,
		showCenterRing: false,
		hourMarkerWidth: 3,
		minuteMarkerWidth: 1,
		borderWidth: 4,
	},
	customColors: {
		background: '#ffffff',
		border: '#000000',
		hands: {
			hour: '#000000',
			minute: '#000000',
			second: '#dc2626',
		},
		markers: {
			hour: '#000000',
			minute: '#404040',
		},
		center: {
			dot: '#dc2626',
		},
	},
};

const vintageRailway: AnalogClockConfig = {
	theme: 'custom',
	hands: {
		hour: { length: 0.55, width: 4 },
		minute: { length: 0.72, width: 3 },
		second: { length: 0.9, width: 1 },
		smooth: false,
	},
	display: {
		markers: 'lines-numbers',
		numberStyle: 'arabic',
		showBorder: true,
		showInnerRing: false,
		showCenterRing: true,
		hourMarkerWidth: 3,
		minuteMarkerWidth: 1,
		borderWidth: 8,
		numberSize: 16,
		numberWeight: 'normal',
	},
	customColors: {
		background: '#ffffff',
		border: '#0f172a',
		hands: {
			hour: '#1e293b',
			minute: '#334155',
			second: '#dc2626',
		},
		markers: {
			hour: '#1e293b',
			minute: '#475569',
			numbers: '#0f172a',
		},
		center: {
			dot: '#dc2626',
			ring: '#1e293b',
		},
		label: '#0f172a',
	},
};

const minimalZen: AnalogClockConfig = {
	theme: 'custom',
	hands: {
		hour: { length: 0.55, width: 3 },
		minute: { length: 0.75, width: 2 },
		second: { length: 0.85, width: 1 },
		smooth: false,
		secondMotion: 'glide',
	},
	display: {
		markers: 'dots',
		showBorder: false,
		showInnerRing: false,
		showCenterRing: false,
		hourMarkerWidth: 3,
		minuteMarkerWidth: 0,
	},
	customColors: {
		background: '#fef9f3',
		hands: {
			hour: '#292524',
			minute: '#44403c',
			second: '#78716c',
		},
		markers: {
			hour: '#a8a29e',
		},
		center: {
			dot: '#78716c',
		},
	},
};

const elegantDiamond: AnalogClockConfig = {
	theme: 'custom',
	hands: {
		hour: { length: 0.65, width: 4 },
		minute: { length: 0.7, width: 3 },
		second: { length: 0.9, width: 1 },
		smooth: false,
	},
	display: {
		markers: 'lines',
		showBorder: true,
		showInnerRing: true,
		showCenterRing: true,
		hourMarkerWidth: 2,
		minuteMarkerWidth: 1,
		borderWidth: 10,
	},
	customColors: {
		backgroundGradient: {
			type: 'radial',
			start: '#f1f5f9',
			end: '#cbd5e1',
		},
		border: '#475569',
		hands: {
			hour: '#1e293b',
			minute: '#334155',
			second: '#3b82f6',
		},
		markers: {
			hour: '#64748b',
			minute: '#94a3b8',
		},
		center: {
			dot: '#3b82f6',
			ring: '#475569',
		},
		innerRing: '#94a3b8',
	},
};

const classicEmerald: AnalogClockConfig = {
	theme: 'custom',
	hands: {
		hour: { length: 0.6, width: 4 },
		minute: { length: 0.8, width: 3 },
		second: { length: 0.9, width: 1 },
		smooth: false,
	},
	display: {
		markers: 'lines',
		showBorder: true,
		showInnerRing: true,
		showCenterRing: false,
		hourMarkerWidth: 3,
		minuteMarkerWidth: 1,
		borderWidth: 6,
	},
	customColors: {
		background: '#f0fdf4',
		border: '#065f46',
		hands: {
			hour: '#064e3b',
			minute: '#047857',
			second: '#fbbf24',
		},
		markers: {
			hour: '#065f46',
			minute: '#34d399',
		},
		center: {
			dot: '#fbbf24',
			ring: '#065f46',
		},
		innerRing: '#10b981',
	},
};

const classicBlackWhite: AnalogClockConfig = {
	theme: 'custom',
	hands: {
		hour: { length: 0.55, width: 5 },
		minute: { length: 0.72, width: 4 },
		second: { length: 0.9, width: 2 },
		smooth: false,
		secondMotion: 'bounce',
	},
	display: {
		markers: 'lines-numbers',
		numberStyle: 'arabic',
		showBorder: true,
		showInnerRing: false,
		showCenterRing: true,
		hourMarkerWidth: 4,
		minuteMarkerWidth: 2,
		borderWidth: 8,
		numberSize: 18,
		numberWeight: 'bold',
	},
	customColors: {
		background: '#4a5240',
		border: '#2d3021',
		hands: {
			hour: '#e8e5d3',
			minute: '#d9d4b8',
			second: '#ff6600',
		},
		markers: {
			hour: '#d9d4b8',
			minute: '#8a8a6b',
			numbers: '#e8e5d3',
		},
		center: {
			dot: '#ff6600',
			ring: '#2d3021',
		},
		label: '#e8e5d3',
	},
};

const vintageEnamel: AnalogClockConfig = {
	theme: 'custom',
	customClass: 'clock-vintage',
	hands: {
		style: 'pomme',
		hour: { length: 0.46, width: 5 },
		minute: { length: 0.62, width: 4 },
		second: { length: 0.84, width: 1.5 },
		smooth: false,
	},
	display: {
		markers: 'lines-numbers',
		numberStyle: 'roman',
		numberWeight: 'normal',
		numberSize: 17,
		showBorder: true,
		borderWidth: 5,
		showInnerRing: true,
		showCenterRing: false,
		hourMarkerWidth: 1.5,
		minuteMarkerWidth: 0.75,
	},
	customColors: {
		backgroundGradient: { type: 'radial', start: '#fbf8f0', end: '#e9e0c9' },
		border: '#b8975a',
		hands: { hour: '#a8873b', minute: '#a8873b', second: '#4a3220' },
		markers: { hour: '#1a1a1a', minute: '#3a3a3a', numbers: '#1a1a1a' },
		center: { dot: '#a8873b' },
		innerRing: '#cbb98f',
	},
};

const pinkBallet: AnalogClockConfig = {
	theme: 'custom',
	hands: {
		hour: { length: 0.6, width: 4 },
		minute: { length: 0.78, width: 3 },
		second: { length: 0.9, width: 1 },
		smooth: false,
	},
	display: { markers: 'lines', showBorder: true, borderWidth: 3, hourMarkerWidth: 3, minuteMarkerWidth: 1 },
	customColors: {
		background: '#f8dde2',
		border: '#1a1a1a',
		hands: { hour: '#1a1a1a', minute: '#1a1a1a', second: '#d6336c' },
		markers: { hour: '#1a1a1a', minute: '#6b5257' },
		center: { dot: '#d6336c' },
	},
};

const blueWedgwood: AnalogClockConfig = {
	theme: 'custom',
	customClass: 'clock-vintage',
	hands: {
		style: 'leaf',
		hour: { length: 0.46, width: 6 },
		minute: { length: 0.64, width: 5 },
		second: { length: 0.84, width: 1.5 },
		smooth: false,
	},
	display: {
		markers: 'lines-numbers',
		numberStyle: 'roman',
		numberSize: 17,
		showBorder: true,
		borderWidth: 6,
		showInnerRing: true,
		hourMarkerWidth: 2,
		minuteMarkerWidth: 0.75,
	},
	customColors: {
		background: '#a9c1dc',
		border: '#ffffff',
		hands: { hour: '#ffffff', minute: '#ffffff', second: '#ffffff' },
		markers: { hour: '#ffffff', minute: '#d6e3f0', numbers: '#ffffff' },
		center: { dot: '#ffffff' },
		innerRing: '#d6e3f0',
	},
};

const modernAuroraBorealis: AnalogClockConfig = {
	theme: 'custom',
	hands: {
		hour: { length: 0.6, width: 6 },
		minute: { length: 0.8, width: 5 },
		second: { length: 0.95, width: 2 },
		smooth: true,
	},
	display: {
		markers: 'none',
		showBorder: true,
		showInnerRing: true,
		showCenterRing: false,
		borderWidth: 8,
	},
	customColors: {
		backgroundGradient: {
			type: 'linear',
			start: '#38b0e0',
			end: '#5d72cc',
			angle: 180,
		},
		border: '#a8edea',
		hands: {
			hour: '#ffffff',
			minute: '#f0f8ff',
			second: '#fed766',
		},
		center: {
			dot: '#fed766',
			ring: '#a8edea',
		},
		innerRing: '#679dff',
	},
};

const modernIcebergBlue: AnalogClockConfig = {
	theme: 'custom',
	hands: {
		hour: { length: 0.6, width: 6 },
		minute: { length: 0.8, width: 5 },
		second: { length: 0.95, width: 2 },
		smooth: true,
	},
	display: {
		markers: 'none',
		showBorder: true,
		showInnerRing: true,
		showCenterRing: false,
		borderWidth: 8,
	},
	customColors: {
		backgroundGradient: {
			type: 'radial',
			start: '#d0efff',
			end: '#5fa8d3',
		},
		border: '#1b4965',
		hands: {
			hour: '#1b4965',
			minute: '#2c6e8f',
			second: '#ff006e',
		},
		center: {
			dot: '#ff006e',
			ring: '#1b4965',
		},
		innerRing: '#62b6cb',
	},
};

const modernTwilight: AnalogClockConfig = {
	theme: 'custom',
	hands: {
		style: 'fade',
		hour: { length: 0.5, width: 10 },
		minute: { length: 0.76, width: 8 },
		second: { length: 0.88, width: 2 },
	},
	display: { markers: 'lines', hourMarkerWidth: 1.5, minuteMarkerWidth: 0, showCenterRing: true },
	customColors: {
		backgroundGradient: { type: 'linear', start: '#312e81', end: '#db2777', angle: 200 },
		hands: { hour: '#ffffff', minute: '#ffffff', second: '#fde68a' },
		markers: { hour: 'rgba(255,255,255,0.45)' },
		center: { dot: '#312e81', ring: '#ffffff' },
	},
};

const modernDarkBrutalist: AnalogClockConfig = {
	theme: 'custom',
	hands: {
		hour: { length: 0.55, width: 7 },
		minute: { length: 0.65, width: 7 },
		second: { length: 0.8, width: 5 },
		smooth: true,
	},
	display: {
		markers: 'lines',
		hourMarkerWidth: 5,
		minuteMarkerWidth: 0,
		showBorder: false,
		showInnerRing: false,
		showCenterRing: false,
		borderWidth: 10,
	},
	customColors: {
		backgroundGradient: {
			type: 'radial',
			start: '#404040',
			end: '#0a0a0a',
		},
		border: '#fbbf24',
		hands: {
			hour: '#ffffff',
			minute: '#ffffff',
			second: '#fbbf24',
		},
		markers: {
			hour: '#ffffff',
			minute: '#606060',
		},
		center: {
			dot: '#fbbf24',
			ring: '#ffffff',
		},
		innerRing: '#c1bebeff',
		label: '#080805ff',
	},
};

const modernMatrix: AnalogClockConfig = {
	theme: 'custom',
	hands: {
		hour: { length: 0.55, width: 7 },
		minute: { length: 0.65, width: 7 },
		second: { length: 0.8, width: 5 },
		smooth: true,
	},
	display: {
		markers: 'lines',
		showInnerRing: true,
		showCenterRing: false,
		hourMarkerWidth: 5,
		minuteMarkerWidth: 2,
	},
	customColors: {
		backgroundGradient: {
			type: 'radial',
			start: '#003300',
			end: '#000000',
		},
		border: '#00ff41',
		hands: {
			hour: '#00ff41',
			minute: '#00ff41',
			second: '#39ff14',
		},
		markers: {
			hour: '#00ff41',
			minute: '#009933',
		},
		center: {
			dot: '#39ff14',
			ring: '#00ff41',
		},
		innerRing: '#00ff41',
	},
};

// ========== NEW MODERN (4) ==========
const nmSunsetGlass: AnalogClockConfig = {
	theme: 'custom',
	hands: {
		style: 'glass',
		hour: { length: 0.48, width: 9 },
		minute: { length: 0.7, width: 8 },
		second: { length: 0.86, width: 3 },
		smooth: true,
	},
	display: { markers: 'dots', hourMarkerWidth: 4, minuteMarkerWidth: 0 },
	customColors: {
		backgroundGradient: { type: 'linear', start: '#e94e3d', end: '#f08442', angle: 135 },
		hands: { hour: '#ffffff', minute: '#ffffff', second: '#ffffff' },
		markers: { hour: '#ffffff' },
		center: { dot: '#ffffff' },
	},
};

const nmPastelRings: AnalogClockConfig = {
	theme: 'custom',
	hands: {
		style: 'arc',
		hour: { length: 0.5, width: 9 },
		minute: { length: 0.68, width: 6 },
		second: { length: 0.86, width: 9 },
		smooth: true,
	},
	display: { markers: 'none' },
	customColors: {
		background: '#fff8ef',
		hands: { hour: '#d96060', minute: '#9ad0c2', second: '#b8a9e0' },
		markers: {},
		center: { dot: '#fff8ef' },
	},
};

const nmMiami: AnalogClockConfig = {
	theme: 'custom',
	hands: {
		style: 'neon',
		hour: { length: 0.5, width: 10 },
		minute: { length: 0.72, width: 9 },
		second: { length: 0.86, width: 4.5 },
		smooth: true,
	},
	display: { markers: 'dots', hourMarkerWidth: 2, minuteMarkerWidth: 0, showCenterRing: true },
	customColors: {
		backgroundGradient: { type: 'radial', start: '#231040', end: '#08040f' },
		hands: { hour: '#ff3cac', minute: '#2bd2ff', second: '#ffb347' },
		markers: { hour: 'rgba(255,255,255,0.35)', minute: 'rgba(255,255,255,0.12)' },
		center: { dot: '#08040f', ring: '#ffffff' },
	},
};

// ========== PASTEL (10) ==========
const pastelButter: AnalogClockConfig = {
	theme: 'custom',
	hands: {
		style: 'capsule',
		hour: { length: 0.48, width: 8 },
		minute: { length: 0.7, width: 6 },
		second: { length: 0.86, width: 2 },
		smooth: true,
	},
	display: { markers: 'lines', hourMarkerWidth: 4, minuteMarkerWidth: 1 },
	customColors: {
		background: '#fff3b0',
		hands: { hour: '#335c67', minute: '#335c67', second: '#e09f3e' },
		markers: { hour: '#335c67', minute: '#e8d98a' },
		center: { dot: '#e09f3e' },
	},
};

const pastelBlush: AnalogClockConfig = {
	theme: 'custom',
	hands: {
		style: 'capsule',
		hour: { length: 0.48, width: 6 },
		minute: { length: 0.7, width: 4 },
		second: { length: 0.86, width: 2 },
		smooth: true,
	},
	display: { markers: 'dots', hourMarkerWidth: 3, minuteMarkerWidth: 1 },
	customColors: {
		background: '#fde2e4',
		hands: { hour: '#6d6875', minute: '#6d6875', second: '#e5989b' },
		markers: { hour: '#e5989b', minute: '#f5c6cb' },
		center: { dot: '#e5989b' },
	},
};

const pastelAquaGlass: AnalogClockConfig = {
	theme: 'custom',
	hands: {
		style: 'glass',
		hour: { length: 0.48, width: 9 },
		minute: { length: 0.7, width: 8 },
		second: { length: 0.86, width: 3 },
		smooth: true,
	},
	display: { markers: 'dots', hourMarkerWidth: 3, minuteMarkerWidth: 0 },
	customColors: {
		backgroundGradient: { type: 'linear', start: '#a1ffce', end: '#faffd1', angle: 135 },
		hands: { hour: '#2d6a4f', minute: '#2d6a4f', second: '#2d6a4f' },
		markers: { hour: '#2d6a4f' },
		center: { dot: '#2d6a4f' },
	},
};

// ========== TIMEZONES (4) ==========
const timezoneNewYork: AnalogClockConfig = {
	theme: 'light',
	timezone: 'America/New_York',
	digitalDisplay: {
		enabled: true,
		format: '24h',
		showSeconds: true,
	},
};

const timezoneSydney: AnalogClockConfig = {
	theme: 'light',
	timezone: 'Australia/Sydney',
	hands: {
		smooth: true,
	},
	digitalDisplay: {
		enabled: true,
		format: '24h',
		showSeconds: true,
	},
};

const timezoneParis: AnalogClockConfig = {
	theme: 'light',
	timezone: 'Europe/Paris',
	digitalDisplay: {
		enabled: true,
		format: '24h',
		showSeconds: true,
	},
};

const timezoneCairo: AnalogClockConfig = {
	theme: 'light',
	timezone: 'Africa/Cairo',
	digitalDisplay: {
		enabled: true,
		format: '24h',
		showSeconds: true,
	},
};

// ========== HAND STYLES (14) ==========
const handsLeaf: AnalogClockConfig = {
	theme: 'custom',
	hands: {
		style: 'leaf',
		hour: { length: 0.55, width: 7 },
		minute: { length: 0.78, width: 6 },
		second: { length: 0.85, width: 3 },
		smooth: false,
	},
	display: { markers: 'dots', hourMarkerWidth: 3, minuteMarkerWidth: 0 },
	customColors: {
		backgroundGradient: { type: 'radial', start: '#f1f8e9', end: '#c5e1a5' },
		hands: { hour: '#33691e', minute: '#558b2f', second: '#bf360c' },
		markers: { hour: '#33691e', minute: '#7cb342' },
		center: { dot: '#33691e' },
	},
};

const handsLeafIvory: AnalogClockConfig = {
	theme: 'custom',
	hands: {
		style: 'leaf',
		hour: { length: 0.52, width: 7 },
		minute: { length: 0.76, width: 6 },
		second: { length: 0.85, width: 2 },
		smooth: false,
		secondMotion: 'glide',
	},
	display: {
		markers: 'lines',
		showBorder: true,
		borderWidth: 5,
		showInnerRing: true,
		hourMarkerWidth: 2,
		minuteMarkerWidth: 0.75,
	},
	customColors: {
		backgroundGradient: { type: 'radial', start: '#fdfbf4', end: '#ece6d3' },
		border: '#2f4a2b',
		hands: { hour: '#2f4a2b', minute: '#2f4a2b', second: '#b08d3c' },
		markers: { hour: '#2f4a2b', minute: '#9aa48c' },
		center: { dot: '#b08d3c' },
		innerRing: '#d6ceb4',
	},
};

const handsArrow: AnalogClockConfig = {
	theme: 'dark',
	hands: {
		style: 'arrow',
		hour: { length: 0.55, width: 8 },
		minute: { length: 0.72, width: 7 },
		second: { length: 0.85, width: 3 },
		smooth: false,
	},
	display: { markers: 'lines-numbers', numberWeight: 'bold' },
	customColors: {
		hands: { hour: '#ffb703', minute: '#ffb703', second: '#fb8500' },
		center: { dot: '#fb8500' },
	},
};

const handsPomme: AnalogClockConfig = {
	theme: 'custom',
	hands: {
		style: 'pomme',
		hour: { length: 0.55, width: 6 },
		minute: { length: 0.72, width: 5 },
		second: { length: 0.85, width: 3 },
		smooth: false,
	},
	display: { markers: 'numbers', numberStyle: 'roman', numberWeight: 'light', showBorder: true, borderWidth: 2 },
	customColors: {
		background: '#fdfbf7',
		border: '#b08d57',
		hands: { hour: '#1d3a8a', minute: '#1d3a8a', second: '#1d3a8a' },
		markers: { numbers: '#2f2f2f' },
		center: { dot: '#1d3a8a' },
	},
};

const handsDiverPolar: AnalogClockConfig = {
	theme: 'custom',
	hands: {
		style: 'diver',
		hour: { length: 0.55, width: 8 },
		minute: { length: 0.8, width: 7 },
		second: { length: 0.85, width: 3 },
		smooth: false,
	},
	display: { markers: 'dots', hourMarkerWidth: 5, minuteMarkerWidth: 1, showBorder: true, borderWidth: 6 },
	customColors: {
		background: '#f4f4f2',
		border: '#2b2b2b',
		hands: { hour: '#1a1a1a', minute: '#1a1a1a', second: '#ff5a1f', lume: '#bfeee0' },
		markers: { hour: '#1a1a1a', minute: '#9a9a9a' },
		center: { dot: '#1a1a1a' },
	},
};

const handsCompass: AnalogClockConfig = {
	theme: 'custom',
	hands: {
		style: 'compass',
		hour: { length: 0.55, width: 8 },
		minute: { length: 0.72, width: 7 },
		second: { length: 0.85, width: 3 },
		smooth: false,
	},
	display: { markers: 'lines-numbers', numberWeight: 'bold', showInnerRing: true },
	customColors: {
		background: '#f0ead6',
		hands: { hour: '#b23a48', minute: '#1d3557', second: '#1d3557' },
		markers: { hour: '#1d3557', minute: '#8d99ae', numbers: '#b23a48' },
		center: { dot: '#1d3557' },
		innerRing: '#8d99ae',
	},
};

const handsDauphine: AnalogClockConfig = {
	theme: 'custom',
	hands: {
		style: 'dauphine',
		hour: { length: 0.58, width: 8 },
		minute: { length: 0.85, width: 7 },
		second: { length: 0.88, width: 2 },
		smooth: false,
	},
	display: { markers: 'lines', hourMarkerWidth: 4, minuteMarkerWidth: 1, showBorder: true, borderWidth: 3 },
	customColors: {
		backgroundGradient: { type: 'linear', start: '#e9e4d8', end: '#cfc6b2', angle: 160 },
		border: '#8f8670',
		hands: { hour: '#7d6d49', minute: '#7d6d49', second: '#2f2a22' },
		markers: { hour: '#6e6247', minute: '#a69c86' },
		center: { dot: '#2f2a22' },
	},
};

const handsArc: AnalogClockConfig = {
	theme: 'custom',
	hands: {
		style: 'arc',
		hour: { length: 0.5, width: 8 },
		minute: { length: 0.7, width: 5 },
		second: { length: 0.88, width: 6 },
	},
	display: { markers: 'none' },
	customColors: {
		background: '#0b0b0f',
		hands: { hour: '#fa114f', minute: '#a6ff00', second: '#00d8ff' },
		center: { dot: '#0b0b0f' },
	},
};

const softOceanBreeze: AnalogClockConfig = {
	theme: 'custom',
	hands: {
		style: 'capsule',
		hour: { length: 0.5, width: 6 },
		minute: { length: 0.74, width: 4.5 },
		second: { length: 0.86, width: 2 },
	},
	display: { markers: 'lines', hourMarkerWidth: 2.5, minuteMarkerWidth: 0 },
	customColors: {
		backgroundGradient: { type: 'linear', start: '#e0f7fa', end: '#80cbe0', angle: 0 },
		hands: { hour: '#1c6e8c', minute: '#1c6e8c', second: '#ff8a65' },
		markers: { hour: 'rgba(255,255,255,0.85)' },
		center: { dot: '#ff8a65' },
	},
};

const softBubblegum: AnalogClockConfig = {
	theme: 'custom',
	hands: {
		style: 'segment',
		hour: { length: 0.5, width: 4 },
		minute: { length: 0.74, width: 3.5 },
		second: { length: 0.86, width: 2 },
	},
	display: { markers: 'dots', hourMarkerWidth: 2.5, minuteMarkerWidth: 0 },
	customColors: {
		background: '#fff4fa',
		hands: { hour: '#ec4899', minute: '#60a5fa', second: '#a78bfa' },
		markers: { hour: '#f9c4dd' },
		center: { dot: '#ec4899' },
	},
};

const classicNavyDress: AnalogClockConfig = {
	theme: 'custom',
	hands: {
		style: 'dauphine',
		hour: { length: 0.5, width: 5 },
		minute: { length: 0.76, width: 4.5 },
		second: { length: 0.86, width: 1.2 },
		smooth: false,
		secondMotion: 'glide',
	},
	display: { markers: 'lines', hourMarkerWidth: 2.5, minuteMarkerWidth: 0.5, showBorder: true, borderWidth: 3 },
	customColors: {
		backgroundGradient: { type: 'radial', start: '#2b4a80', end: '#0e1d3a' },
		border: '#c9ced6',
		hands: { hour: '#e7eaef', minute: '#e7eaef', second: '#e7eaef' },
		markers: { hour: '#e7eaef', minute: 'rgba(231,234,239,0.45)' },
		center: { dot: '#e7eaef' },
	},
};

const modernInk: AnalogClockConfig = {
	theme: 'custom',
	hands: {
		style: 'fade',
		hour: { length: 0.52, width: 10 },
		minute: { length: 0.8, width: 8 },
		second: { length: 0.88, width: 2 },
	},
	display: { markers: 'lines', hourMarkerWidth: 2, minuteMarkerWidth: 0.6 },
	digitalDisplay: { enabled: true, format: '24h', showDate: true, color: '#71717a' },
	customColors: {
		background: '#f4f4f5',
		hands: { hour: '#18181b', minute: '#18181b', second: '#ff5a1f' },
		markers: { hour: '#18181b', minute: 'rgba(24,24,27,0.2)' },
		center: { dot: '#ff5a1f' },
	},
};

export const CLOCK_PRESETS = {
	// Themes
	lightTheme: lightTheme,
	darkTheme: darkTheme,
	customTheme: customTheme,

	// Classic
	minimalSwiss: minimalSwiss,
	vintageRailway: vintageRailway,
	minimalZen: minimalZen,
	elegantDiamond: elegantDiamond,
	classicEmerald: classicEmerald,
	classicBlackWhite: classicBlackWhite,
	vintageEnamel: vintageEnamel,
	pastelButter: pastelButter,
	pastelBlush: pastelBlush,
	pastelAquaGlass: pastelAquaGlass,
	nmSunsetGlass: nmSunsetGlass,
	nmPastelRings: nmPastelRings,
	nmMiami: nmMiami,
	blueWedgwood: blueWedgwood,
	pinkBallet: pinkBallet,

	// Modern
	modernAuroraBorealis: modernAuroraBorealis,
	modernIcebergBlue: modernIcebergBlue,
	modernTwilight: modernTwilight,
	modernDarkBrutalist: modernDarkBrutalist,
	modernMatrix: modernMatrix,

	// Timezones
	timezoneNewYork: timezoneNewYork,
	timezoneSydney: timezoneSydney,
	timezoneParis: timezoneParis,
	timezoneCairo: timezoneCairo,

	// Hand styles
	handsLeaf: handsLeaf,
	handsLeafIvory: handsLeafIvory,
	handsArrow: handsArrow,
	handsPomme: handsPomme,
	handsDiverPolar: handsDiverPolar,
	handsCompass: handsCompass,
	handsDauphine: handsDauphine,
	handsArc: handsArc,

	softOceanBreeze: softOceanBreeze,
	softBubblegum: softBubblegum,
	classicNavyDress: classicNavyDress,
	modernInk: modernInk,
} as const;

export type PresetKey = keyof typeof CLOCK_PRESETS;
