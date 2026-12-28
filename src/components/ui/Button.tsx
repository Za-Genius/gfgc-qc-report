import type { ButtonHTMLAttributes } from 'react'
import { buttonClass } from './buttonStyles'
import type { ButtonVariant } from './buttonStyles'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant
  /** Extra classes, e.g. 'h-14 w-full' */
  extraClassName?: string
}

export function Button({
  variant = 'primary',
  extraClassName = '',
  className = '',
  type = 'button',
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={buttonClass(variant, `${extraClassName} ${className}`)}
      {...props}
    />
  )
}
