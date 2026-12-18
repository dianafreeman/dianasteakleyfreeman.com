# Decisions

What was settled, which libraries were chosen and why, and what is still open.

## Settled on 2026-12-16

- The city is the whole site. The older pages are gone.
- Markdown in `src/content/` is the single source of content. The city reads it and never defines it.
- Every place and entry exists as real HTML at a real URL.
- The code stays JavaScript for now, with boundaries a TypeScript conversion can follow module by module.
- Styles live with the component that uses them, over one shared token sheet.
- Lighting, look and camera values live in one place that the dev panel reads and writes.
- Well-known libraries replace hand-written code where they fit.
- URLs say what the content is, never which building holds it.
- Analytics loads nothing until the visitor consents. No banner.

## Libraries

The rule: adopt when the library is the standard answer in this stack and removes code the site would otherwise maintain. Evaluate when it might change the look or the performance. Skip when the code it would replace is already smaller than the dependency.

### Adopted

| Library                | Replaced                                          |
| ---------------------- | ------------------------------------------------- |
| mdsvex                 | A hand-written markdown pipeline and API routes   |
| valibot                | Unchecked assumptions about the content files     |
| @fontsource packages   | Google Fonts links and the wait on them           |
| @sveltejs/enhanced-img | Hand-sized image variants and a lazy-image action |
| svelte/easing          | A duplicated easing function                      |
| camera-controls        | Hand-written orbit limits                         |
| Native `<dialog>`      | Hand-written focus traps and `inert` toggling     |

### Evaluated and declined

| Library                 | For                           | Verdict                                                              |
| ----------------------- | ----------------------------- | -------------------------------------------------------------------- |
| postprocessing (pmndrs) | The tilt-shift blur           | Tried behind a flag. Its blur was not the look. Removed the same day |
| troika-three-text       | Canvas text on signs          | Open. Decide by eye which signs would move                           |
| Partytown               | Analytics off the main thread | Not needed. The tag never loads for most visitors                    |
| @playwright/test        | The check runner              | Only if the checks grow                                              |

### Considered, not used

| Library                      | Why not                                                                          |
| ---------------------------- | -------------------------------------------------------------------------------- |
| three's Water                | Renders the scene again for reflections. One plane with a normal map is enough   |
| A physics engine for the car | "Is this point road" is forty lines in `plan.js`                                 |
| seedrandom                   | The seeded generator is four lines                                               |
| An icon set                  | Eight glyphs. One component with a path map                                      |
| GSAP for camera flights      | A flight is a lerp with an easing                                                |
| A state library              | Svelte 5 runes already are the state layer                                       |
| Tailwind                     | A handful of components with specific, theatrical styles. Tokens plus scoped CSS |

## Open

- Whether the Studio and Coffee shop rooms stay in the code while their places are not open, or wait until they have content.
- The scene description texts for each place and object, and who writes them.
- Which signs, if any, move to real text rendering.
- Where the forms send to. Both exist and nothing receives them yet.
