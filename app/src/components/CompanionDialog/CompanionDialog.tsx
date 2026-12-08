import { useEffect, useState, type ReactNode } from 'react'
import styles from './CompanionDialog.module.css'

type CompanionDialogVariant = 'bubble' | 'plain' | 'lead'

type CompanionDialogProps = {
  children: ReactNode
  className?: string
  variant?: CompanionDialogVariant
}

export default function CompanionDialog({
  children,
  className,
  variant = 'bubble',
}: CompanionDialogProps) {
  const classes = [styles.dialog, className ?? ''].filter(Boolean).join(' ')
  const [typed, setTyped] = useState(false)

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setTyped(true)
      return
    }
    const timer = window.setTimeout(() => setTyped(true), 600)
    return () => window.clearTimeout(timer)
  }, [])

  const words = typeof children === 'string' ? children.split(' ') : null
  const textStyle =
    variant === 'lead' ? styles.lead : variant === 'plain' ? styles.plainText : styles.bubble

  return (
    <div className={classes}>
      <svg className={styles.mark} viewBox="0 0 24 24" aria-hidden="true" focusable="false">
        <circle cx="12" cy="12" r="10" fill="var(--color-accent)" />
      </svg>
      {typed ? (
        <div className={textStyle}>
          {words
            ? words.map((word, index) => (
                <span
                  key={`${index}-${word}`}
                  className={styles.word}
                  style={{ animationDelay: `${index * 20}ms` }}
                >
                  {word}
                  {index < words.length - 1 ? ' ' : ''}
                </span>
              ))
            : children}
        </div>
      ) : (
        <div className={textStyle}>
          <span className={styles.dot} />
          <span className={styles.dot} />
          <span className={styles.dot} />
        </div>
      )}
    </div>
  )
}
