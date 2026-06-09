# S&Savor — Handcrafted Cakes & Desserts

A premium, scroll-driven single-page website for **S&Savor** ([@snsavor](https://www.instagram.com/snsavor/)) — an artisan bakery specialising in custom celebration cakes, cupcakes, desserts, pastries and catering.

As you scroll, a real cake **assembles itself frame-by-frame** on a canvas (240 frames extracted from video), while the Home, Services, About and Contact sections animate in over the top with smooth scrolling.

## Live site

Hosted on GitHub Pages → **https://geminiforme02-bit.github.io/savor/**

## Tech

- Vanilla HTML / CSS / JS — no build step
- [Lenis](https://github.com/darkroomengineering/lenis) smooth scroll
- [GSAP](https://gsap.com/) + ScrollTrigger for choreography
- Canvas frame rendering bound to scroll progress
- Google Fonts: Fraunces (display) + Inter (body)
- Fully responsive (desktop side-zone layout → mobile centred cards)

## Run locally

```bash
node serve.mjs        # serves the project at http://localhost:3000
```

## Project structure

```
index.html         # markup: loader, hero, canvas, sections, CTA
css/style.css       # warm-artisan theme + responsive layout
js/app.js           # scroll engine: Lenis, frame playback, animations
frames/             # 240 webp frames of the cake assembling
serve.mjs           # tiny static dev server
screenshot.mjs      # headless screenshot helper (dev only)
```

## Notes for the client

- **Contact:** orders currently route to Instagram DMs ([@snsavor](https://www.instagram.com/snsavor/)). The phone (`+1 (555) 000-0000`) and email (`hello@snsavor.com`) in the Contact section are **placeholders** — send your real details and they'll be dropped in.
- Stats (100% handmade, 24h fresh, 50+ flavours, 5★) are friendly defaults and easy to adjust in `index.html`.
