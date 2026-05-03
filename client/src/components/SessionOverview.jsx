import { useEffect, useState } from 'react'
import { getStreak } from '../studentSession.js'

const STOP_WORDS = new Set([
  'a','an','the','and','or','of','to','in','for','with','on','at','by','is',
  'be','my','your','i','you','me','we','us','their','this','that','it','its',
])

function buildWordMap(history) {
  const counts = {}
  history.forEach((e) => {
    const name = e.result?.core_value?.name
    if (!name) return
    name
      .toLowerCase()
      .split(/[\s,\-\/]+/)
      .forEach((raw) => {
        const w = raw.replace(/[^a-z]/g, '')
        if (w.length < 3 || STOP_WORDS.has(w)) return
        counts[w] = (counts[w] || 0) + 1
      })
  })
  return Object.entries(counts)
    .map(([word, count]) => ({ word, count }))
    .sort((a, b) => b.count - a.count)
}

const QUADRANT_LABELS = {
  love:        { label: 'What you love',        color: '#f9a8d4' },
  good_at:     { label: 'What you are good at', color: '#93c5fd' },
  world_needs: { label: 'World needs',           color: '#6ee7b7' },
  sustain:     { label: 'What sustains you',    color: '#fcd34d' },
}

export default function SessionOverview({ history, onOpenHistory }) {
  const [streak, setStreak] = useState({ current: 0, longest: 0, lastReflectDay: '' })

  useEffect(() => {
    setStreak(getStreak())
  }, [history])

  const wordMap = buildWordMap(history)
  const maxCount = wordMap.length ? wordMap[0].count : 1

  const quadrants = history.reduce((acc, e) => {
    const q = e.result?.core_value?.ikigai_quadrant
    if (q) acc[q] = (acc[q] || 0) + 1
    return acc
  }, {})

  // Pick dominant quadrant
  const dominantQuadrant = Object.entries(quadrants).sort((a, b) => b[1] - a[1])[0]?.[0]

  return (
    <section className="space-y-4 fade-in">
      {/* Header row */}
      <div className="flex items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-teal-600/80 tracking-widest uppercase mb-1">
            Your journey so far
          </p>
          <h2 className="text-lg font-light text-[#1a1a1a] tracking-tight">
            Patterns across this session
          </h2>
        </div>
        <button
          type="button"
          onClick={onOpenHistory}
          className="text-xs text-neutral-500 hover:text-[#1a1a1a] border border-neutral-200 rounded-xl px-3 py-1.5 hover:border-neutral-300 transition-colors whitespace-nowrap"
        >
          Full history
        </button>
      </div>

      {/* Unified card */}
      <div className="rounded-2xl border border-neutral-100 bg-white shadow-sm overflow-hidden">
        {/* Top stat row */}
        <div className="grid grid-cols-3 divide-x divide-neutral-100 border-b border-neutral-100">
          <div className="px-4 py-4 text-center">
            <p className="text-2xl font-light text-[#1a1a1a]">{history.length}</p>
            <p className="text-xs text-neutral-400 mt-0.5">Reflections</p>
          </div>
          <div className="px-4 py-4 text-center">
            <p className="text-2xl font-light text-purple-800">{streak.current}</p>
            <p className="text-xs text-neutral-400 mt-0.5">Day streak</p>
            {streak.longest > 1 && (
              <p className="text-xs text-neutral-300 mt-0.5">Best {streak.longest}</p>
            )}
          </div>
          <div className="px-4 py-4 text-center">
            {dominantQuadrant ? (
              <>
                <div
                  className="w-3 h-3 rounded-full mx-auto mb-1"
                  style={{ background: QUADRANT_LABELS[dominantQuadrant]?.color || '#d1d5db' }}
                />
                <p className="text-xs text-neutral-600 leading-tight">
                  {QUADRANT_LABELS[dominantQuadrant]?.label || dominantQuadrant}
                </p>
                <p className="text-xs text-neutral-400 mt-0.5">top Ikigai</p>
              </>
            ) : (
              <>
                <p className="text-2xl font-light text-neutral-300">—</p>
                <p className="text-xs text-neutral-400 mt-0.5">Ikigai focus</p>
              </>
            )}
          </div>
        </div>

        {/* Word map */}
        <div className="px-5 py-5">
          <p className="text-xs text-neutral-400 uppercase tracking-widest mb-3">
            Value words
          </p>
          {wordMap.length === 0 ? (
            <p className="text-sm text-neutral-300">Words from your values will appear here.</p>
          ) : (
            <div className="flex flex-wrap gap-x-3 gap-y-2 leading-relaxed">
              {wordMap.slice(0, 24).map(({ word, count }) => {
                const ratio = count / maxCount
                const size = ratio > 0.75 ? 'text-xl' : ratio > 0.45 ? 'text-base' : 'text-sm'
                const opacity = ratio > 0.75 ? 'opacity-100' : ratio > 0.45 ? 'opacity-75' : 'opacity-50'
                const color = ratio > 0.75 ? 'text-teal-700' : ratio > 0.45 ? 'text-teal-600' : 'text-teal-500'
                return (
                  <span key={word} className={`${size} ${opacity} ${color} font-light`}>
                    {word}
                  </span>
                )
              })}
            </div>
          )}
        </div>

        {/* Ikigai quadrant pills */}
        {Object.keys(quadrants).length > 0 && (
          <div className="px-5 pb-5 flex flex-wrap gap-2">
            {Object.entries(quadrants)
              .sort((a, b) => b[1] - a[1])
              .map(([q, n]) => {
                const meta = QUADRANT_LABELS[q]
                return (
                  <span
                    key={q}
                    className="inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs"
                    style={{
                      background: (meta?.color || '#e5e7eb') + '22',
                      borderColor: (meta?.color || '#e5e7eb') + '66',
                    }}
                  >
                    <span
                      className="w-2 h-2 rounded-full flex-shrink-0"
                      style={{ background: meta?.color || '#e5e7eb' }}
                    />
                    <span className="text-neutral-600">{meta?.label || q}</span>
                    <span className="text-neutral-400 tabular-nums">{n}</span>
                  </span>
                )
              })}
          </div>
        )}
      </div>
    </section>
  )
}
