export default function InsightBlock({ insight, reframe }) {
  return (
    <div className="rounded-2xl bg-purple-900 px-8 py-8 shadow-sm">
      <p className="text-lg sm:text-xl font-light italic text-purple-100 leading-relaxed">
        {insight}
      </p>

      <div className="my-5 border-t border-purple-700" />

      <p className="text-sm sm:text-base font-light text-teal-300 leading-relaxed">
        {reframe}
      </p>
    </div>
  )
}
