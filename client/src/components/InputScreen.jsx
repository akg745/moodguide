import { useState } from 'react'
import SessionOverview from './SessionOverview.jsx'

const WORRY_OPTIONS = [
  { id: 'performance', label: 'Performance', hint: 'exams, grades' },
  { id: 'belonging',   label: 'Belonging',   hint: 'peers, fitting in' },
  { id: 'identity',    label: 'Identity',    hint: 'who am I if I fail' },
]

const PILLARS = [
  {
    tag: 'Thought pattern',
    tagColor: 'text-purple-500',
    title: 'Name the loop',
    body: '"If I\'m not perfect, I\'m nothing" is a cognitive distortion, not a verdict. MoodGuide names the distortion family in plain language so you can question it.',
    cite: 'Based on Beck\'s cognitive distortion model — the foundation of Cognitive Behavioral Therapy (Beck, 1979).',
  },
  {
    tag: 'Hidden value',
    tagColor: 'text-teal-600',
    title: 'What you are protecting',
    body: 'The same worry that spirals often reveals what matters most: competence, belonging, respect. That value is the piece worth working with.',
    cite: 'Grounded in Viktor Frankl\'s logotherapy — the idea that meaning, not just behavior, is the engine of mental health (Man\'s Search for Meaning, 1959).',
  },
  {
    tag: 'Stays private',
    tagColor: 'text-neutral-400',
    title: 'No gradebook here',
    body: 'Reflections stay in your browser — nothing is stored on our servers. A local streak and pattern summary help you notice themes across the semester.',
    cite: 'Journaling has been shown to reduce anxiety and improve emotional clarity in college students (Pennebaker & Beall, 1986; Smyth et al., 1999).',
  },
]

export default function InputScreen({ onSubmit, history = [], onOpenHistory }) {
  const [thought, setThought] = useState('')
  const [worryDomain, setWorryDomain] = useState(null)
  const hasHistory = history.length > 0

  const handleSubmit = (e) => {
    e.preventDefault()
    const trimmed = thought.trim()
    if (!trimmed) return
    onSubmit({ thought: trimmed, worryDomain })
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) handleSubmit(e)
  }

  const canSubmit = thought.trim().length > 0

  return (
    <div className="flex-1 relative bg-[#FAFAF8]">

      {/* ── ABOVE-THE-FOLD: brand + form ───────────────────────── */}
      <section className="min-h-[calc(100vh-100px)] flex flex-col px-5 sm:px-6 max-w-2xl mx-auto pt-8 pb-8 gap-7">

        {/* Brand */}
        <header className="text-center pt-2">
          <p className="tag-reveal text-xs font-medium text-purple-500/90 tracking-widest uppercase mb-3">
            For students &amp; early career professionals
          </p>
          <h1 className="title-reveal text-4xl sm:text-5xl font-light text-[#1a1a1a]">
            MoodGuide
          </h1>
          <p className="sub-reveal mt-4 text-sm sm:text-base text-neutral-500 font-light leading-relaxed max-w-md mx-auto">
            Pressure to perform. Fear of falling behind. The 2am spiral.{' '}
            <span className="text-[#1a1a1a]">
              Behind every anxious thought is a value worth naming, and a question worth asking.
            </span>
          </p>
        </header>

        {/* Form card */}
        <div className="rounded-2xl border border-neutral-200/80 bg-white shadow-sm px-5 py-6 flex-shrink-0">
          <p className="text-xs font-medium text-neutral-400 tracking-widest uppercase mb-4">
            {hasHistory ? 'New reflection' : 'Begin'}
          </p>

          <p className="text-xs text-neutral-400 mb-2">
            Optional: what is this worry mostly about?
          </p>
          <div className="grid grid-cols-3 gap-2 mb-5">
            {WORRY_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setWorryDomain((d) => (d === opt.id ? null : opt.id))}
                className={`rounded-xl px-3 py-2.5 text-left border transition-colors ${
                  worryDomain === opt.id
                    ? 'border-purple-300 bg-purple-50 text-purple-900'
                    : 'border-neutral-200 text-neutral-600 hover:border-neutral-300'
                }`}
              >
                <span className="block text-sm font-medium leading-tight">{opt.label}</span>
                <span className="block text-xs text-neutral-400 font-normal mt-0.5">{opt.hint}</span>
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <label htmlFor="thought" className="block text-base font-light text-[#1a1a1a] leading-relaxed">
              What thought or worry is weighing on you?
            </label>

            <textarea
              id="thought"
              autoFocus
              value={thought}
              onChange={(e) => setThought(e.target.value)}
              onKeyDown={handleKeyDown}
              rows={4}
              placeholder="Write freely — private, not stored on our servers."
              className="w-full resize-none rounded-xl border border-neutral-200 bg-[#FAFAF8] px-4 py-3 text-[#1a1a1a] placeholder-neutral-300 text-base leading-relaxed focus:outline-none focus:ring-2 focus:ring-purple-200 focus:border-transparent transition-shadow"
            />

            <div className="flex items-center justify-between">
              <span className="text-xs text-neutral-300">
                {thought.length > 0 && `${thought.trim().split(/\s+/).filter(Boolean).length} words`}
              </span>
              <div className="flex items-center gap-3">
                <span className="text-xs text-neutral-300 hidden sm:block">
                  {typeof navigator !== 'undefined' && navigator.platform?.includes('Mac') ? '⌘' : 'Ctrl'} + Enter
                </span>
                <button
                  type="submit"
                  disabled={!canSubmit}
                  className="px-6 py-2.5 rounded-xl bg-[#1a1a1a] text-white text-sm font-medium disabled:opacity-30 disabled:cursor-not-allowed hover:bg-neutral-800 active:bg-neutral-900 transition-colors"
                >
                  Reflect
                </button>
              </div>
            </div>
          </form>
        </div>

      </section>

      {/* ── BELOW FOLD: three pillars with citations ──────────── */}
      <section className="max-w-3xl mx-auto px-5 sm:px-8 pt-2 pb-12 grid sm:grid-cols-3 gap-4">
        {PILLARS.map((p) => (
          <article key={p.tag} className="rounded-2xl bg-white border border-neutral-100 p-5 shadow-sm flex flex-col gap-3">
            <div>
              <p className={`text-xs font-medium ${p.tagColor} tracking-widest uppercase mb-2`}>
                {p.tag}
              </p>
              <h2 className="text-sm font-medium text-[#1a1a1a] mb-2">{p.title}</h2>
              <p className="text-sm text-neutral-500 leading-relaxed">{p.body}</p>
            </div>
            <p className="text-xs text-neutral-400 italic border-t border-neutral-100 pt-3 leading-relaxed">
              {p.cite}
            </p>
          </article>
        ))}
      </section>

      {/* ── SESSION OVERVIEW (returning users) ───────────────── */}
      {hasHistory && (
        <div className="max-w-3xl mx-auto px-5 sm:px-8 pb-16">
          <SessionOverview history={history} onOpenHistory={onOpenHistory} />
        </div>
      )}
    </div>
  )
}
