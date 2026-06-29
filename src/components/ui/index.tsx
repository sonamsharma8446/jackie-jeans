import { motion } from 'framer-motion'
import { Moon, Sun } from 'lucide-react'
import { useQuiz } from '../../context/QuizContext'

// ── Logo ──────────────────────────────────────────────────────────────────────
export function Logo({ size = 'md' }: { size?: 'sm' | 'md' | 'lg' }) {
  const sizes = { sm: 'text-lg', md: 'text-2xl', lg: 'text-4xl' }
  return (
    <div className={`font-display font-semibold tracking-wide ${sizes[size]}`} style={{ color: 'var(--color-text)' }}>
      Jackie <span style={{ color: 'var(--color-accent)' }}>Jeans</span>
    </div>
  )
}

// ── Progress Bar ──────────────────────────────────────────────────────────────
export function ProgressBar({ current, total }: { current: number; total: number }) {
  const pct = Math.min((current / total) * 100, 100)
  return (
    <div className="progress-bar w-full">
      <motion.div
        className="progress-fill"
        initial={{ width: 0 }}
        animate={{ width: `${pct}%` }}
        transition={{ duration: 0.6, ease: 'easeInOut' }}
      />
    </div>
  )
}

// ── Dark Mode Toggle ──────────────────────────────────────────────────────────
export function DarkModeToggle() {
  const { isDarkMode, toggleDarkMode } = useQuiz()
  return (
    <button
      onClick={toggleDarkMode}
      aria-label="Toggle dark mode"
      className="w-10 h-10 rounded-full flex items-center justify-center transition-all duration-200 hover:scale-110"
      style={{ background: 'var(--color-border)' }}
    >
      {isDarkMode ? <Sun size={16} /> : <Moon size={16} />}
    </button>
  )
}

// ── Page Wrapper ──────────────────────────────────────────────────────────────
export function PageWrapper({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -16 }}
      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
      className={`min-h-dvh flex flex-col ${className}`}
      style={{ background: 'var(--color-bg)' }}
    >
      {children}
    </motion.div>
  )
}

// ── Quiz Screen Wrapper ───────────────────────────────────────────────────────
export function QuizScreen({ children }: { children: React.ReactNode }) {
  return (
    <motion.div
      key="quiz-screen"
      initial={{ opacity: 0, x: 30 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -30 }}
      transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
      className="flex-1 flex flex-col"
    >
      {children}
    </motion.div>
  )
}

// ── Typing Dots ───────────────────────────────────────────────────────────────
export function TypingDots() {
  return (
    <span className="inline-flex items-center gap-0.5 px-1">
      <span className="typing-dot" />
      <span className="typing-dot" />
      <span className="typing-dot" />
    </span>
  )
}

// ── Wave Visualizer ───────────────────────────────────────────────────────────
export function WaveVisualizer({ active }: { active: boolean }) {
  const bars = 5
  return (
    <div className="flex items-center gap-1 h-8">
      {Array.from({ length: bars }, (_, i) => (
        <motion.div
          key={i}
          className="w-1 rounded-full"
          style={{ background: 'var(--color-accent)' }}
          animate={active ? {
            scaleY: [0.4, 1, 0.4],
            transition: {
              duration: 0.6,
              delay: i * 0.1,
              repeat: Infinity,
              ease: 'easeInOut',
            }
          } : { scaleY: 0.3 }}
          initial={{ height: 24, scaleY: 0.3 }}
        />
      ))}
    </div>
  )
}

// ── Confetti ──────────────────────────────────────────────────────────────────
export function Confetti() {
  const colors = ['#3A5A8C', '#D4A898', '#8FA5CC', '#C08070', '#5C7AB0', '#E8C9B8']
  const pieces = Array.from({ length: 60 }, (_, i) => ({
    id: i,
    color: colors[i % colors.length],
    left: `${Math.random() * 100}%`,
    delay: `${Math.random() * 2}s`,
    duration: `${2 + Math.random() * 2}s`,
    size: `${6 + Math.random() * 6}px`,
    shape: Math.random() > 0.5 ? 'circle' : 'square',
  }))

  return (
    <div className="pointer-events-none fixed inset-0 overflow-hidden z-50" aria-hidden>
      {pieces.map(p => (
        <div
          key={p.id}
          className="absolute"
          style={{
            left: p.left,
            top: '-20px',
            width: p.size,
            height: p.size,
            background: p.color,
            borderRadius: p.shape === 'circle' ? '50%' : '2px',
            animation: `confetti-fall ${p.duration} ${p.delay} forwards cubic-bezier(0.25, 0.46, 0.45, 0.94)`,
          }}
        />
      ))}
    </div>
  )
}

// ── Step indicator ────────────────────────────────────────────────────────────
export function StepLabel({ current, total }: { current: number; total: number }) {
  return (
    <span className="text-xs font-medium tabular-nums" style={{ color: 'var(--color-text-muted)' }}>
      {current} of {total}
    </span>
  )
}
