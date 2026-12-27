# dataintel-whu.github.io

The website of Skill-Repository by DataIntel. Plain HTML, CSS and JavaScript: no build step.

- `index.html`: the text
- `assets/style.css`: the look
- `assets/main.js`: the hero drawing, the recorded run, the gate and the roundabout
- `assets/logo.svg`, `favicon.svg`, `share.png`: the DataIntel logo, the tab icon and the link preview
- `assets/fonts/`: Overpass, SIL Open Font License (`LICENSE.txt`)

To look at it locally: `python3 -m http.server` in this folder.

After changing a file in `assets/`, change its `?v=` in `index.html` too. Browsers keep the old file for a while otherwise, and the page can break.
