import type { SelectHTMLAttributes } from 'react'

const BASE =
  'w-full rounded-lg border border-line bg-white px-3 text-ink ' +
  'focus:border-brand-400 focus:ring-2 focus:ring-brand-200 focus:outline-none'

interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  /** Height class — always specify (e.g. 'h-12'). */
  sizeClassName?: string
}

export function Select({ sizeClassName = 'h-12', className = '', ...props }: SelectProps) {
  return <select className={`${BASE} ${sizeClassName} ${className}`} {...props} />
}
