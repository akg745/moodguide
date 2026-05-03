import { useState, useCallback, useEffect } from 'react'
import InputScreen from './components/InputScreen.jsx'
import LoadingScreen from './components/LoadingScreen.jsx'
import ResultScreen from './components/ResultScreen.jsx'
import CrisisScreen from './components/CrisisScreen.jsx'
import HistorySidebar from './components/HistorySidebar.jsx'
import CrisisBanner from './components/CrisisBanner.jsx'
import {
  recordReflectionForStreakAndLog,
  mergeHistoryIntoReflectionLog,
} from './studentSession.js'

const SCREENS = {
  INPUT: 'input',
  LOADING: 'loading',
  RESULT: 'result',
  CRISIS: 'crisis',
}

const HISTORY_STORAGE_KEY = 'clarify_history_v1'

function loadHistoryFromStorage() {
  if (typeof sessionStorage === 'undefined') return []
  try {
    const raw = sessionStorage.getItem(HISTORY_STORAGE_KEY)
    if (!raw) return []
    const arr = JSON.parse(raw)
    if (!Array.isArray(arr)) return []
    return arr.filter(
      (e) =>
        e &&
        typeof e.id === 'number' &&
        typeof e.thought === 'string' &&
        e.result &&
        typeof e.truncated === 'string',
    )
  } catch {
    return []
  }
}

export default function App() {
  const [screen, setScreen] = useState(SCREENS.INPUT)
  const [currentThought, setCurrentThought] = useState('')
  const [currentResult, setCurrentResult] = useState(null)
  const [history, setHistory] = useState(loadHistoryFromStorage)
  const [sidebarOpen, setSidebarOpen] = useState(false)

  useEffect(() => {
    try {
      sessionStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(history))
    } catch (e) {
      console.warn('[MoodGuide] could not persist session history', e)
    }
    mergeHistoryIntoReflectionLog(history)
  }, [history])

  const handleSubmit = useCallback(async ({ thought, worryDomain }) => {
    setCurrentThought(thought)
    setScreen(SCREENS.LOADING)

    async function parseJsonSafe(res, label) {
      const text = await res.text()
      try {
        return JSON.parse(text)
      } catch {
        console.error(`[MoodGuide] ${label}: expected JSON, got status ${res.status}`, text.slice(0, 400))
        throw new Error(`${label}: invalid JSON (status ${res.status})`)
      }
    }

    try {
      const crisisRes = await fetch('/api/crisis-check', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ thought }),
      })
      if (!crisisRes.ok) {
        const body = await crisisRes.text()
        console.error('[MoodGuide] crisis-check HTTP', crisisRes.status, body.slice(0, 500))
        throw new Error(`crisis-check failed: ${crisisRes.status}`)
      }
      const crisisData = await parseJsonSafe(crisisRes, 'crisis-check')

      if (crisisData.crisis) {
        setScreen(SCREENS.CRISIS)
        return
      }

      const analysisRes = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          thought,
          worryDomain: worryDomain || undefined,
        }),
      })

      const analysisPayload = await parseJsonSafe(analysisRes, 'analyze')

      if (!analysisRes.ok) {
        console.error('[MoodGuide] analyze HTTP', analysisRes.status, analysisPayload)
        throw new Error(analysisPayload.error || `analyze failed: ${analysisRes.status}`)
      }

      const result = analysisPayload
      setCurrentResult(result)

      const entry = {
        id: Date.now(),
        thought,
        worryDomain: worryDomain || null,
        result,
        truncated: thought.length > 40 ? thought.slice(0, 40) + '…' : thought,
      }
      recordReflectionForStreakAndLog(entry)
      setHistory((prev) => [entry, ...prev])
      setScreen(SCREENS.RESULT)
    } catch (err) {
      console.error('[MoodGuide] Submit error:', err)
      setScreen(SCREENS.INPUT)
      const hint =
        import.meta.env.DEV && err?.message
          ? `\n\n(${err.message})`
          : ''
      alert(
        'Something went wrong. Please check your connection and try again.' +
          hint +
          '\n\nIf this keeps happening, open the browser console (DevTools) and check the terminal where the server runs for [MoodGuide API] logs.',
      )
    }
  }, [])

  const handleHistorySelect = useCallback((entry) => {
    setCurrentThought(entry.thought)
    setCurrentResult(entry.result)
    setScreen(SCREENS.RESULT)
    setSidebarOpen(false)
  }, [])

  const handleReset = useCallback(() => {
    setCurrentThought('')
    setCurrentResult(null)
    setScreen(SCREENS.INPUT)
  }, [])

  const uniqueValues = [...new Set(history.map((e) => e.result?.core_value?.name).filter(Boolean))]

  return (
    <div className="min-h-screen bg-[#FAFAF8] flex">
      <HistorySidebar
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        history={history}
        uniqueValues={uniqueValues}
        onSelect={handleHistorySelect}
      />

      <div className="flex-1 flex flex-col min-w-0">
        {history.length > 0 && screen !== SCREENS.LOADING && (
          <header className="flex items-center justify-between px-6 pt-5 pb-0">
            <button
              onClick={() => setSidebarOpen(true)}
              className="text-sm text-neutral-500 hover:text-[#1a1a1a] transition-colors flex items-center gap-2"
            >
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                <rect x="2" y="3" width="12" height="1.5" rx="0.75" fill="currentColor" />
                <rect x="2" y="7.25" width="8" height="1.5" rx="0.75" fill="currentColor" />
                <rect x="2" y="11.5" width="10" height="1.5" rx="0.75" fill="currentColor" />
              </svg>
              History
            </button>
            {screen === SCREENS.RESULT && (
              <button
                onClick={handleReset}
                className="text-sm text-neutral-500 hover:text-[#1a1a1a] transition-colors"
              >
                New entry
              </button>
            )}
          </header>
        )}

        <main className="flex-1 flex flex-col">
          {(screen === SCREENS.INPUT || screen === SCREENS.RESULT) && <CrisisBanner />}
          {screen === SCREENS.INPUT && (
            <InputScreen
              onSubmit={handleSubmit}
              history={history}
              onOpenHistory={() => setSidebarOpen(true)}
            />
          )}
          {screen === SCREENS.LOADING && <LoadingScreen />}
          {screen === SCREENS.RESULT && currentResult && (
            <ResultScreen
              thought={currentThought}
              result={currentResult}
              onReset={handleReset}
              showNav={history.length === 0}
            />
          )}
          {screen === SCREENS.CRISIS && <CrisisScreen onBack={handleReset} />}
        </main>
      </div>
    </div>
  )
}
