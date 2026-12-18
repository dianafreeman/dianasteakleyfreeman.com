# Accessibility

How each part is handled. Accessibility is part of the architecture here, not a layer on top.

## Where to look

| To change                                | Open                                                              |
| ---------------------------------------- | ----------------------------------------------------------------- |
| The skip link and the live region        | `src/lib/city/ui/CityUI.svelte`                                   |
| What takes focus when                    | The `$effect` in that component (`Rail`, `Intro`, `Ride`, `Page`) |
| Arrival and leaving announcements        | `announce` in `src/content/strings.json`                          |
| The reduced-motion flag the city follows | `src/lib/city/core/motion.js`                                     |
| The visitor settings                     | `src/lib/settings.svelte.js`                                      |
| The dyslexia-friendly font faces         | `src/lib/city/ui/base.css`                                        |
| Video captions and the facade            | `src/lib/components/reading/Video.svelte`                         |

## The site works without the scene

- Every place and every entry is real HTML at its own URL, prerendered. The rail's entries are real links. The scene is one way to reach the content, not the only one.
- The canvas and the floating signs are `aria-hidden`. Nothing essential exists only in the scene.
- `/directory` lists every place and entry as plain text.
- Without WebGL, or if the city fails to load, pages show as documents beside the rail. A one-line notice says so, once.
- Without JavaScript, the prerendered pages and links still work.

## Keyboard

- A skip link, first in the page, shows on focus. It jumps to the list of places, or to the room's contents inside a room.
- Everything in the rail is a link or a button.
- With a building focused: arrow keys hop to the nearest place in that direction, Enter goes inside, Escape returns to the whole city. The arrow pad offers the same on screen, and says so in a hint.
- Escape closes any dialog and ends any ride.

## Focus

- The intro, the ride offer and an open page are native dialogs opened with `showModal()`. The browser keeps focus inside, makes the rest of the page inert, and gives focus back when the dialog closes.
- What should take focus when it appears does so itself: the intro's title, the ride offer's title, a page's title, the room title on arriving in a room, the station stop's button so Enter rides on.
- Forms move focus to the first field with an error.

## Screen readers

- One polite live region announces arriving in a place, leaving it, opening an item and seeing the whole city. The wording is per place ("You let yourself in."; "You step back out onto Cermak Road.").
- The visible label is the accessible name. No `aria-label` replaces visible wording, so voice-control users can say what they see.
- Decorative arrows are hidden from assistive technology.
- Language is sight-neutral: "there is", "ahead", never "as you can see".
- A page's `h1` labels its dialog.

## Motion

Reduced motion comes from two sources: the device's setting and the site's own switch. Either turns it on.

When it is on:

- The camera jumps instead of gliding. There are no flights.
- The city holds still. No idle turn, no drift.
- Pages appear and go without the grow and shrink.
- The scene is redrawn only when something changes, which also saves battery.
- The ride is never offered.

The components check both the media query and the class on `<html>`.

## Reading

- **Dyslexia-friendly type.** A switch swaps every text, including the page serifs, for OpenDyslexic. The fonts are self-hosted.
- **The reading surface.** Body text at 20 px (19 px on a phone) on a 34 em measure, with a reading time past 150 words.
- **Video.** Recordings load behind a facade. Nothing from YouTube or Vimeo loads until play is pressed. Then YouTube plays through the no-cookie domain with captions on, Vimeo with do-not-track, and a file of the site's own plays with its captions track.
- **Abstracts** on research pages come with a plain-language summary beside them.

## Color and contrast

- One accent in the UI: a warm light on the active item. Type sits over dark, slightly transparent panels.
- Pages are read on a pale paper sheet with one accent color per room, for the kicker, links and rules.

## Consent and privacy

Nothing of Google's loads until the visitor says yes. The switch is on the Privacy page, with its current state said in plain words. There is no banner. See [ui.md](ui.md#analytics).

## Not done yet

- Visitor settings for text size, contrast and underlined links.
- A setting to load videos without the facade. The component takes it, nothing sets it.
- Light and dark mode.
- Scene descriptions (brief or detailed) for each place and object, and the "Turn on detailed scene descriptions" link.
