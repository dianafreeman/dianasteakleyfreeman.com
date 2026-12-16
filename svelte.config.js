import { vitePreprocess } from '@sveltejs/vite-plugin-svelte';
import path from 'path';
import fs from 'fs';
import adapter from '@sveltejs/adapter-static';

// Subcategory pages (e.g. /projects/science) are one folder deep in src/content. Nothing on the home
// page links to them, so list them for the prerender crawler.
const subcategories = fs
	.readdirSync('src/content', { withFileTypes: true })
	.filter((d) => d.isDirectory())
	.flatMap((d) =>
		fs
			.readdirSync(path.join('src/content', d.name), { withFileTypes: true })
			.filter((s) => s.isDirectory())
			.map((s) => `/${d.name}/${s.name}`)
	);

/** @type {import('@sveltejs/kit').Config} */
const config = {
	compilerOptions: {
		enableSourcemap: true
	},
	extensions: ['.svelte'],
	kit: {
		adapter: adapter({ fallback: 'fallback.html' }),
		prerender: {
			entries: ['*', '/404', ...subcategories],
			handleHttpError: ({ path, referrer, message }) => {
				// throw new Error(message); // fail the build
				console.error(message);
			}
		},

		alias: {
			$routes: path.resolve('./src/routes'),
			$stores: path.resolve('./src/stores'),
			$content: path.resolve('./src/content'),
			$fonts: path.resolve('./src/fonts'),
			$tests: path.resolve('./src/tests')
		}
	},

	preprocess: [vitePreprocess()]
};

export default config;
