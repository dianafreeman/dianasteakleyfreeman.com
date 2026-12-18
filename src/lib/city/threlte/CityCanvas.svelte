<script>
	import { Canvas } from '@threlte/core';
	import { NeutralToneMapping, PCFShadowMap } from '../core/three.js';
	import { DPR_CAP, makeRenderer } from '../core/renderer.js';
	import CityFrames from './CityFrames.svelte';

	// Threlte's canvas owns the renderer and the frame loop. The city draws itself (it switches
	// between the city and a room, each with its own camera), so the canvas's own drawing is off.
	// The shadows and tone mapping are the restyle's (configureRenderer in core/lighting.js);
	// Threlte's defaults differ.
</script>

<Canvas
	createRenderer={makeRenderer}
	dpr={[0, DPR_CAP]}
	shadows={PCFShadowMap}
	toneMapping={NeutralToneMapping}
	renderMode="always"
	autoRender={false}
>
	<CityFrames />
</Canvas>
