import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Mic, ClipboardList, Clock, Sparkles } from 'lucide-react'
import { PageWrapper, Logo, DarkModeToggle } from '../components/ui'

const stagger = {
  container: { animate: { transition: { staggerChildren: 0.1 } } },
  item: {
    initial: { opacity: 0, y: 20 },
    animate: { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] } },
  },
}

// Denim illustration SVG
function DenimIllustration() {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ delay: 0.3, duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      className="relative w-full max-w-xs mx-auto"
    >
      <svg viewBox="0 0 300 360" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full drop-shadow-2xl">
        {/* Jeans body */}
        <path d="M60 40 L240 40 L265 180 L185 360 L150 300 L115 360 L35 180 Z" fill="#3A5A8C" />
        {/* Waistband */}
        <rect x="58" y="32" width="184" height="24" rx="4" fill="#2B4570" />
        {/* Belt loops */}
        <rect x="100" y="28" width="12" height="32" rx="2" fill="#1E3055" />
        <rect x="188" y="28" width="12" height="32" rx="2" fill="#1E3055" />
        {/* Fly/button area */}
        <path d="M140 56 L160 56 L158 120 L142 120 Z" fill="#2B4570" />
        <circle cx="150" cy="58" r="4" fill="#8FA5CC" />
        {/* Left leg */}
        <path d="M60 180 L35 360 L115 360 L140 210 Z" fill="#3A5A8C" />
        {/* Right leg */}
        <path d="M240 180 L265 360 L185 360 L160 210 Z" fill="#3A5A8C" />
        {/* Seam left leg */}
        <path d="M95 180 L80 340" stroke="#2B4570" strokeWidth="2" strokeDasharray="4 4" />
        {/* Seam right leg */}
        <path d="M205 180 L220 340" stroke="#2B4570" strokeWidth="2" strokeDasharray="4 4" />
        {/* Pocket */}
        <path d="M80 70 Q130 75 130 120 L80 120 Z" fill="#2B4570" stroke="#8FA5CC" strokeWidth="1.5" />
        <path d="M220 70 Q170 75 170 120 L220 120 Z" fill="#2B4570" stroke="#8FA5CC" strokeWidth="1.5" />
        {/* Highlight/sheen */}
        <path d="M90 60 L90 150 Q120 145 120 60 Z" fill="white" fillOpacity="0.04" />
        <path d="M210 60 L210 150 Q180 145 180 60 Z" fill="white" fillOpacity="0.04" />
        {/* Back pocket detail visible */}
        <path d="M95 170 L140 170 L140 210 L95 205 Z" fill="none" stroke="#8FA5CC" strokeWidth="1.5" strokeDasharray="3 3" />
      </svg>

      {/* Floating tags */}
      {[
        { label: 'Perfect Waist', x: '-left-8', y: 'top-16', delay: 0.5 },
        { label: 'Ideal Rise', x: '-right-6', y: 'top-28', delay: 0.7 },
        { label: 'Right Length', x: '-left-4', y: 'bottom-20', delay: 0.9 },
      ].map(tag => (
        <motion.div
          key={tag.label}
          initial={{ opacity: 0, x: tag.x.startsWith('-left') ? -10 : 10 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: tag.delay, duration: 0.4 }}
          className={`absolute ${tag.x} ${tag.y} glass-card px-2.5 py-1.5 text-xs font-medium whitespace-nowrap`}
          style={{ border: '1px solid var(--color-border)', color: 'var(--color-text-muted)' }}
        >
          <span className="mr-1">✓</span>{tag.label}
        </motion.div>
      ))}
    </motion.div>
  )
}

export default function LandingPage() {
  const navigate = useNavigate()

  return (
    <PageWrapper>
      {/* Header */}
      <header className="flex items-center justify-between px-5 py-5 max-w-md mx-auto w-full">
        <Logo />
        <DarkModeToggle />
      </header>

      {/* Main content */}
      <main className="flex-1 flex flex-col items-center justify-center px-5 pb-8 max-w-md mx-auto w-full">
        <motion.div
          variants={stagger.container}
          initial="initial"
          animate="animate"
          className="w-full text-center"
        >
          {/* Eyebrow */}
          <motion.div variants={stagger.item} className="flex items-center justify-center gap-1.5 mb-6">
            <Sparkles size={14} style={{ color: 'var(--color-accent)' }} />
            <span className="text-xs font-semibold uppercase tracking-widest" style={{ color: 'var(--color-accent)' }}>
              Fit Technology
            </span>
          </motion.div>

          {/* Headline */}
          <motion.h1
            variants={stagger.item}
            className="font-display text-4xl font-semibold leading-tight mb-4"
            style={{ color: 'var(--color-text)' }}
          >
            Find jeans that<br />
            <em className="not-italic" style={{ color: 'var(--color-accent)' }}>actually fit.</em>
          </motion.h1>

          {/* Description */}
          <motion.p
            variants={stagger.item}
            className="text-base mb-8 leading-relaxed"
            style={{ color: 'var(--color-text-muted)' }}
          >
            Answer a few quick questions and we'll build your personal fit profile — so every pair of Jackie Jeans feels made for you.
          </motion.p>

          {/* Illustration */}
          <motion.div variants={stagger.item} className="mb-10">
            <DenimIllustration />
          </motion.div>

          {/* CTAs */}
          <motion.div variants={stagger.item} className="flex flex-col gap-3 w-full">
            <motion.button
              onClick={() => navigate('/quiz')}
              className="btn-primary w-full text-lg"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              aria-label="Start the manual fit quiz"
            >
              <ClipboardList size={20} />
              Take the Fit Quiz
            </motion.button>

            <motion.button
              onClick={() => navigate('/voice')}
              className="w-full inline-flex items-center justify-center gap-2 px-6 py-4 rounded-2xl font-medium text-base transition-all duration-200 active:scale-95"
              style={{
                background: 'linear-gradient(135deg, #3A5A8C, #5C7AB0)',
                color: 'white',
                minHeight: '56px',
              }}
              whileHover={{ scale: 1.02, opacity: 0.92 }}
              whileTap={{ scale: 0.98 }}
              aria-label="Chat with AI voice stylist"
            >
              <Mic size={20} />
              Chat with AI Stylist
            </motion.button>
          </motion.div>
        </motion.div>
      </main>

      {/* Footer */}
      <footer className="text-center pb-8 px-5">
        <div className="flex items-center justify-center gap-1.5" style={{ color: 'var(--color-text-muted)' }}>
          <Clock size={13} />
          <span className="text-xs">Takes about 2 minutes</span>
        </div>
      </footer>
    </PageWrapper>
  )
}
