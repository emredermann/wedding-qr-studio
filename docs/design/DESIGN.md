# Mira design system

The look is built from the product's own world, not from a template. Before
changing a colour, font or section, read this page.

## Direction

- **Product:** guests scan a printed QR card at an event and leave their photos and videos in the host's Google Drive, with no app to install. Invitations and seating sit in the same place.
- **Character:** hospitable, exact, a little festive.
- **World:** the reception table at night. Printed place cards, candlelight, and a guest book signed in blue-black ink.
- **Opening:** the "Mira" wordmark fly-through. Scrolling flies into the stem of the "i" until its ink fills the screen.
- **Moment:** that ink becomes the night table. A table card stands next to the album it fills, and the photos "develop" in as the album scrolls into view. It is the only place with rich colour. Everything around it stays quiet.
- **Signature:** frame numbers on guest photos (`128`, `127`…), like a contact sheet. They only appear where photos do.

## Tokens (`src/app/globals.css`)

| Role | Value |
| --- | --- |
| Page (`stone-50`) | `#f8f6f3`, warm bone paper (hue 75, chroma ≤ 0.01). Never yellow cream |
| Text (`stone-900`) | `#1f1c19` |
| Secondary text (`stone-600`) / muted (`stone-500`) | `#605c57` / `#746f6a` |
| Hairlines | `stone-200`, or `stone-900` at 7% |
| Accent (`amber-*` scale = guest-book ink) | `amber-600` `#2e5689`, slate ink (hue 255, chroma ≤ 0.1; never violet, hue 270–330): primary selection, focus ring, the one figure that matters |

- **Type:** Nunito Sans for the interface, 400 and 500 only: hierarchy comes from size and colour, never from bold. Newsreader (`font-brand`, light 300–350, optical sizes) is for the wordmark and landing headlines only. Use sentence case everywhere: no tracked capitals or eyebrows above headings, and no trailing periods on headings.
- **Radius:** 10px for controls, 16px (`rounded-2xl`) for cards and panels. Language pills and avatars are the only pills.
- **Printed things (after Hallmark's Atelier):** table cards, the album mat and other paper objects use `.stock` (cotton fibre, light from the top left, lit edge, pressed type; `--stock` sets the colour, `.stock-frame` adds the inner printed frame). Never a flat white card for something that is printed.
- **Landing controls:** a hairline-outlined button (3px corners) that fills with ink on hover, beside an underlined text link. No colour-filled buttons on the landing page.
- **Timetables:** the guest programme is a ruled table: time, line icon, name; a finished row is muted, never struck through.
- **Depth:** light, neutral shadows (`0 8px 24px rgba(31,28,25,.08)`). No coloured glow and no glass.
- **Motion:** one curve (`--ease-out`, `cubic-bezier(0.22,1,0.36,1)`). The landing page has the wordmark fly-through and the photo develop (`mira-develop`, scroll-driven where supported) and respects `prefers-reduced-motion`. Avoid `transition-all` and hover lifts.
  The fly-through is the one deliberate scroll effect; do not add others.

## Do not

Purple/blue gradients, gradient text, emoji as icons, `✨ New` badges,
tracked-uppercase labels, eyebrows, 01/02/03 numbering for things that are
not a sequence, made-up metrics or testimonials, scroll effects beyond the
fly-through.

## Photographs and screenshots

- Guest photos on the landing page are openly licensed Wikimedia Commons
  photos picked with the Hallmark photo library (Nutlope/hallmark). Sources and
  credits: `scripts/landing-shots/photos/credits.json`, mirrored in
  `src/lib/landing-photos.ts`. Every photo is credited with a link on
  `/fotograf-kaynaklari`, linked from the footer (CC BY and CC BY-SA require
  it; do not remove the page or the link). Use only photos with such a licence, or the
  host's own with consent; never stock sites.
- App screens are real screenshots, not drawings: run the dev server, then
  `node scripts/landing-shots/capture.mjs scripts/landing-shots/photos`
  (sample event in `fixtures.mjs`). Frame them with the card radius and a
  hairline outline, never a drawn device frame.

Sources: Nutlope/hallmark (Atelier theme), heydamir/unslop (CC BY 4.0), pbakaus/impeccable,
anthropics/skills frontend-design, jakubkrehel/skills, emilkowalski/skills,
vercel-labs web-design-guidelines.
