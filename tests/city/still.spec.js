import { test, expect } from './city.js';

// With reduced motion the scene is drawn only when something in it changes: at rest about once a
// second, and again as soon as a place is pointed at.

test.use({ contextOptions: { reducedMotion: 'reduce' } });

test('reduced motion draws only when something changes', async ({ city, page }) => {
	const counts = () => page.evaluate(() => window.__city.counts());

	await page.waitForTimeout(3000);
	const before = await counts();
	await page.waitForTimeout(3000);
	const after = await counts();
	const draws = after.draws - before.draws,
		frames = after.frames - before.frames;
	expect(draws, `at rest, ${draws} draws in ${frames} frames`).toBeLessThanOrEqual(4);
	expect(frames, `at rest, ${draws} draws in ${frames} frames`).toBeGreaterThan(draws + 5);

	await city.point('library');
	await city.shot('still-preview', 2500);
	expect((await counts()).draws, 'drew again when a place was pointed at').toBeGreaterThan(
		after.draws
	);
});
