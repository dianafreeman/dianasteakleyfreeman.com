// Reading time, from a count of words: shown only past MIN_WORDS, so a page that is mostly a
// video or a form never says "1 min read". 230 words a minute.
const MIN_WORDS = 150;
const WPM = 230;
/** How many words a text has. */
const wordsOf = (text) => (text ?? '').trim().split(/\s+/).filter(Boolean).length;
/** Minutes of reading for a word count, or null when it is too short to say. */
const minutes = (words) => (words > MIN_WORDS ? Math.max(1, Math.round(words / WPM)) : null);

export { MIN_WORDS, wordsOf, minutes };
