# Voice

How the site talks. All of it lives in `src/content/strings.json`.

## Rules

1. **Meaning first.** Every label says what happens in plain words. Read it alone, out of context, as a screen reader lists buttons. If it is unclear, rewrite it.
2. **The pattern never changes.** Verb plus object, same position, same arrow. The words vary; the shape does not.
3. **The visible label is the accessible name.** No `aria-label` that replaces visible wording. Voice-control users say what they see.
4. **Same function, same label.** Closing a page is always "Back to the [place]". The Directory is always "Directory". Entrances may vary because each goes somewhere different.
5. **Humor never carries information.** Remove the joke and the sentence must still work. Jokes go in surrounding text, never in buttons.
6. **Sight-neutral language** wherever a screen reader might speak it: "there is", "you'll find", "ahead". Never "as you can see".
7. **One strings file.** All recurring copy is in `strings.json`, keyed by place and type, so wording is edited in one place.

Use straight apostrophes in copy.

## Tiers

| Tier          | Voice                                      | Where                                                            |
| ------------- | ------------------------------------------ | ---------------------------------------------------------------- |
| City chrome   | Varies by place, has personality           | Entering places, arrival announcements, intro, hints             |
| Objects       | Varies by object type, plain verbs         | "Read the essay", "Watch the talk"                               |
| Pages         | Neutral, consistent                        | Page headers, "Back to", "Next in"                               |
| Utility       | Plain, identical everywhere, never playful | Settings, privacy, forms, errors, Directory, Contact, skip links |
| Humor budget  | Dry, occasionally dark, short              | 404 and Lost & Found, empty states, loading                      |
| Never playful | Careful and direct                         | Crisis resources, consent, error messages, sensitive essays      |

## Identity

The rail header is on every view. It says what the owner does in plain, specific words. The word "software" appears in it on every view.

> **Diana Steakley-Freeman**
> Public interest technologist
> Software · Systems · Science · Society

The intro, on a first visit:

> Hi, I'm Diana.
> The things we build become the places we live. Welcome to my corner of the internet.

Keep it plain, not academic.

## Entering, opening, leaving

### Entering a place

The rail shows "Step inside" for every place. The place's own invitation shows under the room's description once inside.

| Place            | Invitation             | Arrival announcement                              |
| ---------------- | ---------------------- | ------------------------------------------------- |
| Home             | Come on in             | You let yourself in.                              |
| Workshop         | Have a look around     | You step into the workshop. The server rack hums. |
| Library          | Step inside            | You step into the reading room.                   |
| Theatre          | Take your seat         | You find your seat as the house lights dim.       |
| Community Center | Drop in                | You drop in at the community center.              |
| City Hall        | Step up to the counter | You step into City Hall. Window 1 is open.        |

### Opening things

The verb is the kind's `verb` in `kinds.json`.

| Kind           | Label                 |
| -------------- | --------------------- |
| Essay          | Read the essay        |
| Research       | Read the article      |
| Case study     | Read the case study   |
| Talk           | Watch the talk        |
| Poem           | Watch the poem        |
| Art            | See the work          |
| Résumé         | Read my résumé        |
| Contact        | Write to me           |
| About          | Read about me         |
| Site page      | Go to Window 1 (2, 3) |
| Career chapter | Read the chapter      |

Opening announces "Opened [title]". Framing an item without opening it says "Looking at [title]".

### Leaving

| Moment         | Label                                                                  | Announcement                     |
| -------------- | ---------------------------------------------------------------------- | -------------------------------- |
| Closing a page | Back to the [place]. Home: "Back home". City Hall: "Back to City Hall" |                                  |
| Leaving a room | The city                                                               | You step back out onto [street]. |
| Overview       | See the whole city                                                     | The city spreads out below you.  |

Streets: Home and Community Center lead onto Cermak Road, everything else onto Randolph Street.

## Everywhere else

### Rail and hints

| Where                | Copy                                                          |
| -------------------- | ------------------------------------------------------------- |
| Rail hint (desktop)  | Click a place to get a closer look. Drag the city to explore. |
| Rail hint (phone)    | Swipe to visit a place. Tap one to step inside.               |
| Room hint (phone)    | Swipe through what's here. Tap one to open it.                |
| Arrow pad hint       | Arrow keys, Enter and Esc work too                            |
| Skip link            | Skip to the list of places                                    |
| Skip link, in a room | Skip to what's in this room                                   |

### Intro

| Element  | Copy                                                                                 |
| -------- | ------------------------------------------------------------------------------------ |
| Greeting | Hi, I'm Diana.                                                                       |
| Line     | The things we build become the places we live. Welcome to my corner of the internet. |
| Button   | Enter the city                                                                       |
| Replay   | Replay intro                                                                         |

### States

| State               | Copy                                                                                                      |
| ------------------- | --------------------------------------------------------------------------------------------------------- |
| Loading             | Building the city…                                                                                        |
| Failed to load      | The city couldn't load. Reload the page to try again.                                                     |
| No JavaScript       | This page needs JavaScript to show the city.                                                              |
| No 3D               | This city needs 3D graphics your browser can't show right now. Everything is here as plain pages instead. |
| Placeholder content | The full page for this is on its way.                                                                     |
| Empty room          | Never shown. Places without content do not exist.                                                         |

### Forms and confirmations

| Moment          | Copy                                     |
| --------------- | ---------------------------------------- |
| Message sent    | Thanks. Your message is on its way.      |
| Send failed     | That didn't send. Try again in a moment. |
| Invalid email   | That doesn't look like an email address. |
| Setting saved   | Saved on this device.                    |
| Citation copied | Citation copied.                         |
| Copy failed     | That didn't copy. The citation is below. |

The pattern for a missing field: say what is needed, in a sentence, next to the field.

### Lost & Found (404)

> That page isn't here. It may have moved, or the address may have a typo.

Always followed by the same two links: **Open the Directory** and **Back to the city**.

Other variants were drafted and are not in: Road closed, Vacant lot, Delayed on the L, Dibs, The lake.

### Page metadata

Search snippets are often the first words anyone reads. They must say "software".

| Field            | Pattern                                                                                                                                                  |
| ---------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Site title       | Diana Steakley-Freeman: Public interest technologist                                                                                                     |
| Page title       | [Page title] · Diana Steakley-Freeman                                                                                                                    |
| Site description | Diana Steakley-Freeman is a public interest technologist in Chicago: a software engineer and social scientist. Essays, research, talks and case studies. |
| Page description | The entry's summary, at most 160 characters                                                                                                              |

## Open decisions

- Final wording of the invitations, especially "Step up to the counter" and "Drop in".
- Whether any of the other 404 variants ship, and whether they rotate.
