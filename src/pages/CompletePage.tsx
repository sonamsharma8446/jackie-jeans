import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ExternalLink, RotateCcw, Ruler, ArrowRight } from 'lucide-react'
import { useQuiz } from '../context/QuizContext'
import { PageWrapper, Logo, Confetti, DarkModeToggle } from '../components/ui'

const REDIRECT_URL = 'https://jackie-jeans.vercel.app/'
const REDIRECT_DELAY = 5000

function buildProfileUrl(profile: any): string {
  try {
    const params = new URLSearchParams({
      height: profile.height || '',
      waist: profile.waist || '',
      hip: profile.hip || '',
      waistPreference: profile.waistPreference || '',
      waistbandPosition: profile.waistbandPosition || '',
      thighFit: profile.thighFit || '',
      flow: profile.flowType || 'manual',
    })
    return `${REDIRECT_URL}?${params.toString()}`
  } catch {
    return REDIRECT_URL
  }
}

export default function CompletePage() {
  const navigate = useNavigate()
  const { profile, reset } = useQuiz()
  const [countdown, setCountdown] = useState(5)

  useEffect(() => {
    if (!profile) {
      navigate('/')
      return
    }
    const target = buildProfileUrl(profile)

    const interval = setInterval(() => {
      setCountdown(c => {
        if (c <= 1) {
          clearInterval(interval)
          window.location.href = target
          return 0
        }
        return c - 1
      })
    }, 1000)

    return () => clearInterval(interval)
  }, [profile, navigate])

  if (!profile) return null

  const handleContinue = () => {
    window.location.href = buildProfileUrl(profile)
  }

  const handleReset = () => {
    reset()
    navigate('/')
  }

  // Compute a quick fit summary
  const fitSummary = [
    profile.height && `Height: ${profile.height}`,
    profile.waist && `Waist: ${profile.waist}`,
    profile.hip && `Hips: ${profile.hip}`,
    profile.waistbandPosition && `${profile.waistbandPosition.replace('-', ' ')} rise`,
    profile.thighFit && `${profile.thighFit} thigh`,
  ].filter(Boolean)

  const brandCount = profile.brands?.length || 0
  const confidence = Math.min(
    (profile.height ? 20 : 0) +
    (profile.weight ? 10 : 0) +
    (profile.waist ? 20 : 0) +
    (profile.hip ? 15 : 0) +
    (profile.waistPreference ? 5 : 0) +
    (profile.waistbandPosition ? 5 : 0) +
    (profile.thighFit ? 5 : 0) +
    (brandCount > 0 ? 10 : 0) +
    (profile.brandSizes?.length > 0 ? 10 : 0),
    100
  )

  return (
    <PageWrapper className="max-w-md mx-auto">
      <Confetti />

      <header className="flex items-center justify-between px-5 py-5">
        <Logo />
        <DarkModeToggle />
      </header>

      <main className="flex-1 flex flex-col items-center justify-center px-5 pb-10 text-center">
        {/* Success animation */}
        <motion.div
          initial={{ scale: 0, rotate: -20 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ type: 'spring', stiffness: 200, damping: 15, delay: 0.1 }}
          className="text-7xl mb-6"
        >
          🎉
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="font-display text-3xl font-semibold mb-2"
          style={{ color: 'var(--color-text)' }}
        >
          You're all set.
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="text-base mb-8 leading-relaxed"
          style={{ color: 'var(--color-text-muted)' }}
        >
          Your fit profile is ready. We're taking you to Jackie Jeans now.
        </motion.p>

        {/* Fit Profile Card */}
        <motion.div
          initial={{ opacity: 0, y: 20, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ delay: 0.5 }}
          className="glass-card w-full p-5 mb-6 text-left"
        >
          <div className="flex items-center gap-2 mb-4">
            <Ruler size={16} style={{ color: 'var(--color-accent)' }} />
            <span className="font-semibold text-sm" style={{ color: 'var(--color-text)' }}>
              Your Fit Profile
            </span>
            <span
              className="ml-auto text-xs font-semibold px-2 py-0.5 rounded-full"
              style={{ background: 'rgba(58, 90, 140, 0.12)', color: 'var(--color-accent)' }}
            >
              {confidence}% match confidence
            </span>
          </div>

          <div className="flex flex-wrap gap-2 mb-4">
            {fitSummary.map(item => (
              <span
                key={item}
                className="text-xs px-2.5 py-1 rounded-lg font-medium"
                style={{ background: 'var(--color-border)', color: 'var(--color-text)' }}
              >
                {item}
              </span>
            ))}
          </div>

          {brandCount > 0 && (
            <div className="pt-3" style={{ borderTop: '1px solid var(--color-border)' }}>
              <div className="text-xs mb-2" style={{ color: 'var(--color-text-muted)' }}>
                Mapped from {brandCount} brand{brandCount !== 1 ? 's' : ''}
              </div>
              <div className="flex flex-wrap gap-1.5">
                {profile.brands?.map(brand => (
                  <span
                    key={brand}
                    className="text-xs px-2 py-0.5 rounded-md"
                    style={{ background: 'rgba(58, 90, 140, 0.1)', color: 'var(--color-accent)' }}
                  >
                    {brand}
                  </span>
                ))}
              </div>
            </div>
          )}
        </motion.div>

        {/* Countdown */}
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.7 }}
          className="text-sm mb-6"
          style={{ color: 'var(--color-text-muted)' }}
        >
          Redirecting in {countdown}s…
        </motion.p>

        {/* CTAs */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8 }}
          className="flex flex-col gap-3 w-full"
        >
          <button
            onClick={handleContinue}
            className="btn-primary w-full text-base"
          >
            Continue to Jackie Jeans
            <ArrowRight size={18} />
          </button>

          <div className="flex gap-3">
            <button
              onClick={handleReset}
              className="btn-secondary flex-1 text-sm"
            >
              <RotateCcw size={15} />
              Retake Quiz
            </button>
            <a
              href={REDIRECT_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-secondary flex-1 text-sm"
            >
              <ExternalLink size={15} />
              Open site
            </a>
          </div>
        </motion.div>

        {/* Flow type badge */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1 }}
          className="mt-6 text-xs"
          style={{ color: 'var(--color-text-muted)' }}
        >
          Completed via {profile.flowType === 'voice' ? '🎙 AI Voice Stylist' : '📋 Manual Quiz'}
        </motion.div>
      </main>
    </PageWrapper>
  )
}
