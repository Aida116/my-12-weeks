import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import pageStyles from './Page.module.css'
import styles from './ReviewPage.module.css'
import ScreenHeader from '../components/ScreenHeader/ScreenHeader'
import CompanionDialog from '../components/CompanionDialog/CompanionDialog'
import ReviewModeChoice from '../components/ReviewModeChoice/ReviewModeChoice'
import WeekResults from '../components/WeekResults/WeekResults'
import QuestionFlow from '../components/QuestionFlow/QuestionFlow'
import ChangeProposal from '../components/ChangeProposal/ChangeProposal'
import EmptyState from '../components/EmptyState/EmptyState'
import Button from '../components/ui/Button'
import { fullModeReplies, shortModeReplies } from '../assistant-replies'
import type { ReplySetKey } from '../assistant-replies'
import { saveReview, saveProgramEdit, useAppData, type ReviewEntryRecord } from '../lib/store'
import { currentWeekStart, weekHadSkip, weekHasMarks, weekResultsRows } from '../lib/derive'
import { addDays, todayISO, weekRangeLabel, weekdayIndex, weekStartISO } from '../lib/dates'
import { daysLabel, programDefaultDays } from '../utils/days'

type QuestionSpec = {
  id: ReplySetKey
  label: string
  question: string
  placeholder: string
  optional?: boolean
}

const QUESTIONS: QuestionSpec[] = [
  {
    id: 'good',
    label: '',
    question: 'Что получилось?',
    placeholder: 'своими словами, как есть',
  },
  {
    id: 'hard',
    label: 'второй вопрос · о трудном',
    question: 'Что было трудно?',
    placeholder: 'Например: вечер улетел в сериал',
  },
  {
    id: 'help',
    label: '',
    question: 'Что помогло вернуться?',
    placeholder: 'Например: напоминание в нужный момент',
    optional: true,
  },
]

const SUMMARY_DELAY_MS = 600

// реплика после «Пропустить» на необязательном вопросе — финал без обрыва
const CLOSING_REPLY = 'Достаточно для одной недели. Дальше — план'

const ALREADY_DONE = 'На этой неделе встреча уже прошла'

export default function ReviewPage() {
  const navigate = useNavigate()
  const data = useAppData()
  // в понедельник встреча догоняет прошедшую неделю: запись и итоги — той, что закончилась
  const weekdayNow = weekdayIndex(todayISO())
  const weekStart = weekdayNow === 0 ? addDays(weekStartISO(todayISO()), -7) : currentWeekStart()
  const stored = data.reviews.find((review) => review.weekStart === weekStart) ?? null
  const [mode, setMode] = useState<'full' | 'quick' | 'skip' | null>(stored?.mode ?? null)
  const [entries, setEntries] = useState<ReviewEntryRecord[]>(stored?.entries ?? [])
  const [summaryVisible, setSummaryVisible] = useState(false)
  const currentRef = useRef<HTMLDivElement | null>(null)
  const afterFirstStep = useRef(false)
  const lastReplyIndex = useRef<Record<string, number>>({})

  const hasMarks = weekHasMarks(data.marks, weekStart)
  const results = weekResultsRows(data, weekStart)
  const hadSkip = weekHadSkip(data, weekStart)
  // «закончилась» — только в воскресенье: в остальные дни заголовок не врёт про время
  const weekOver = weekdayNow === 6
  // окно встречи: воскресенье и до вечера понедельника — запас на пропущенное воскресенье
  const windowOpen = weekOver || (weekdayNow === 0 && new Date().getHours() < 21)
  const fullQuestions = hadSkip ? QUESTIONS : QUESTIONS.slice(0, 2)
  const questions = mode === 'quick' ? QUESTIONS.slice(0, 1) : fullQuestions
  const step = entries.length
  const conversationDone = (mode === 'full' || mode === 'quick') && step >= questions.length
  const reviewDone = stored?.done === true

  // реальное предложение вместо заглушки: шаг на всех семи днях сузить до пары.
  // показывается только в воскресенье — изменение вносится на следующую неделю
  const sevenDay = (() => {
    for (const goal of data.goals) {
      if (goal.steps.length === 0) continue
      const index = goal.steps.findIndex((item) => item.days.length === 7)
      if (index !== -1) return { goal, index }
    }
    return null
  })()
  const candidateDays = sevenDay
    ? programDefaultDays(
        data.goals.filter((goal) => goal.steps.length > 0).length,
        data.goals.flatMap((goal) =>
          goal.id === sevenDay.goal.id
            ? goal.steps
                .filter((_, i) => i !== sevenDay.index)
                .map((item) => item.days)
            : goal.steps.map((item) => item.days),
        ),
      )
    : []
  const acceptNarrow = () => {
    if (!sevenDay) return
    saveProgramEdit(
      sevenDay.goal.id,
      sevenDay.goal.steps.map((item, i) => ({
        title: item.title,
        days: i === sevenDay.index ? candidateDays : item.days,
        minutes: item.minutes,
        removed: false,
      })),
    )
    navigate('/today')
  }

  useEffect(() => {
    if (!afterFirstStep.current) {
      afterFirstStep.current = true
      return
    }
    currentRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' })
  }, [step])

  useEffect(() => {
    if (!conversationDone) {
      setSummaryVisible(false)
      return
    }
    const timer = window.setTimeout(() => setSummaryVisible(true), SUMMARY_DELAY_MS)
    return () => window.clearTimeout(timer)
  }, [conversationDone])

  const persist = (
    next: {
      mode: 'full' | 'quick' | null
      entries: ReviewEntryRecord[]
      notes?: string[]
      done?: boolean
    },
  ) => {
    saveReview({
      weekStart,
      mode: next.mode,
      entries: next.entries,
      notes: next.notes ?? stored?.notes ?? [],
      done: next.done ?? false,
    })
  }

  const chooseMode = (next: 'full' | 'quick') => {
    setMode(next)
    setEntries([])
    setSummaryVisible(false)
    persist({ mode: next, entries: [] })
  }

  const pickReply = (key: string, list: string[]): string => {
    const last = lastReplyIndex.current[key]
    let index = Math.floor(Math.random() * list.length)
    if (list.length > 1 && index === last) {
      index = (index + 1) % list.length
    }
    lastReplyIndex.current[key] = index
    return list[index]
  }

  const answerCurrent = (answer: string) => {
    const q = questions[step]
    if (!q || (mode !== 'full' && mode !== 'quick')) return
    const reply =
      mode === 'quick'
        ? pickReply('short', shortModeReplies)
        : pickReply(`full:${q.id}`, fullModeReplies[q.id])
    const entry: ReviewEntryRecord = {
      questionId: q.id,
      questionText: q.question,
      answer,
      status: 'answered',
      date: new Date().toISOString(),
      reply,
    }
    const next = [...entries, entry]
    setEntries(next)
    persist({ mode, entries: next })
  }

  const skipCurrent = () => {
    const q = questions[step]
    if (!q || (mode !== 'full' && mode !== 'quick')) return
    const entry: ReviewEntryRecord = {
      questionId: q.id,
      questionText: q.question,
      answer: null,
      status: 'skipped',
      date: new Date().toISOString(),
      reply: CLOSING_REPLY,
    }
    const next = [...entries, entry]
    setEntries(next)
    persist({ mode, entries: next })
  }

  const finishReview = () => {
    if (mode === 'full' || mode === 'quick') {
      persist({ mode, entries, done: true })
    }
    navigate('/today')
  }

  // в воскресенье последний шаг встречи — Итог: иерархия «день → неделя → цикл»
  const finishToSummary = () => {
    if (mode === 'full' || mode === 'quick') {
      persist({ mode, entries, done: true })
    }
    navigate('/summary')
  }
  const summaryDoor = weekOver ? (
    <div className={pageStyles.actionsRow}>
      <Button onClick={finishToSummary}>Собрать страницу</Button>
    </div>
  ) : null

  const renderCollapsed = (entry: ReviewEntryRecord) => (
    <div key={entry.questionId} className={styles.collapsed}>
      <p className={styles.collapsedQuestion}>{entry.questionText}</p>
      <p className={styles.collapsedAnswer}>
        {entry.status === 'answered' ? entry.answer : 'Не сейчас'}
      </p>
      {entry.status === 'answered' && entry.reply ? (
        <p className={styles.reply}>{entry.reply}</p>
      ) : entry.status === 'skipped' && entry.reply ? (
        <p className={styles.reply}>{entry.reply}</p>
      ) : null}
    </div>
  )

  return (
    <main className={pageStyles.page}>
      <ScreenHeader title="Встреча с собой" icon="cup" />
      <div className={pageStyles.stack}>
        {!windowOpen ? (
          <EmptyState
            message="Встреча собирается в воскресенье. Неделя ещё идёт"
            actionText="Вернуться к сегодня"
            onAction={() => navigate('/today')}
          />
        ) : (
          <>
        {/* в окне встречи (воскресенье и понедельник) рассматриваемая неделя уже закончилась */}
        <CompanionDialog variant="lead">Неделя закончилась. Посмотрим на неё без оценок</CompanionDialog>
        {hasMarks ? (
          <>
            {results.length > 0 ? (
              <WeekResults
                rows={results}
                label={`На этой неделе · ${weekRangeLabel(weekStart)}`}
                notes={stored?.notes}
                onNotesChange={(notes) =>
                  persist({ mode: mode === 'skip' ? null : mode, entries, notes, done: reviewDone })
                }
              />
            ) : null}
            {reviewDone ? (
              <div className={styles.conversation}>
                {stored?.entries.map(renderCollapsed)}
                <p className={styles.modeLine}>{ALREADY_DONE}</p>
                <EmptyState
                  message="План на месте, ничего не сгорело"
                  actionText="Вернуться к сегодня"
                  onAction={() => navigate('/today')}
                />
                {summaryDoor}
              </div>
            ) : mode === null ? (
              <ReviewModeChoice onChoose={chooseMode} onSkip={() => setMode('skip')} />
            ) : (
              <>
                <p className={styles.modeLine}>
                  {mode === 'full' ? 'Около 5 минут' : mode === 'quick' ? 'Около минуты' : null}
                </p>
                {mode === 'skip' ? (
                  <EmptyState
                    message="План на месте, ничего не сгорело"
                    actionText="Вернуться к сегодня"
                    onAction={() => navigate('/today')}
                  />
                ) : (
                  <div className={styles.conversation}>
                    {entries.map(renderCollapsed)}
                    {!conversationDone && questions[step] ? (
                      <div ref={currentRef}>
                        {questions[step].label ? (
                          <p className={styles.questionLabel}>{questions[step].label}</p>
                        ) : null}
                        <QuestionFlow
                          inline
                          question={questions[step].question}
                          placeholder={questions[step].placeholder}
                          optional={questions[step].optional}
                          onAnswer={answerCurrent}
                          onSkip={skipCurrent}
                        />
                      </div>
                    ) : null}
                    {conversationDone && summaryVisible ? (
                      <>
                        {mode === 'full' && weekOver && sevenDay ? (
                          <ChangeProposal
                            goal={sevenDay.goal.title}
                            stepTitle={sevenDay.goal.steps[sevenDay.index].title}
                            newDaysLabel={daysLabel(candidateDays)}
                            oldCount={7}
                            newCount={candidateDays.length}
                            onAccept={acceptNarrow}
                          />
                        ) : null}
                        <EmptyState
                          message="План на месте, ничего не сгорело"
                          actionText="Вернуться к сегодня"
                          onAction={finishReview}
                        />
                        {summaryDoor}
                      </>
                    ) : null}
                  </div>
                )}
              </>
            )}
          </>
        ) : (
          <EmptyState
            message="На этой неделе не было отметок. Встреча всё равно пройдёт. Может, вернёмся к одному шагу?"
            actionText="Вернуться к шагу"
            onAction={() => navigate('/today')}
          />
        )}
          </>
        )}
      </div>
    </main>
  )
}
