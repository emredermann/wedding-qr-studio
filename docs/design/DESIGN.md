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
| Page (`stone-50`) | `#f3f4f4`, cool paper. Never cream |
| Text (`stone-900`) | `#17181a` |
| Secondary text (`stone-600`) / muted (`stone-500`) | `#505357` / `#6b6f73` |
| Hairlines | `stone-200`, or `stone-900` at 7% |
| Accent (`amber-*` scale = guest-book ink) | `amber-600` `#3649a2`: primary selection, focus ring, the one figure that matters |

- **Type:** Nunito Sans for the interface, 400 and 500 only: hierarchy comes from size and colour, never from bold. Newsreader (`font-brand`, light 300–350, optical sizes) is for the wordmark and landing headlines only. Use sentence case everywhere: no tracked capitals or eyebrows above headings, and no trailing periods on headings.
- **Radius:** 10px for controls, 16px (`rounded-2xl`) for cards and panels. Language pills and avatars are the only pills.
- **Depth:** light, neutral shadows (`0 8px 24px rgba(23,24,26,.08)`). No coloured glow and no glass.
- **Motion:** one curve (`--ease-out`, `cubic-bezier(0.22,1,0.36,1)`). The landing page has the wordmark fly-through and the photo develop (`mira-develop`, scroll-driven where supported) and respects `prefers-reduced-motion`. Avoid `transition-all` and hover lifts.
  The fly-through is the one deliberate scroll effect; do not add others.

## Do not

Purple/blue gradients, gradient text, emoji as icons, `✨ New` badges,
tracked-uppercase labels, eyebrows, 01/02/03 numbering for things that are
not a sequence, made-up metrics or testimonials, scroll effects beyond the
fly-through.

## Open

Photos in the hero and mock-ups are tonal stand-ins (`PHOTO` in
`src/app/page.tsx`). Replacing them with real event photos you have rights to
is the biggest step left toward a premium look.

Sources: heydamir/unslop (CC BY 4.0), pbakaus/impeccable, Nutlope/hallmark,
anthropics/skills frontend-design, jakubkrehel/skills, emilkowalski/skills,
vercel-labs web-design-guidelines.
