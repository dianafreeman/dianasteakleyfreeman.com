// Loads the city once, for CityFrames, and lets anything else wait for it (the dev panel).
// Nothing may import the city's modules before this has run: they build the city as they load,
// and a different load order changes the random layout.
let done;
const loaded = new Promise((r) => (done = r));
const load = () => import('../main.js').then((m) => (done(m), m));

export { load, loaded };
