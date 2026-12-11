# Mahira Select

A browser-only, private heritage-fashion storefront concept that combines the Mahira Select guide with motion inspired by Oryzo. Run locally with any static server whose document root is `dist/`. All routes are hash routes, so no rewrite rules are needed. The catalog, menus and checkout share one source in `dist/app.js`.

The curtain and section reveals use GSAP; fine-pointer scroll uses Lenis without page snapping. `weave.js` is the scroll-and-pointer driven Three.js fabric. On devices without WebGL2, `weave-fallback.js` projects and shades the fabric in Canvas 2D. Reduced-motion mode displays the static swatch.

Campaign art is generated for this demonstration and the catalog is illustrative. Cart, wish list, saved demo addresses, mock profiles, and demo orders stay in local browser storage. No payment processor, social sign-in, email sender, or fulfillment is connected. Use fictional checkout details.
