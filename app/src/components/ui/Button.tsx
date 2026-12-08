import type { ButtonHTMLAttributes, ReactNode } from 'react'
import styles from './Button.module.css'

type ButtonProps = {
  variant?: 'primary' | 'secondary' | 'danger'
  size?: 'md' | 'sm'
  children: ReactNode
} & ButtonHTMLAttributes<HTMLButtonElement>

export default function Button({
  variant = 'primary',
  size = 'md',
  children,
  className,
  ...rest
}: ButtonProps) {
  const classes = [
    styles.button,
    variant === 'secondary' ? styles.secondary : '',
    variant === 'danger' ? styles.danger : '',
    variant === 'primary' ? styles.primary : '',
    size === 'sm' ? styles.sm : '',
    className ?? '',
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <button
      type="button"
      className={classes}
      {...rest}
      onPointerDown={(event) => {
        if ('vibrate' in navigator) navigator.vibrate(10)
        rest.onPointerDown?.(event)
      }}
    >
      {children}
    </button>
  )
}
