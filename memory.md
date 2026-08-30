# InterviewAI — Project Memory

## Project Identity & Stack
- **Project:** AI Mock Interview Chatbot — browser-based mock interview simulator for campus placement prep (topics: OOP, DBMS, OS, CN, Java).
- **Stack (strict):** Vanilla HTML, CSS, JavaScript only. No frameworks, no build tools, no npm packages, no CSS frameworks, no backend — static client-side app calling the Gemini API directly from the browser.
- **Files:** `index.html`, `script.js`, `style.css`.
- **AI provider:** Google Gemini API (`gemini-2.5-flash`), called via `callGemini()` — user supplies their own API key on the setup form, key is held in memory only (`GEMINI_API_KEY` variable), never persisted.
- **Flow (current, pre-redesign):** Landing screen (name, topic, difficulty, API key — doubles as the setup form) → Chat screen (3 questions, one at a time, inline AI feedback bubble after each answer) → Results screen (score ring, per-question feedback cards).
- **Flow (target, redesign in progress):** New **Home page** (fresh screen — project intro, how to use, features, tech stack) → CTA button → **Setup Form** screen (today's landing screen content: name, topic, difficulty, API key) → Chat screen → Results screen.
- **Theming:** Light/dark mode via CSS custom properties + `localStorage`. New palette/typography selected (see "Redesign Decisions" below) — not yet implemented in code.

## Current State (what's actually implemented, working, confirmed)
- Full 3-question interview loop: greeting → Q1 (standalone call) → answer → combined feedback+next-question call (×2) → final answer → feedback-only call → results screen.
- `callGemini()` handles: network-throw retry (1x), 429/503 retry (1x), distinct error messages for 400/429/blocked-empty responses.
- `submitAnswer()` and `askNextQuestion()` are retry-safe (won't duplicate history/answers on retry) — retry UI is a "Retry" button rendered via `appendErrorWithRetry()`.
- `parseFeedback()` degrades gracefully if Gemini doesn't follow the expected `SCORE/FEEDBACK/CORRECT_ANSWER/NEXT_QUESTION` format — falls back to raw text instead of crashing, flags via `parsedOk`.
- Empty/whitespace answer submission gives visible feedback (red border + placeholder swap) instead of silently doing nothing.
- Char counter on answer textarea turns warning color at 800 chars, danger color at 950 (max 1000).
- Accessibility: aria-labels on all icon-only buttons (theme toggle ×3, back, send), aria-hidden on decorative send icon, aria-pressed toggling on topic/difficulty buttons, aria-live="polite" on chat body, aria-describedby linking API key input to its hint, visible `:focus-visible` outlines on all interactive elements.
- UI polish: topic descriptions hidden on mobile (≤600px) to reduce clutter, setup card fade-in on load, start button shows "Starting..." disabled state on click, empty-state placeholder in chat body before first message loads (auto-cleared by all message-append functions), staggered fade-in on results feedback cards, score number fades in in sync with ring animation.
- Code quality: inline `style=""` attributes removed from `appendFeedbackBubble()` and the results-screen card builder in `showResults()` — replaced with proper CSS classes (`.fb-answer-text`, `.no-model-answer`, `.fb-model-answer`, `.fb-model-answer-text`, `.fb-model-answer-block`, `.fb-model-answer-label`, `.api-key-hint`). `.progress-fill` width default moved from inline HTML attribute into CSS.

## Phase Progress Log

### Phase 1: Polishing — COMPLETE
**Robustness**
- Renamed `callClaude` → `callGemini` throughout (was a leftover naming artifact; app has always used Gemini).
- Added retry logic (network errors, 429, 503) with one retry attempt and backoff delay.
- Split `handleSend()` into `handleSend()` (UI-only) + `submitAnswer()` (API call) so retry doesn't duplicate user answers/history.
- Same retry-safety pattern applied to `askNextQuestion()` for the Q1 call.
- `parseFeedback()` now returns `parsedOk` and a readable fallback instead of silently defaulting score to 5 with raw text dumped in.
- Fixed a bug where a non-last answer with no parsed `nextQuestion` would leave input permanently disabled — now re-enables input in that fallback case.

**Edge Cases**
- Empty/whitespace-only answer submission: red border + temporary placeholder text explaining why nothing happened, instead of silent no-op.
- Char counter warning colors (800 = warning, 950 = danger) as the 1000-char limit approaches.

**Accessibility**
- aria-label added to all theme toggle buttons, back button, send button.
- aria-hidden on decorative send icon span.
- aria-pressed added to topic-btn and diff-btn elements in HTML, and toggled dynamically in JS (`setupTopicButtons`/`setupDiffButtons`) alongside the `active` class.
- aria-live="polite" + aria-atomic="false" on `#chatBody` so new AI messages/feedback are announced to screen readers without interrupting.
- aria-describedby linking `#apiKeyInput` to its hint span (`#apiKeyHint`).
- `:focus-visible` outline styles added for buttons, inputs, textarea, topic/diff buttons (keyboard-only, doesn't show on mouse click).

**UI/UX Polish**
- Mobile (≤600px): topic descriptions (`.topic-desc`) hidden, topic buttons get adjusted padding — reduces clutter on small screens.
- Setup card fade-up animation on landing load (reuses existing `fadeUp` keyframe).
- Start button shows disabled "Starting..." state immediately on click for instant feedback, resets after screen transition.
- Chat body shows a "Setting up your interview..." placeholder (`.chat-empty-state`) before the greeting appears; auto-removed by `appendMessage`, `appendErrorWithRetry`, and `showTyping` so it never lingers behind real content.
- Results screen: feedback cards fade in with a staggered delay (0.05s/0.15s/0.25s) instead of appearing flat/simultaneously.
- Score number (`#scoreNum`) fades in timed with the ring-fill animation instead of showing "0%" as a flash before the count-up.

**Code Quality**
- Replaced inline `style=""` attributes in `appendFeedbackBubble()` and the results-card builder inside `showResults()` with dedicated CSS classes, consistent with the rest of the CSS-variable-driven approach.
- Cleaned up `#apiKeyHint` inline style in `index.html` into `.api-key-hint` class.
- Naming clarity / dead-code audit: evaluated and consciously deferred — not needed for a college-project-level codebase at this scope; can revisit only if time permits.

### Phase 1.5: Landing Page Redesign — IN PROGRESS (design decided, build not started)
User requested a full front-facing redesign before moving to the report, so screenshots/workflow description in Phase 2 reflect the final shipped UI.

**Scope**
- Brand-new **Home page** screen (shown first, before any form): project introduction, how the product works, features, tech stack. Purely informational, no form fields.
- CTA button on Home page navigates to the **Setup Form** screen — this is a distinct, fresh page from the current one; today's landing screen (name/topic/difficulty/API key) becomes this Setup Form screen, reached only after the Home page.
- **New typography + color palette** applied across the entire project (Home, Setup Form, Chat, Results) — replaces current Inter/JetBrains Mono + indigo (`--accent: #6366f1`) palette.
- Still bound by strict vanilla HTML/CSS/JS — no frameworks.

**Redesign Decisions (confirmed with user)**
- **Visual style chosen: Option A — "Deep Space."** Near-black background (`#0a0e17`), electric indigo/violet accent, glassmorphism cards (frosted blur + thin border), soft glow on interactive elements. Headings: **Space Grotesk** or **Sora** (final pick TBD during build). Body: **Inter** (kept from current stack for readability).
  - Two alternates were presented but not chosen: Option B "Terminal/Dev" (mono-forward, JetBrains Mono headings, cyan/green accent) and Option C "Aurora" (navy base, violet→cyan gradient accent, Sora + Inter).
- **Home page structure: concise version, confirmed.**
  1. Hero — product name, one-line tagline, primary CTA ("Get Started →")
  2. About — 2-3 sentences on what it is / who it's for
  3. How It Works — 3-4 step visual (Pick topic & difficulty → Answer AI questions → Get instant feedback → See your score)
  4. Features — 4-card grid (Real-time AI feedback, Multiple topics, 3 difficulty levels, Dark/light mode)
  5. Tech Stack — small badge row (HTML/CSS/JS, Gemini API)
  6. Final CTA — repeat button
- Home page is a genuinely new/separate screen (not a relabeled version of the current landing screen) — confirmed by user explicitly.

**Not yet decided (need to resolve during build)**
- Final heading font pick between Space Grotesk vs Sora.
- Exact color values for the Deep Space palette (background shades, glow color, glass border opacity) — direction set, exact hex values not yet finalized.
- Screen-switching logic: `showScreen()` currently handles 3 screens; needs a 4th state added for Home. Need to decide new screen IDs (e.g. `homeScreen` added, existing `landingScreen` likely renamed to `formScreen` for clarity) and update all JS references (`goToLanding()`, `handleStart()`, back-button targets, `showScreen()` calls) consistently in one pass to avoid breaking navigation.
- Whether "back" button on the Setup Form should return to the new Home page (likely yes, but not yet confirmed).

### Phase 2: Report
Not started. Blocked behind the landing page redesign (above) being built and finalized first, so report content/screenshots match the final UI.

### Phase 3: Presentation
Not started.

## Known Issues / Not Yet Done
- Landing page redesign — design decided, code not yet written (see Phase 1.5 above).
- No client-side warning specifically for *approaching* the API's own rate limits beyond the generic 429 retry (i.e., no proactive throttling, only reactive retry).
- No persistence of interview history across page reloads — by design (in-memory `state` object), documented here as a known/intended limitation, not a bug, for reference when writing the Phase 2 report.

## Key Decisions & Rationale
- Kept the app fully client-side per the strict tech stack constraint — no backend, even for API key handling. User's Gemini key lives only in the `GEMINI_API_KEY` JS variable for the session.
- Chose to make `submitAnswer()`/`askNextQuestion()` the retryable units (not `handleSend()`) specifically so retries never duplicate state (answers, history entries) — this was a deliberate refactor away from the original single-function design.
- Retry UI uses an inline "Retry" button per failed message rather than a global toast/banner, to keep failures scoped to the specific step that failed and let the user retry in-place.
- Accessibility scope deliberately kept to "reasonable effort for a student project" (aria-labels, focus states, live regions) rather than a full WCAG audit, per project instructions.
- Code-quality pass scoped to inline-style cleanup only; naming/dead-code review judged not worth the effort-to-benefit ratio for this project's evaluation context, per explicit user confirmation.
- Decided to pause before Phase 2 (report) to first resolve the landing page redesign, so report content/screenshots match the final shipped UI rather than needing a rewrite later.
- Home page is intentionally a brand-new screen, not a relabel of the existing form screen — user wants a genuine intro/marketing-style page distinct from the data-entry form.
- Went with "Deep Space" (dark techy/glassmorphism) over two other presented style directions (Terminal/Dev, Aurora) per user's explicit pick.

## Working Style Notes
- User wants code delivered inline in chat (not as downloadable files) to conserve tokens, with clear instructions on where each change goes when doing partial updates.
- User prefers reviewing/applying changes themselves rather than full auto-apply.
- Move through phases in order; don't jump ahead without explicit confirmation.
- Ask before assuming when something's ambiguous rather than guessing.