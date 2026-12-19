import { test, expect } from './city.js';

// The ride offer appears on the fifth move between places, and not before.

// home → City Hall → home → City Hall → Library → Community Center. Which way a neighbor lies
// depends on the view each place is seen from: City Hall is to the right from home, and home is
// ahead from City Hall.
const MOVES = ['ArrowRight', 'ArrowUp', 'ArrowRight', 'ArrowDown', 'ArrowUp'];
const SETTLE = 2600;

test('the ride offer appears on the fifth move', async ({ city, page, hasTouch }) => {
	const offered = () => page.evaluate(() => !!document.getElementById('ride-ask')?.open);

	await city.point('home');
	await page.waitForTimeout(1800);

	const [first, ...next] = MOVES.slice(0, 4);
	await city.move(first);
	if (!hasTouch) await page.mouse.move(900, 300);
	await page.waitForTimeout(SETTLE);
	for (const key of next) {
		await city.move(key);
		await page.waitForTimeout(SETTLE);
	}
	expect(await offered(), 'no offer after four moves').toBe(false);

	await city.move(MOVES[4]);
	await page.waitForTimeout(2800);
	expect(await city.hops()).toEqual(['services', 'home', 'services', 'library', 'community']);
	expect(await offered(), 'offer on the fifth move').toBe(true);
	await city.shot('offer');
});
