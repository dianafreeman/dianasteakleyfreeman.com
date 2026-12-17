import { vitePreprocess } from '@sveltejs/vite-plugin-svelte';
import path from 'path';
import adapter from '@sveltejs/adapter-static';

/** @type {import('@sveltejs/kit').Config} */
const config = {
	// .md files are compiled by mdsvex (vite.config.js) and then by Svelte.
	extensions: ['.svelte', '.md'],
	kit: {
		adapter: adapter({ fallback: 'fallback.html' }),
		// Every page is prerendered. The dynamic routes list their own pages (the `entries` export in
		// src/routes/[section]/+page.js and [section]/[slug]/+page.js) from the content layer, so
		// nothing depends on the crawler finding links.
		prerender: {
			entries: ['*'],
			// The privacy notice links to sections of itself by ids its markdown doesn't carry.
			handleMissingId: 'warn',
			handleHttpError: ({ message }) => {
				// throw new Error(message); // fail the build
				console.error(message);
			}
		},

		alias: {
			$content: path.resolve('./src/content')
		}
	},

	preprocess: [vitePreprocess()]
};

export default config;
