#!/usr/bin/env bash
# Checks that the built library works in a fresh Angular app of a given major version,
# including server-side rendering (prerender).
#
# Usage: npm run build && scripts/compat-check.sh <angular-major>
# Example: scripts/compat-check.sh 17
#
# The app is created in a temporary directory, so the repository is not touched.
set -euo pipefail

MAJOR="${1:?Usage: scripts/compat-check.sh <angular-major>}"
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
WORK="$(mktemp -d)"
trap 'rm -rf "$WORK"' EXIT

[ -f "$ROOT/dist/ngx-analog-clock/package.json" ] || { echo "Build the library first: npm run build"; exit 1; }

echo "Packing library..."
TARBALL="$(cd "$WORK" && npm pack "$ROOT/dist/ngx-analog-clock" --silent | tail -1)"

echo "Creating Angular $MAJOR app with SSR..."
cd "$WORK"
npx -y "@angular/cli@$MAJOR" new app --minimal --skip-git --style=css --routing=false --ssr --defaults > new.log 2>&1 \
	|| { cat new.log; exit 1; }
cd app
npm install "$WORK/$TARBALL" > install.log 2>&1 || { cat install.log; exit 1; }

# Newer Angular patch releases require the server entry to pass its BootstrapContext to
# bootstrapApplication, but some CLI templates (seen with CLI 20.3) still generate the old form.
# Such an app fails to prerender with NG0401 even without the library, so the entry is updated.
if [ -f src/main.server.ts ] && ! grep -q 'BootstrapContext' src/main.server.ts \
	&& grep -rqs 'BootstrapContext' node_modules/@angular/platform-browser --include='*.d.ts'; then
	node -e "
		const fs = require('fs');
		const file = 'src/main.server.ts';
		const source = fs.readFileSync(file, 'utf8')
			.replace('import { bootstrapApplication }', 'import { bootstrapApplication, BootstrapContext }')
			.replace(/\(\) => bootstrapApplication\((\w+), config\)/, '(context: BootstrapContext) => bootstrapApplication(\$1, config, context)');
		fs.writeFileSync(file, source);
	"
	grep -q 'config, context' src/main.server.ts || { echo "FAIL: could not add BootstrapContext to src/main.server.ts"; exit 1; }
fi

# Angular 20+ names the root component app.ts / App, older versions app.component.ts / AppComponent
if [ -f src/app/app.ts ]; then FILE=src/app/app.ts; CLASS=App; else FILE=src/app/app.component.ts; CLASS=AppComponent; fi
rm -f src/app/app.html src/app/app.css src/app/app.component.html src/app/app.component.css
cat > "$FILE" <<EOF
import { Component } from '@angular/core';
import { AnalogClockComponent } from '@craftedcode-dev/ngx-analog-clock';

@Component({
	selector: 'app-root',
	standalone: true,
	imports: [AnalogClockComponent],
	template: \`
		<ngx-analog-clock id="c-default"></ngx-analog-clock>
		<ngx-analog-clock id="c-tick" [config]="{ hands: { smooth: false } }"></ngx-analog-clock>
		<ngx-analog-clock id="c-shaped" [config]="{ hands: { style: 'diver' }, display: { markers: 'dots-numbers' } }"></ngx-analog-clock>
		<ngx-analog-clock id="c-zone" [config]="{ timezone: 'Australia/Sydney', digitalDisplay: { enabled: true, showDate: true } }"></ngx-analog-clock>
		<ngx-analog-clock id="c-manual" [time]="manual" theme="dark" [size]="180"></ngx-analog-clock>
		<ngx-analog-clock id="c-neon" [config]="{ theme: 'custom', hands: { style: 'neon' }, customColors: { background: '#0b0b12' } }"></ngx-analog-clock>
		<ngx-analog-clock id="c-arc" [config]="{ hands: { style: 'arc' }, display: { markers: 'none' } }"></ngx-analog-clock>
	\`
})
export class $CLASS {
	manual = new Date(2024, 0, 15, 3, 0, 0);
}
EOF

echo "Building (includes prerender)..."
npx ng build > build.log 2>&1 || { cat build.log; exit 1; }

HTML="$(find dist -path '*browser*' -name index.html | head -1)"
[ -n "$HTML" ] || { echo "FAIL: no prerendered index.html"; exit 1; }

CLOCKS=$(grep -o 'class="analog-clock' "$HTML" | wc -l | tr -d ' ')
VERSION=$(node -p "require('@angular/core/package.json').version")
fail() { echo "FAIL (Angular $VERSION): $1"; exit 1; }

[ "$CLOCKS" = "7" ] || fail "expected 7 rendered clocks, found $CLOCKS"
grep -q 'aria-label="Current time: 3:00"' "$HTML" || fail "manual time not rendered"
grep -q 'shaped-hand' "$HTML" || fail "shaped hands not rendered"
grep -q 'hand-style-neon' "$HTML" || fail "neon hands not rendered"
grep -q 'feGaussianBlur' "$HTML" || fail "neon glow filters not rendered"
grep -q 'hand-style-arc' "$HTML" || fail "arc hands not rendered"
grep -q 'NaN' "$HTML" && fail "NaN in rendered output"

echo "OK: Angular $VERSION builds and prerenders the clock"
