# Intervia

Intervia is a browser-based AI mock interview platform for campus-placement preparation. It helps candidates practice interview questions, receive instant feedback, and review their overall performance.

## Features

- AI-generated interview questions powered by Google Gemini (`gemini-2.5-flash`)
- Topic selection for Java, DSA, DBMS, Computer Networks, OOP, Operating Systems, HR Round, and Aptitude
- Easy, Medium, and Hard difficulty levels
- Choice of 5- or 6-question mock interviews
- Per-answer feedback, scores, and model answers
- Final results page with an overall score and improvement suggestions
- Retry handling for temporary network and Gemini rate-limit errors
- Light and dark themes, with the selected theme remembered locally
- Accessible controls, keyboard focus states, and live updates for chat messages

## How it works

1. Start from the home page and choose **Get Started**.
2. Enter your name and a Google Gemini API key.
3. Select an interview topic, difficulty, and number of questions.
4. Answer each AI-generated question and receive feedback as you progress.
5. Review your final score, feedback, and recommended areas to improve.

## Getting started

This is a static project built with HTML, CSS, and JavaScript; no build step or package installation is required.

1. Clone or download this repository.
2. Open `index.html` in a modern web browser.
3. Select **Get Started** and provide a valid Google Gemini API key to begin an interview.

> Your API key is used for the active interview session only. It is kept in memory and is not stored by the application.

## Project structure

| File | Purpose |
| --- | --- |
| `index.html` | Landing page |
| `form.html` | Interview configuration form |
| `chat.html` | Interactive mock interview |
| `results.html` | Interview results and feedback |
| `base.css`, `home.css`, `form.css`, `chat.css`, `results.css` | Page styling |
| `base.js`, `form.js`, `chat.js`, `results.js` | Application behavior |

## Tech stack

- HTML5
- CSS3
- Vanilla JavaScript
- Google Gemini API (`gemini-2.5-flash`)

## Limitations

- A Google Gemini API key is required to run an interview.
- Interview data is session-based and is not retained after a page refresh.
- The application is client-side only; it does not include a backend or user accounts.

## Author

**Harsh Tiwari** - [@harshtiwari-dev](https://github.com/harshtiwari-dev)
