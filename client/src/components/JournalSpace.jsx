import { useState } from 'react'

/**
 * Per-distortion-family follow-up prompts. The primary prompt comes from the model;
 * these give the user 2 additional angles to explore without another API call.
 */
const FOLLOWUP_PROMPTS = {
  catastrophizing: [
    'What is the most realistic outcome, and what would you do if it happened?',
    'Which part of this situation do you actually have influence over?',
  ],
  'all-or-nothing': [
    'Where on a spectrum between 0 and 100 does this situation actually fall?',
    'What would "good enough" look like here — and is that worth something?',
  ],
  'mind-reading': [
    'What evidence do you have for what you think others are thinking?',
    'If the other person knew what you were worried about, what might they say?',
  ],
  'fortune-telling': [
    'What are two other ways this situation could unfold that you have not considered?',
    'What would you tell a friend who came to you with this same prediction?',
  ],
  personalization: [
    'What factors outside your control contributed to this outcome?',
    'If a peer described this exact situation, would you hold them as responsible as you hold yourself?',
  ],
  'should-statements': [
    'Whose voice does the word "should" sound like in your head?',
    'What would you want for yourself if you replaced "I should" with "I would like to"?',
  ],
  filtering: [
    'What went well in this situation that you have not given full weight to?',
    'If you were telling this story to someone who loves you, what would they make sure you included?',
  ],
  labeling: [
    'If this label were 20% less true, what would that version of you look like?',
    'What is one action or quality that does not fit the label you have assigned yourself?',
  ],
}

const UNIVERSAL_PROMPTS = [
  'What would you want your future self to remember about this moment?',
  'If this worry is trying to protect something, what is that something worth to you?',
]

function getFollowUps(distortionFamily) {
  return FOLLOWUP_PROMPTS[distortionFamily] || UNIVERSAL_PROMPTS
}

export default function JournalSpace({ journal_prompt, value_insight, distortion_family }) {
  const followUps = getFollowUps(distortion_family)
  const allPrompts = [journal_prompt, ...followUps]

  const [activeIndex, setActiveIndex] = useState(0)
  const [entries, setEntries] = useState(Array(allPrompts.length).fill(''))
  const [copied, setCopied] = useState(false)

  const activePrompt = allPrompts[activeIndex]
  const activeEntry = entries[activeIndex]

  const wordCount = activeEntry.trim() ? activeEntry.trim().split(/\s+/).length : 0

  const handleChange = (val) => {
    setEntries((prev) => {
      const next = [...prev]
      next[activeIndex] = val
      return next
    })
  }

  const handleCopy = () => {
    const filledPrompts = allPrompts
      .map((p, i) => (entries[i].trim() ? `Prompt: ${p}\n\n${entries[i].trim()}` : null))
      .filter(Boolean)

    const block = [
      ...filledPrompts,
      '',
      '---',
      value_insight,
    ].join('\n\n')

    navigator.clipboard.writeText(block).then(() => {
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    })
  }

  const anyEntry = entries.some((e) => e.trim())
  const filledCount = entries.filter((e) => e.trim()).length

  return (
    <div className="rounded-2xl bg-white border border-neutral-100 shadow-sm px-6 py-7">
      <p className="text-xs font-medium text-neutral-400 tracking-widest uppercase mb-4">
        Journal
      </p>

      {/* Prompt tabs */}
      <div className="flex flex-wrap gap-2 mb-5">
        {allPrompts.map((p, i) => (
          <button
            key={i}
            type="button"
            onClick={() => setActiveIndex(i)}
            className={`rounded-xl px-3 py-1.5 text-xs border transition-colors ${
              activeIndex === i
                ? 'border-purple-300 bg-purple-50 text-purple-900'
                : 'border-neutral-200 text-neutral-500 hover:border-neutral-300'
            }`}
          >
            {i === 0 ? 'Main prompt' : `Follow-up ${i}`}
            {entries[i].trim() && (
              <span className="ml-1.5 inline-block w-1.5 h-1.5 rounded-full bg-teal-400 align-middle" />
            )}
          </button>
        ))}
      </div>

      {/* Active prompt heading */}
      <h3 className="text-base sm:text-lg font-light text-[#1a1a1a] leading-relaxed mb-5">
        {activePrompt}
      </h3>

      <p className="text-sm text-neutral-500 leading-relaxed mb-5 border-l-2 border-teal-200/80 pl-4">
        MoodGuide does not save your writing.{' '}
        <span className="font-medium text-neutral-600">Save to clipboard</span> bundles everything
        you write — across all prompts — with the value insight, ready to paste into Notes, Notion,
        Day One, or a message to your therapist.
      </p>

      {/* Textarea */}
      <div className="relative">
        <textarea
          value={activeEntry}
          onChange={(e) => handleChange(e.target.value)}
          rows={6}
          placeholder="Write freely here. Nothing is saved or sent anywhere."
          className="w-full resize-none rounded-xl border border-neutral-200 bg-[#FAFAF8] px-5 py-4 text-[#1a1a1a] placeholder-neutral-300 text-sm leading-relaxed focus:outline-none focus:ring-2 focus:ring-purple-200 focus:border-transparent transition-shadow"
        />
        <span className="absolute bottom-3 right-4 text-xs text-neutral-300">
          {wordCount > 0 && `${wordCount} ${wordCount === 1 ? 'word' : 'words'}`}
        </span>
      </div>

      <div className="mt-4 flex items-center justify-between">
        <span className="text-xs text-neutral-400">
          {filledCount > 0 && `${filledCount} of ${allPrompts.length} answered`}
        </span>
        <button
          onClick={handleCopy}
          disabled={!anyEntry}
          className="px-5 py-2 rounded-xl border border-neutral-200 text-sm text-neutral-500 hover:text-[#1a1a1a] hover:border-neutral-300 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
        >
          {copied ? 'Copied to clipboard' : 'Save to clipboard'}
        </button>
      </div>
    </div>
  )
}
