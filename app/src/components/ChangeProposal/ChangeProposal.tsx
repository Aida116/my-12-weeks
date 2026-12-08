import { useState } from 'react'
import Button from '../ui/Button'
import styles from './ChangeProposal.module.css'

type ChangeProposalProps = {
  goal: string
  stepTitle: string
  newDaysLabel: string
  oldCount: number
  newCount: number
  onAccept: () => void
}

// единственное предложение, которое приложение умеет исполнить:
// сузить шаг со всеми семи днями до пары — запись через saveProgramEdit
export default function ChangeProposal({
  goal,
  stepTitle,
  newDaysLabel,
  oldCount,
  newCount,
  onAccept,
}: ChangeProposalProps) {
  const [chosen, setChosen] = useState<'accept' | 'keep' | null>(null)
  return (
    <div className={styles.proposal}>
      <p className={styles.text}>
        Одно изменение на следующую неделю, по цели {goal}: шаг „{stepTitle}“ стоит на всех{' '}
        {oldCount} днях. Оставить {newDaysLabel} — и „1 из {oldCount}“ станет „1 из {newCount}“.
        Хочешь — оставим всё как есть
      </p>
      <div className={styles.actions}>
        <Button
          variant={chosen === 'accept' ? 'primary' : 'secondary'}
          size="sm"
          disabled={chosen !== null && chosen !== 'accept'}
          onClick={() => {
            setChosen('accept')
            onAccept()
          }}
        >
          Оставить {newDaysLabel}
        </Button>
        <Button
          variant={chosen === 'keep' ? 'primary' : 'secondary'}
          size="sm"
          disabled={chosen !== null && chosen !== 'keep'}
          onClick={() => setChosen('keep')}
        >
          Оставить как есть
        </Button>
      </div>
    </div>
  )
}
