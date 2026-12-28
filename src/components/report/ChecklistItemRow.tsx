import { useState } from 'react'
import { TextArea } from '../ui/TextArea'
import { titleCase } from '../../lib/checklist'
import type { CheckboxItem } from '../../../shared/types'

interface ChecklistItemRowProps {
  item: CheckboxItem
  checked: boolean | undefined
  onCheck: (checked: boolean) => void
  note: string
  onNoteChange: (note: string) => void
}

/**
 * One standard in a checklist: name + standard, Met / Not met toggles,
 * and an optional notes box behind "Add notes".
 */
export function ChecklistItemRow({
  item,
  checked,
  onCheck,
  note,
  onNoteChange,
}: ChecklistItemRowProps) {
  const [notesOpen, setNotesOpen] = useState(false)

  return (
    <div className="border-b border-line px-1 py-4 last:border-b-0">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <span className="font-bold text-ink">{titleCase(item.name)}</span>
        {item.standard && (
          <span className="text-sm text-muted">Standard: {item.standard}</span>
        )}
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2">
        <div className="grid w-full grid-cols-2 gap-3 lg:w-auto lg:flex-1">
          <button
            type="button"
            onClick={() => onCheck(true)}
            aria-pressed={checked === true}
            className={[
              'h-11 cursor-pointer rounded-lg border text-[15px] font-medium transition-colors',
              'focus-visible:ring-2 focus-visible:ring-brand-300 focus-visible:outline-none',
              checked === true
                ? 'border-brand-700 bg-brand-700 text-white'
                : 'border-line bg-white text-ink hover:border-brand-300',
            ].join(' ')}
          >
            ✓ Met
          </button>
          <button
            type="button"
            onClick={() => onCheck(false)}
            aria-pressed={checked === false}
            className={[
              'h-11 cursor-pointer rounded-lg border text-[15px] font-medium transition-colors',
              'focus-visible:ring-2 focus-visible:ring-brand-300 focus-visible:outline-none',
              checked === false
                ? 'border-brand-700 bg-brand-700 text-white'
                : 'border-line bg-white text-ink hover:border-brand-300',
            ].join(' ')}
          >
            X Not met
          </button>
        </div>

        <button
          type="button"
          onClick={() => setNotesOpen((v) => !v)}
          className="cursor-pointer text-sm font-semibold text-brand-700 hover:text-brand-800"
        >
          {notesOpen ? 'Hide notes' : 'Add notes'}
        </button>
      </div>

      {notesOpen && (
        <TextArea
          className="mt-3"
          sizeClassName="min-h-20"
          placeholder="Notes on this item…"
          value={note}
          onChange={(e) => onNoteChange(e.target.value)}
        />
      )}
    </div>
  )
}
