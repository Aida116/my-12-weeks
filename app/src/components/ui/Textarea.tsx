import { useId } from 'react'
import type { TextareaHTMLAttributes } from 'react'
import styles from './Textarea.module.css'

type TextareaProps = {
  label: string
  help?: string
  hideLabel?: boolean
  rows?: number
} & TextareaHTMLAttributes<HTMLTextAreaElement>

export default function Textarea({
  label,
  help,
  hideLabel = false,
  rows = 3,
  id,
  className,
  ...rest
}: TextareaProps) {
  const fieldId = id ?? useId()
  const classes = [styles.field, className ?? ''].filter(Boolean).join(' ')
  return (
    <div className={classes}>
      <label className={hideLabel ? styles.labelHidden : styles.label} htmlFor={fieldId}>
        {label}
      </label>
      <textarea id={fieldId} rows={rows} className={styles.textarea} {...rest} />
      {help ? <p className={styles.help}>{help}</p> : null}
    </div>
  )
}
