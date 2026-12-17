import S from '$content/strings.json';

// The site's copy (src/content/strings.json) and the one helper that fills its {slots}. The page's
// components and the city both read their words from here, so wording is edited in one file.
// Imports nothing from the city, so the components can prerender with it.
const say = (t, vars = {}) => t.replace(/\{(\w+)\}/g, (_, k) => vars[k] ?? '');

export { S, say };
