# Qubit-IL logo files

| File | Use on |
|---|---|
| `qubit-il-logo.svg` | Light backgrounds. Cyan ring, navy lettering (`#090c1c`). |
| `qubit-il-logo-white.svg` | Dark backgrounds and photos. Cyan ring, white lettering. |
| `qubit-il-mark.svg` | The ring alone: avatars, favicons, and anywhere smaller than the minimum size below. |
| `qubit-il-wordmark-*.png` | The original raster files the SVGs were rebuilt from. Keep them for reference, not for new work. |

On the website the logo is the `<Logo />` component (`src/components/layout/Logo.tsx`). It draws the same geometry from `src/design/logo.ts`, and its lettering follows the theme's text color.

## Rules

- **Colors.** The ring is always signal cyan `#12bfe3`. The lettering is navy `#090c1c` on light backgrounds and white on dark ones. Don't recolor, add gradients or effects, or put the logo on the aqua or teal tiles.
- **Clear space.** Keep space equal to the height of the "Q" (about a third of the logo's height) free on every side.
- **Minimum size.** The full lockup should be at least 140 px wide on screen (35 mm in print), so the tagline stays readable. Below that, use the mark on its own.
- **Don't** stretch it, rotate it, rearrange the ring and the text, or retype the name in another font.

## Provenance

These SVGs were rebuilt in November 2026 from the 1008×336 PNGs:
- The ring is exact geometry: 14 arcs around one center.
- The lettering is traced outlines.

They're accurate enough for screens, social images, decks and normal print. For very large print (banners, signage), get the designer's original vector file, or have the lettering redrawn, since the traced outlines show small irregularities when enlarged a lot.
