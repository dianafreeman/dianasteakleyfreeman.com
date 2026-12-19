import { test as base, expect } from '@playwright/test';
import path from 'node:path';

// The city fixture: opens the city past its intro, with analytics blocked, and hands the check a
// few ways to act on it that work with a mouse and with touch. After the check it fails the test
// if the page logged any errors.

export { expect };

export const test = base.extend({
	city: async ({ page, context, hasTouch }, use, testInfo) => {
		const view = testInfo.project.name;
		const out = path.join(testInfo.project.testDir, 'out');

		const errors = [];
		page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`));
		page.on('console', (m) => {
			const t = m.text();
			if (m.type() === 'error' && !/ERR_FAILED|ERR_BLOCKED|net::/.test(t))
				errors.push(`console: ${t}`);
		});

		await context.route(/google-analytics\.com|googletagmanager\.com/, (r) => r.abort());
		await context.addInitScript(() => {
			localStorage.setItem('dsf-welcomed', '1');
			document.addEventListener('city:hop', (e) => (window.__hops ||= []).push(e.detail.to));
		});

		// The city boots after hydration: the rail fills, the boot cover goes, the rail slides in,
		// and ?perf exposes window.__city.
		await page.goto('/?perf', { timeout: 90000 });
		await page.locator('#r-places .r-item').first().waitFor({ state: 'attached', timeout: 90000 });
		await expect(page.locator('#boot')).toHaveCount(0);
		await expect(page.locator('.rail.away')).toHaveCount(0, { timeout: 120000 });
		await page.waitForFunction(() => window.__city);
		await page.waitForTimeout(1500);

		const place = (id) => page.locator(`#r-places .r-item[data-id=${id}]`);

		await use({
			// 'desktop' or 'phone'.
			view,
			room: page.locator('#r-room'),
			hud: page.locator('#ride-hud'),

			// Points at a place in the rail, which previews its building. On touch, scrolling the
			// place to the center does the same.
			point: (id) => (hasTouch ? place(id).scrollIntoViewIfNeeded() : place(id).hover()),

			// Goes into a place.
			enter: (id) => (hasTouch ? place(id).tap() : place(id).click()),

			// Moves to the neighboring place in the direction of an arrow key.
			move: (key) =>
				hasTouch ? page.locator(`#hop [data-key=${key}]`).tap() : page.keyboard.press(key),

			// The places moved to so far, in order.
			hops: () => page.evaluate(() => window.__hops || []),

			// Screenshots the page into tests/city/out, after an optional wait in milliseconds.
			shot: async (name, wait = 0) => {
				if (wait) await page.waitForTimeout(wait);
				await page.screenshot({ path: path.join(out, `${view}-${name}.png`) });
			}
		});

		expect(errors, 'page errors').toEqual([]);
	}
});
