import { test, expect } from './city.js';

// Prints the renderer's per-frame counts in the overview and in a room. Frame time under software
// WebGL is only good for comparing runs on the same machine.

test('renderer counts in the overview and in a room', async ({ city, page, hasTouch }) => {
	const report = async (where) => {
		await page.waitForTimeout(4000);
		const perf = await page.evaluate(() => ({
			...window.__city.perf(),
			merged: window.__city.merged
		}));
		console.log(`perf ${city.view} ${where} ${JSON.stringify(perf)}`);
	};

	await report('overview');

	// On touch a tap enters a place only once it is centered and previewing.
	if (hasTouch) {
		await city.point('library');
		await page.waitForTimeout(2500);
	}
	await city.enter('library');
	await expect(city.room).toHaveJSProperty('hidden', false, { timeout: 90000 });
	await report('room');
});
