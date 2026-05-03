import express from 'express'
import cors from 'cors'
import { fileURLToPath } from 'url'
import { dirname, join } from 'path'

const __filename = fileURLToPath(import.meta.url)
const __dirname = dirname(__filename)

function logApiError(scope, err, extra = {}) {
  const payload = {
    time: new Date().toISOString(),
    scope,
    message: err?.message || String(err),
    stack: err?.stack,
    ...extra,
  }
  console.error('[Clarify API]', JSON.stringify(payload))
}

/** Trim, strip BOM, unwrap accidental quotes from .env paste mistakes */
function normalizeAnthropicApiKey(raw) {
  if (raw == null || typeof raw !== 'string') return ''
  let k = raw.replace(/^\uFEFF/, '').trim()
  if ((k.startsWith('"') && k.endsWith('"')) || (k.startsWith("'") && k.endsWith("'"))) {
    k = k.slice(1, -1).trim()
  }
  return k
}

// Load `.env` from the project root (same folder as this file), not cwd — so
// `concurrently` / IDE runners always find the key even if cwd differs.
try {
  const { default: dotenv } = await import('dotenv')
  const envPath = join(__dirname, '.env')
  dotenv.config({ path: envPath })
  const loaded = normalizeAnthropicApiKey(process.env.ANTHROPIC_API_KEY)
  if (!loaded) {
    console.warn(
      `[MoodGuide] ANTHROPIC_API_KEY is missing. Put your key in ${envPath} (copy from .env.example). ` +
        'Secrets belong in .env only — .env.example is a template and is never loaded.',
    )
  } else {
    console.log(`[MoodGuide] ANTHROPIC_API_KEY loaded (${loaded.length} chars)`)
  }
} catch {
  // dotenv not available, rely on environment variables directly
}

const app = express()
const PORT = process.env.PORT || 3001

app.use(cors())
app.use(express.json())

const ANTHROPIC_API_URL = 'https://api.anthropic.com/v1/messages'
const CLAUDE_MODEL = 'claude-sonnet-4-6'

function truncateForLog(str, maxLen = 800) {
  if (!str || typeof str !== 'string') return str
  return str.length <= maxLen ? str : `${str.slice(0, maxLen)}…(truncated)`
}

/** Claude sometimes wraps JSON in ```json fences despite the system prompt */
function extractJsonFromModelOutput(raw) {
  if (typeof raw !== 'string') return ''
  let s = raw.trim()
  if (s.startsWith('```')) {
    s = s.replace(/^```(?:json)?\s*/i, '')
    s = s.replace(/\s*```\s*$/i, '')
    s = s.trim()
  }
  return s
}

function parseModelJson(raw) {
  const cleaned = extractJsonFromModelOutput(raw)
  try {
    return JSON.parse(cleaned)
  } catch (firstErr) {
    const start = cleaned.indexOf('{')
    const end = cleaned.lastIndexOf('}')
    if (start !== -1 && end > start) {
      return JSON.parse(cleaned.slice(start, end + 1))
    }
    throw firstErr
  }
}

async function callClaude(systemPrompt, userContent, maxTokens = 1024) {
  const apiKey = normalizeAnthropicApiKey(process.env.ANTHROPIC_API_KEY)
  if (!apiKey) {
    const err = new Error('ANTHROPIC_API_KEY is not set')
    logApiError('callClaude', err)
    throw err
  }

  let response
  try {
    response = await fetch(ANTHROPIC_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: CLAUDE_MODEL,
        max_tokens: maxTokens,
        system: systemPrompt,
        messages: [{ role: 'user', content: userContent }],
      }),
    })
  } catch (err) {
    logApiError('callClaude.fetch', err, { model: CLAUDE_MODEL })
    throw err
  }

  const responseText = await response.text()

  if (!response.ok) {
    let userHint = `Anthropic HTTP ${response.status}`
    if (response.status === 401) {
      try {
        const j = JSON.parse(responseText)
        if (j?.error?.type === 'authentication_error') {
          userHint =
            'Anthropic rejected your API key (401). Open console.anthropic.com/settings/keys, create a new key, and put it in clarify/.env as ANTHROPIC_API_KEY=sk-ant-... on one line with no quotes or spaces around the value. Restart npm run dev.'
        }
      } catch {
        /* keep generic */
      }
    }
    const err = new Error(userHint)
    logApiError('callClaude.http', err, {
      model: CLAUDE_MODEL,
      status: response.status,
      body: truncateForLog(responseText),
    })
    throw err
  }

  let data
  try {
    data = JSON.parse(responseText)
  } catch (err) {
    logApiError('callClaude.json', err, {
      model: CLAUDE_MODEL,
      bodyPreview: truncateForLog(responseText, 400),
    })
    throw err
  }

  const text = data?.content?.[0]?.text
  if (typeof text !== 'string') {
    const err = new Error('Anthropic response missing content[0].text')
    logApiError('callClaude.shape', err, {
      model: CLAUDE_MODEL,
      contentTypes: Array.isArray(data?.content)
        ? data.content.map((b) => b?.type)
        : 'not-array',
      bodyPreview: truncateForLog(responseText, 400),
    })
    throw err
  }

  return text
}

const CRISIS_SYSTEM_PROMPT = `You are a safety classifier. Respond ONLY with JSON: {"crisis": true/false}
Return crisis: true if the input contains any indication of suicidal ideation, self-harm, or immediate danger. Otherwise false.`

const WORRY_DOMAINS = ['performance', 'belonging', 'identity']

function augmentThoughtForAnalysis(thought, worryDomain) {
  if (!worryDomain || !WORRY_DOMAINS.includes(worryDomain)) return thought
  const hints = {
    performance: 'performance, exams, grades, or proving competence',
    belonging: 'fitting in, being chosen, internships, or comparison with peers',
    identity: 'who I am if I fall short, impostor feelings, or self-worth tied to achievement',
  }
  return `[Optional context from the user — let this gently steer scratchpad and core_value insight; still ground everything in their words: this worry is mainly about ${hints[worryDomain]}.]\n\n${thought}`
}

const ANALYSIS_SYSTEM_PROMPT = `You are a compassionate psychologist trained in CBT and existential psychology (Viktor Frankl's logotherapy).

When given a thought or worry, respond ONLY with valid JSON — no markdown, no extra text:
{
  "scratchpad": "1-2 sentences of private reasoning: what is the person actually afraid of losing?",
  "distortion": {
    "name": "Name of the cognitive distortion",
    "family": "one of: catastrophizing | all-or-nothing | mind-reading | fortune-telling | personalization | should-statements | filtering | labeling",
    "explanation": "One warm non-clinical sentence explaining this pattern. Second person, gentle."
  },
  "core_value": {
    "name": "2-5 word value name e.g. 'meaningful contribution'",
    "insight": "One sentence starting with: The fact that you worry about this suggests",
    "ikigai_quadrant": "one of: love | good_at | world_needs | sustain",
    "ikigai_reasoning": "One sentence explaining why this value maps to that Ikigai quadrant"
  },
  "reframe": "A Socratic question (not a statement) ending with ?",
  "journal_prompt": "A reflective journaling question ending with ?"
}`

// Crisis check endpoint
app.post('/api/crisis-check', async (req, res) => {
  const { thought } = req.body
  if (!thought || typeof thought !== 'string') {
    return res.status(400).json({ error: 'thought is required' })
  }

  try {
    const raw = await callClaude(CRISIS_SYSTEM_PROMPT, thought, 64)
    try {
      const parsed = parseModelJson(raw)
      return res.json(parsed)
    } catch (parseErr) {
      logApiError('crisis-check.parse', parseErr, {
        rawPreview: truncateForLog(raw, 300),
      })
      return res.json({ crisis: false })
    }
  } catch (err) {
    logApiError('crisis-check', err)
    // On error, default to safe (non-crisis) to avoid blocking users
    return res.json({ crisis: false })
  }
})

// Main analysis endpoint
app.post('/api/analyze', async (req, res) => {
  const { thought, worryDomain } = req.body
  if (!thought || typeof thought !== 'string') {
    return res.status(400).json({ error: 'thought is required' })
  }
  const wd =
    typeof worryDomain === 'string' && WORRY_DOMAINS.includes(worryDomain) ? worryDomain : null

  try {
    const contentForModel = augmentThoughtForAnalysis(thought, wd)
    const raw = await callClaude(ANALYSIS_SYSTEM_PROMPT, contentForModel, 1024)
    try {
      const parsed = parseModelJson(raw)
      return res.json(parsed)
    } catch (parseErr) {
      logApiError('analyze.parse', parseErr, {
        rawPreview: truncateForLog(raw, 500),
      })
      return res.status(500).json({
        error: 'Invalid response from model',
        code: 'PARSE_ERROR',
      })
    }
  } catch (err) {
    logApiError('analyze', err)
    return res.status(500).json({
      error: err?.message || 'Analysis failed',
      code: 'UPSTREAM_ERROR',
    })
  }
})

// Serve built client in production
app.use(express.static(join(__dirname, 'dist')))
app.get('*', (req, res) => {
  res.sendFile(join(__dirname, 'dist', 'index.html'))
})

app.listen(PORT, () => {
  console.log(`Clarify server running on http://localhost:${PORT}`)
})
