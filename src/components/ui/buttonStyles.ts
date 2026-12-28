export type ButtonVariant = 'primary' | 'outline'

const BASE =
  'inline-flex cursor-pointer items-center justify-center rounded-lg font-semibold transition-colors ' +
  'focus-visible:ring-2 focus-visible:ring-brand-300 focus-visible:outline-none ' +
  'disabled:cursor-not-allowed disabled:opacity-50'

const VARIANTS: Record<ButtonVariant, string> = {
  primary: 'bg-brand-700 text-white hover:bg-brand-800',
  outline: 'border border-brand-700 bg-white text-brand-700 hover:bg-brand-50',
}

/**
 * Shared class strings for buttons so <button> and <Link> elements
 * (e.g. Cancel) can share the exact same styling.
 */
export function buttonClass(variant: ButtonVariant = 'primary', extra = ''): string {
  return `${BASE} ${VARIANTS[variant]} ${extra}`.trim()
}
