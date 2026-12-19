# UI

The Svelte layer over the city, the reading surface, the visitor's settings and analytics.

## Where to look

| To change                                       | Open                                                  |
| ----------------------------------------------- | ----------------------------------------------------- |
| A color, font, z-index or duration used by many | `src/lib/city/ui/tokens.css`                          |
| The page reset, body, focus ring, canvas stage  | `src/lib/city/ui/base.css`                            |
| The rail, intro, arrow pad, ride screens        | `src/lib/city/ui/*.svelte`                            |
| The frame a page opens in                       | `src/lib/city/ui/Page.svelte`                         |
| How a page looks: head, prose, blocks, footer   | `src/lib/components/reading/`                         |
| How an entry's page is composed by kind         | `src/lib/components/Entry.svelte`                     |
| An icon                                         | `src/lib/components/Icon.svelte`                      |
| The visitor settings and their defaults         | `src/lib/settings.svelte.js`                          |
| The settings switches                           | `src/lib/components/Settings.svelte`                  |
| Analytics                                       | `src/lib/analytics.js`, `components/Analytics.svelte` |
| The phone breakpoint                            | `MOBILE` in `src/lib/city/ui/breakpoints.js` (760)    |

## Components over the city

The rail, the welcome, the arrow pad, the ride screens and the shortcuts are Svelte components, gathered in one shell and prerendered with the page. The rail's text is in the HTML before any script runs.

Rules they follow:

- Each component carries its own styles in its `<style>`. Shared values are tokens.
- Nothing is keyed off classes on `<body>`. A component that depends on state reads `ui` and binds its own class.
- The welcome, the ride offer and an open page are native `<dialog>` elements opened with `showModal()`. The browser keeps focus inside, makes the rest inert and handles Escape. The overlay is the `::backdrop`.
- Icons are one component with a path per name, one stroked path each.

### Fonts

Fonts are self-hosted from npm packages. The three faces the signs are drawn in are preloaded, because the signs cannot be drawn until they arrive. Poppins is `--font-ui`.

| Face                | Used for                                                                                                                                                                                |
| ------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Instrument Sans     | The UI, labels                                                                                                                                                                          |
| Poppins             | The signs on the buildings, a building's name in the rail, on its hover sign, as a room's title and at a ride's stop, and the owner's name in the rail, the intro and the loading cover |
| Fraunces (variable) | Page titles                                                                                                                                                                             |
| Source Serif 4      | Body text on pages                                                                                                                                                                      |
| OpenDyslexic        | Every text, when the setting is on                                                                                                                                                      |

## The reading surface

Every page is read on one surface, whatever room it opens from: a sheet of paper, at most 780 px wide. Body text is Source Serif 4 at 20 px (19 px on a phone) on a 34 em measure. Titles are Fraunces. Labels are Instrument Sans. One accent color per room, from the place's `accent`, colors the kicker, links and rules.

| Part      | Does                                                                           |
| --------- | ------------------------------------------------------------------------------ |
| Surface   | The sheet and its bar: the breadcrumb and the way back                         |
| Head      | Kicker, title, dek, and the meta line: byline, kind, venue, year, reading time |
| Prose     | The measure and the look of every plain element a markdown body can hold       |
| Foot      | The closing note, the "Next in" card and the back link                         |
| Points    | A numbered list with bold lead-ins                                             |
| Stanza    | A poem's stanza                                                                |
| Quote     | A pull quote                                                                   |
| Figure    | A picture with a caption                                                       |
| Gallery   | Two or three columns of pictures with a full-screen viewer                     |
| Video     | A facade. Nothing loads from YouTube or Vimeo until play is pressed            |
| Article   | A research link card: journal, year, DOI, a copy-citation button               |
| Abstract  | An abstract with its plain-language summary beside it                          |
| Resources | The boxed list of help lines                                                   |
| EntryList | The lists on index, place and directory pages                                  |

An entry's markdown can use any block by importing it from `$lib/components/reading`. Reading time shows past 150 words.

### How a page opens

Over the city the page is a dialog that grows out of the clicked object as paper, then turns into a blurred veil with the sheet centered in it. The room shows behind. Closing shrinks the paper back onto the object. With reduced motion the page appears and goes without the grow. On a phone the sheet is full width.

Beside the rail, without the city, the same page is a plain document.

## Visitor settings

Everything a visitor can change is one list, `SETTINGS`. The switches are rendered from it, all of them on the Configuration page and only the relevant ones where a page explains them.

| Setting        | Does                                                       | Shown on                     |
| -------------- | ---------------------------------------------------------- | ---------------------------- |
| `consent`      | Lets Google Analytics count the visit. Null until answered | Privacy, Configuration       |
| `reduceMotion` | Reduced motion on top of the device's own setting          | Accessibility, Configuration |
| `dyslexic`     | OpenDyslexic for every text                                | Accessibility, Configuration |

Settings are saved in localStorage and shown as classes on `<html>`. The page renders with the defaults, then takes the saved values once mounted. After any setting has been changed, a settings button appears in the top-right corner and leads to the Configuration page.

## Analytics

Google Analytics with consent mode, the strict form: nothing of Google's loads until the visitor says yes. No cookieless pings, no banner. The switch is on the Privacy page.

- On yes, the tag loads with analytics storage granted and every ad signal denied.
- A page view is sent on each navigation, so an entry opened over the city counts at its own URL.
- On no, sending stops and Google's cookies are expired. The tag is not loaded on the next visit.

The measurement id is in `src/lib/config.js`.
