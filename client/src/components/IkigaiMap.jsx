import { useState } from 'react'

/**
 * Four circles arranged in a 2×2 overlapping grid:
 *
 *   [love]     [good_at]
 *   [world]    [sustain]
 *
 * Center overlap = the user's value. No SVG text labels (they clip at small widths).
 * Labels live in the HTML grid below the diagram.
 */
const QUADRANTS = {
  love:        { label: 'What you love',         description: 'Activities that bring genuine joy and deep engagement', color: '#f9a8d4', row: 0, col: 0 },
  good_at:     { label: 'What you are good at',  description: 'Skills and abilities you have built or naturally own',  color: '#93c5fd', row: 0, col: 1 },
  world_needs: { label: 'What the world needs',  description: 'Contributions that create meaningful difference',       color: '#6ee7b7', row: 1, col: 0 },
  sustain:     { label: 'What sustains you',     description: 'Work that keeps you going, materially and energetically',color: '#fcd34d', row: 1, col: 1 },
}

// Circle centres in SVG units. Radius 72, 2×2 grid, gap so they overlap ~40px.
const R = 72
const GRID_STEP = 108  // distance between centres = 2R - overlap
const OFFSET_X = 20   // left padding
const OFFSET_Y = 20   // top padding

function centre(row, col) {
  return {
    cx: OFFSET_X + R + col * GRID_STEP,
    cy: OFFSET_Y + R + row * GRID_STEP,
  }
}

// SVG viewbox size
const W = OFFSET_X * 2 + R * 2 + GRID_STEP   // 20 + 144 + 108 = 272
const H = OFFSET_Y * 2 + R * 2 + GRID_STEP   // same

// Centre of all 4 circles
const CENTER_X = OFFSET_X + R + GRID_STEP / 2
const CENTER_Y = OFFSET_Y + R + GRID_STEP / 2

export default function IkigaiMap({ ikigai_quadrant, value_name, ikigai_reasoning }) {
  const [hovered, setHovered] = useState(null)
  const active = hovered || ikigai_quadrant

  return (
    <div className="rounded-2xl bg-white border border-neutral-100 shadow-sm px-6 py-7">
      <p className="text-xs font-medium text-neutral-400 tracking-widest uppercase mb-1">
        Ikigai map
      </p>
      {ikigai_reasoning && (
        <p className="text-sm text-neutral-500 leading-relaxed mb-5">
          {ikigai_reasoning}
        </p>
      )}

      <div className="flex flex-col items-center gap-6">
        {/* SVG diagram — circles only, centre label in HTML via foreignObject would clip;
            we keep value_name as an SVG text element which sits safely at the centre */}
        <div className="w-full flex justify-center">
          <svg
            viewBox={`0 0 ${W} ${H}`}
            style={{ width: Math.min(280, W * 1.3), height: 'auto' }}
            aria-label="Ikigai diagram — four overlapping circles"
          >
            {Object.entries(QUADRANTS).map(([key, q]) => {
              const { cx, cy } = centre(q.row, q.col)
              const isActive = active === key
              return (
                <circle
                  key={key}
                  cx={cx}
                  cy={cy}
                  r={R}
                  fill={q.color}
                  opacity={isActive ? 0.92 : 0.22}
                  className={key === ikigai_quadrant ? 'ikigai-active' : ''}
                  style={{ cursor: 'pointer', transition: 'opacity 0.2s ease', color: q.color }}
                  onMouseEnter={() => setHovered(key)}
                  onMouseLeave={() => setHovered(null)}
                />
              )
            })}

            {/* Value name at centre intersection */}
            {value_name && (
              <text
                x={CENTER_X}
                y={CENTER_Y}
                textAnchor="middle"
                dominantBaseline="middle"
                style={{
                  fontSize: '9px',
                  fontFamily: 'Inter, system-ui, sans-serif',
                  fontWeight: 600,
                  fill: '#1a1a1a',
                  pointerEvents: 'none',
                }}
              >
                {value_name.length > 22 ? value_name.slice(0, 22) + '…' : value_name}
              </text>
            )}
          </svg>
        </div>

        {/* HTML label grid — same 2×2 layout as the circles */}
        <div className="w-full grid grid-cols-2 gap-2.5 max-w-sm mx-auto">
          {Object.entries(QUADRANTS).map(([key, q]) => {
            const isActive = key === ikigai_quadrant
            const isHov = hovered === key
            return (
              <div
                key={key}
                onMouseEnter={() => setHovered(key)}
                onMouseLeave={() => setHovered(null)}
                className="rounded-xl px-3.5 py-3 cursor-default transition-all duration-200"
                style={{
                  background: (isActive || isHov) ? q.color + '28' : '#f9fafb',
                  border: `1px solid ${(isActive || isHov) ? q.color : '#f3f4f6'}`,
                }}
              >
                <div className="flex items-center gap-1.5 mb-1">
                  <div
                    className="w-2.5 h-2.5 rounded-full flex-shrink-0"
                    style={{ background: q.color, opacity: (isActive || isHov) ? 1 : 0.4 }}
                  />
                  <p
                    className="text-xs font-medium leading-tight"
                    style={{ color: (isActive || isHov) ? '#1a1a1a' : '#9ca3af' }}
                  >
                    {q.label}
                  </p>
                </div>
                {isActive && value_name && (
                  <p className="text-sm font-medium text-[#1a1a1a] mb-1 leading-snug">
                    {value_name}
                  </p>
                )}
                {(isActive || isHov) && (
                  <p className="text-xs text-neutral-500 leading-relaxed mt-0.5">
                    {isActive && ikigai_reasoning
                      ? ikigai_reasoning
                      : q.description}
                  </p>
                )}
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
