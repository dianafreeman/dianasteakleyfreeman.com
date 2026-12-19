import { defineConfig } from '@playwright/test';
import { existsSync } from 'node:fs';

// The city checks (tests/city) drive a headless Chromium with software WebGL (SwiftShader), which
// renders correctly but at about one frame a second. So the checks run one at a time, with long
// timeouts, and wait on page state rather than rely on real time.

const PORT = 4175;

// CITY_CHROMIUM points at a Chromium to use. Otherwise an already-downloaded headless shell is
// used if there is one, and failing that Playwright's own (npx playwright install chromium).
const cached =
	process.env.HOME +
	'/Library/Caches/ms-playwright/chromium_headless_shell-1254/chrome-headless-shell-mac-arm64/chrome-headless-shell';
const executablePath = process.env.CITY_CHROMIUM || (existsSync(cached) ? cached : undefined);

export default defineConfig({
	testDir: 'tests/city',
	outputDir: 'tests/city/out/run',
	reporter: 'list',
	workers: 1,
	fullyParallel: false,
	timeout: 5 * 60 * 1000,
	expect: { timeout: 60 * 1000 },
	use: {
		baseURL: process.env.CITY_URL || `http://localhost:${PORT}/`,
		// A click or tap on something that is not there fails in 30 seconds, not at the test timeout.
		actionTimeout: 30 * 1000,
		launchOptions: {
			executablePath,
			args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']
		}
	},
	projects: [
		{ name: 'desktop', use: { viewport: { width: 1400, height: 860 } } },
		{
			name: 'phone',
			use: {
				viewport: { width: 390, height: 844 },
				hasTouch: true,
				isMobile: true,
				deviceScaleFactor: 2
			}
		}
	],
	// Serves the production build (yarn build first) unless CITY_URL points somewhere else. A server
	// left on the port would serve an older build's file list, so one already there fails the run.
	webServer: process.env.CITY_URL
		? undefined
		: {
				command: `npx vite preview --port ${PORT} --strictPort`,
				url: `http://localhost:${PORT}/`,
				reuseExistingServer: false
			}
});
