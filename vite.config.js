import { defineConfig } from 'vite';
import { sveltekit } from '@sveltejs/kit/vite';
import { mdsvex } from 'mdsvex';
import { enhancedImages } from '@sveltejs/enhanced-img';

// mdsvex compiles the markdown under src/content into Svelte components (src/lib/content/ reads
// them); it runs before the SvelteKit plugin, which compiles what it makes. enhancedImages makes
// the sizes and formats of the pictures the entries show with <enhanced:img> at build time.
export default defineConfig({
	plugins: [mdsvex({ extensions: ['.md'] }), enhancedImages(), sveltekit()],
	server: {
		fs: {
			allow: ['.']
		}
	}
});
