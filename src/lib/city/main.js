// styles/app.css is imported by the page (src/routes/+page.svelte) so it arrives with the HTML.
import './core/env.js';
import './core/renderer.js';
import './core/materials.js';
import './city/terrain.js';
import './city/lots.js';
import './core/labels.js';
import './city/scenery.js';
import './city/elevated.js';
import './city/traffic.js';
import './city/streetlife.js';
import './city/districts.js';
import './city/bridges.js';
import './buildings/build.js';
import './city/windows.js';
import './buildings/signs.js';
import './core/merge.js';
import './rooms/textures.js';
import './rooms/kit.js';
import './rooms/home.js';
import './rooms/workshop.js';
import './rooms/library.js';
import './rooms/hall.js';
import './rooms/community.js';
import './rooms/gallery.js';
import './rooms/coffee.js';
import './rooms/index.js';
import './app/experience.js';
import './app/ride.js';
import './ui/mobile.js';
import './app/boot.js';

export { frame } from './app/experience.js';

// Development only: ?tune opens the look-tuning panel, ?perf exposes window.__city (see dev/probe.js).
const flags = new URLSearchParams(location.search);
if (flags.has('tune')) import('./ui/tuner.js');
if (flags.has('perf')) import('./dev/probe.js');
