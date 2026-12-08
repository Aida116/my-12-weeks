import { useState } from 'react'
import Button from '../ui/Button'
import Textarea from '../ui/Textarea'
import styles from './ReturnReason.module.css'

type ReturnReasonProps = {
  onSend?: (reason: string) => void
  onSkip?: () => void
}

export default function ReturnReason({ onSend, onSkip }: ReturnReasonProps) {
  const [reason, setReason] = useState('')
  return (
    <div className={styles.reason}>
      <Textarea
        label="Хочешь рассказать, что помешало? Не обязательно"
        placeholder="Например: дети болели, было не до того"
        rows={2}
        value={reason}
        onChange={(event) => setReason(event.target.value)}
      />
      <div className={styles.actions}>
        <Button
          variant="secondary"
          disabled={!reason.trim()}
          onClick={() => onSend?.(reason.trim())}
        >
          Отправить
        </Button>
        <Button variant="secondary" onClick={onSkip}>
          Не рассказывать
        </Button>
      </div>
    </div>
  )
}
