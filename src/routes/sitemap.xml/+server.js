import { paths } from '$lib/content';
import { S } from '$lib/city/core/copy.js';

// Prerendered to build/sitemap.xml from the same list of pages the prerenderer uses.
export const prerender = true;

export const GET = () => {
	const urls = paths()
		.pages.map((p) => `\t<url><loc>${S.meta.url}${p}</loc></url>`)
		.join('\n');
	const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
	return new Response(xml, { headers: { 'Content-Type': 'application/xml' } });
};
