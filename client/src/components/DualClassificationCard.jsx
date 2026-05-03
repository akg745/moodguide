import { useState } from 'react'

const FAMILY_LABELS = {
  catastrophizing: 'Catastrophizing',
  'all-or-nothing': 'All-or-nothing',
  'mind-reading': 'Mind-reading',
  'fortune-telling': 'Fortune-telling',
  personalization: 'Personalization',
  'should-statements': 'Should statements',
  filtering: 'Mental filtering',
  labeling: 'Labeling',
}

const IKIGAI_LABELS = {
  love: 'What you love',
  good_at: 'What you are good at',
  world_needs: 'What the world needs',
  sustain: 'What sustains you',
}

export default function DualClassificationCard({ distortion, core_value, scratchpad }) {
  const [reasoningOpen, setReasoningOpen] = useState(false)

  return (
    <div className="rounded-2xl overflow-hidden shadow-sm border border-neutral-100">
      <div className="flex flex-col sm:flex-row">
        {/* Distortion side — purple */}
        <div className="flex-1 bg-purple-50 px-6 py-7 border-b sm:border-b-0 sm:border-r border-purple-100">
          <p className="text-xs font-medium text-purple-400 tracking-widest uppercase mb-3">
            Thought pattern
          </p>
          <h3 className="text-xl font-medium text-purple-900 mb-2">
            {distortion.name}
          </h3>
          <span className="inline-block text-xs font-medium text-purple-500 bg-purple-100 rounded-full px-3 py-1 mb-4">
            {FAMILY_LABELS[distortion.family] || distortion.family}
          </span>
          <p className="text-sm text-purple-800 leading-relaxed">
            {distortion.explanation}
          </p>
        </div>

        {/* Value side — teal */}
        <div className="flex-1 bg-teal-50 px-6 py-7">
          <p className="text-xs font-medium text-teal-400 tracking-widest uppercase mb-3">
            Underlying value
          </p>
          <h3 className="text-2xl font-light text-teal-900 mb-2">
            {core_value.name}
          </h3>
          <span className="inline-block text-xs font-medium text-teal-600 bg-teal-100 rounded-full px-3 py-1 mb-4">
            {IKIGAI_LABELS[core_value.ikigai_quadrant] || core_value.ikigai_quadrant}
          </span>
          <p className="text-sm text-teal-800 leading-relaxed">
            {core_value.ikigai_reasoning}
          </p>
        </div>
      </div>

      {/* Claude's reasoning — collapsible */}
      {scratchpad && (
        <div className="bg-neutral-50 border-t border-neutral-100">
          <button
            onClick={() => setReasoningOpen((o) => !o)}
            className="w-full flex items-center justify-between px-6 py-3 text-xs text-neutral-400 hover:text-neutral-600 transition-colors"
          >
            <span>Claude's reasoning</span>
            <svg
              width="12"
              height="12"
              viewBox="0 0 12 12"
              fill="none"
              className="transition-transform duration-200"
              style={{ transform: reasoningOpen ? 'rotate(180deg)' : 'rotate(0deg)' }}
            >
              <path d="M2 4L6 8L10 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
          {reasoningOpen && (
            <div className="px-6 pb-4">
              <p className="text-xs text-neutral-500 leading-relaxed italic border-l-2 border-neutral-200 pl-3">
                {scratchpad}
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
