# PrepDrill

PrepDrill is a static browser app for 5- or 6-question campus placement mock interviews. Choose from 8 topics and 3 difficulty levels, answer questions one at a time, and get feedback plus a model answer after every response. No account is needed; a Gemini API key is required.

## Run it

Open `index.html` in a modern browser. The app uses vanilla HTML, CSS, and JavaScript with no build step or package installation.

## Browser storage

The Gemini API key is held in the browser tab’s `sessionStorage` for the session and cleared when the tab session ends. Theme preference is stored in `localStorage`. Interview results are stored in `sessionStorage` and cleared by **Try again** or **Back home**.

## Project structure

- `assets/` — PrepDrill mark and local fonts
- `index.html`, `form.html`, `chat.html`, `results.html` — app pages
- `base.css`, `home.css`, `form.css`, `chat.css`, `results.css` — styles
- `base.js`, `form.js`, `chat.js`, `results.js` — browser behavior
- `DESIGN.md` — design system
- `PRODUCT.md` — product facts and constraints

The app calls Google Gemini (`gemini-2.5-flash`) directly from the browser. It has no backend or account system.
