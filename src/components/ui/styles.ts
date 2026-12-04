/**
 * Shared type scale and form styles, so every screen uses the same sizes.
 *
 * - One interface typeface (Nunito Sans), weights 400 and 500 only. `font-serif` is kept as the class
 *   name for large in-app headings (medium weight, tighter tracking; see
 *   globals.css); only the Mira wordmark and the landing page headlines use
 *   the display face (`font-brand`, Newsreader).
 * - Radius by size: controls 10px, cards 16px; nothing else is a pill.
 * - Section/card headings: semibold, text-base.
 * - Inputs are 16px on phones (iOS zooms into smaller inputs) and 14px from `sm`.
 */
export const ui = {
  /** Heading of a card or section inside a page. */
  sectionTitle: "text-base font-medium text-stone-900",
  /** Small caption above a form control. */
  label: "mb-1.5 block text-xs font-medium text-stone-600",
  /** Helper text under a heading or control. */
  hint: "text-xs leading-relaxed text-stone-500",
  /** Text input, select and textarea. */
  input:
    "w-full rounded-[10px] border border-stone-300 bg-surface px-3.5 py-2.5 text-base outline-none transition-colors focus:border-amber-600 sm:text-sm",
  /** Compact input for dense editors (programme rows, card designer). */
  inputCompact:
    "w-full rounded-[10px] border border-stone-300 bg-surface px-3 py-2 text-base outline-none transition-colors focus:border-amber-600 sm:text-sm",
  /** Checkbox: fixed size, never squeezed by long labels. */
  checkbox: "h-5 w-5 shrink-0 cursor-pointer accent-stone-900",
  /** White rounded card. */
  card: "rounded-2xl border border-stone-200 bg-surface p-5",
} as const;
