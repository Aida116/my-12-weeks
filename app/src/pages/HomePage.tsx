import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import pageStyles from './Page.module.css'
import StartCard from '../components/StartCard/StartCard'
import Modal from '../components/Modal/Modal'
import { resetAll, useAppData } from '../lib/store'
import { cycleDay, daysSinceLastMark, goalsWithProgram, weekNumber } from '../lib/derive'

const HEADLINE = 'До трёх целей. 12 недель. Маленькие шаги'
const SUBLINE = 'Не «измени жизнь» — приблизиться к тому, кем хочешь быть. Этого достаточно'
const GREETING_FRESH = 'Привет. Начнём с целей'
const GREETING_MEET = 'Привет. Продолжим знакомство'

export default function HomePage() {
  const navigate = useNavigate()
  const data = useAppData()
  const [resetOpen, setResetOpen] = useState(false)
  const hasGoals = data.goals.length > 0
  const hasProgram = goalsWithProgram(data.goals).length > 0
  const mode = !hasGoals ? 'fresh' : !hasProgram ? 'started' : 'paused'
  const gap = daysSinceLastMark(data)

  const greeting =
    mode === 'fresh'
      ? GREETING_FRESH
      : mode === 'started'
        ? GREETING_MEET
        : `Привет. Неделя ${weekNumber(data)} из 12`

  const continueCycle = () => {
    if (gap !== null && gap >= 2) navigate('/return')
    else navigate('/today')
  }

  return (
    <main className={pageStyles.page}>
      <StartCard
        headline={HEADLINE}
        subline={SUBLINE}
        greeting={greeting}
        mode={mode}
        cycleDay={cycleDay(data) ?? 1}
        headingLevel="h1"
        onChooseGoals={() => navigate('/goals')}
        onContinue={mode === 'started' ? () => navigate('/meet') : continueCycle}
      />
      {hasGoals ? (
        <div className={pageStyles.actionsRow}>
          <button type="button" className={pageStyles.quietDoor} onClick={() => setResetOpen(true)}>
            Начать заново
          </button>
        </div>
      ) : null}
      {resetOpen ? (
        <Modal
          title="Начать заново?"
          text="Цели, отметки и встречи этого цикла сотрутся с телефона. Вернуть их будет нельзя"
          confirmLabel="Да, стереть"
          cancelLabel="Оставить"
          onConfirm={() => {
            resetAll()
            setResetOpen(false)
          }}
          onCancel={() => setResetOpen(false)}
        />
      ) : null}
    </main>
  )
}
