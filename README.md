# Export company website

Static site based on the ALT Distribution site (https://alt-distribution.vercel.app), with a new home page hero.

- `index.html`, `about.html`, `services.html`, `news.html`, `contact.html`: pages copied from the live ALT Distribution site. They load Framer's runtime, fonts and images from framerusercontent.com.
- `assets/home/`: the new home hero (HTML, CSS, JS and ship photo from Unsplash).
- `scripts/build-home.py`: injects `assets/home/hero.html` into `index.html`. Run `python3 scripts/build-home.py` after editing the hero.

## To do before going live
- Contact forms post to `https://formsubmit.co/ajax/YOUR-EMAIL@example.com` (in every page). Replace `YOUR-EMAIL@example.com` with your email.
- The hero's Tracking and Schedules results are sample data. Connect a real tracking API later.
- Links to `services/*.html` and `news/*.html` were already broken on the original site.

Run locally: `python3 -m http.server` and open http://localhost:8000.
