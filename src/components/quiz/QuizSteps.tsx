import { motion } from 'framer-motion'
import { Check } from 'lucide-react'
import { HEIGHTS, WAIST_SIZES, HIP_SIZES, BRANDS, JEAN_SIZES, WAIST_PREFERENCES, WAISTBAND_POSITIONS, THIGH_FITS, FIT_FRUSTRATIONS } from '../../data/quizData'
import type { QuizState } from '../../types'

interface StepProps {
  state: QuizState
  onChange: <K extends keyof QuizState>(key: K, value: QuizState[K]) => void
}

// ── Height ────────────────────────────────────────────────────────────────────
export function HeightStep({ state, onChange }: StepProps) {
  return (
    <div className="relative">
      <select
        className="quiz-select pr-10"
        value={state.height || ''}
        onChange={e => onChange('height', e.target.value)}
        aria-label="Select your height"
      >
        <option value="">Select height</option>
        {HEIGHTS.map(h => (
          <option key={h} value={h}>{h}</option>
        ))}
      </select>
      <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none" style={{ color: 'var(--color-text-muted)' }}>
        ▾
      </div>
    </div>
  )
}

// ── Weight ────────────────────────────────────────────────────────────────────
export function WeightStep({ state, onChange }: StepProps) {
  return (
    <div>
      <input
        type="number"
        className="quiz-input"
        value={state.weight || ''}
        onChange={e => onChange('weight', e.target.value)}
        placeholder="e.g. 145"
        min={80}
        max={400}
        aria-label="Enter your weight in pounds"
      />
      <p className="mt-2 text-xs" style={{ color: 'var(--color-text-muted)' }}>
        Pounds (lbs) — optional, helps fine-tune fit recommendations
      </p>
    </div>
  )
}

// ── Waist ─────────────────────────────────────────────────────────────────────
export function WaistStep({ state, onChange }: StepProps) {
  return (
    <div className="relative">
      <select
        className="quiz-select pr-10"
        value={state.waist || ''}
        onChange={e => onChange('waist', e.target.value)}
        aria-label="Select your waist measurement"
      >
        <option value="">Select waist size</option>
        {WAIST_SIZES.map(s => (
          <option key={s} value={s}>{s}</option>
        ))}
      </select>
      <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none" style={{ color: 'var(--color-text-muted)' }}>
        ▾
      </div>
    </div>
  )
}

// ── Hip ───────────────────────────────────────────────────────────────────────
export function HipStep({ state, onChange }: StepProps) {
  return (
    <div className="relative">
      <select
        className="quiz-select pr-10"
        value={state.hip || ''}
        onChange={e => onChange('hip', e.target.value)}
        aria-label="Select your hip measurement"
      >
        <option value="">Select hip size</option>
        {HIP_SIZES.map(s => (
          <option key={s} value={s}>{s}</option>
        ))}
      </select>
      <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none" style={{ color: 'var(--color-text-muted)' }}>
        ▾
      </div>
    </div>
  )
}

// ── Waist Preference ──────────────────────────────────────────────────────────
export function WaistPreferenceStep({ state, onChange }: StepProps) {
  return (
    <div className="flex flex-col gap-3">
      {WAIST_PREFERENCES.map((opt, i) => (
        <motion.button
          key={opt.value}
          initial={{ opacity: 0, x: -16 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: i * 0.07 }}
          onClick={() => onChange('waistPreference', opt.value)}
          className={`option-card text-left flex items-center justify-between ${state.waistPreference === opt.value ? 'selected' : ''}`}
          role="radio"
          aria-checked={state.waistPreference === opt.value}
        >
          <div>
            <div className="font-medium text-sm" style={{ color: 'var(--color-text)' }}>{opt.label}</div>
            <div className="text-xs mt-0.5" style={{ color: 'var(--color-text-muted)' }}>{opt.description}</div>
          </div>
          {state.waistPreference === opt.value && (
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              className="w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0"
              style={{ background: 'var(--color-accent)' }}
            >
              <Check size={14} color="white" />
            </motion.div>
          )}
        </motion.button>
      ))}
    </div>
  )
}

// ── Waistband Position ────────────────────────────────────────────────────────
export function WaistbandPositionStep({ state, onChange }: StepProps) {
  return (
    <div className="flex flex-col gap-3">
      {WAISTBAND_POSITIONS.map((opt, i) => (
        <motion.button
          key={opt.value}
          initial={{ opacity: 0, x: -16 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: i * 0.07 }}
          onClick={() => onChange('waistbandPosition', opt.value)}
          className={`option-card text-left flex items-center justify-between ${state.waistbandPosition === opt.value ? 'selected' : ''}`}
          role="radio"
          aria-checked={state.waistbandPosition === opt.value}
        >
          <div className="flex items-center gap-3">
            <span className="text-xl">{opt.emoji}</span>
            <div>
              <div className="font-medium text-sm" style={{ color: 'var(--color-text)' }}>{opt.label}</div>
              <div className="text-xs mt-0.5" style={{ color: 'var(--color-text-muted)' }}>{opt.description}</div>
            </div>
          </div>
          {state.waistbandPosition === opt.value && (
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              className="w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0"
              style={{ background: 'var(--color-accent)' }}
            >
              <Check size={14} color="white" />
            </motion.div>
          )}
        </motion.button>
      ))}
    </div>
  )
}

// ── Thigh Fit ─────────────────────────────────────────────────────────────────
export function ThighFitStep({ state, onChange }: StepProps) {
  return (
    <div className="flex flex-col gap-3">
      {THIGH_FITS.map((opt, i) => (
        <motion.button
          key={opt.value}
          initial={{ opacity: 0, x: -16 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: i * 0.07 }}
          onClick={() => onChange('thighFit', opt.value)}
          className={`option-card text-left flex items-center justify-between ${state.thighFit === opt.value ? 'selected' : ''}`}
          role="radio"
          aria-checked={state.thighFit === opt.value}
        >
          <div>
            <div className="font-medium text-sm" style={{ color: 'var(--color-text)' }}>{opt.label}</div>
            <div className="text-xs mt-0.5" style={{ color: 'var(--color-text-muted)' }}>{opt.description}</div>
          </div>
          {state.thighFit === opt.value && (
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              className="w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0"
              style={{ background: 'var(--color-accent)' }}
            >
              <Check size={14} color="white" />
            </motion.div>
          )}
        </motion.button>
      ))}
    </div>
  )
}

// ── Brands ────────────────────────────────────────────────────────────────────
export function BrandsStep({ state, onChange }: StepProps) {
  const selected = state.brands || []

  const toggle = (brand: string) => {
    if (selected.includes(brand)) {
      onChange('brands', selected.filter(b => b !== brand))
    } else {
      onChange('brands', [...selected, brand])
    }
  }

  return (
    <div>
      <div className="grid grid-cols-2 gap-2">
        {BRANDS.map((brand, i) => {
          const isSelected = selected.includes(brand)
          return (
            <motion.button
              key={brand}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: i * 0.03 }}
              onClick={() => toggle(brand)}
              className={`option-card text-left text-sm py-3 px-3 flex items-center justify-between ${isSelected ? 'selected' : ''}`}
              role="checkbox"
              aria-checked={isSelected}
            >
              <span className="font-medium" style={{ color: 'var(--color-text)' }}>{brand}</span>
              {isSelected && (
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  className="w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0 ml-1"
                  style={{ background: 'var(--color-accent)' }}
                >
                  <Check size={12} color="white" />
                </motion.div>
              )}
            </motion.button>
          )
        })}
      </div>
      {selected.length > 0 && (
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="mt-3 text-xs text-center"
          style={{ color: 'var(--color-accent)' }}
        >
          {selected.length} brand{selected.length !== 1 ? 's' : ''} selected
        </motion.p>
      )}
    </div>
  )
}

// ── Brand Size (dynamic) ──────────────────────────────────────────────────────
export function BrandSizeStep({
  state,
  onChange,
  brand,
}: StepProps & { brand: string }) {
  const brandSizes = state.brandSizes || []
  const existing = brandSizes.find(bs => bs.brand === brand)
  const currentSize = existing?.size || ''

  const setSize = (size: string) => {
    const updated = brandSizes.filter(bs => bs.brand !== brand)
    onChange('brandSizes', [...updated, { brand, size }])
  }

  return (
    <div>
      <div className="grid grid-cols-4 gap-2">
        {JEAN_SIZES.map((size, i) => {
          const isSelected = currentSize === size
          return (
            <motion.button
              key={size}
              initial={{ opacity: 0, scale: 0.85 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: i * 0.02 }}
              onClick={() => setSize(size)}
              className={`rounded-xl py-3 font-medium text-sm transition-all duration-150 active:scale-95 ${isSelected ? 'text-white' : ''}`}
              style={{
                background: isSelected ? 'var(--color-accent)' : 'var(--color-surface)',
                border: `1.5px solid ${isSelected ? 'var(--color-accent)' : 'var(--color-border)'}`,
                color: isSelected ? 'white' : 'var(--color-text)',
              }}
              aria-pressed={isSelected}
            >
              {size}
            </motion.button>
          )
        })}
      </div>
    </div>
  )
}

// ── Fit Frustration ───────────────────────────────────────────────────────────
export function FitFrustrationStep({ state, onChange }: StepProps) {
  const selected = state.fitFrustration || []

  const toggle = (value: string) => {
    const v = value as any
    if (selected.includes(v)) {
      onChange('fitFrustration', selected.filter(f => f !== v))
    } else {
      onChange('fitFrustration', [...selected, v])
    }
  }

  return (
    <div className="flex flex-col gap-3">
      {FIT_FRUSTRATIONS.map((opt, i) => {
        const isSelected = selected.includes(opt.value as any)
        return (
          <motion.button
            key={opt.value}
            initial={{ opacity: 0, x: -16 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.07 }}
            onClick={() => toggle(opt.value)}
            className={`option-card text-left flex items-center gap-3 ${isSelected ? 'selected' : ''}`}
            role="checkbox"
            aria-checked={isSelected}
          >
            <span className="text-xl">{opt.icon}</span>
            <div className="flex-1">
              <div className="font-medium text-sm" style={{ color: 'var(--color-text)' }}>{opt.label}</div>
              <div className="text-xs mt-0.5" style={{ color: 'var(--color-text-muted)' }}>{opt.description}</div>
            </div>
            {isSelected && (
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                className="w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0"
                style={{ background: 'var(--color-accent)' }}
              >
                <Check size={14} color="white" />
              </motion.div>
            )}
          </motion.button>
        )
      })}
    </div>
  )
}
