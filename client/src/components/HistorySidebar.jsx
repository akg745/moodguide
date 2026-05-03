const IKIGAI_ICONS = {
  love: (
    <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
      <path d="M6 10.5S1 7.5 1 4a2.5 2.5 0 015 0 2.5 2.5 0 015 0c0 3.5-5 6.5-5 6.5z" fill="#f9a8d4" />
    </svg>
  ),
  good_at: (
    <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
      <circle cx="6" cy="6" r="4.5" fill="#93c5fd" />
    </svg>
  ),
  world_needs: (
    <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
      <path d="M6 1.5a4.5 4.5 0 100 9 4.5 4.5 0 000-9zm0 0c-1 1.5-1 7.5 0 9m0-9c1 1.5 1 7.5 0 9M1.5 6h9" stroke="#6ee7b7" strokeWidth="1" strokeLinecap="round" />
    </svg>
  ),
  sustain: (
    <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
      <path d="M6 1.5v9M3 4.5l3-3 3 3" stroke="#fcd34d" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
}

export default function HistorySidebar({ open, onClose, history, uniqueValues, onSelect }) {
  return (
    <>
      {/* Backdrop */}
      {open && (
        <div
          className="fixed inset-0 bg-black/10 z-20 lg:hidden"
          onClick={onClose}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`
          fixed top-0 left-0 h-full z-30 bg-white border-r border-neutral-100 shadow-sm
          flex flex-col
          transition-transform duration-300 ease-in-out
          w-72
          ${open ? 'translate-x-0' : '-translate-x-full'}
        `}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-5 border-b border-neutral-100">
          <span className="text-sm font-medium text-[#1a1a1a]">This session</span>
          <button
            onClick={onClose}
            className="text-neutral-300 hover:text-neutral-600 transition-colors"
            aria-label="Close sidebar"
          >
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
              <path d="M3 3l10 10M13 3L3 13" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
          </button>
        </div>

        {/* History list */}
        <div className="flex-1 overflow-y-auto py-3">
          {history.length === 0 ? (
            <p className="px-5 py-4 text-xs text-neutral-300">No entries yet.</p>
          ) : (
            <ul className="space-y-1 px-3">
              {history.map((entry) => (
                <li key={entry.id}>
                  <button
                    onClick={() => onSelect(entry)}
                    className="w-full text-left rounded-xl px-3 py-3 hover:bg-neutral-50 transition-colors group"
                  >
                    <div className="flex items-start gap-2">
                      <span className="mt-0.5 flex-shrink-0">
                        {IKIGAI_ICONS[entry.result?.core_value?.ikigai_quadrant] || null}
                      </span>
                      <div className="min-w-0">
                        <p className="text-xs text-[#1a1a1a] truncate leading-relaxed">
                          {entry.truncated}
                        </p>
                        <p className="text-xs text-neutral-400 mt-0.5">
                          {entry.result?.core_value?.name}
                        </p>
                      </div>
                    </div>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Values seen today */}
        {uniqueValues.length > 0 && (
          <div className="border-t border-neutral-100 px-5 py-4">
            <p className="text-xs font-medium text-neutral-400 tracking-widest uppercase mb-3">
              Values this session
            </p>
            <div className="flex flex-wrap gap-1.5">
              {uniqueValues.map((v) => (
                <span
                  key={v}
                  className="text-xs text-teal-700 bg-teal-50 rounded-full px-2.5 py-1"
                >
                  {v}
                </span>
              ))}
            </div>
          </div>
        )}
      </aside>
    </>
  )
}
