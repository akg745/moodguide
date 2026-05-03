import DualClassificationCard from './DualClassificationCard.jsx'
import InsightBlock from './InsightBlock.jsx'
import IkigaiMap from './IkigaiMap.jsx'
import JournalSpace from './JournalSpace.jsx'

export default function ResultScreen({ thought, result, onReset, showNav }) {
  const { scratchpad, distortion, core_value, reframe, journal_prompt } = result

  return (
    <div className="w-full max-w-2xl mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-6">
      {/* If no history nav (first entry), show reset link inline */}
      {showNav && (
        <div className="flex items-center justify-between mb-2">
          <h1 className="text-base font-light text-neutral-400">MoodGuide</h1>
          <button
            onClick={onReset}
            className="text-sm text-neutral-400 hover:text-[#1a1a1a] transition-colors"
          >
            New entry
          </button>
        </div>
      )}

      {/* Original thought */}
      <div className="fade-in">
        <p className="text-xs text-neutral-400 uppercase tracking-widest mb-2">Your thought</p>
        <p className="text-base text-neutral-600 font-light leading-relaxed border-l-2 border-neutral-200 pl-4">
          {thought}
        </p>
      </div>

      {/* Section 1: Dual classification */}
      <div className="fade-in-delay-1">
        <DualClassificationCard
          distortion={distortion}
          core_value={core_value}
          scratchpad={scratchpad}
        />
      </div>

      {/* Section 2: Insight */}
      <div className="fade-in-delay-2">
        <InsightBlock insight={core_value.insight} reframe={reframe} />
      </div>

      {/* Section 3: Ikigai map */}
      <div className="fade-in-delay-3">
        <IkigaiMap
          ikigai_quadrant={core_value.ikigai_quadrant}
          value_name={core_value.name}
          ikigai_reasoning={core_value.ikigai_reasoning}
        />
      </div>

      {/* Section 4: Journal */}
      <div className="fade-in-delay-4">
        <JournalSpace
          journal_prompt={journal_prompt}
          value_insight={core_value.insight}
          distortion_family={distortion.family}
        />
      </div>

      {/* Citations */}
      <div className="rounded-2xl bg-neutral-50 border border-neutral-100 px-5 py-5 fade-in-delay-4">
        <p className="text-xs font-medium text-neutral-400 tracking-widest uppercase mb-3">
          Grounded in
        </p>
        <ul className="space-y-2.5">
          <li className="text-xs text-neutral-500 leading-relaxed">
            <span className="font-medium text-neutral-700">Cognitive distortions</span>
            {' '}— The pattern identified above is drawn from Beck&apos;s cognitive distortion framework, the empirical basis of Cognitive Behavioral Therapy.{' '}
            <cite className="not-italic text-neutral-400">Beck, A.T. (1979). <em>Cognitive Therapy of Depression.</em> Guilford Press.</cite>
          </li>
          <li className="text-xs text-neutral-500 leading-relaxed">
            <span className="font-medium text-neutral-700">Values and meaning</span>
            {' '}— The value surfaced here reflects Frankl&apos;s logotherapy: that anxiety often signals what we care about most, and naming it is the first step.{' '}
            <cite className="not-italic text-neutral-400">Frankl, V.E. (1959). <em>Man&apos;s Search for Meaning.</em> Beacon Press.</cite>
          </li>
          <li className="text-xs text-neutral-500 leading-relaxed">
            <span className="font-medium text-neutral-700">Ikigai</span>
            {' '}— The Ikigai map places your value across four dimensions of a fulfilling life: what you love, what you are good at, what the world needs, what sustains you.{' '}
            <cite className="not-italic text-neutral-400">Garcia, H. &amp; Miralles, F. (2016). <em>Ikigai: The Japanese Secret to a Long and Happy Life.</em></cite>
          </li>
          <li className="text-xs text-neutral-400 leading-relaxed pt-1 border-t border-neutral-200">
            MoodGuide is a reflection tool, not a clinical assessment. Results are hypotheses for personal exploration, not diagnoses. If patterns here feel persistent or overwhelming, please speak with a counselor.
          </li>
        </ul>
      </div>

      <div className="pb-8" />
    </div>
  )
}
