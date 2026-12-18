// The city's fonts, so the signs in the model stories are drawn in them as on the site (the toy
// buildings' signs are Poppins ExtraBold).
import '@fontsource/instrument-sans/600.css';
import '@fontsource/instrument-sans/700.css';
import '@fontsource-variable/fraunces/opsz.css';
import '@fontsource/poppins/800.css';

/** @type { import('@storybook/svelte').Preview } */
const preview = {
	parameters: {
		controls: {
			matchers: {
				color: /(background|color)$/i,
				date: /Date$/i
			}
		}
	}
};

export default preview;
