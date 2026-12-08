import { useEffect, useState } from 'react'
import Button from '../ui/Button'
import CompanionDialog from '../CompanionDialog/CompanionDialog'
import Input from '../ui/Input'
import Textarea from '../ui/Textarea'
import styles from './QuestionFlow.module.css'

type QuestionFlowProps = {
  question: string
  placeholder?: string
  help?: string
  optional?: boolean
  inline?: boolean
  onAnswer?: (answer: string) => void
  onSkip?: () => void
}

export default function QuestionFlow({
  question,
  placeholder,
  help,
  optional = false,
  inline = false,
  onAnswer,
  onSkip,
}: QuestionFlowProps) {
  const [value, setValue] = useState('')

  useEffect(() => {
    setValue('')
  }, [question])

  if (inline) {
    const submit = () => {
      const trimmed = value.trim()
      if (!trimmed) return
      onAnswer?.(trimmed)
    }
    return (
      <div className={styles.flow}>
        <div className={styles.inlineCard}>
          <p className={styles.inlineQuestion}>
            <svg
              className={styles.questionMark}
              viewBox="0 0 24 24"
              aria-hidden="true"
              focusable="false"
            >
              <circle cx="12" cy="12" r="10" fill="var(--color-accent)" />
            </svg>
            {question}
          </p>
          <form
            className={styles.inlineField}
            onSubmit={(event) => {
              event.preventDefault()
              submit()
            }}
          >
            <Input
              label={question}
              hideLabel
              placeholder={placeholder}
              help={help}
              value={value}
              onChange={(event) => setValue(event.target.value)}
            />
            <button
              type="submit"
              className={styles.send}
              aria-label="Ответить"
              disabled={!value.trim()}
            >
              <svg
                viewBox="0 0 24 24"
                aria-hidden="true"
                focusable="false"
                fill="none"
                stroke="var(--color-on-accent)"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M5 12h14M13 6l6 6-6 6" />
              </svg>
            </button>
          </form>
          {optional ? (
            <div className={styles.actions}>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => {
                  onSkip?.()
                }}
              >
                Пропустить
              </Button>
            </div>
          ) : null}
        </div>
      </div>
    )
  }
  return (
    <div className={styles.flow}>
      <CompanionDialog>{question}</CompanionDialog>
      <Textarea
        label={question}
        hideLabel
        placeholder={placeholder}
        help={help}
        rows={2}
        value={value}
        onChange={(event) => setValue(event.target.value)}
      />
      <div className={styles.actions}>
        <Button
          variant={value.trim() ? 'primary' : 'secondary'}
          disabled={!value.trim()}
          onClick={() => {
            const trimmed = value.trim()
            if (!trimmed) return
            onAnswer?.(trimmed)
          }}
        >
          Ответить
        </Button>
        {optional ? (
          <button type="button" className={styles.skipLink} onClick={() => onSkip?.()}>
            Пропустить
          </button>
        ) : null}
      </div>
    </div>
  )
}
