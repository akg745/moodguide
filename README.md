# Clarify

Clarify takes a thought or worry you're carrying and — in one API call — names the cognitive distortion at work *and* surfaces the underlying value that distortion is protecting. It is a compassionate thinking tool grounded in Aaron Beck's Cognitive Behavioral Therapy and Viktor Frankl's logotherapy.

---

## Theoretical basis

Most CBT tools stop at labeling distortions: "you're catastrophizing, stop it." Clarify takes a different view, borrowed from Frankl: **a cognitive distortion is not an error to be corrected — it is a signal about what matters most to you.**

If you catastrophize about a presentation, it is because meaningful contribution or professional respect matters deeply to you. The distortion is the form; the value is the content. Clarify surfaces both, then maps the value onto the four quadrants of Ikigai (what you love, what you're good at, what the world needs, what sustains you) to give the insight an actionable frame.

The dual-classification prompt does this in a single structured JSON response:
- A CBT lens classifies the distortion family (catastrophizing, all-or-nothing, mind-reading, etc.)
- A logotherapy lens names the core value and identifies which Ikigai quadrant it lives in
- A Socratic reframe question and a journaling prompt invite reflection rather than prescription

---

## How the dual-classification prompt works

The system prompt instructs Claude to play two roles simultaneously:

1. **CBT psychologist** — identify the cognitive distortion by name and family, then explain it warmly without clinical jargon.
2. **Existential psychologist** — infer what the person is *afraid of losing* (scratchpad reasoning), name the underlying value in 2–5 words, and map it to Ikigai.

Both outputs are returned in a single JSON object, keeping latency low and the response coherent. The `scratchpad` field surfaces Claude's private reasoning as a transparency feature — users can inspect it via a collapsible disclosure.

---

## Running locally

### Prerequisites
- Node.js 18+
- An Anthropic API key

### Steps

```bash
# 1. Clone and enter the project
cd clarify

# 2. Install dependencies
npm install

# 3. Set up your API key
cp .env.example .env
# Edit .env and add your ANTHROPIC_API_KEY (only `.env` is loaded — never put secrets in `.env.example`)

# 4. Run the dev server (Vite on :5173 + Express on :3001)
npm run dev
```

Open `http://localhost:5173` in your browser.

### Production build

```bash
npm start       # runs `npm run build` first (prestart), then serves ./dist on :3001
```

After you change client or server code, use `npm start` for production so the client bundle is always rebuilt. For local development with hot reload, use `npm run dev` (restart the terminal process when you change `server.js`).

---

## Ethical safeguards

### Crisis detection
Every submission runs a fast, separate Claude call that classifies whether the input contains suicidal ideation, self-harm, or immediate danger. If `crisis: true`, the analysis is skipped entirely and a full-screen compassionate message is shown with the 988 Suicide & Crisis Lifeline number and a direct link to `https://988lifeline.org`. The distortion classifier never runs.

### Not a replacement for therapy
Clarify is explicitly a *reflection tool*, not a diagnostic or therapeutic instrument. A disclaimer is shown on the input screen and the results footer. The app does not give advice — it asks questions.

### Data privacy
Nothing is stored on Clarify servers. No database, no analytics, no logging of thought content. In the browser, **reflection history** for the current tab lives in `sessionStorage`. **Streak** and **values-map counts** (student-oriented summaries) live in `localStorage` on your device only so they can span days in the same browser; they are not sent to the API. The **home quick log** stays in `sessionStorage`. The API key is kept server-side and never exposed to the client.

### Limitations
- The model may occasionally misclassify distortions or map values incorrectly. Output should be treated as a starting point for reflection, not a clinical assessment.
- Crisis detection is a heuristic classification, not a guarantee. If in doubt, always direct users to professional support.
- The app is English-only and culturally calibrated to Western psychological frameworks.

---

## File structure

```
clarify/
├── client/
│   ├── src/
│   │   ├── App.jsx                    # Top-level screen router + session state
│   │   ├── studentSession.js          # localStorage streak + reflection log (client only)
│   │   ├── main.jsx
│   │   ├── index.css                  # Tailwind + custom animations
│   │   └── components/
│   │       ├── InputScreen.jsx        # Landing + concept copy + reflection form
│   │       ├── SessionOverview.jsx    # Session stats, streak, values map, quick log
│   │       ├── LoadingScreen.jsx      # Cycling warm messages
│   │       ├── ResultScreen.jsx       # Orchestrates the 4 result sections
│   │       ├── DualClassificationCard.jsx  # Purple/teal split card + scratchpad
│   │       ├── InsightBlock.jsx       # Full-width purple callout + reframe
│   │       ├── IkigaiMap.jsx          # Interactive SVG with 4 circles
│   │       ├── JournalSpace.jsx       # Textarea + clipboard save
│   │       ├── CrisisScreen.jsx       # 988 lifeline screen
│   │       └── HistorySidebar.jsx     # Collapsible session history
│   ├── index.html
│   ├── vite.config.js
│   ├── tailwind.config.js
│   └── postcss.config.js
├── server.js                          # Express proxy — never exposes API key
├── .env.example
├── package.json
└── README.md
```
