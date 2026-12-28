import type { ReactNode } from 'react'

interface FieldProps {
  label: string
  /** id of the control this label describes */
  htmlFor?: string
  children: ReactNode
  className?: string
}

/** Label stacked above a form control. */
export function Field({ label, htmlFor, children, className = '' }: FieldProps) {
  return (
    <div className={className}>
      <label
        htmlFor={htmlFor}
        className="mb-2 block font-bold text-ink"
      >
        {label}
      </label>
      {children}
    </div>
  )
}
