import { paths } from '$lib/content';

// The redirects from former addresses (each entry's `was`, and the old index pages), prerendered
// to build/redirects.json; scripts/redirects.mjs then writes them into firebase.json after the
// build and removes the file, so they are never served.
export const prerender = true;

export const GET = () =>
	new Response(JSON.stringify(paths().redirects), {
		headers: { 'Content-Type': 'application/json' }
	});
