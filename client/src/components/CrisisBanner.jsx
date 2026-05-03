export default function CrisisBanner() {
  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 pt-5">
      <div className="rounded-2xl bg-amber-50 border border-amber-200/80 px-5 py-3.5">
        <p className="text-sm text-amber-800 leading-relaxed text-center">
          <span className="font-semibold">Not a replacement for therapy, campus or career counseling.</span>
          {' '}In crisis, call or text{' '}
          <a
            href="https://988lifeline.org"
            target="_blank"
            rel="noopener noreferrer"
            className="font-bold underline decoration-amber-400 hover:text-amber-900 transition-colors"
          >
            988
          </a>
          {' '}or contact your school&apos;s emergency resources.
        </p>
      </div>
    </div>
  )
}
