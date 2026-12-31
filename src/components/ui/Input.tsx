import type { InputHTMLAttributes } from 'react'

const BASE =
  'w-full rounded-lg border border-line bg-white px-4 text-ink placeholder:text-muted ' +
  'focus:border-brand-400 focus:ring-2 focus:ring-brand-200 focus:outline-none ' +
  'disabled:cursor-not-allowed disabled:bg-page disabled:text-muted'

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  /** Height class — always specify (e.g. 'h-12' or 'h-14'). */
  sizeClassName?: string
}

export function Input({ sizeClassName = 'h-14', className = '', ...props }: InputProps) {
  return <input className={`${BASE} ${sizeClassName} ${className}`} {...props} />
}
