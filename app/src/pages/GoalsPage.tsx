import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import pageStyles from './Page.module.css'
import ScreenHeader from '../components/ScreenHeader/ScreenHeader'
import GoalPicker, { type SelectedGoal } from '../components/GoalPicker/GoalPicker'
import Notice from '../components/Notice/Notice'
import Button from '../components/ui/Button'
import { addGoal, useAppData } from '../lib/store'
import { findSimilarGoal } from '../utils/similar'

const MAX_GOALS = 3
const COUNT_WORDS = ['Одна цель', 'Две цели', 'Три цели']

const ZERO_HINT = 'Сначала назови хотя бы одну — одной на старте достаточно'

function successText(goals: SelectedGoal[]) {
  const titles = goals.map((goal) => goal.title).join(', ')
  const head = `${COUNT_WORDS[goals.length - 1]}: ${titles}`
  const tail = goals.length === 1 ? 'К ней вернёмся на первой неделе' : 'К каждой вернёмся на первой неделе'
  return `${head}. ${tail}`
}

export default function GoalsPage() {
  const navigate = useNavigate()
  const data = useAppData()
  const goals: SelectedGoal[] = data.goals.map((goal) => ({
    title: goal.title,
    sphere: goal.sphere,
    hasSteps: goal.steps.length > 0,
  }))
  const [zeroHint, setZeroHint] = useState(false)
  const [ownDraft, setOwnDraft] = useState('')
  // похожая цель — мягкая проверка, не запрет: «Это она» ничего не добавляет
  const [similarPick, setSimilarPick] = useState<{ existing: string; draft: string; sphere: string } | null>(null)
  const canAdd = goals.length < MAX_GOALS

  const tryAddGoal = (draft: string, sphere: string) => {
    const similar = findSimilarGoal(draft, data.goals)
    if (similar) {
      setSimilarPick({ existing: similar.title, draft, sphere })
      return
    }
    addGoal(draft, sphere)
    setZeroHint(false)
  }

  // «Продолжить» забирает текст из поля, даже если Enter не нажат
  const handleContinue = () => {
    const draft = ownDraft.trim()
    if (draft && goals.length < MAX_GOALS) tryAddGoal(draft, 'Своя цель')
    if (goals.length === 0 && !draft) {
      setZeroHint(true)
      return
    }
    navigate('/meet')
  }

  return (
    <main className={pageStyles.page}>
      <ScreenHeader title="Что хочешь изменить? До трёх целей" />
      <div className={pageStyles.stack}>
        <GoalPicker
          caption="Назови то, что хочешь изменить — своими словами, идеальный старт не нужен"
          canAdd={canAdd}
          goals={goals}
          onAddGoal={(goal) => {
            tryAddGoal(goal.title, goal.sphere)
          }}
          onDoubt={() => navigate('/meet')}
          onOwnDraftChange={setOwnDraft}
        />
        {goals.length > 0 ? <Notice kind="success">{successText(goals)}</Notice> : null}
        {similarPick ? (
          <Notice>
            Похоже, у тебя уже есть „{similarPick.existing}“. Это то же или новое?
            <div className={pageStyles.doorsRow}>
              <Button
                size="sm"
                variant="secondary"
                onClick={() => {
                  setSimilarPick(null)
                  setOwnDraft('')
                }}
              >
                Это она
              </Button>
              <Button
                size="sm"
                onClick={() => {
                  addGoal(similarPick.draft, similarPick.sphere)
                  setSimilarPick(null)
                  setOwnDraft('')
                }}
              >
                Новое
              </Button>
            </div>
          </Notice>
        ) : null}
        {data.goals
          .filter((goal) => goal.steps.length > 0)
          .map((goal) => (
            <div key={goal.id} className={pageStyles.pendingCard}>
              <span>
                {goal.sphere} — {goal.title}
              </span>
              <Button
                size="sm"
                variant="secondary"
                onClick={() => navigate(`/program/${goal.id}`)}
              >
                Изменить
              </Button>
            </div>
          ))}
      </div>
      <div className={pageStyles.actionBarSpace} aria-hidden="true" />
      <div className={pageStyles.actionBar}>
        <span className={pageStyles.actionMeta}>
          <span>
            {zeroHint && goals.length === 0 ? ZERO_HINT : `Выбрано ${goals.length} из 3`}
          </span>
          <span>До трёх. Одной достаточно.</span>
        </span>
        <Button onClick={handleContinue}>Продолжить</Button>
      </div>
    </main>
  )
}
