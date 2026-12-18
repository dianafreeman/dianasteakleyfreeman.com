# Content

Everything the site says comes from `src/content/`. The city reads it and never defines it.

## Where to look

| To change                                | Open                                              |
| ---------------------------------------- | ------------------------------------------------- |
| An essay, article, project, talk or page | The markdown file under `src/content/<place>/`    |
| Which places exist, and where they stand | `src/content/places.json`                         |
| The kinds of entry and their URL paths   | `src/content/kinds.json`                          |
| The districts and their colors           | `src/content/districts.json`                      |
| Any button label, hint or announcement   | `src/content/strings.json`                        |
| What frontmatter is allowed              | `src/lib/content/schema.js`                       |
| How URLs are resolved and pages listed   | `src/lib/content/index.js`                        |
| Search titles, descriptions and JSON-LD  | `src/lib/content/seo.js`                          |
| Old addresses that redirect              | The entry's `was` field, or `MOVED` in `index.js` |

## Places

A place is a building. Each has a folder of markdown under `src/content/`.

| id        | Rail label       | Holds                                           | Stage  |
| --------- | ---------------- | ----------------------------------------------- | ------ |
| home      | Home             | About, career chapters, résumé, contact         | launch |
| workshop  | Workshop         | Case studies                                    | launch |
| services  | City Hall        | Privacy, accessibility, feedback, configuration | launch |
| library   | Library          | Research, essays, poems                         | launch |
| hall      | Theatre          | Talks                                           | launch |
| community | Community Center | Resources                                       | launch |
| gallery   | Studio           | Art                                             | later  |
| coffee    | Coffee shop      | Poems                                           | later  |

Places open in stages. Only places at the current stage or earlier are built, listed and given pages. The current stage is `STAGE` in `src/lib/content/index.js`. A place that is not open stays dark in the city and its entries have no pages.

Each place in `places.json` also carries its position and size on the board, its colors, which way its front faces, and an optional `accent` color its pages use.

## Kinds

A kind says what an entry is. It decides which place holds it, the first part of its URL, the label in lists and the verb on its button.

```json
{
	"id": "essay",
	"path": "essays",
	"label": "Essay",
	"verb": "Read the essay",
	"place": "library",
	"name": "Essays",
	"summary": "Essays on technology, mental health and the people on both sides of the screen.",
	"schema": "Article"
}
```

- `path` is the URL segment. Entries live at `/essays/<slug>` and the index page at `/essays`.
- A kind with `top: true` instead of a path puts its entries at `/<slug>`. About, résumé, contact and the City Hall pages work this way.
- `schema` is the schema.org type for search engines.

## Writing an entry

One markdown file per entry. The file name is the slug. The folder must match the kind's place, or the build fails.

```yaml
---
title: 'What ELIZA can teach us about therapeutic AI.'
kind: 'essay'
date: '2019-04-03'
summary: 'Chatbots are making their way into healthcare. ELIZA, the 1966 program that played a therapist, and what its creator warned about.'
image: 'therapy-with-a-chatbot.jpeg'
was:
  - '/posts/eliza-therapeutic-ai'
tags:
  - 'history'
---
```

| Field      | Required | What it does                                                                                        |
| ---------- | -------- | --------------------------------------------------------------------------------------------------- |
| `title`    | yes      | The title                                                                                           |
| `kind`     | yes      | One of the ids in `kinds.json`                                                                      |
| `summary`  | yes      | One or two sentences, at most 300 characters. Shown in the rail, the card, the page head and search |
| `date`     | no       | `YYYY-MM-DD`                                                                                        |
| `order`    | no       | A whole number. Ordered entries come first in the room. The rest follow, newest first               |
| `draft`    | no       | `true` hides the entry everywhere                                                                   |
| `image`    | no       | A file in `static/images/`. The social preview picture                                              |
| `link`     | no       | A full URL, when the work itself lives elsewhere                                                    |
| `was`      | no       | One or more old paths that redirect here                                                            |
| `tags`     | no       | A list of words                                                                                     |
| `venue`    | no       | Where it was published or given                                                                     |
| `doi`      | no       | A research article's DOI                                                                            |
| `citation` | no       | How to cite it. The page has a copy button                                                          |
| `video`    | no       | A YouTube or Vimeo URL. The page shows it behind a facade                                           |
| `note`     | no       | A closing line under the body                                                                       |

Every field is checked at build time. A wrong value fails the build with a message naming the file and the field.

### The body

The body is markdown. It can also use the reading blocks (points, quotes, figures, galleries, video) by importing them from `$lib/components/reading`. See [ui.md](ui.md#the-reading-surface).

Pictures shown in the body live next to the markdown in `src/content/<place>/images/` and are written as `<enhanced:img>`. The build makes the sizes and formats. The `image` in the frontmatter stays in `static/images/`, because social tags need a plain URL.

A page can hold a component instead of prose. The Configuration page is just the settings component.

## Copy

Every word the site shows is in `strings.json`: the identity block, the intro, rail labels, hints, announcements, the ride, settings, forms, the 404 page and page metadata. Components and the city read them through `S`, and `say()` fills in `{slots}`.

Edit wording there, never in a component. The wording rules are in [voice.md](voice.md).

## URLs

The first part of a URL says what the content is, never which building holds it. That reads well in a search result and never has to change later.

| URL                             | The page                                | What the city does                     |
| ------------------------------- | --------------------------------------- | -------------------------------------- |
| `/`                             | The rail                                | Shows the whole city                   |
| `/essays/digital-self-care`     | One entry                               | Enters the Library and opens the entry |
| `/essays`                       | Every essay, with a description         | Enters the Library                     |
| `/library`                      | The place: its description and contents | Enters the room                        |
| `/about`, `/resume`, `/contact` | Top-level entries                       | Enters Home and opens the item         |
| `/privacy`, `/configuration`    | Top-level entries                       | Enters City Hall and opens the window  |
| `/directory`                    | Every place and entry as plain text     | Shows the city behind, nothing else    |

Two route files serve all of these. One handles a single segment (a kind's index, a place, or a top-level entry). The other handles an entry under its kind. Both ask the content layer what the address means and list their own pages for prerendering. Adding content adds pages. The routes do not change.

A kind has an index page only when it has published entries. Nothing is shown empty.

## Search and link previews

Each page carries a title in the form "Title · Site name", the summary as its description, Open Graph and Twitter tags, a canonical link and JSON-LD. The schema.org type comes from the kind: Article, ScholarlyArticle, VideoObject, or Person for the About page.

`sitemap.xml` and `robots.txt` are prerendered from the same list of pages.

## Redirects

Old addresses redirect in two ways:

- An entry's `was` field lists its former paths.
- Old index pages are in the `MOVED` list in `src/lib/content/index.js`.

The build writes all of them into the redirects block of `firebase.json` as 301s. Do not edit that block by hand. Every build overwrites it.

## Without 3D

When WebGL is missing or the city fails to load, the pages show as documents beside the rail, and a one-line notice appears once. Because every route is real HTML, nothing extra is built for this path. It is the site with the picture turned off.
