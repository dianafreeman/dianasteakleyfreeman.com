<script>
	import { T } from '@threlte/core';
	import { Text } from '@threlte/extras';
	import { Quaternion, Vector3 } from '../core/three.js';
	import { scene } from '../core/renderer.js';
	import { H } from './handles.js';
	import { CONTENT } from '../content/places.js';
	import sans from '@fontsource/instrument-sans/files/instrument-sans-latin-700-normal.woff?url';

	// A trial, mounted with ?troika (threlte/CityScene.svelte): the places' name plaques as
	// troika-three-text (<Text> from @threlte/extras) in place of the canvas textures their
	// builders draw (core/labels.js), to compare by eye: crisp at any zoom, from the real font
	// file. Each plaque's picture is hidden and a text stands where it was, the same size. The
	// theatre's neon sign is bulbs and letters, not a plaque, and stays. troika reads .woff, not
	// .woff2, so the font is the fontsource package's woff.
	const pos = new Vector3(),
		rot = new Quaternion();
	const signs = H.pins
		.filter((p) => !p.isNeon)
		.map(({ c, pin }) => {
			const mesh = pin.children[0];
			mesh.visible = false;
			mesh.updateWorldMatrix(true, false);
			mesh.getWorldPosition(pos);
			mesh.getWorldQuaternion(rot);
			const { width, height } = mesh.geometry.parameters;
			const name =
				c.id === 'home' ? 'DIANA' : CONTENT.find((q) => q.id === c.id).name.toUpperCase();
			return {
				id: c.id,
				name,
				position: pos.toArray(),
				quaternion: rot.toArray(),
				fontSize: height * 0.55,
				maxWidth: width * 0.92
			};
		});
</script>

<T is={scene} attach={false} dispose={false}>
	{#each signs as s (s.id)}
		<Text
			text={s.name}
			font={sans}
			fontSize={s.fontSize}
			maxWidth={s.maxWidth}
			letterSpacing={0.08}
			anchorX="center"
			anchorY="middle"
			color="#f0e4cc"
			position={s.position}
			quaternion={s.quaternion}
		/>
	{/each}
</T>
