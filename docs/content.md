# Content

Everything the site says comes from `src/content/`. The city reads it and never defines it.

## Where to look

| To change                                | Open                                              |
| ---------------------------------------- | ------------------------------------------------- |
| An essay, article, project, talk or page | The markdown file under `src/content/<place>/`    |
| Which places exist, and where they stand | `src/content/places.json`                         |
| The kinds of entry and where they live   | `src/content/kinds.json`                          |
| The districts and their colors           | `src/content/districts.json`                      |
| Any button label, hint or announcement   | `src/content/strings.json`                        |
| What frontmatter is allowed              | `src/lib/content/schema.js`                       |
| How URLs are resolved and pages listed   | `src/lib/content/index.js`                        |
| Search titles, descriptions and JSON-LD  | `src/lib/content/seo.js`                          |
| Old addresses that redirect              | The entry's `was` field, or `MOVED` in `index.js` |

## Places

A place is a building. Each has a folder of markdown under `src/content/`, and shows one section of the site: its `path` in `places.json`. The building is only how the section looks. The URL comes from the section.

| id        | Rail label       | Section          | Holds                                           | Stage  |
| --------- | ---------------- | ---------------- | ----------------------------------------------- | ------ |
| home      | Apartment        | `/about`         | Bio, résumé, career chapters, contact           | launch |
| workshop  | Workshop         | `/projects`      | Case studies                                    | launch |
| services  | City Hall        | `/info`          | Privacy, accessibility, feedback, configuration | launch |
| library   | Library          | `/writing`       | Research, essays, poems                         | launch |
| hall      | Theatre          | `/presentations` | Talks                                           | launch |
| community | Community Center | `/resources`     | Resources                                       | launch |
| gallery   | Studio           | `/art`           | Art                                             | later  |
| coffee    | Coffee shop      | none yet         | Poems                                           | later  |

Places open in stages. Only places at the current stage or earlier are built, listed and given pages. The current stage is `STAGE` in `src/lib/content/index.js`. A place that is not open stays dark in the city and its entries have no pages. An open place needs a `path`, or the build fails.

Each place in `places.json` also carries its position and size on the board, its colors, which way its front faces, and an optional `accent` color its pages use.

## Kinds

A kind says what an entry is. It decides which place shows it, where its URL is, the label in lists and the verb on its button.

```json
{
	"id": "essay",
	"label": "Essay",
	"verb": "Read the essay",
	"place": "library",
	"name": "Essays",
	"summary": "Essays on technology, mental health and the people on both sides of the screen.",
	"schema": "Article"
}
```

- Entries live under their section: the place's `path`, so an essay is at `/writing/<slug>`.
- `section` names another section instead. This lets poems move to the Coffee shop and stay at `/writing/<slug>`.
- `path` adds a segment under the section, and gives the kind an index page there. Career chapters live at `/about/career/<slug>`.
- `top: true` puts entries at `/<slug>`, for pages people expect at the top level: contact and the City Hall pages.
- `lists` names a kind with a path. The entry sits at that kind's address in place of its index page, and the listed entries become its children. The résumé lists the chapters: it is at `/about/career`, a chapter's breadcrumb and way back lead to it, and closing a chapter in the city returns to it. Its page shows them with `<Experience />`. The chapters stay off the room's rail and the Apartment's page, since the résumé links them.
- `intro: true` makes the entry lead its place's page as well. The bio is at `/about/bio`, and its text also opens `/about`, which search engines are told is the main copy.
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

| Field      | Required | What it does                                                                                                                                                          |
| ---------- | -------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `title`    | yes      | The title                                                                                                                                                             |
| `kind`     | yes      | One of the ids in `kinds.json`                                                                                                                                        |
| `summary`  | yes      | One or two sentences, at most 300 characters. Shown in the rail, the card, the page head and search                                                                   |
| `date`     | no       | `YYYY-MM-DD`                                                                                                                                                          |
| `order`    | no       | A whole number. Ordered entries come first in the room. The rest follow, newest first                                                                                 |
| `draft`    | no       | `true` hides the entry everywhere                                                                                                                                     |
| `image`    | no       | A file in `static/images/`. The social preview picture                                                                                                                |
| `link`     | no       | A full URL, when the work itself lives elsewhere                                                                                                                      |
| `was`      | no       | One or more old paths that redirect here                                                                                                                              |
| `tags`     | no       | A list of words                                                                                                                                                       |
| `venue`    | no       | Where it was published or given                                                                                                                                       |
| `doi`      | no       | A research article's DOI                                                                                                                                              |
| `citation` | no       | How to cite it. The page has a copy button                                                                                                                            |
| `video`    | no       | A YouTube or Vimeo URL. The page shows it behind a facade                                                                                                             |
| `note`     | no       | A closing line under the body                                                                                                                                         |
| `category` | no       | An organization's `cause`, `community` or `resource`: its color and icon at the Community Center, and its label (Cause, Community or Resource) in place of the kind's |

Every field is checked at build time. A wrong value fails the build with a message naming the file and the field.

### The body

The body is markdown. It can also use the reading blocks (points, quotes, figures, galleries, video) by importing them from `$lib/components/reading`. See [ui.md](ui.md#the-reading-surface).

Pictures shown in the body live next to the markdown in `src/content/<place>/images/` and are written as `<enhanced:img>`. The build makes the sizes and formats. The `image` in the frontmatter stays in `static/images/`, because social tags need a plain URL.

A page can hold a component instead of prose. The Configuration page is just the settings component.

## Copy

Every word the site shows is in `strings.json`: the identity block, the intro, rail labels, hints, announcements, the ride, settings, forms, the 404 page and page metadata. Components and the city read them through `S`, and `say()` fills in `{slots}`.

Edit wording there, never in a component. The wording rules are in [voice.md](voice.md).

## URLs

A URL says what the content is, never which building shows it. That reads well in a search result and never has to change later, even if a building does.

| URL                          | The page                                | What the city does                         |
| ---------------------------- | --------------------------------------- | ------------------------------------------ |
| `/`                          | The rail                                | Shows the whole city                       |
| `/writing`                   | A section: its description and contents | Enters the Library                         |
| `/writing/digital-self-care` | One entry                               | Enters the Library and opens the entry     |
| `/about`                     | The Apartment's section, led by the bio | Enters the Apartment                       |
| `/about/bio`                 | The bio                                 | Enters the Apartment and opens the bio     |
| `/about/career`              | The résumé, which links every chapter   | Enters the Apartment and opens the résumé  |
| `/about/career/ascent`       | One chapter                             | Enters the Apartment and opens the chapter |
| `/contact`                   | A top-level entry                       | Enters the Apartment and opens the letter  |
| `/info`                      | City Hall's section                     | Enters City Hall                           |
| `/privacy`, `/configuration` | Top-level entries                       | Enters City Hall and opens the window      |
| `/directory`                 | Every place and entry as plain text     | Shows the city behind, nothing else        |

One route file, `src/routes/[...path]`, serves every page but the home page and the directory, at any depth. It asks the content layer what the address means, and lists every page for prerendering. Adding content adds pages. The route does not change.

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
