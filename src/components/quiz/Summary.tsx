import { motion } from 'framer-motion'
import { Edit2 } from 'lucide-react'
import type { QuizState } from '../../types'

interface SummaryProps {
  state: QuizState
  onEdit: (step: number) => void
}

interface RowProps {
  label: string
  value: string
  step: number
  onEdit: (step: number) => void
  delay?: number
}

function SummaryRow({ label, value, step, onEdit, delay = 0 }: RowProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.3 }}
      className="flex items-center justify-between py-3"
      style={{ borderBottom: '1px solid var(--color-border)' }}
    >
      <div className="flex-1">
        <div className="text-xs font-medium uppercase tracking-wider mb-0.5" style={{ color: 'var(--color-text-muted)' }}>
          {label}
        </div>
        <div className="text-sm font-medium" style={{ color: 'var(--color-text)' }}>
          {value || <span style={{ color: 'var(--color-text-muted)', fontStyle: 'italic' }}>Not provided</span>}
        </div>
      </div>
      <button
        onClick={() => onEdit(step)}
        className="ml-4 p-2 rounded-xl transition-all duration-150 hover:scale-110 active:scale-95"
        style={{ background: 'var(--color-border)' }}
        aria-label={`Edit ${label}`}
      >
        <Edit2 size={13} style={{ color: 'var(--color-text-muted)' }} />
      </button>
    </motion.div>
  )
}

// Confidence score calculation
function calcConfidence(state: QuizState): number {
  let score = 0
  if (state.height) score += 20
  if (state.weight) score += 10
  if (state.waist) score += 20
  if (state.hip) score += 15
  if (state.waistPreference) score += 5
  if (state.waistbandPosition) score += 5
  if (state.thighFit) score += 5
  if ((state.brands?.length || 0) > 0) score += 10
  if ((state.brandSizes?.length || 0) > 0) score += 10
  return Math.min(score, 100)
}

export function SummaryScreen({ state, onEdit }: SummaryProps) {
  const confidence = calcConfidence(state)
  const brandSizeSummary = (state.brandSizes || [])
    .map(bs => `${bs.brand}: ${bs.size}`)
    .join(' · ') || 'None'

  return (
    <div>
      {/* Confidence score */}
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="glass-card p-5 mb-6 text-center"
      >
        <div className="text-xs font-semibold uppercase tracking-widest mb-2" style={{ color: 'var(--color-text-muted)' }}>
          Fit Match Confidence
        </div>
        <div className="text-5xl font-display font-bold mb-3" style={{ color: 'var(--color-accent)' }}>
          {confidence}%
        </div>
        <div className="h-2 rounded-full overflow-hidden mb-2" style={{ background: 'var(--color-border)' }}>
          <motion.div
            className="h-full rounded-full"
            style={{ background: 'linear-gradient(90deg, #3A5A8C, #8FA5CC)' }}
            initial={{ width: 0 }}
            animate={{ width: `${confidence}%` }}
            transition={{ duration: 1, delay: 0.3, ease: 'easeOut' }}
          />
        </div>
        <p className="text-xs" style={{ color: 'var(--color-text-muted)' }}>
          {confidence >= 90 ? 'Excellent — highly personalised recommendations' :
           confidence >= 70 ? 'Great — solid fit data collected' :
           'Good start — more data improves accuracy'}
        </p>
      </motion.div>

      {/* Summary rows */}
      <div className="glass-card px-4 mb-4">
        <SummaryRow label="Height" value={state.height || ''} step={0} onEdit={onEdit} delay={0.05} />
        <SummaryRow label="Weight" value={state.weight ? `${state.weight} lbs` : 'Skipped'} step={1} onEdit={onEdit} delay={0.1} />
        <SummaryRow label="Waist" value={state.waist || ''} step={2} onEdit={onEdit} delay={0.15} />
        <SummaryRow label="Hips" value={state.hip || ''} step={3} onEdit={onEdit} delay={0.2} />
        <SummaryRow label="Waist Feel" value={state.waistPreference?.replace('-', ' ') || ''} step={4} onEdit={onEdit} delay={0.25} />
        <SummaryRow label="Rise" value={state.waistbandPosition?.replace('-', ' ') || ''} step={5} onEdit={onEdit} delay={0.3} />
        <SummaryRow label="Thigh Fit" value={state.thighFit || ''} step={6} onEdit={onEdit} delay={0.35} />
        <SummaryRow label="Brands" value={(state.brands || []).join(' · ')} step={7} onEdit={onEdit} delay={0.4} />
        <SummaryRow label="Sizes" value={brandSizeSummary} step={8} onEdit={onEdit} delay={0.45} />
        <SummaryRow
          label="Frustrations"
          value={(state.fitFrustration || []).map(f => f.replace('-', ' ')).join(' · ')}
          step={9 + (state.brands?.length || 0)}
          onEdit={onEdit}
          delay={0.5}
        />
      </div>
    </div>
  )
}
