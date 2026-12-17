// The visitor's settings, kept on this device (localStorage). SETTINGS lists every configurable
// thing in one place; components/Settings.svelte renders them as switches, all of them on the
// Configuration page at City Hall (src/content/services/configuration.md) and one or two where
// they are explained (the analytics switch in the Privacy entry, motion and type in the
// Accessibility entry). The copy is `settings` in src/content/strings.json, by key. The page
// renders with the defaults, the same as the HTML it was served as, and takes the saved values
// once mounted (load(), from src/routes/+layout.svelte). Settings that show in the styles go on
// <html> as classes (reduce, dyslexic); the city's own motion flag follows through onSetting
// (src/lib/city/core/motion.js). Once a setting has been changed, the settings button shows in
// the top-right corner (src/lib/city/ui/Shortcuts.svelte) and leads to the Configuration page.

const KEY = 'dsf-settings';
/** The configurable things. A setting without `values` is on or off (a boolean). */
export const SETTINGS = [
	{ key: 'consent', values: { on: 'granted', off: 'denied' } }, // analytics; null until answered
	{ key: 'reduceMotion' }, // on top of the device's own setting
	{ key: 'dyslexic' } // OpenDyslexic for the text
];
export const SETTINGS_URL = '/configuration';
const DEFAULTS = {
	consent: null,
	reduceMotion: false,
	dyslexic: false,
	touched: false // a setting has been changed on this device
};
export const settings = $state({ ...DEFAULTS });

const listeners = new Set();
/** Calls fn with the settings now and after every change; returns a function that stops it. */
export const onSetting = (fn) => {
	listeners.add(fn);
	fn(settings);
	return () => listeners.delete(fn);
};
const apply = () => {
	if (typeof document === 'undefined') return;
	const c = document.documentElement.classList;
	c.toggle('reduce', settings.reduceMotion);
	c.toggle('dyslexic', settings.dyslexic);
	listeners.forEach((fn) => fn(settings));
};
/** Takes the settings saved on this device, if any. */
export const load = () => {
	try {
		const s = JSON.parse(localStorage.getItem(KEY)) || {};
		Object.keys(DEFAULTS).forEach((k) => {
			if (k in s) settings[k] = s[k];
		});
	} catch {
		// Storage blocked (private mode), or nothing saved yet: the defaults stand.
	}
	apply();
};
/** Changes one setting and keeps it on this device. */
export const set = (key, value) => {
	settings[key] = value;
	settings.touched = true;
	try {
		localStorage.setItem(KEY, JSON.stringify(settings));
	} catch {
		// Storage blocked: the setting holds for this page only.
	}
	apply();
};
