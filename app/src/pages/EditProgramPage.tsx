import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import pageStyles from './Page.module.css'
import ScreenHeader from '../components/ScreenHeader/ScreenHeader'
import ProgramFit, { type ProgramStep } from '../components/ProgramFit/ProgramFit'
import EmptyState from '../components/EmptyState/EmptyState'
import Button from '../components/ui/Button'
import { saveProgramEdit, useAppData } from '../lib/store'
import { programDefaultDays } from '../utils/days'

const NOT_FOUND = 'Программа этой цели ещё не собрана — вернёмся к целям'

// правка подтверждённой программы: дни, минуты, название и состав шагов — в любой день 12 недель
export default function EditProgramPage() {
  const navigate = useNavigate()
  const { goalId } = useParams()
  const data = useAppData()
  const [steps, setSteps] = useState<ProgramStep[] | null>(null)
  const goal = data.goals.find((item) => item.id === goalId && item.steps.length > 0)

  if (!goal) {
    return (
      <main className={pageStyles.page}>
        <ScreenHeader title="Программа цели" />
        <div className={pageStyles.stack}>
          <EmptyState
            message={NOT_FOUND}
            actionText="К целям"
            onAction={() => navigate('/goals')}
          />
        </div>
      </main>
    )
  }

  const view = steps ?? goal.steps.map((step) => ({ ...step, removed: false }))
  const keptCount = view.filter((step) => !step.removed && step.title.trim()).length
  // слот этой программы: новый шаг без названных дней встаёт на её сдвинутый дефолт
  const slot = data.goals
    .filter((item) => item.steps.length > 0)
    .findIndex((item) => item.id === goal.id)

  const save = () => {
    if (keptCount === 0) return
    saveProgramEdit(goal.id, view)
    navigate('/today')
  }

  return (
    <main className={pageStyles.page}>
      <ScreenHeader title="Программа цели" />
      <div className={pageStyles.stack}>
        <ProgramFit
          goal={goal.title}
          sphere={goal.sphere}
          steps={view}
          onStepsChange={setSteps}
          renameSteps
          defaultDays={programDefaultDays(Math.max(slot, 0))}
        />
        <div className={pageStyles.actionsRow}>
          <Button disabled={keptCount === 0} onClick={save}>
            Сохранить
          </Button>
          <Button variant="secondary" onClick={() => navigate(-1)}>
            Не менять
          </Button>
        </div>
      </div>
    </main>
  )
}
