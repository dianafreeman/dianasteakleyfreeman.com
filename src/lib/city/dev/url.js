// Reloads the page with one query flag set, or removed when value is null. For settings the city
// reads once as it loads (?dpr, ?reduce).
const reloadWith = (key, value) => {
	const u = new URL(location.href);
	if (value == null) u.searchParams.delete(key);
	else u.searchParams.set(key, value);
	location.assign(u);
};

export { reloadWith };
