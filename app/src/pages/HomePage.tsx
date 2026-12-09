import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import pageStyles from './Page.module.css'
import StartCard from '../components/StartCard/StartCard'
import Modal from '../components/Modal/Modal'
import { setPaused, startNewCycle, useAppData } from '../lib/store'
import { absenceDays, cycleDay, goalsWithProgram, weekNumber } from '../lib/derive'

const HEADLINE = 'До трёх целей. 12 недель. Маленькие шаги'
const SUBLINE = 'Не «измени жизнь» — приблизься к тому, кем хочешь быть. Этого достаточно'
const GREETING_FRESH = 'Привет. Начнём с целей'
const GREETING_MEET = 'Привет. Продолжим знакомство'
const GREETING_PAUSED = 'Привет. Цикл на паузе — всё на месте'

export default function HomePage() {
  const navigate = useNavigate()
  const data = useAppData()
  const [resetOpen, setResetOpen] = useState(false)
  const hasGoals = data.goals.length > 0
  const hasProgram = goalsWithProgram(data.goals).length > 0
  const mode = !hasGoals ? 'fresh' : !hasProgram ? 'started' : 'paused'
  const gap = absenceDays(data)

  const greeting =
    mode === 'fresh'
      ? GREETING_FRESH
      : mode === 'started'
        ? GREETING_MEET
        : data.paused
          ? GREETING_PAUSED
          : `Привет. Неделя ${weekNumber(data)} из 12`

  const continueCycle = () => {
    // продолжение из паузы снимает паузу — дальше обычная логика возвращения
    if (data.paused) setPaused(false)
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
          text="Цикл уйдёт в архив — цели и отметки обнулятся, начнёшь с чистого листа"
          confirmLabel="Да, начать заново"
          cancelLabel="Оставить"
          onConfirm={() => {
            startNewCycle()
            setResetOpen(false)
          }}
          onCancel={() => setResetOpen(false)}
        />
      ) : null}
    </main>
  )
}
