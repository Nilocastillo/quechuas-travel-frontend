# Design system: Quechuas Travel front

Marketplace line (GetYourGuide-like): white pages, photo-led tour cards, carousels, one brand blue.
Tripadvisor green only appears on review surfaces. Tokens live in `src/styles/global.css` (`@theme`).

## Color

| Token                                                 | Use                                                                                                       |
| ----------------------------------------------------- | --------------------------------------------------------------------------------------------------------- |
| `ink`                                                 | Headings, primary text on light surfaces, dark heroes                                                     |
| `body` / `muted`                                      | Body text / secondary text and section intros                                                             |
| `line`, `surface`, `surface-soft`                     | Borders, grey cards, soft grey bands                                                                      |
| `brand`, `brand-soft`                                 | Accent and icon circles (`brand-soft` background + `primary` icon)                                        |
| `primary`, `primary-hover`                            | Buttons, links, figures; `primary-hover` for solid brand cards (white text passes AA)                     |
| `tripadvisor`, `tripadvisor-deep`, `tripadvisor-soft` | Review band only: `deep` for text/stars, `soft` for the band, base green for borders                      |
| `whatsapp`                                            | WhatsApp icon accents                                                                                     |
| `danger`                                              | Form errors                                                                                               |
| `petrol`, `petrol-soft`                               | Secondary highlight surfaces only (day badges, price header, icon circles, list marks); never text colour |

Never put grey (`muted`) text on a coloured band smaller than 16px; use `body` or the band's deep tone.

## Typography

Plus Jakarta Sans (self-hosted via Astro fonts). Page titles: `h1` in heroes (`text-[2.5rem] sm:text-6xl md:text-7xl`).
Section titles: always `.section-title` (24px, 28px from md). Section intros: `.section-intro` (muted, 65ch).

## Layout and spacing

- Container: `.wrap` (max 80rem, responsive side padding).
- Every page section is a `Section` (`src/components/ui/Section.astro`):
  - `tone="plain"` (default): white, space above only (`pt-14` / `md:pt-20`).
  - `tone="soft"` or `"tripadvisor"`: full-bleed band with `py-14` / `md:py-20` and the same space above;
    `flush` removes that space so two bands touch.
  - The last section of a page adds `class="pb-14 md:pb-20"` (CtaBand does it by default via `closing`).
- Alternate band tones so two tinted bands never sit next to each other (white between them).

## Components

| Component                                 | Where                                    | Notes                                                                                                                            |
| ----------------------------------------- | ---------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| `PageHero` (`ui/`)                        | Destination, Sobre nosotros, Contáctanos | Full-bleed photo under the transparent header; pages pass `overlayHeader` to BaseLayout. `intro` slot + default slot for actions |
| Home `Hero`                               | Home only                                | Centered headline + QuickSearch                                                                                                  |
| `SectionHeader` (`ui/`)                   | Every section heading                    | Title left, optional "Ver todo" right; intro as `intro` text or default slot (rich text)                                         |
| `FeaturedTours` + `TourCard` + `Carousel` | Tour rows                                | Same card everywhere                                                                                                             |
| `CtaBand` (`ui/`)                         | Page endings / mid-page CTA              | `tone="brand"` = solid `primary-hover` card with white button                                                                    |
| `FaqSection` + `FaqList` (`ui/`)          | FAQ blocks                               | Title/intro props; answers render Blocks; emits FAQPage JSON-LD                                                                  |
| `ContactPanel` (`contact/`)               | Home contact block, Contáctanos          | Google Maps embed (place cid) + form (WhatsApp until Resend, see TODO)                                                           |
| `ReviewCard`                              | Reviews                                  | `tone="tripadvisor"` only on the home review band                                                                                |

## Surfaces

- Cards: `rounded-2xl border border-line bg-white`; raised cards add `shadow-raised` (hover `shadow-raised-hover`).
- Review band cards and summary: `shadow-tripadvisor`.
- Icon circles: `size-12 rounded-full bg-brand-soft text-primary`.
- Photos: `rounded-2xl object-cover`; decorative photos get `alt=""`, content photos a real description.

## Rules

- No eyebrow/kicker labels above headings; the heading carries the section.
- Content the client edits lives in Strapi; fixed UI copy lives in the component.
- Images: local assets in `src/assets/` through `astro:assets` `<Image>`; Strapi media is optimized at build.
