// A recording's address, read into what the facade needs: which player and which video.
const PATTERNS = [
	[
		'youtube',
		/(?:youtube(?:-nocookie)?\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/)|youtu\.be\/)([\w-]{6,})/
	],
	['vimeo', /vimeo\.com\/(?:video\/)?(\d+)/]
];
/**
 * @param {string} url a YouTube or Vimeo link
 * @returns {{ provider: 'youtube' | 'vimeo', id: string } | null}
 */
const parseVideo = (url) => {
	for (const [provider, re] of PATTERNS) {
		const m = url?.match(re);
		if (m) return { provider, id: m[1] };
	}
	return null;
};
// The player's address: YouTube without cookies and with captions on, Vimeo with do-not-track.
const embedUrl = ({ provider, id }) =>
	provider === 'youtube'
		? `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&cc_load_policy=1&rel=0`
		: `https://player.vimeo.com/video/${id}?autoplay=1&dnt=1`;

export { parseVideo, embedUrl };
