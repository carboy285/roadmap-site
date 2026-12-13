# Roadmap website

This repository powers https://carboy285.github.io/roadmap-site/ from main. The iOS project and API are separate.

- Edit content/home.html, assets/site.css and assets/site.js. Shared navigation and SEO live in scripts/build.mjs. Configure support in assets/config.js.
- Run `node scripts/build.mjs` and commit generated HTML and eula.txt with the sources. No build dependencies. Serve the directory locally with `python3 -m http.server 4318 --bind 127.0.0.1`.
- Keep asset URLs relative for GitHub Pages. The trail’s SVG coordinates match the 1774 × 887 illustration. The demo uses sample tasks and the tour uses actual app captures. Check all three steps and replay, keyboard navigation, reduced motion, narrow screens and the desktop sticky tour.
- Early access opens an email draft. There is no subscriber database or automated email. Replace with an approved TestFlight or App Store link once available. Classroom is in testing and Canvas depends on school setup.
- DM Sans and Newsreader are self-hosted with their OFL licenses in assets.
