<script>
	import { onMount } from 'svelte';
	import { ready } from '../threlte/handles.js';
	import { isMobile } from '../ui/breakpoints.js';

	// The dev panel: open the site with ?dev (any build, so it works on a phone and on preview
	// channels). Each section is collapsible; which are open is remembered in this browser. The
	// sections read the city's handles, so they load only once the city is ready (threlte/handles.js).
	const KEY = 'dsf-dev-panel';
	const remembered = () => {
		try {
			return JSON.parse(localStorage.getItem(KEY)) || {};
		} catch {
			return {};
		}
	};
	let ui = $state({ shut: isMobile(), open: { perf: true }, ...remembered() });
	const keep = () => localStorage.setItem(KEY, JSON.stringify(ui));
	let sections = $state([]);
	onMount(async () => {
		await ready;
		const [perf, rides, camera, look] = await Promise.all([
			import('./panel/Perf.svelte'),
			import('./panel/Rides.svelte'),
			import('./panel/Camera.svelte'),
			import('./panel/Look.svelte')
		]);
		sections = [
			{ id: 'perf', title: 'Performance', Body: perf.default },
			{ id: 'rides', title: 'Drive / L', Body: rides.default },
			{ id: 'camera', title: 'Camera & places', Body: camera.default },
			{ id: 'look', title: 'Look', Body: look.default }
		];
	});
</script>

<aside class="dev" class:shut={ui.shut} aria-label="Dev panel">
	<button
		type="button"
		class="head"
		aria-expanded={!ui.shut}
		onclick={() => {
			ui.shut = !ui.shut;
			keep();
		}}>Dev <span aria-hidden="true">{ui.shut ? '▸' : '▾'}</span></button
	>
	{#if !ui.shut}
		<div class="body">
			{#if !sections.length}<p class="wait">Waiting for the city…</p>{/if}
			{#each sections as s (s.id)}
				<details
					open={!!ui.open[s.id]}
					ontoggle={(e) => {
						ui.open[s.id] = e.currentTarget.open;
						keep();
					}}
				>
					<summary>{s.title}</summary>
					{#if ui.open[s.id]}<div class="section"><s.Body /></div>{/if}
				</details>
			{/each}
		</div>
	{/if}
</aside>

<style>
	.dev {
		position: fixed;
		top: 12px;
		right: 12px;
		z-index: 59;
		width: 290px;
		max-height: calc(100vh - 24px);
		overflow: auto;
		background: rgba(18, 20, 34, 0.92);
		color: #e9e7f2;
		font:
			12px/1.35 system-ui,
			sans-serif;
		border-radius: 10px;
		box-shadow: 0 8px 24px rgba(0, 0, 0, 0.35);
	}
	.dev.shut {
		width: auto;
	}
	.head {
		all: unset;
		display: block;
		box-sizing: border-box;
		width: 100%;
		padding: 8px 12px;
		font-weight: 700;
		cursor: pointer;
	}
	.body {
		padding: 0 8px 8px;
	}
	.wait {
		margin: 4px 4px 8px;
		opacity: 0.7;
	}
	details {
		border-top: 1px solid rgba(255, 255, 255, 0.1);
	}
	summary {
		padding: 7px 4px;
		font-size: 10px;
		font-weight: 700;
		letter-spacing: 0.08em;
		text-transform: uppercase;
		cursor: pointer;
		opacity: 0.8;
	}
	.section {
		padding: 0 4px 8px;
	}
	/* Shared by the sections. */
	.dev :global(h4) {
		margin: 10px 0 4px;
		font-size: 10px;
		font-weight: 600;
		opacity: 0.6;
	}
	.dev :global(dl) {
		display: grid;
		grid-template-columns: auto 1fr;
		gap: 2px 10px;
		margin: 0;
	}
	.dev :global(dt) {
		opacity: 0.65;
	}
	.dev :global(dd) {
		margin: 0;
		text-align: right;
		font-variant-numeric: tabular-nums;
	}
	.dev :global(.dev-row) {
		display: flex;
		flex-wrap: wrap;
		gap: 4px;
		margin-top: 6px;
	}
	.dev :global(.dev-row button),
	.dev :global(select) {
		padding: 4px 8px;
		border-radius: 6px;
		border: 1px solid rgba(255, 255, 255, 0.2);
		background: rgba(255, 255, 255, 0.08);
		color: inherit;
		font: inherit;
		cursor: pointer;
	}
	.dev :global(.dev-row button) {
		flex: 1 1 auto;
	}
	.dev :global(button:disabled) {
		opacity: 0.4;
		cursor: default;
	}
	.dev :global(option) {
		color: #111;
	}
	.dev :global(.dev-check) {
		display: flex;
		align-items: center;
		gap: 6px;
		margin: 3px 0;
	}
	.dev :global(input[type='checkbox']) {
		margin: 0;
		accent-color: #f2c14e;
	}
	.dev :global(.dev-pick) {
		display: grid;
		grid-template-columns: auto 1fr;
		align-items: center;
		gap: 6px;
		margin: 6px 0 0;
	}
	.dev :global(.dev-note) {
		margin: 4px 0 0;
		opacity: 0.6;
	}
	@media (max-width: 760px) {
		.dev {
			top: 8px;
			right: 8px;
			width: min(290px, calc(100vw - 16px));
			max-height: 55vh;
		}
	}
</style>
