import type { TextareaHTMLAttributes } from 'react'

const BASE =
  'w-full rounded-lg border border-line bg-white px-4 py-3 text-ink placeholder:text-muted ' +
  'focus:border-brand-400 focus:ring-2 focus:ring-brand-200 focus:outline-none'

interface TextAreaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  /** Minimum height class, e.g. 'min-h-24'. */
  sizeClassName?: string
}

export function TextArea({ sizeClassName = 'min-h-24', className = '', ...props }: TextAreaProps) {
  return <textarea className={`${BASE} ${sizeClassName} ${className}`} {...props} />
}
