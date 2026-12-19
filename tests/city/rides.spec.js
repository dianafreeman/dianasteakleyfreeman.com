import { test, expect } from './city.js';

// A train ride and a car drive. Software WebGL is too slow to ride in real time, so both are
// stepped by hand through window.__city (see src/lib/city/dev/probe.js).

// snap makes the ride camera jump to its place instead of easing there, so a screenshot is not
// taken mid-catch-up.
const snapCamera = (page) => page.evaluate(() => (window.__city.ride.rideState().snap = true));

test('a train ride to the next stop', async ({ city, page }) => {
	await page.evaluate(() => window.__city.ride.startTrain('home'));
	await expect(city.hud).toHaveJSProperty('hidden', false);
	await city.shot('train-board', 2500);

	// Cut the wait at the platform short, then put the train nearly halfway to the next stop.
	await page.evaluate(() => (window.__city.ride.rideState().wait = 0));
	await page.waitForFunction(() => window.__city.ride.rideState().state === 'run');
	await page.evaluate(() => {
		const ride = window.__city.ride.rideState(),
			lead = window.__city.traffic.train[0];
		lead.t += (ride.target - lead.t) * 0.45;
		ride.v = 2.4;
		ride.snap = true;
	});
	await city.shot('train-run', 2500);

	// Push the train past the stop, so it arrives.
	await page.evaluate(() => (window.__city.traffic.train[0].t += 60));
	await expect(page.locator('#ride-stop')).toHaveJSProperty('hidden', false);
	await snapCamera(page);
	await city.shot('train-arrive', 2500);

	await page.click('#rs-off');
	await expect(city.hud).toHaveJSProperty('hidden', true);
});

test('a car drive', async ({ city, page }) => {
	// Holds the named controls down and steps the car through that many seconds.
	const drive = (held, secs) =>
		page.evaluate(
			([held, secs]) => {
				const ride = window.__city.ride.rideState(),
					keys = window.__city.ride.keys;
				for (const k of Object.keys(keys)) keys[k] = held.includes(k);
				for (let i = 0; i < secs / 0.02; i++) ride.step(0.02);
				for (const k of Object.keys(keys)) keys[k] = false;
			},
			[held, secs]
		);
	const position = () =>
		page.evaluate(() => {
			const { P } = window.__city.ride.rideState();
			return [P.x, P.z];
		});

	await page.evaluate(() => window.__city.ride.startDrive('home'));
	await expect(city.hud).toHaveJSProperty('hidden', false);
	await city.shot('car-board', 2500);

	const from = await position();
	await drive(['gas'], 1.2);
	await city.shot('car-drive', 2500);
	await drive(['gas', 'left'], 0.9);
	await drive(['gas'], 2.5);
	const to = await position();
	expect(Math.hypot(to[0] - from[0], to[1] - from[1]), 'distance driven').toBeGreaterThan(1);
	await city.shot('car-turned', 2500);

	// A drive has no exit button in the HUD: the pad's Back button stops it.
	await page.locator('#hop [data-key=Escape]').click();
	await expect(city.hud).toHaveJSProperty('hidden', true);
});
