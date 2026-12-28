import type { ReactNode } from 'react'

const SIZES = {
  /** Header-width pages: dashboard, programme list */
  wide: 'max-w-[1740px]',
  /** Centred form column: create/edit programme */
  form: 'max-w-[1000px]',
  /** Narrow column: submit a report (matches the mock-up) */
  narrow: 'max-w-[640px]',
} as const

interface PageContainerProps {
  size?: keyof typeof SIZES
  children: ReactNode
}

/** Horizontal rhythm + max-width for page content. */
export function PageContainer({ size = 'wide', children }: PageContainerProps) {
  return (
    <div className={`mx-auto w-full px-6 py-8 md:px-10 ${SIZES[size]}`}>{children}</div>
  )
}
