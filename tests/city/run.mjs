import { VIEWS, launch, open, place, serve } from './lib.mjs';

// The city checks: node tests/city/run.mjs [shots] [offer] [rides] [still] [perf] (all when none
// named).
// Screenshots land in tests/city/out for a person to look at; the rest pass or fail.

const want = process.argv.slice(2);
const on = (name) => !want.length || want.includes(name);
const fails = [];
const check = (ok, what) => {
	console.log(`${ok ? 'ok  ' : 'FAIL'} ${what}`);
	if (!ok) fails.push(what);
};

const stop = await serve();
const browser = await launch();

for (const view of VIEWS) {
	// Overview, building preview, door and room, for looking at.
	if (on('shots')) {
		const { ctx, page, errors, shot } = await open(browser, view);
		await shot('overview');
		const item = place(page, 'library');
		if (view.touch) {
			await item.scrollIntoViewIfNeeded();
			await shot('preview', 2500);
			await item.tap();
		} else {
			await item.hover();
			await shot('preview', 2500);
			await item.click();
		}
		await shot('door', 2900);
		await shot('room', 6000);
		check(
			(await page.evaluate(() => !document.getElementById('r-room').hidden)) === true,
			`${view.name}: entered the Library`
		);
		check(!errors.length, `${view.name}: shots without page errors ${errors.join(' | ')}`);
		await ctx.close();
	}

	// The ride offer appears on the fifth move between places, and not before.
	if (on('offer')) {
		const { ctx, page, errors, shot } = await open(browser, view);
		const asked = () => page.evaluate(() => !!document.getElementById('ride-ask')?.open);
		const hops = () => page.evaluate(() => (window.__hops || []).join(' '));
		const home = place(page, 'home');
		if (view.touch) await home.scrollIntoViewIfNeeded();
		else await home.hover();
		await page.waitForTimeout(1800);
		// home → City Hall → home → Theatre → City Hall → Library
		const keys = ['ArrowRight', 'ArrowLeft', 'ArrowUp', 'ArrowDown', 'ArrowRight'];
		for (const [i, key] of keys.entries()) {
			if (view.touch) await page.locator(`#hop [data-key=${key}]`).tap();
			else await page.keyboard.press(key);
			if (i === 0 && !view.touch) await page.mouse.move(900, 300);
			if (i < 4) {
				await page.waitForTimeout(2600);
				if (i === 3) check(!(await asked()), `${view.name}: no offer after four moves`);
			}
		}
		await page.waitForTimeout(2800);
		check(
			(await hops()) === 'services home hall services library',
			`${view.name}: five moves counted (${await hops()})`
		);
		check(await asked(), `${view.name}: offer on the fifth move`);
		await shot('offer');
		check(!errors.length, `${view.name}: offer without page errors ${errors.join(' | ')}`);
		await ctx.close();
	}

	// A train ride and a car drive, stepped by hand through window.__city (see dev/probe.js).
	if (on('rides')) {
		for (const what of ['train', 'car']) {
			const { ctx, page, errors, shot } = await open(browser, view);
			await page.evaluate(
				(w) => window.__city.ride[w === 'train' ? 'startTrain' : 'startDrive']('home'),
				what
			);
			await page.waitForFunction(() => !document.getElementById('ride-hud').hidden, null, {
				timeout: 30000
			});
			await shot(`${what}-board`, 2500);
			if (what === 'train') {
				await page.evaluate(() => (window.__city.ride.rideState().wait = 0));
				await page.waitForFunction(() => window.__city.ride.rideState().state === 'run');
				await page.evaluate(() => {
					const c = window.__city.ride.rideState(),
						lead = window.__city.traffic.train[0];
					lead.t += (c.target - lead.t) * 0.45;
					c.v = 2.4;
					c.snap = true;
				});
				await shot('train-run', 2500);
				await page.evaluate(() => (window.__city.traffic.train[0].t += 60));
				await page.waitForFunction(() => !document.getElementById('ride-stop').hidden, null, {
					timeout: 60000
				});
				check(true, `${view.name}: train arrived at the next stop`);
				await page.evaluate(() => (window.__city.ride.rideState().snap = true));
				await shot('train-arrive', 2500);
				await page.click('#rs-off');
			} else {
				const drive = (held, secs) =>
					page.evaluate(
						([held, secs]) => {
							const c = window.__city.ride.rideState(),
								keys = window.__city.ride.keys;
							for (const k of Object.keys(keys)) keys[k] = held.includes(k);
							for (let i = 0; i < secs / 0.02; i++) c.step(0.02);
							for (const k of Object.keys(keys)) keys[k] = false;
						},
						[held, secs]
					);
				const at = () =>
					page.evaluate(() => {
						const c = window.__city.ride.rideState();
						return [c.P.x, c.P.z];
					});
				const a = await at();
				await drive(['gas'], 1.2);
				await shot('car-drive', 2500);
				await drive(['gas', 'left'], 0.9);
				await drive(['gas'], 2.5);
				const b = await at();
				check(Math.hypot(b[0] - a[0], b[1] - a[1]) > 1, `${view.name}: car moved`);
				await shot('car-turned', 2500);
				await page.click('#rh-exit');
			}
			await page.waitForFunction(() => document.getElementById('ride-hud').hidden, null, {
				timeout: 60000
			});
			check(!errors.length, `${view.name}: ${what} without page errors ${errors.join(' | ')}`);
			await ctx.close();
		}
	}

	// With reduced motion the scene is drawn only when something in it changes: at rest about once a
	// second, and again as soon as a place is pointed at.
	if (on('still')) {
		const { ctx, page, errors, shot } = await open(browser, view, { reduce: true });
		const counts = () => page.evaluate(() => window.__city.counts());
		await page.waitForTimeout(3000);
		const a = await counts();
		await page.waitForTimeout(3000);
		const b = await counts();
		const draws = b.draws - a.draws,
			frames = b.frames - a.frames;
		check(
			draws <= 4 && frames > draws + 5,
			`${view.name}: at rest, ${draws} draws in ${frames} frames`
		);
		const item = place(page, 'library');
		if (view.touch) await item.scrollIntoViewIfNeeded();
		else await item.hover();
		await shot('still-preview', 2500);
		check((await counts()).draws > b.draws, `${view.name}: drew again when a place was pointed at`);
		check(!errors.length, `${view.name}: reduced motion without page errors ${errors.join(' | ')}`);
		await ctx.close();
	}

	// Renderer counts in the overview and in a room. Frame time under software WebGL is only
	// good for comparing runs on the same machine.
	if (on('perf')) {
		const { ctx, page } = await open(browser, view);
		const perf = async () => {
			await page.waitForTimeout(4000);
			return JSON.stringify(
				await page.evaluate(() => ({ ...window.__city.perf(), merged: window.__city.merged }))
			);
		};
		console.log(`perf ${view.name} overview ${await perf()}`);
		const item = place(page, 'library');
		if (view.touch) {
			await item.scrollIntoViewIfNeeded();
			await page.waitForTimeout(2500);
			await item.tap();
		} else await item.click();
		await page.waitForFunction(() => !document.getElementById('r-room').hidden, null, {
			timeout: 90000
		});
		console.log(`perf ${view.name} room ${await perf()}`);
		await ctx.close();
	}
}

await browser.close();
stop();
console.log(fails.length ? `\n${fails.length} failed` : '\nall passed');
process.exit(fails.length ? 1 : 0);
