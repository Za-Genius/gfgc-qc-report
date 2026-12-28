import { SUB_UNITS, SUB_UNIT_LABELS } from '../../lib/checklist'
import type { SubUnit } from '../../../shared/types'

interface SubUnitPickerProps {
  value: SubUnit
  onChange: (subUnit: SubUnit) => void
}

/** Pill selector choosing which checklist to fill in. */
export function SubUnitPicker({ value, onChange }: SubUnitPickerProps) {
  return (
    <div>
      <p className="mb-2 text-[15px] font-bold text-ink">Sub-unit</p>
      <div className="flex flex-wrap gap-2">
        {SUB_UNITS.map((unit) => {
          const selected = unit === value
          return (
            <button
              key={unit}
              type="button"
              onClick={() => onChange(unit)}
              aria-pressed={selected}
              className={[
                'cursor-pointer rounded-full border px-4 py-2 text-sm font-medium transition-colors',
                'focus-visible:ring-2 focus-visible:ring-brand-300 focus-visible:outline-none',
                selected
                  ? 'border-brand-700 bg-brand-700 text-white'
                  : 'border-line bg-white text-ink hover:border-brand-300 hover:text-brand-700',
              ].join(' ')}
            >
              {SUB_UNIT_LABELS[unit]}
            </button>
          )
        })}
      </div>
    </div>
  )
}
