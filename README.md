# MoodGuide

MoodGuide takes a thought or worry you are carrying and — in one API call — names the cognitive distortion at work *and* surfaces the underlying value that distortion is protecting. It is a compassionate reflection tool built for students and early-career professionals, grounded in Aaron Beck's Cognitive Behavioral Therapy and Viktor Frankl's logotherapy.

**Stack:** React + Vite · Tailwind CSS · Express.js proxy · Anthropic API (Claude)

---

## What it does

You type a worry — "if I fail this exam I've proven I'm not smart enough" — and MoodGuide:

1. **Names the distortion** — identifies the cognitive distortion family (all-or-nothing, catastrophizing, mind-reading, etc.) and explains it without clinical jargon.
2. **Surfaces the hidden value** — infers what you are afraid of losing (e.g. *competence*, *belonging*, *respect*) and names it in plain language.
3. **Maps it to Ikigai** — places the value across four life dimensions (what you love · what you're good at · what the world needs · what sustains you) with a personalized explanation specific to your entry.
4. **Asks a Socratic reframe question** — invites reflection rather than giving advice.
5. **Offers journaling prompts** — multiple prompts tailored to the distortion family, with a "save to clipboard" option to bundle everything you've written.
6. **Cites its sources** — every result page shows the CBT, logotherapy, and Ikigai research backing the analysis.

---

## Theoretical basis

Most CBT tools stop at labeling distortions: "you're catastrophizing, stop it." MoodGuide takes a different view, borrowed from Frankl: **a cognitive distortion is not an error to be corrected — it is a signal about what matters most to you.**

If you catastrophize about a presentation, it is because meaningful contribution or professional respect matters deeply to you. The distortion is the form; the value is the content. MoodGuide surfaces both, then maps the value onto the four Ikigai quadrants to give the insight an actionable frame.

The dual-classification prompt does this in a single structured JSON response:

- A CBT lens classifies the distortion family
- A logotherapy lens names the core value and identifies which Ikigai quadrant it lives in
- A Socratic reframe question and journaling prompts invite reflection rather than prescription
- The `scratchpad` field surfaces Claude's private reasoning — users can inspect it via a collapsible disclosure

**References**

- Beck, A.T. (1979). *Cognitive Therapy of Depression.* Guilford Press.
- Frankl, V.E. (1959). *Man's Search for Meaning.* Beacon Press.
- Garcia, H. & Miralles, F. (2016). *Ikigai: The Japanese Secret to a Long and Happy Life.*
- Pennebaker, J.W. & Beall, S.K. (1986). Confronting a traumatic event. *Journal of Abnormal Psychology.*

---

## Target persona

**High-achieving students and early-career professionals** facing:

- Impostor thoughts before deadlines
- Peer comparison ("everyone else seems fine")
- Performance spirals ("if I'm not perfect I'm nothing")
- Identity crises around internships, grad school, or job searches

The UI reflects this: the landing tagline, worry-domain hints (Performance / Belonging / Identity), and loading messages are all calibrated for this context. Session streak and reflection data stay in `localStorage` on your device only — nothing is sent to servers.

---

## Running locally

### Prerequisites

- Node.js 18+
- An Anthropic API key

### Steps

```bash
# 1. Clone and enter the project
git clone https://github.com/akg745/moodguide.git
cd moodguide

# 2. Install dependencies
npm install

# 3. Set up your API key
cp .env.example .env
# Edit .env and replace the placeholder with your ANTHROPIC_API_KEY
# .env is gitignored — never put secrets in .env.example

# 4. Run the dev server (Vite on :5173 + Express on :3001)
npm run dev
```

Open `http://localhost:5173` in your browser.

### Production build

```bash
npm start   # runs `npm run build` first (prestart), then serves ./dist on :3001
```

Use `npm start` after any code change for a production preview. Use `npm run dev` for hot-reload during development (restart the terminal when you change `server.js`).

---

## Ethical safeguards

### Crisis detection

Every submission runs a fast, separate Claude call before the main analysis. If the input signals suicidal ideation, self-harm, or immediate danger (`crisis: true`), the analysis is skipped entirely and a full-screen compassionate message is shown with the 988 Suicide & Crisis Lifeline and a direct link to `https://988lifeline.org`.

### Not a replacement for therapy

A prominent amber banner appears at the top of every input and results page:

> *Not a replacement for therapy, campus or career counseling. In crisis, call or text 988 or contact your school's emergency resources.*

The results page also includes a "Grounded in" citations section that explicitly frames the output as a reflection hypothesis, not a clinical assessment.

### Data privacy

Nothing is stored on MoodGuide servers. No database, no analytics, no logging of thought content.

| Storage | What | Scope |
|---|---|---|
| `sessionStorage` | Reflection history | Current tab only — lost on close |
| `localStorage` | Streak + reflection log | This device/browser only — not sent to API |
| Server | API key | Never exposed to the client |

---

## Limitations

- The model may occasionally misclassify distortions or map values incorrectly. Output is a starting point for reflection, not a clinical assessment.
- Crisis detection is a heuristic classification, not a guarantee. If in doubt, always direct users to professional support.
- English-only; culturally calibrated to Western psychological frameworks.

---

## File structure

```
moodguide/
├── client/
│   ├── src/
│   │   ├── App.jsx                      # Top-level screen router + session state
│   │   ├── studentSession.js            # localStorage streak + reflection log
│   │   ├── main.jsx
│   │   ├── index.css                    # Tailwind + custom animations
│   │   └── components/
│   │       ├── InputScreen.jsx          # Landing page, worry-domain hints, reflection form
│   │       ├── SessionOverview.jsx      # Session stats and streak for returning users
│   │       ├── LoadingScreen.jsx        # Cycling warm messages
│   │       ├── ResultScreen.jsx         # Orchestrates the 4 result sections + citations
│   │       ├── DualClassificationCard.jsx   # Purple/teal split card + scratchpad
│   │       ├── InsightBlock.jsx         # Full-width callout + reframe question
│   │       ├── IkigaiMap.jsx            # Interactive SVG + personalized quadrant reasoning
│   │       ├── JournalSpace.jsx         # Tabbed prompts + clipboard save
│   │       ├── CrisisBanner.jsx         # Persistent ethical disclaimer banner
│   │       ├── CrisisScreen.jsx         # 988 lifeline full-screen
│   │       └── HistorySidebar.jsx       # Collapsible session history
│   ├── index.html
│   ├── vite.config.js
│   ├── tailwind.config.js
│   └── postcss.config.js
├── server.js                            # Express proxy — API key never exposed to client
├── .env.example
├── package.json
└── README.md
```
