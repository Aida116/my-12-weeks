import { useId } from 'react'
import type { InputHTMLAttributes } from 'react'
import styles from './Input.module.css'

type InputProps = {
  label: string
  help?: string
  hideLabel?: boolean
} & InputHTMLAttributes<HTMLInputElement>

export default function Input({
  label,
  help,
  hideLabel = false,
  id,
  className,
  ...rest
}: InputProps) {
  const fieldId = id ?? useId()
  const classes = [styles.field, className ?? ''].filter(Boolean).join(' ')
  return (
    <div className={classes}>
      <label className={hideLabel ? styles.labelHidden : styles.label} htmlFor={fieldId}>
        {label}
      </label>
      <input id={fieldId} className={styles.input} {...rest} />
      {help ? <p className={styles.help}>{help}</p> : null}
    </div>
  )
}
