/**
 * Local-only helpers for student / early-career mode: streak, semester-style
 * value frequency, exam week toggle. Uses localStorage (not sent to server).
 */

const REFLECT_LOG = 'clarify_reflection_log_v1'
const STREAK_KEY = 'clarify_streak_v1'
const EXAM_WEEK = 'clarify_exam_week_v1'
const MAX_LOG = 400

function ymd(d) {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

function yesterdayYmd() {
  const d = new Date()
  d.setDate(d.getDate() - 1)
  return ymd(d)
}

export function getExamWeekMode() {
  try {
    return localStorage.getItem(EXAM_WEEK) === '1'
  } catch {
    return false
  }
}

export function setExamWeekMode(on) {
  try {
    localStorage.setItem(EXAM_WEEK, on ? '1' : '0')
  } catch {
    /* quota */
  }
}

export function getStreak() {
  try {
    const raw = localStorage.getItem(STREAK_KEY)
    if (!raw) return { lastReflectDay: '', current: 0, longest: 0 }
    const s = JSON.parse(raw)
    return {
      lastReflectDay: s.lastReflectDay || '',
      current: Number(s.current) || 0,
      longest: Number(s.longest) || 0,
    }
  } catch {
    return { lastReflectDay: '', current: 0, longest: 0 }
  }
}

function saveStreak(s) {
  try {
    localStorage.setItem(STREAK_KEY, JSON.stringify(s))
  } catch {
    /* quota */
  }
}

/** Call after a successful analysis (once per new reflection). */
export function recordReflectionForStreakAndLog(entry) {
  const day = ymd(new Date())
  const valueName = entry.result?.core_value?.name || ''
  const quadrant = entry.result?.core_value?.ikigai_quadrant || ''

  let log = []
  try {
    log = JSON.parse(localStorage.getItem(REFLECT_LOG) || '[]')
  } catch {
    log = []
  }
  if (!Array.isArray(log)) log = []
  if (!log.some((x) => x && x.id === entry.id)) {
    log.unshift({ id: entry.id, valueName, quadrant, day })
    log = log.slice(0, MAX_LOG)
    try {
      localStorage.setItem(REFLECT_LOG, JSON.stringify(log))
    } catch {
      /* quota */
    }
  }

  const s = getStreak()
  const last = s.lastReflectDay
  const yest = yesterdayYmd()
  const today = day

  if (!last) {
    saveStreak({ lastReflectDay: today, current: 1, longest: Math.max(s.longest, 1) })
    return
  }
  if (last === today) {
    return
  }
  if (last === yest) {
    const next = s.current + 1
    saveStreak({
      lastReflectDay: today,
      current: next,
      longest: Math.max(s.longest, next),
    })
    return
  }
  saveStreak({ lastReflectDay: today, current: 1, longest: Math.max(s.longest, 1) })
}

/** Merge session history entries into the reflection log (e.g. after refresh). */
export function mergeHistoryIntoReflectionLog(history) {
  if (!Array.isArray(history) || history.length === 0) return
  let log = []
  try {
    log = JSON.parse(localStorage.getItem(REFLECT_LOG) || '[]')
  } catch {
    log = []
  }
  if (!Array.isArray(log)) log = []
  const ids = new Set(log.map((x) => x.id))
  let changed = false
  for (let i = history.length - 1; i >= 0; i--) {
    const e = history[i]
    if (!e || ids.has(e.id)) continue
    const day = ymd(new Date(e.id))
    log.unshift({
      id: e.id,
      valueName: e.result?.core_value?.name || '',
      quadrant: e.result?.core_value?.ikigai_quadrant || '',
      day,
    })
    ids.add(e.id)
    changed = true
  }
  if (changed) {
    log = log.slice(0, MAX_LOG)
    try {
      localStorage.setItem(REFLECT_LOG, JSON.stringify(log))
    } catch {
      /* quota */
    }
  }
}

/** Sorted { name, count }[] for values map */
export function getValueFrequencies() {
  let log = []
  try {
    log = JSON.parse(localStorage.getItem(REFLECT_LOG) || '[]')
  } catch {
    return []
  }
  if (!Array.isArray(log)) return []
  const counts = {}
  for (const row of log) {
    const n = row.valueName
    if (!n) continue
    counts[n] = (counts[n] || 0) + 1
  }
  return Object.entries(counts)
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count)
}
