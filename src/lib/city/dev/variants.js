import { DOORS, PAL } from '$lib/city/look.js';
import { STYLE } from '$lib/city/build/places.js';

// The styling pass, one building at a time, tried in Storybook before the city: each entry here
// is a place's style as its story "Entity - Style" shows it (stories/lib/city/build/
// places.stories.js), beside the place's "Entity - Current" story, as the city builds it. The
// city never reads this file. style names the look being tried; colors holds the colors
// build/places.js takes in an entry's style (STYLE there, DOORS in look.js, and for a two-flat
// the trim, base and roof of build/kit.js), and color, the walls, from places.json.
//
// To work on one: change its values here, or turn Storybook's controls and copy the values back.
// When a variant is approved, its values go to the city (color into the place's places.json
// entry, the rest as its style there, or into STYLE and DOORS when every place should change) and
// the entry here goes.
const VARIANTS = {
	home: {
		style: 'Variant',
		colors: {
			color: '#a9604f',
			trim: PAL.trim,
			base: '#d9d2c4',
			roof: '#4c4852',
			door: DOORS.home,
			surround: STYLE.surround,
			transom: STYLE.transom,
			sconce: STYLE.sconce,
			knob: STYLE.knob,
			plate: STYLE.plate,
			plateDark: STYLE.plateDark,
			doorLight: STYLE.doorLight
		}
	}
};

export { VARIANTS };
