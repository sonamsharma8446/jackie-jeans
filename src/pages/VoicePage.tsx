import { useEffect, useRef, useState, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { Mic, MicOff, ArrowLeft, Volume2, VolumeX } from 'lucide-react'
import { useQuiz } from '../context/QuizContext'
import { PageWrapper, Logo, DarkModeToggle, WaveVisualizer, TypingDots, ProgressBar } from '../components/ui'
import {
  VoiceService,
  parseHeight, parseWeight, parseMeasurement, parseBrands,
  parseJeanSize, isNegative, isSkip, isRepeat, isBack,
  QUESTIONS,
} from '../services/voiceService'
import type { VoicePhase } from '../types'

const PHASE_ORDER: VoicePhase[] = [
  'welcome', 'height', 'weight', 'waist', 'hip',
  'waistPreference', 'waistbandPosition', 'thighFit',
  'brands', 'brandSizes', 'fitFrustration', 'complete',
]

function phaseIndex(p: VoicePhase) {
  return PHASE_ORDER.indexOf(p)
}

export default function VoicePage() {
  const navigate = useNavigate()
  const { state, updateField, setComplete } = useQuiz()

  const [phase, setPhase] = useState<VoicePhase>('welcome')
  const [brandIndex, setBrandIndex] = useState(0)
  const [isListening, setIsListening] = useState(false)
  const [isSpeaking, setIsSpeaking] = useState(false)
  const [transcript, setTranscript] = useState('')
  const [captions, setCaptions] = useState<string[]>([])
  const [muted, setMuted] = useState(false)
  const [started, setStarted] = useState(false)
  const [isSupported, setIsSupported] = useState(true)

  // ── Refs that always hold the latest values ───────────────────────────────
  const voiceRef = useRef(new VoiceService())
  const stopListenRef = useRef<(() => void) | null>(null)
  const phaseRef = useRef<VoicePhase>('welcome')
  const brandIndexRef = useRef(0)
  const stateRef = useRef(state)
  const mutedRef = useRef(muted)
  const navigateRef = useRef(navigate)

  // Keep refs in sync every render – no stale closures
  stateRef.current = state
  mutedRef.current = muted
  navigateRef.current = navigate

  useEffect(() => {
    setIsSupported(voiceRef.current.supported)
  }, [])

  // ── Helpers (stable refs so they can be called from inside each other) ────
  const addCaptionRef = useRef((text: string, isAI = true) => {
    setCaptions(prev => [...prev.slice(-8), `${isAI ? '🤍' : '👤'} ${text}`])
  })

  const speakRef = useRef(async (text: string): Promise<void> => {
    addCaptionRef.current(text, true)
    if (mutedRef.current) return
    setIsSpeaking(true)
    await voiceRef.current.speak(text)
    setIsSpeaking(false)
  })

  // ── startListening – defined as ref so handleUtteranceRef can call it ─────
  const startListeningRef = useRef(() => {
    if (!voiceRef.current.supported) return
    // Small delay so mic doesn't catch the tail of AI speech
    setTimeout(() => {
      setIsListening(true)
      setTranscript('')
      const stop = voiceRef.current.listen(
        (text, isFinal) => {
          setTranscript(text)
          if (isFinal) {
            // Always call via ref so we get the latest handler
            handleUtteranceRef.current(text)
          }
        },
        () => {
          setIsListening(false)
          setTranscript('')
        },
        () => {
          setIsListening(false)
          setTranscript('')
        },
      )
      stopListenRef.current = stop
    }, 300)
  })

  // ── Stop listening ─────────────────────────────────────────────────────────
  const stopListeningRef = useRef(() => {
    stopListenRef.current?.()
    stopListenRef.current = null
    setIsListening(false)
    setTranscript('')
  })

  // ── Advance to next phase ─────────────────────────────────────────────────
  const advancePhaseRef = useRef(async (current: VoicePhase) => {
    const brands = stateRef.current.brands || []
    const bIdx = brandIndexRef.current

    // Still have brand sizes to collect
    if (current === 'brandSizes' && bIdx < brands.length - 1) {
      const nextIdx = bIdx + 1
      setBrandIndex(nextIdx)
      brandIndexRef.current = nextIdx
      setPhase('brandSizes')
      phaseRef.current = 'brandSizes'
      const brand = brands[nextIdx]
      await speakRef.current(QUESTIONS.brandSizes.replace('{brand}', brand))
      startListeningRef.current()
      return
    }

    // Find next phase in order
    let next: VoicePhase
    if (current === 'brands' && brands.length > 0) {
      next = 'brandSizes'
      setBrandIndex(0)
      brandIndexRef.current = 0
    } else if (current === 'brandSizes') {
      next = 'fitFrustration'
    } else {
      const idx = PHASE_ORDER.indexOf(current)
      next = PHASE_ORDER[idx + 1] || 'complete'
    }

    setPhase(next)
    phaseRef.current = next

    if (next === 'complete') {
      setComplete('voice')
      await speakRef.current(QUESTIONS.complete)
      setTimeout(() => navigateRef.current('/complete'), 2000)
      return
    }

    let q = QUESTIONS[next]
    if (next === 'brandSizes') {
      q = q.replace('{brand}', brands[0])
    }
    await speakRef.current(q)
    startListeningRef.current()
  })

  // ── Core utterance handler – always called via ref ────────────────────────
  const handleUtteranceRef = useRef(async (text: string) => {
    if (!text.trim()) return
    stopListeningRef.current()
    addCaptionRef.current(text, false)

    const current = phaseRef.current
    const brands = stateRef.current.brands || []
    const bIdx = brandIndexRef.current

    // ── Global commands ────────────────────────────────────────────────────
    if (isRepeat(text)) {
      const q = QUESTIONS[current].replace('{brand}', brands[bIdx] || '')
      await speakRef.current(q)
      startListeningRef.current()
      return
    }

    if (isBack(text) && current !== 'welcome') {
      const prevIdx = Math.max(phaseIndex(current) - 1, 0)
      const prev = PHASE_ORDER[prevIdx]
      setPhase(prev)
      phaseRef.current = prev
      await speakRef.current(QUESTIONS[prev])
      startListeningRef.current()
      return
    }

    // ── Phase-specific logic ───────────────────────────────────────────────
    switch (current) {
      case 'welcome': {
        if (!isNegative(text)) {
          // Any affirmative or non-negative → move on
          await advancePhaseRef.current('welcome')
        } else {
          await speakRef.current("No worries! Whenever you're ready, just say go.")
          startListeningRef.current()
        }
        break
      }

      case 'height': {
        const h = parseHeight(text)
        if (h) {
          updateField('height', h)
          await speakRef.current(`Perfect! ${h}.`)
          await advancePhaseRef.current('height')
        } else {
          await speakRef.current("I didn't catch that. Try saying something like 'five foot six'.")
          startListeningRef.current()
        }
        break
      }

      case 'weight': {
        if (isSkip(text)) {
          await speakRef.current("No problem, we'll skip that.")
          await advancePhaseRef.current('weight')
        } else {
          const w = parseWeight(text)
          if (w) {
            updateField('weight', w)
            await speakRef.current(`Got it, ${w} pounds.`)
            await advancePhaseRef.current('weight')
          } else {
            await speakRef.current("Just say your weight in pounds, or say 'skip' to move on.")
            startListeningRef.current()
          }
        }
        break
      }

      case 'waist': {
        const m = parseMeasurement(text)
        if (m) {
          updateField('waist', m)
          await speakRef.current(`${m} waist, noted.`)
          await advancePhaseRef.current('waist')
        } else {
          await speakRef.current("Please say your waist measurement in inches, like 'thirty two'.")
          startListeningRef.current()
        }
        break
      }

      case 'hip': {
        const h = parseMeasurement(text)
        if (h) {
          updateField('hip', h)
          await speakRef.current(`${h} hips, perfect.`)
          await advancePhaseRef.current('hip')
        } else {
          await speakRef.current("Try saying your hip measurement, like 'forty inches'.")
          startListeningRef.current()
        }
        break
      }

      case 'waistPreference': {
        const t = text.toLowerCase()
        if (t.includes('snug') || t.includes('tight') || t.includes('close')) {
          updateField('waistPreference', 'snug')
          await speakRef.current("Snug it is!")
          await advancePhaseRef.current('waistPreference')
        } else if (t.includes('slightly') || t.includes('little') || t.includes('bit')) {
          updateField('waistPreference', 'slightly-relaxed')
          await speakRef.current("Slightly relaxed, great.")
          await advancePhaseRef.current('waistPreference')
        } else if (t.includes('relax') || t.includes('loose') || t.includes('comfort')) {
          updateField('waistPreference', 'relaxed')
          await speakRef.current("Relaxed — love it.")
          await advancePhaseRef.current('waistPreference')
        } else {
          await speakRef.current("Say 'snug', 'slightly relaxed', or 'relaxed'.")
          startListeningRef.current()
        }
        break
      }

      case 'waistbandPosition': {
        const t = text.toLowerCase()
        if (t.includes('high')) {
          updateField('waistbandPosition', 'high-rise')
          await speakRef.current("High rise, classic!")
          await advancePhaseRef.current('waistbandPosition')
        } else if (t.includes('mid') || t.includes('middle')) {
          updateField('waistbandPosition', 'mid-rise')
          await speakRef.current("Mid rise, versatile choice.")
          await advancePhaseRef.current('waistbandPosition')
        } else if (t.includes('low')) {
          updateField('waistbandPosition', 'low-rise')
          await speakRef.current("Low rise, noted.")
          await advancePhaseRef.current('waistbandPosition')
        } else {
          await speakRef.current("Say 'high rise', 'mid rise', or 'low rise'.")
          startListeningRef.current()
        }
        break
      }

      case 'thighFit': {
        const t = text.toLowerCase()
        if (t.includes('fitted') || t.includes('tight') || t.includes('slim') || t.includes('skinny')) {
          updateField('thighFit', 'fitted')
          await speakRef.current("Fitted through the thigh.")
          await advancePhaseRef.current('thighFit')
        } else if (t.includes('loose') || t.includes('baggy') || t.includes('wide')) {
          updateField('thighFit', 'loose')
          await speakRef.current("Loose through the thigh, got it.")
          await advancePhaseRef.current('thighFit')
        } else if (t.includes('relax') || t.includes('regular') || t.includes('normal') || t.includes('comfort')) {
          updateField('thighFit', 'relaxed')
          await speakRef.current("Relaxed thigh, comfortable!")
          await advancePhaseRef.current('thighFit')
        } else {
          await speakRef.current("Say 'fitted', 'relaxed', or 'loose'.")
          startListeningRef.current()
        }
        break
      }

      case 'brands': {
        const found = parseBrands(text)
        if (found.length > 0) {
          updateField('brands', found)
          await speakRef.current(`Got ${found.length > 1 ? found.slice(0, -1).join(', ') + ' and ' + found[found.length - 1] : found[0]}.`)
          await advancePhaseRef.current('brands')
        } else {
          await speakRef.current("I didn't catch any brands. Try naming a few, like 'Levi's, Zara, and Gap'.")
          startListeningRef.current()
        }
        break
      }

      case 'brandSizes': {
        const size = parseJeanSize(text)
        const brand = brands[bIdx]
        if (size) {
          const existing = stateRef.current.brandSizes || []
          updateField('brandSizes', [...existing.filter((bs: any) => bs.brand !== brand), { brand, size }])
          await speakRef.current(`Size ${size} in ${brand}.`)
          await advancePhaseRef.current('brandSizes')
        } else {
          await speakRef.current(`What size do you wear in ${brand}? Say a number like 32, or a letter like medium.`)
          startListeningRef.current()
        }
        break
      }

      case 'fitFrustration': {
        const t = text.toLowerCase()
        const frustrations: string[] = []
        if (t.includes('waist') && (t.includes('gap') || t.includes('back'))) frustrations.push('waist-gap')
        if (t.includes('hip')) frustrations.push('hip-tightness')
        if (t.includes('length') || t.includes('short') || t.includes('long')) frustrations.push('wrong-length')
        if (t.includes('thigh')) frustrations.push('thigh-fit')
        if (t.includes('rise')) frustrations.push('rise')
        if (frustrations.length === 0) frustrations.push('other')
        updateField('fitFrustration', frustrations as any)
        await speakRef.current(`Noted — ${frustrations.map(f => f.replace('-', ' ')).join(' and ')}. Almost done!`)
        await advancePhaseRef.current('fitFrustration')
        break
      }
    }
  })

  // ── Public callbacks used in JSX (stable, call via refs internally) ───────
  const startListening = useCallback(() => startListeningRef.current(), [])
  const stopListening = useCallback(() => stopListeningRef.current(), [])

  const startSession = useCallback(async () => {
    setStarted(true)
    await speakRef.current(QUESTIONS.welcome)
    startListeningRef.current()
  }, [])

  useEffect(() => {
    return () => {
      voiceRef.current.stopSpeaking()
      voiceRef.current.stopListening()
    }
  }, [])

  const totalPhases = PHASE_ORDER.length - 1
  const currentPhaseIdx = phaseIndex(phase)

  return (
    <PageWrapper className="max-w-md mx-auto">
      {/* Header */}
      <header className="flex items-center justify-between px-5 py-5">
        <button
          onClick={() => navigate('/')}
          className="w-10 h-10 rounded-full flex items-center justify-center transition-all hover:scale-110"
          style={{ background: 'var(--color-border)' }}
          aria-label="Go back to home"
        >
          <ArrowLeft size={16} style={{ color: 'var(--color-text)' }} />
        </button>
        <Logo size="sm" />
        <div className="flex items-center gap-2">
          <button
            onClick={() => setMuted(m => !m)}
            className="w-10 h-10 rounded-full flex items-center justify-center transition-all hover:scale-110"
            style={{ background: 'var(--color-border)' }}
            aria-label={muted ? 'Unmute voice' : 'Mute voice'}
          >
            {muted ? <VolumeX size={16} /> : <Volume2 size={16} />}
          </button>
          <DarkModeToggle />
        </div>
      </header>

      {/* Progress */}
      {started && (
        <div className="px-5 mb-2">
          <ProgressBar current={currentPhaseIdx} total={totalPhases} />
        </div>
      )}

      <main className="flex-1 flex flex-col items-center justify-between px-5 pb-10">
        {!isSupported ? (
          /* ── Unsupported browser ── */
          <div className="flex-1 flex flex-col items-center justify-center text-center">
            <div className="text-5xl mb-4">😕</div>
            <h2 className="font-display text-2xl font-semibold mb-3" style={{ color: 'var(--color-text)' }}>
              Voice not supported
            </h2>
            <p className="text-sm mb-6" style={{ color: 'var(--color-text-muted)' }}>
              Your browser doesn't support the Web Speech API. Try Chrome or Edge, or take the manual quiz instead.
            </p>
            <button onClick={() => navigate('/quiz')} className="btn-primary">
              Take Manual Quiz
            </button>
          </div>

        ) : !started ? (
          /* ── Start screen ── */
          <div className="flex-1 flex flex-col items-center justify-center text-center">
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5 }}
            >
              <div
                className="w-24 h-24 rounded-full mx-auto mb-6 flex items-center justify-center text-4xl shadow-lg"
                style={{ background: 'linear-gradient(135deg, #3A5A8C, #8FA5CC)' }}
              >
                👗
              </div>
              <h2 className="font-display text-3xl font-semibold mb-3" style={{ color: 'var(--color-text)' }}>
                Meet Jackie
              </h2>
              <p className="text-base leading-relaxed mb-2" style={{ color: 'var(--color-text-muted)' }}>
                Your AI fit stylist. Just talk naturally — Jackie will ask a few questions and find your perfect jeans.
              </p>
              <p className="text-xs mb-8" style={{ color: 'var(--color-text-muted)' }}>
                Takes about 2 minutes · Voice powered · No typing needed
              </p>
              <motion.button
                onClick={startSession}
                className="btn-primary px-10 text-lg"
                whileHover={{ scale: 1.04 }}
                whileTap={{ scale: 0.97 }}
              >
                <Mic size={20} />
                Start talking
              </motion.button>
            </motion.div>
          </div>

        ) : (
          /* ── Active voice session ── */
          <div className="flex-1 flex flex-col w-full">

            {/* Avatar + status */}
            <div className="flex flex-col items-center py-8">
              <motion.div
                animate={isSpeaking ? { scale: [1, 1.06, 1] } : { scale: 1 }}
                transition={{ repeat: isSpeaking ? Infinity : 0, duration: 1.2 }}
                className="w-20 h-20 rounded-full flex items-center justify-center text-3xl mb-4 shadow-lg"
                style={{ background: 'linear-gradient(135deg, #3A5A8C, #8FA5CC)' }}
              >
                👗
              </motion.div>

              <div className="flex items-center gap-2 mb-2">
                {isSpeaking ? (
                  <>
                    <WaveVisualizer active />
                    <span className="text-sm" style={{ color: 'var(--color-accent)' }}>Speaking…</span>
                  </>
                ) : isListening ? (
                  <>
                    <WaveVisualizer active />
                    <span className="text-sm" style={{ color: 'var(--color-accent)' }}>Listening…</span>
                  </>
                ) : (
                  <span className="text-sm" style={{ color: 'var(--color-text-muted)' }}>
                    <TypingDots />
                  </span>
                )}
              </div>

              {/* Live interim transcript */}
              <AnimatePresence>
                {transcript && (
                  <motion.div
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className="glass-card px-4 py-2 mt-2 text-sm italic"
                    style={{ color: 'var(--color-text-muted)' }}
                  >
                    "{transcript}"
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Conversation captions */}
            <div
              className="flex-1 overflow-y-auto space-y-2 px-1 pb-4"
              aria-live="polite"
              aria-label="Conversation captions"
            >
              <AnimatePresence initial={false}>
                {captions.map((caption, i) => {
                  const isAI = caption.startsWith('🤍')
                  return (
                    <motion.div
                      key={i}
                      initial={{ opacity: 0, x: isAI ? -12 : 12, y: 4 }}
                      animate={{ opacity: 1, x: 0, y: 0 }}
                      transition={{ duration: 0.25 }}
                      className={`text-sm leading-relaxed px-3 py-2 rounded-xl max-w-[85%] ${isAI ? 'mr-auto' : 'ml-auto text-right'}`}
                      style={{
                        background: isAI ? 'var(--color-surface)' : 'rgba(58, 90, 140, 0.12)',
                        color: 'var(--color-text)',
                        border: '1px solid var(--color-border)',
                      }}
                    >
                      {caption.slice(3)}
                    </motion.div>
                  )
                })}
              </AnimatePresence>
            </div>

            {/* Mic button */}
            <div className="flex flex-col items-center gap-3 pt-4">
              <motion.button
                onClick={isListening ? stopListening : startListening}
                disabled={isSpeaking}
                className={`w-20 h-20 rounded-full flex items-center justify-center shadow-lg transition-all ${isListening ? 'mic-active' : ''}`}
                style={{
                  background: isListening
                    ? 'linear-gradient(135deg, #3A5A8C, #5C7AB0)'
                    : isSpeaking
                    ? 'var(--color-border)'
                    : 'var(--color-surface)',
                  border: '2px solid var(--color-accent)',
                  opacity: isSpeaking ? 0.45 : 1,
                  cursor: isSpeaking ? 'not-allowed' : 'pointer',
                }}
                whileTap={!isSpeaking ? { scale: 0.9 } : {}}
                aria-label={isListening ? 'Stop listening' : 'Start speaking'}
              >
                {isListening
                  ? <Mic size={28} color="white" />
                  : <MicOff size={28} style={{ color: 'var(--color-accent)' }} />
                }
              </motion.button>

              <p className="text-xs" style={{ color: 'var(--color-text-muted)' }}>
                {isListening ? 'Tap to stop' : isSpeaking ? 'Jackie is speaking…' : 'Tap to respond'}
              </p>

              {/* Phase label */}
              <p className="text-xs font-medium capitalize" style={{ color: 'var(--color-accent)', opacity: 0.7 }}>
                {phase === 'welcome' ? 'intro' : phase.replace(/([A-Z])/g, ' $1').toLowerCase()}
              </p>
            </div>
          </div>
        )}
      </main>
    </PageWrapper>
  )
}
