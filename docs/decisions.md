# Decisions

- Images: local neutral SVG illustrations in `/public/images` (no unverified remote URLs). See `images.md`.
- Header phone number and all "Call" buttons open the chat widget in emergency mode (no `tel:` link).
- The mobile menu uses a native `<details>` element, so no client JS is needed for it.
- Site-wide noindex: `robots.txt`, Next `metadata.robots` and an `X-Robots-Tag` header.
