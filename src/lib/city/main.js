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
import './app/tiltshift.js';
import './app/ride.js';
import './ui/mobile.js';

export { frame } from './app/experience.js';
export { boot } from './app/boot.js';

// Development only: ?perf exposes window.__city for the checks (see dev/probe.js). The dev panel
// (?dev) is mounted by the page, once the city has loaded (see dev/DevPanel.svelte).
if (new URLSearchParams(location.search).has('perf')) import('./dev/probe.js');
