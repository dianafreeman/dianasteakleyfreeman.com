import places from './places.json';
import districts from './districts.json';

const CONTENT = places;
const DISTRICTS = districts;

// Places open in stages; the ones not open yet stay dark and unlisted.
const STAGE = 'launch';
const ORDER = { launch: 0, talks: 1, later: 2 };
const active = (c) => ORDER[c.stage] <= ORDER[STAGE];

export { CONTENT, DISTRICTS, active };
