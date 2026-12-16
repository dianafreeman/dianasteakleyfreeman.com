<script>
	import { stats, setOff, offNow } from '../probe.js';
	import { merged } from '../../core/merge.js';
	import { DPR_CAP } from '../../core/renderer.js';
	import { reloadWith } from '../url.js';

	// Live counts from dev/probe.js, switches to find what costs the most, and the pixel-ratio cap.
	let s = $state(stats());
	$effect(() => {
		const t = setInterval(() => (s = stats()), 500);
		return () => clearInterval(t);
	});
	let off = $state({ ...offNow });
	const SWITCHES = [
		['shadows', 'Shadows'],
		['lights', 'Spot and point lights'],
		['blur', 'Backdrop blur']
	];
	const CAPS = [1, 1.25, 1.5, 1.75, 2];
	const n = (v) => v.toLocaleString();
</script>

<dl>
	<dt>Frame rate</dt>
	<dd>{s.fps} fps · {s.frameMs} ms</dd>
	<dt>Time in render</dt>
	<dd>{s.renderMs} ms</dd>
	<dt>Draw calls</dt>
	<dd>{n(s.calls)}</dd>
	<dt>Triangles</dt>
	<dd>{n(s.triangles)}</dd>
	<dt>Geometries</dt>
	<dd>{n(s.geometries)}</dd>
	<dt>Textures</dt>
	<dd>{n(s.textures)}</dd>
	<dt>Shader programs</dt>
	<dd>{s.programs}</dd>
	<dt>Pixel ratio</dt>
	<dd>{s.dpr} (cap {DPR_CAP})</dd>
	<dt>Frames run / drawn</dt>
	<dd>{n(s.frames)} / {n(s.draws)}</dd>
	<dt>Merged meshes</dt>
	<dd>{n(merged.before)} → {n(merged.after)}</dd>
</dl>

<h4>Turn off</h4>
{#each SWITCHES as [id, label] (id)}
	<label class="dev-check"
		><input
			type="checkbox"
			checked={off[id]}
			onchange={(e) => {
				off[id] = e.currentTarget.checked;
				setOff(id, off[id]);
			}}
		/>{label}</label
	>
{/each}

<label class="dev-pick"
	>Pixel-ratio cap
	<select
		value={DPR_CAP}
		onchange={(e) => {
			const v = Number(e.currentTarget.value);
			reloadWith('dpr', v === 1.5 ? null : v);
		}}
	>
		{#each CAPS as c (c)}<option value={c}>{c}</option>{/each}
	</select></label
>
<p class="dev-note">Changing the cap reloads the page.</p>
