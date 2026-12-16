# library-website-

## Hero images (`images/hero/`)

| File | Size | Use |
|---|---|---|
| `patha-hero-desktop-16x9-navy.webp` | 1920×1080 | Desktop hero (navy fade on the left for text) |
| `patha-hero-desktop-16x9.webp` | 1920×1080 | Desktop hero, no tint |
| `patha-hero-desktop-wide.webp` | 2400×1000 | Wide desktop banner |
| `patha-hero-mobile-9x16.webp` | 1080×1920 | Mobile hero |
| `patha-hero-mobile-4x5.webp` | 1080×1350 | Mobile cards / social |

Each also has a `.jpg` fallback.

```html
<picture>
  <source media="(max-width: 768px)" srcset="images/hero/patha-hero-mobile-9x16.webp">
  <img src="images/hero/patha-hero-desktop-16x9-navy.webp" alt="Speaker at Patha"
       style="width:100%;height:100%;object-fit:cover;object-position:right center;">
</picture>
```
