import { useState, useCallback, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowLeft, ArrowRight, SkipForward } from 'lucide-react'
import { useQuiz } from '../context/QuizContext'
import { PageWrapper, Logo, ProgressBar, DarkModeToggle, StepLabel, QuizScreen } from '../components/ui'
import {
  HeightStep, WeightStep, WaistStep, HipStep,
  WaistPreferenceStep, WaistbandPositionStep, ThighFitStep,
  BrandsStep, BrandSizeStep, FitFrustrationStep,
} from '../components/quiz/QuizSteps'
import { SummaryScreen } from '../components/quiz/Summary'

interface StepConfig {
  id: string
  title: string
  description?: string
  optional?: boolean
  validate?: (state: any) => boolean
}

const BASE_STEPS: StepConfig[] = [
  { id: 'height', title: "What's your height?", description: "We use this to nail the inseam length." },
  { id: 'weight', title: "What's your weight?", description: "Optional — helps fine-tune your fit profile.", optional: true },
  { id: 'waist', title: "Your waist measurement?", description: "Measure at your natural waistline, in inches." },
  { id: 'hip', title: "Your hip measurement?", description: "Measure the fullest part of your hips, in inches." },
  { id: 'waistPreference', title: "How do you like the waist to fit?", description: "Choose the feel that's most comfortable for you." },
  { id: 'waistbandPosition', title: "Where do you like your waistband to sit?", description: "Your preferred rise." },
  { id: 'thighFit', title: "What about through the thighs?", description: "The space you like through the leg." },
  {
    id: 'brands', title: "What brands do you usually buy?",
    description: "Select all that apply — helps us map to real sizes.",
    validate: (s) => (s.brands?.length || 0) >= 1,
  },
]

export default function QuizPage() {
  const navigate = useNavigate()
  const { state, updateField, setComplete, currentStep, setCurrentStep } = useQuiz()
  const [direction, setDirection] = useState(1)

  const brands = state.brands || []

  // Build full step list dynamically
  const steps: StepConfig[] = [
    ...BASE_STEPS,
    ...brands.map(brand => ({
      id: `brand-size-${brand}`,
      title: `What size do you wear in ${brand}?`,
      description: "Select the size you most commonly buy.",
      validate: (s: any) => (s.brandSizes || []).some((bs: any) => bs.brand === brand && bs.size),
    })),
    {
      id: 'fitFrustration',
      title: "Biggest fit frustration?",
      description: "Select everything that's driven you crazy with jeans before.",
      validate: (s: any) => (s.fitFrustration?.length || 0) >= 1,
    },
    { id: 'summary', title: "Your fit profile is ready." },
  ]

  const totalSteps = steps.length
  const step = steps[currentStep]
  const isLast = currentStep === totalSteps - 1

  const canContinue = useCallback(() => {
    if (!step) return false
    if (step.optional) return true
    if (step.validate) return step.validate(state)
    switch (step.id) {
      case 'height': return !!state.height
      case 'waist': return !!state.waist
      case 'hip': return !!state.hip
      case 'waistPreference': return !!state.waistPreference
      case 'waistbandPosition': return !!state.waistbandPosition
      case 'thighFit': return !!state.thighFit
      case 'summary': return true
      default: return true
    }
  }, [step, state])

  const goForward = useCallback(() => {
    if (isLast) {
      setComplete('manual')
      navigate('/complete')
      return
    }
    setDirection(1)
    setCurrentStep(Math.min(currentStep + 1, totalSteps - 1))
  }, [isLast, currentStep, totalSteps, setCurrentStep, setComplete, navigate])

  const goBack = useCallback(() => {
    if (currentStep === 0) {
      navigate('/')
      return
    }
    setDirection(-1)
    setCurrentStep(Math.max(currentStep - 1, 0))
  }, [currentStep, setCurrentStep, navigate])

  const goToStep = useCallback((step: number) => {
    setDirection(-1)
    setCurrentStep(step)
  }, [setCurrentStep])

  // Keyboard navigation
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Enter' && canContinue()) goForward()
      if (e.key === 'Backspace' && e.altKey) goBack()
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [canContinue, goForward, goBack])

  function renderInput() {
    if (!step) return null
    const props = { state, onChange: updateField }

    if (step.id === 'height') return <HeightStep {...props} />
    if (step.id === 'weight') return <WeightStep {...props} />
    if (step.id === 'waist') return <WaistStep {...props} />
    if (step.id === 'hip') return <HipStep {...props} />
    if (step.id === 'waistPreference') return <WaistPreferenceStep {...props} />
    if (step.id === 'waistbandPosition') return <WaistbandPositionStep {...props} />
    if (step.id === 'thighFit') return <ThighFitStep {...props} />
    if (step.id === 'brands') return <BrandsStep {...props} />
    if (step.id.startsWith('brand-size-')) {
      const brand = step.id.replace('brand-size-', '')
      return <BrandSizeStep {...props} brand={brand} />
    }
    if (step.id === 'fitFrustration') return <FitFrustrationStep {...props} />
    if (step.id === 'summary') return <SummaryScreen state={state} onEdit={goToStep} />
    return null
  }

  const slideVariants = {
    enter: (dir: number) => ({
      x: dir > 0 ? 40 : -40,
      opacity: 0,
    }),
    center: { x: 0, opacity: 1 },
    exit: (dir: number) => ({
      x: dir > 0 ? -40 : 40,
      opacity: 0,
    }),
  }

  return (
    <PageWrapper className="max-w-md mx-auto">
      {/* Header */}
      <header className="flex items-center justify-between px-5 py-5">
        <button
          onClick={goBack}
          className="w-10 h-10 rounded-full flex items-center justify-center transition-all hover:scale-110 active:scale-95"
          style={{ background: 'var(--color-border)' }}
          aria-label="Go back"
        >
          <ArrowLeft size={16} style={{ color: 'var(--color-text)' }} />
        </button>
        <Logo size="sm" />
        <DarkModeToggle />
      </header>

      {/* Progress */}
      <div className="px-5 mb-6">
        <div className="flex items-center justify-between mb-2">
          <StepLabel current={Math.min(currentStep + 1, totalSteps)} total={totalSteps} />
          <span className="text-xs" style={{ color: 'var(--color-text-muted)' }}>
            {Math.round(((currentStep + 1) / totalSteps) * 100)}%
          </span>
        </div>
        <ProgressBar current={currentStep + 1} total={totalSteps} />
      </div>

      {/* Content */}
      <main className="flex-1 px-5 overflow-y-auto pb-32">
        <AnimatePresence custom={direction} mode="wait">
          <motion.div
            key={step?.id}
            custom={direction}
            variants={slideVariants}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
          >
            {/* Question */}
            <div className="mb-6">
              <h2
                className="font-display text-2xl font-semibold leading-snug mb-2"
                style={{ color: 'var(--color-text)' }}
              >
                {step?.title}
              </h2>
              {step?.description && (
                <p className="text-sm leading-relaxed" style={{ color: 'var(--color-text-muted)' }}>
                  {step.description}
                </p>
              )}
            </div>

            {/* Input */}
            {renderInput()}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Footer CTA */}
      <div
        className="fixed bottom-0 left-0 right-0 px-5 pb-8 pt-4 max-w-md mx-auto"
        style={{ background: 'linear-gradient(to top, var(--color-bg) 80%, transparent)' }}
      >
        <div className="flex gap-3">
          {step?.optional && (
            <button
              onClick={() => { updateField('weight', undefined); goForward() }}
              className="btn-secondary flex-shrink-0 px-4"
              aria-label="Skip this question"
            >
              <SkipForward size={16} />
              Skip
            </button>
          )}

          <motion.button
            onClick={goForward}
            disabled={!canContinue()}
            className="btn-primary flex-1"
            style={{
              opacity: canContinue() ? 1 : 0.4,
              cursor: canContinue() ? 'pointer' : 'not-allowed',
            }}
            whileTap={canContinue() ? { scale: 0.97 } : {}}
            aria-label={isLast ? 'Finish and see my profile' : 'Continue to next question'}
          >
            {isLast ? 'Finish' : 'Continue'}
            {!isLast && <ArrowRight size={18} />}
          </motion.button>
        </div>
      </div>
    </PageWrapper>
  )
}
