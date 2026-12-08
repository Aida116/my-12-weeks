import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import pageStyles from './Page.module.css'
import ScreenHeader from '../components/ScreenHeader/ScreenHeader'
import CompanionDialog from '../components/CompanionDialog/CompanionDialog'
import ReturnReason from '../components/ReturnReason/ReturnReason'
import ReturnStepCard from '../components/ReturnStepCard/ReturnStepCard'
import ThreePathsChoice from '../components/ThreePathsChoice/ThreePathsChoice'
import Notice from '../components/Notice/Notice'
import Button from '../components/ui/Button'
import { recordReturn, setPaused, startNewCycle, useAppData } from '../lib/store'
import { daysSinceLastMark, goalsWithProgram } from '../lib/derive'

const THANKS_LINE = 'Спасибо, что поделилась'

export default function ReturnPage() {
  const navigate = useNavigate()
  const data = useAppData()
  const gap = daysSinceLastMark(data)
  const longAbsence = gap !== null && gap >= 8
  const depth = longAbsence ? 'long' : 'short'
  const programs = goalsWithProgram(data.goals)

  const flatSteps = programs.flatMap((goal) =>
    goal.steps.map((step, index) => ({
      title: step.title,
      sphere: goal.sphere,
      goalId: goal.id,
      stepIndex: index,
    })),
  )
  const [stepIndex, setStepIndex] = useState(0)
  const [reasonState, setReasonState] = useState<'sent' | 'skipped' | null>(null)
  const currentStep = flatSteps.length > 0 ? flatSteps[stepIndex % flatSteps.length] : null

  const makeStep = () => {
    recordReturn(depth, null)
    navigate('/today')
  }

  return (
    <main className={pageStyles.page}>
      <ScreenHeader title="С возвращением" />
      <div className={pageStyles.stack}>
        <CompanionDialog>
          Хорошо, что ты вернулась. Ничего наверстывать не нужно. Давай начнём с того, что
          сейчас тебе по силам
        </CompanionDialog>
        {longAbsence ? (
          <ThreePathsChoice
            onChoose={(index) => {
              if (index === 0) {
                recordReturn('long', null)
                navigate('/today')
              } else if (index === 1) {
                startNewCycle()
                navigate('/goals')
              } else {
                setPaused(true)
                navigate('/')
              }
            }}
          />
        ) : (
          <>
            {reasonState === null ? (
              <ReturnReason
                onSend={(reason) => {
                  recordReturn('short', reason)
                  setReasonState('sent')
                }}
                onSkip={() => setReasonState('skipped')}
              />
            ) : reasonState === 'sent' ? (
              <Notice>{THANKS_LINE}</Notice>
            ) : null}
            <Notice>План пересчитан под оставшиеся дни — по всем целям. Так дел не накопилось</Notice>
            <div className={pageStyles.actionsRow}>
              <Button variant="secondary" onClick={() => navigate('/week')}>
                Посмотреть пересчитанный план
              </Button>
            </div>
            {currentStep ? (
              <ReturnStepCard
                title={currentStep.title}
                sphere={currentStep.sphere}
                onMakeStep={makeStep}
                onOtherStep={() => setStepIndex((index) => index + 1)}
              />
            ) : null}
          </>
        )}
      </div>
    </main>
  )
}
