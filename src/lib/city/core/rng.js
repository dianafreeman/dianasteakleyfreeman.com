// Seeded random numbers. Every module of the city draws from its own named stream
// (ctx.rng(name) in core/context.js), so adding or removing a call in one module never moves
// another module's picks; a stream's numbers depend only on its name. For a choice that should
// stay put when the rest of the city changes, hashAt gives a number fixed by a position instead.

// A stream's seed from its name (FNV-1a), in the generator's range.
const seedOf = (name) => {
	let h = 2166136261;
	for (const ch of String(name)) {
		h ^= ch.charCodeAt(0);
		h = Math.imul(h, 16777619) >>> 0;
	}
	return (h % 2147483646) + 1;
};
// Park–Miller: rnd() in [0, 1), pick(a) one of a.
const createStream = (seed) => {
	let s =
		typeof seed === 'number' ? ((seed % 2147483646) + 2147483646) % 2147483646 || 1 : seedOf(seed);
	const rnd = () => {
		s = (s * 16807) % 2147483647;
		return (s - 1) / 2147483646;
	};
	const pick = (a) => a[Math.floor(rnd() * a.length)];
	return { rnd, pick };
};
// A number in [0, 1) fixed by a position (salt gives the same spot other numbers). Windows use this
// for being lit and for their color, so a building can gain or lose windows without reshuffling
// the city.
const hashAt = (p, salt = 0) => {
	const v = Math.sin(p.x * 12.9898 + p.y * 78.233 + p.z * 37.719 + salt * 4.1414) * 43758.5453;
	return v - Math.floor(v);
};

export { createStream, seedOf, hashAt };
