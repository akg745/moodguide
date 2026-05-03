import { useState, useEffect, useMemo } from 'react'

const MESSAGES_DEFAULT = [
  'Reading between the lines of your thought…',
  'Finding the value hidden in the worry…',
  'Connecting the pattern to what matters most…',
]

const MESSAGES_EXAM = [
  'Checking in on your words…',
  'Finding the pattern and what it protects…',
  'Almost there…',
]

export default function LoadingScreen({ examWeek = false }) {
  const messages = useMemo(
    () => (examWeek ? MESSAGES_EXAM : MESSAGES_DEFAULT),
    [examWeek],
  )
  const [index, setIndex] = useState(0)
  const [visible, setVisible] = useState(true)
  const cycleMs = examWeek ? 1600 : 2800

  useEffect(() => {
    const cycle = () => {
      setVisible(false)
      setTimeout(() => {
        setIndex((i) => (i + 1) % messages.length)
        setVisible(true)
      }, 320)
    }

    const interval = setInterval(cycle, cycleMs)
    return () => clearInterval(interval)
  }, [messages.length, cycleMs])

  useEffect(() => {
    setIndex(0)
    setVisible(true)
  }, [examWeek])

  return (
    <div className="flex-1 flex flex-col items-center justify-center min-h-screen px-6">
      <div className="flex flex-col items-center gap-8">
        <div className="relative w-10 h-10">
          <div className="absolute inset-0 rounded-full border-2 border-neutral-100" />
          <div
            className="absolute inset-0 rounded-full border-2 border-transparent border-t-purple-300"
            style={{ animation: 'spin 1.1s linear infinite' }}
          />
        </div>

        <p
          className="text-base font-light text-neutral-500 text-center max-w-xs leading-relaxed transition-opacity duration-300"
          style={{ opacity: visible ? 1 : 0 }}
        >
          {messages[index]}
        </p>
      </div>

      <style>{`
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  )
}
