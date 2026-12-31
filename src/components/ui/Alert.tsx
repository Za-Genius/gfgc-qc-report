import type { ReactNode } from 'react'

const TONES = {
	error: 'border-danger bg-danger-bg text-danger',
	info: 'border-brand-300 bg-brand-50 text-brand-800',
	success: 'border-success bg-lavender text-success',
} as const

interface AlertProps {
	tone?: keyof typeof TONES
	children: ReactNode
	className?: string
}

/** Inline message used for API errors, validation notes and notices. */
export function Alert({ tone = 'error', children, className = '' }: AlertProps) {
	return (
		<div
			role={tone === 'error' ? 'alert' : 'status'}
			className={`rounded-lg border px-4 py-3 text-[15px] font-medium ${TONES[tone]} ${className}`}
		>
			{children}
		</div>
	)
}
