import type { HTMLAttributes } from 'react'

/** White rounded surface used across the dashboard and forms. */
export function Card({ className = '', ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div className={`rounded-xl border border-line bg-white ${className}`} {...props} />
}
