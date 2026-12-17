import { S } from '$lib/city/core/copy.js';

// Prerendered to build/robots.txt.
export const prerender = true;

export const GET = () =>
	new Response(`User-agent: *\nAllow: /\n\nSitemap: ${S.meta.url}/sitemap.xml\n`, {
		headers: { 'Content-Type': 'text/plain' }
	});
