// Google Analytics with consent mode, the basic implementation: nothing of Google's loads until
// the visitor says yes, so nothing is sent before that, not even cookieless pings. Analytics.svelte
// calls these from the consent setting (src/lib/settings.svelte.js) and on navigation.

let loaded = false;
function gtag() {
	window.dataLayer.push(arguments);
}
/** Loads the tag with analytics storage granted and every ad signal denied. */
export const start = (id) => {
	window['ga-disable-' + id] = false;
	if (loaded) return;
	loaded = true;
	window.dataLayer = window.dataLayer || [];
	gtag('consent', 'default', {
		analytics_storage: 'granted',
		ad_storage: 'denied',
		ad_user_data: 'denied',
		ad_personalization: 'denied'
	});
	gtag('js', new Date());
	gtag('config', id, { send_page_view: false }); // page views are sent on navigation instead
	const s = document.createElement('script');
	s.async = true;
	s.src = 'https://www.googletagmanager.com/gtag/js?id=' + id;
	document.head.append(s);
};
/** A page view for the current address: an entry opened over the city counts as its own page. */
export const pageView = () => {
	if (!loaded) return;
	gtag('event', 'page_view', { page_location: location.href, page_title: document.title });
};
/** Stops sending and expires Google's cookies. The tag isn't loaded again on the next visit. */
export const stop = (id) => {
	window['ga-disable-' + id] = true;
	if (!loaded) return;
	const site = location.hostname.split('.').slice(-2).join('.'),
		gone = 'expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/';
	['_ga', '_ga_' + id.replace(/^G-/, '')].forEach((name) => {
		document.cookie = `${name}=; ${gone}`;
		document.cookie = `${name}=; ${gone}; domain=.${site}`;
	});
};
