import type { ReactNode } from 'react'

interface FieldProps {
  label: string
  /** id of the control this label describes */
  htmlFor?: string
  children: ReactNode
  className?: string
  /** Validation message rendered under the control. */
  error?: string | null
}

/** Label stacked above a form control. */
export function Field({ label, htmlFor, children, className = '', error }: FieldProps) {
  return (
    <div className={className}>
      <label
        htmlFor={htmlFor}
        className="mb-2 block font-bold text-ink"
      >
        {label}
      </label>
      {children}
      {error && (
        // `pre-line` so a multi-line message (the schedule parser's list
        // of problems) keeps one problem per line.
        <p role="alert" className="mt-2 text-sm font-medium whitespace-pre-line text-danger">
          {error}
        </p>
      )}
    </div>
  )
}
