// The reading surface: the sheet every page is read on and the parts a page is made of. An
// entry's markdown can use the blocks as components:
//   <script>import { Points, Video } from '$lib/components/reading';</script>
export { default as Surface } from './Surface.svelte';
export { default as Head } from './Head.svelte';
export { default as Prose } from './Prose.svelte';
export { default as Foot } from './Foot.svelte';
export { default as Blocks } from './Blocks.svelte';
export { default as EntryList } from './EntryList.svelte';
export { default as Points } from './Points.svelte';
export { default as Stanza } from './Stanza.svelte';
export { default as Quote } from './Quote.svelte';
export { default as Figure } from './Figure.svelte';
export { default as Gallery } from './Gallery.svelte';
export { default as Video } from './Video.svelte';
export { default as Article } from './Article.svelte';
export { default as Abstract } from './Abstract.svelte';
export { default as Resources } from './Resources.svelte';
export { backLabel, where } from './where.js';
export { minutes, wordsOf } from './words.js';
