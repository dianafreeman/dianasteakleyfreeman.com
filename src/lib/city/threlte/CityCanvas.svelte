<script>
	import { Canvas } from '@threlte/core';
	import { NoToneMapping, PCFShadowMap } from '../core/three.js';
	import { DPR_CAP, makeRenderer } from '../core/renderer.js';
	import CityFrames from './CityFrames.svelte';

	// Threlte's canvas owns the renderer and the frame loop. The city draws itself (it switches
	// between the city and a room, each with its own camera), so the canvas's own drawing is off.
	// The city doesn't tone-map and its shadows are plain PCF; Threlte's defaults differ.
</script>

<Canvas
	createRenderer={makeRenderer}
	dpr={[0, DPR_CAP]}
	shadows={PCFShadowMap}
	toneMapping={NoToneMapping}
	renderMode="always"
	autoRender={false}
>
	<CityFrames />
</Canvas>
