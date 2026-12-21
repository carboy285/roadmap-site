# Roadmap website

This repository powers https://carboy285.github.io/roadmap-site/ from main. The iOS project and API are separate.

- Edit content/home.html, assets/site.css and assets/site.js. Shared navigation and SEO live in scripts/build.mjs. Edit support instructions in content/support.html.
- Run `node scripts/build.mjs` and commit generated HTML and eula.txt with the sources. No build dependencies. Serve the directory locally with `python3 -m http.server 4318 --bind 127.0.0.1`.
- Keep asset URLs relative for GitHub Pages. The trail’s SVG coordinates match the 1774 × 887 illustration. The demo uses sample tasks and the tour uses actual app captures. Check all three steps and replay, keyboard navigation, reduced motion, narrow screens and the desktop sticky tour.
- Early access is the public TestFlight link (https://testflight.apple.com/join/vVuB8equ) in content/home.html. Replace with an approved App Store link once available. Classroom is in testing and Canvas depends on school setup.
- The Google Search Console verification meta tag lives in scripts/build.mjs (homepage head only). Keep it so the site stays verified.
- SEO: canonical URLs come from scripts/build.mjs; SoftwareApplication + FAQ structured data lives at the end of content/home.html — keep the FAQ schema in sync with the visible FAQ.
- DM Sans and Newsreader are self-hosted with their OFL licenses in assets.
