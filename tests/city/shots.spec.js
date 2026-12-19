import { test, expect } from './city.js';

// Pictures for a person to look at: the overview, a building preview, its door and its room.

test('overview, preview, door and room', async ({ city }) => {
	await city.shot('overview');

	await city.point('library');
	await city.shot('preview', 2500);

	await city.enter('library');
	await city.shot('door', 2900);
	await city.shot('room', 6000);
	await expect(city.room).toHaveJSProperty('hidden', false);
});
