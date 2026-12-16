/** Design rules shown in the docs and in llms.txt */
export const DESIGN_GUIDE: { title: string; text: string }[] = [
	{
		title: 'Start from a design',
		text: 'Pick the closest ready-made design and change one thing at a time. The designs are already balanced.',
	},
	{
		title: 'Choose a mood, then a dial',
		text: 'Light and calm: cream, ivory, pale grey, pastel. Dark and premium: navy, charcoal, deep radial gradients. Playful: one flat saturated color.',
	},
	{
		title: 'One accent color',
		text: 'Hour hand, minute hand and hour markers share one color. Spend the accent on the second hand and center dot.',
	},
	{
		title: 'Strong hands, soft markers',
		text: 'Hands need strong contrast with the dial. Make minute markers quieter with transparency, e.g. rgba(0,0,0,0.25), or hide them (minuteMarkerWidth: 0).',
	},
	{
		title: 'Clear hierarchy',
		text: 'Hour hand shorter and wider than the minute hand (about 0.5 / 0.76 length, 7 / 6 width). Keep the second hand thin (1–2 px) unless the style needs more.',
	},
	{
		title: 'Numerals need room',
		text: "With 'numbers' or '*-numbers' keep the minute hand at 0.72 or less so it never covers them. Roman for classic dials, light weight for modern ones, none for neon, arc and minimal designs.",
	},
	{
		title: 'Gradients with intent',
		text: 'Radial (lighter center, darker edge) adds depth. Linear at 135–200° gives a modern color wash. Keep both stops in the same color family.',
	},
	{ title: 'Small clocks, less detail', text: "Below 150 px use 'dots' or 'none' and skip numerals." },
];
