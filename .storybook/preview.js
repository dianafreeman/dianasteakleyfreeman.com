// The city's fonts, so the signs in the model stories are drawn in them as on the site (the toy
// buildings' signs are Poppins ExtraBold), and the reading surface's, so its stories read as the
// pages do. The tokens and the page's frame are the site's (src/lib/city/ui/).
import '@fontsource/instrument-sans/400.css';
import '@fontsource/instrument-sans/500.css';
import '@fontsource/instrument-sans/600.css';
import '@fontsource/instrument-sans/700.css';
import '@fontsource-variable/fraunces/opsz.css';
import '@fontsource-variable/source-serif-4/opsz.css';
import '@fontsource-variable/source-serif-4/opsz-italic.css';
import '@fontsource/poppins/800.css';
import '$lib/city/ui/tokens.css';
import '$lib/city/ui/base.css';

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
