import { useState } from 'react'
import Button from '../ui/Button'
import MotifCircle from '../MotifCircle'
import styles from './StartCard.module.css'

type StartCardMode = 'fresh' | 'started' | 'paused'

type StartCardProps = {
  headline: string
  subline: string
  greeting?: string
  mode?: StartCardMode
  cycleDay?: number
  headingLevel?: 'h1' | 'h2'
  onChooseGoals?: () => void
  onContinue?: () => void
}

export default function StartCard({
  headline,
  subline,
  greeting,
  mode = 'fresh',
  cycleDay,
  headingLevel = 'h1',
  onChooseGoals,
  onContinue,
}: StartCardProps) {
  const Heading = headingLevel
  const [laterAck, setLaterAck] = useState(false)
  return (
    <section className={styles.card}>
      {greeting ? <p className={styles.greeting}>{greeting}</p> : null}
      <div className={styles.headRow}>
        <Heading className={styles.headline}>{headline}</Heading>
        <MotifCircle className={styles.motif} />
      </div>
      <p className={styles.subline}>{subline}</p>
      <div className={styles.actions}>
        {mode === 'fresh' ? (
          <>
            <Button onClick={onChooseGoals}>Выбрать цели</Button>
            <Button variant="secondary" onClick={() => setLaterAck(true)}>
              Начать позже
            </Button>
            {laterAck ? (
              <p className={styles.laterNote}>Хорошо. Всё останется здесь — вернёшься, когда будет время</p>
            ) : null}
          </>
        ) : null}
        {mode === 'started' ? (
          <Button variant="secondary" onClick={onContinue}>
            Продолжить знакомство
          </Button>
        ) : null}
        {mode === 'paused' && cycleDay !== undefined ? (
          <Button onClick={onContinue}>Продолжить цикл — день {cycleDay}</Button>
        ) : null}
      </div>
    </section>
  )
}
