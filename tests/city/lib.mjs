import { chromium } from 'playwright';
import { existsSync, mkdirSync } from 'node:fs';
import { spawn } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

// Shared setup for the city checks. They drive a headless Chromium with software WebGL
// (SwiftShader), which renders correctly but at about one frame a second, so the checks wait on
// page state and step the rides by hand rather than rely on real time.

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
export const OUT = path.join(ROOT, 'tests/city/out');
export const PORT = 4175;
export const URL = process.env.CITY_URL || `http://localhost:${PORT}/`;

export const VIEWS = [
	{ name: 'desktop', viewport: { width: 1400, height: 860 }, touch: false },
	{ name: 'phone', viewport: { width: 390, height: 844 }, touch: true, deviceScaleFactor: 2 }
];

// CITY_CHROMIUM points at a Chromium to use. Otherwise an already-downloaded headless shell is
// used if there is one, and failing that Playwright's own (npx playwright install chromium).
const cached =
	process.env.HOME +
	'/Library/Caches/ms-playwright/chromium_headless_shell-1254/chrome-headless-shell-mac-arm64/chrome-headless-shell';
const executablePath = process.env.CITY_CHROMIUM || (existsSync(cached) ? cached : undefined);

export const launch = () =>
	chromium.launch({
		executablePath,
		args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']
	});

// Serves the production build (yarn build first) unless CITY_URL points somewhere else.
export const serve = async () => {
	if (process.env.CITY_URL) return () => {};
	// A server left on the port would serve an older build's file list.
	if (
		await fetch(URL).then(
			() => true,
			() => false
		)
	)
		throw new Error(`port ${PORT} is already serving; stop that server first`);
	// Its own process group, so stopping it also stops the vite process npx starts.
	const child = spawn('npx', ['vite', 'preview', '--port', String(PORT), '--strictPort'], {
		cwd: ROOT,
		stdio: 'ignore',
		detached: true
	});
	const stop = () => process.kill(-child.pid);
	for (let i = 0; i < 60; i++) {
		try {
			if ((await fetch(URL)).ok) return stop;
		} catch {
			// Not up yet.
		}
		await new Promise((r) => setTimeout(r, 500));
	}
	stop();
	throw new Error('preview server did not start');
};

// Opens the city past its intro, with analytics blocked, and collects page errors. reduce opens it
// as for a visitor who asked for reduced motion.
export const open = async (browser, view, { perf = true, reduce = false } = {}) => {
	const ctx = await browser.newContext({
		reducedMotion: reduce ? 'reduce' : 'no-preference',
		viewport: view.viewport,
		hasTouch: view.touch,
		isMobile: view.touch,
		deviceScaleFactor: view.deviceScaleFactor || 1
	});
	await ctx.route(/google-analytics\.com|googletagmanager\.com/, (r) => r.abort());
	await ctx.addInitScript(() => {
		localStorage.setItem('dsf-welcomed', '1');
		document.addEventListener('city:hop', (e) => (window.__hops ||= []).push(e.detail.to));
	});
	const page = await ctx.newPage();
	const errors = [];
	page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`));
	page.on('console', (m) => {
		const t = m.text();
		if (m.type() === 'error' && !/ERR_FAILED|ERR_BLOCKED|net::/.test(t))
			errors.push(`console: ${t}`);
	});
	await page.goto(URL + (perf ? '?perf' : ''), { timeout: 90000 });
	await page.waitForSelector('#r-places .r-item', { state: 'attached', timeout: 90000 });
	await page.waitForFunction(() => !document.getElementById('boot'), null, { timeout: 60000 });
	await page.waitForFunction(() => !document.body.classList.contains('intro-on'), null, {
		timeout: 120000
	});
	if (perf) await page.waitForFunction(() => window.__city, null, { timeout: 60000 });
	await page.waitForTimeout(1500);
	mkdirSync(OUT, { recursive: true });
	const shot = async (name, wait = 0) => {
		if (wait) await page.waitForTimeout(wait);
		await page.screenshot({ path: path.join(OUT, `${view.name}-${name}.png`) });
	};
	return { ctx, page, errors, shot };
};

export const place = (page, id) => page.locator(`#r-places .r-item[data-id=${id}]`);
