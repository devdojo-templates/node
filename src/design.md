# Node — design system

## Atmosphere
A personal site with the volume turned all the way down. There is no header
bar, no hero, no cards, and no colour. The page is a warm grey sheet with two
columns — a narrow one for labels, dates and years, a wide one for the actual
words — and hairlines that follow those columns rather than crossing the
whole page. Hierarchy comes from ink against muted grey and from the space
between blocks, never from making anything bigger. Almost nothing moves: the
command menu when someone opens it, and the island cluster when they arrive on
a new page.

The reference points are the quiet end of the personal web: sites that expect
to be read rather than toured. Nothing here should feel like it is trying to
convert you.

## Colors
| Token | Light | Dark | Role |
|---|---|---|---|
| canvas | `#F6F6F5` | `#111110` | the page ground, a warm grey rather than a cool one |
| surface | `#FFFFFF` | `#1A1A18` | the command menu panel |
| raised | `#ECECEA` | `#242421` | row hover, the "Present" pill, inline code |
| ink | `#161615` | `#EDEDEA` | all primary text |
| muted | `#6B6B66` | `#9A9A92` | labels, dates, descriptions, secondary lines |
| faint | `#A3A39C` | `#6E6E68` | decorative only — list markers and rest-state underlines |
| line | `#E3E3DF` | `#2A2A27` | every hairline |
| accent | `#161615` | `#EDEDEA` | equals ink, deliberately |

**There is no chromatic accent.** That is the design, not an omission. Emphasis
is ink, recession is muted, and the focus ring is a two-pixel ink outline with
an offset. Adding a brand colour to a Node site does not customise it; it
removes the only idea it has. If a site built on this template needs a colour,
give it one place to live — a link hover, or nothing.

**The portrait is black and white**, and shipped as true neutral grey (every
pixel's channels equal). It is the only photograph in the template, so a colour
one would be the single chromatic thing on an otherwise achromatic page —
louder than any accent this design refuses to have. Greyscale also means one
file reads correctly on both the light and the dark canvas. Swap in another
photograph and desaturate it first.

`faint` is **2.35:1 on canvas in light** — under both the 4.5:1 text floor and
the 3:1 floor for icons and UI edges. It therefore never touches text, an
icon, or a placeholder; prose list markers and rest-state underlines are its
entire job, and both are decoration sitting beside something legible. Anything
a reader reads is `muted` (4.95:1 light, 6.67:1 dark) or `ink`.

Dark is a real second palette, not an inversion. It follows the operating
system by default and is overridden by a `data-theme` attribute on `<html>`,
which the footer switch and the command menu both write to `localStorage`.
Because every token is a CSS variable behind `@theme`, there is not a single
`dark:` class in the markup — swapping the `--c-*` values repaints everything.

## Typography
Two faces, one job each.

- **Inter** (`--font-sans`) is the interface: body copy, lists, metadata,
  the command menu, the footer. Feature settings `cv02 cv03 cv04 ss03` for the
  open four, six and nine and the round quotes.
- **Literata** (`--font-display`) is the reading voice: every heading on the
  site, the year and label marginalia in the left column, essay titles, and
  the body of an essay itself. It was drawn for sustained screen reading,
  which is exactly what this template is for.

The scale is almost flat, on purpose. Four steps exist in the entire system:

- body and UI — `1rem` at `1.5`–`1.75` line-height
- metadata — `1rem` on mobile, `0.875rem` from `sm` (reading times, colophon)
- list titles in an archive — `1.125rem`
- page and essay titles — `1.5rem`, `tracking-tight`

Nothing is larger than that. A site with no display type has to earn its
hierarchy with colour and space, and that constraint is what keeps Node from
looking like every other portfolio.

## Spacing & radius
Content sits in `max-w-3xl` with `px-6`, and every section repeats that
container so the left edges never drift. Inside it, `page-grid` lays out a
`10rem` label column and a fluid content column with a `--spacing(12)` gutter,
collapsing to one column below `md`.

Section rhythm is `pt-10 pb-12` on mobile and `pt-12 pb-16` from `md`; list
rows inside a section step at `pt-9`/`md:pt-11`. The first section on any page
opens with `pt-24`/`md:pt-32`. Radii are small and few: `rounded-md` on menu
and list rows, `rounded-xl` on the command panel, `rounded-full` on the island
button, the avatar, and the one pill.

## Components
**The rule.** Section dividers are two one-pixel bars — one per grid column —
with the gutter left open between them, written inline at the top of each
section's grid rather than shared as a component (an `<x-…>` tag would show up
in the visual editor as a selectable block with no fields). Full-width rules
are not used anywhere; the open gutter is a signature and it is cheap to lose
by accident.

**The command menu** is the site's navigation and its only moving part. A
frosted 48px island sits fixed at the top left; it and `⌘K` open a native
`<dialog>` carrying pages, essays, projects, elsewhere links, and the theme
switch, with live filtering, arrow-key selection, and Enter to go. Because
navigation lives here, there is no header bar to keep aligned and no mobile
menu to build twice.

**The island cluster.** The home page shows the command button alone. Every
other page sets `showHome` on the layout, which puts a Home button in front of
it; on arrival that button eases in while the command button slides one 3.5rem
step to the right — its own width plus the gap — into its new place. Both
buttons are laid out in their finished positions, and the animation only runs
while `js-motion` is on the root, so no scripting and reduced motion both get
the finished cluster with no movement. The keyframes animate `transform`;
Tailwind v4 compiles the hover `scale-105` to the separate `scale` property, so
the two never contend, and `backwards` (never `both`) keeps the finished
animation from owning `transform` afterwards.

**Rows, not cards.** Every list — writing, projects, contact links — is an
anchor row that washes to `raised` on hover and slides a small arrow in from
the right. Internal destinations get a right arrow, external ones an
up-right arrow. There are no cards anywhere in this template and adding one
would be the first thing a reader noticed.

**States.** Colour changes on hover are instant; only things that move get a
transition, at `150ms ease-out`. Every interactive element carries a visible
`focus-visible` ink ring at `outline-offset-2`.

## Voice
First person, short declaratives, sentence case, full stops on full sentences.
Specific over enthusiastic: name the constraint, name what happened. No
exclamation marks, no "seamless", no "powerful", no em-dash-joined marketing
triplets. The essays are the product — they should read like someone who has
had the argument, not someone describing it.

## Anti-patterns
No hero. No cards. No eyebrow labels above headings — the left column is
marginalia beside content, which is a different thing. No section numbering.
No gradient, anywhere. No emoji standing in for an icon. No full-width rules.
No scroll-triggered reveals: the page paints complete on first frame. The only
authored motion is the island cluster's arrival and the command menu's open,
both tied to something the reader did rather than to scrolling. No chromatic
accent. No type larger than `1.5rem`.

## Tokens
```css
@theme {
    --color-canvas: var(--c-canvas);
    --color-surface: var(--c-surface);
    --color-raised: var(--c-raised);
    --color-ink: var(--c-ink);
    --color-muted: var(--c-muted);
    --color-faint: var(--c-faint);
    --color-line: var(--c-line);
    --color-accent: var(--c-accent);
    --color-accent-ink: var(--c-accent-ink);

    --font-sans: "Inter", ui-sans-serif, system-ui, sans-serif;
    --font-sans--font-feature-settings: "cv02", "cv03", "cv04", "ss03";
    --font-display: "Literata", ui-serif, Georgia, serif;
}
```
