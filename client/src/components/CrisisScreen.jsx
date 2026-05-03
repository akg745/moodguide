export default function CrisisScreen({ onBack }) {
  return (
    <div className="flex-1 flex flex-col items-center justify-center min-h-screen px-6 py-16 fade-in">
      <div className="w-full max-w-md text-center space-y-6">
        <div className="w-12 h-12 rounded-full bg-rose-100 flex items-center justify-center mx-auto">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path
              d="M12 8v5m0 3h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"
              stroke="#e11d48"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>

        <h2 className="text-xl font-light text-[#1a1a1a] leading-relaxed">
          You are not alone in this moment.
        </h2>

        <p className="text-sm text-neutral-500 leading-relaxed">
          What you are feeling is real, and it deserves real support — more than any app
          can offer right now. Please reach out to someone who can truly be there with you.
        </p>

        <div className="rounded-2xl bg-rose-50 border border-rose-100 px-6 py-6 space-y-3">
          <p className="text-sm font-medium text-rose-800">988 Suicide &amp; Crisis Lifeline</p>
          <p className="text-2xl font-light text-rose-900 tracking-wide">Call or text 988</p>
          <p className="text-xs text-rose-600">Free, confidential, 24/7</p>
        </div>

        <a
          href="https://988lifeline.org"
          target="_blank"
          rel="noopener noreferrer"
          className="block w-full py-3.5 rounded-xl bg-rose-600 text-white text-sm font-medium text-center hover:bg-rose-700 active:bg-rose-800 transition-colors"
        >
          Talk to someone now
        </a>

        <p className="text-xs text-neutral-400 leading-relaxed">
          You can also text HOME to 741741 (Crisis Text Line) or call 911 if you are in
          immediate danger.
        </p>

        <button
          onClick={onBack}
          className="text-xs text-neutral-300 hover:text-neutral-500 transition-colors underline"
        >
          Return to MoodGuide
        </button>
      </div>
    </div>
  )
}
