import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import pageStyles from './Page.module.css'
import ScreenHeader from '../components/ScreenHeader/ScreenHeader'
import Notice from '../components/Notice/Notice'
import BeforeAfterList from '../components/BeforeAfterList/BeforeAfterList'
import SummaryHighlights from '../components/SummaryHighlights/SummaryHighlights'
import SummaryDoors from '../components/SummaryDoors/SummaryDoors'
import CycleStrip from '../components/CycleStrip/CycleStrip'
import PastCycles from '../components/PastCycles/PastCycles'
import Modal from '../components/Modal/Modal'
import Textarea from '../components/ui/Textarea'
import Button from '../components/ui/Button'
import { saveSummaryText, setPaused, startNewCycle, useAppData } from '../lib/store'
import { goalDoneDays, returnsCount, weekNumber } from '../lib/derive'
import { dateLabelRu, todayISO } from '../lib/dates'
import { plural } from '../utils/plural'

const EMPTY_SUMMARY =
  'Чего не случилось — того не случилось. Страница всё равно твоя: движение и возвращения тоже результат'
const SAVED_LINE = 'Сохранено'
const BUILT_LINE = 'Страница готова'

export default function SummaryPage() {
  const navigate = useNavigate()
  const data = useAppData()
  const cycleWeek = weekNumber(data)
  const [text, setText] = useState(data.summaryText)
  const [saved, setSaved] = useState(false)
  const [built, setBuilt] = useState(false)
  const [shareShown, setShareShown] = useState(false)
  const [finished, setFinished] = useState(false)
  const [cycleConfirm, setCycleConfirm] = useState(false)

  const road = data.goals
    .filter((goal) => goalDoneDays(data, goal.id) > 0)
    .map((goal) => ({
      goal: goal.title,
      became: `${goalDoneDays(data, goal.id)} ${plural(goalDoneDays(data, goal.id), [
        'день',
        'дня',
        'дней',
      ])} с шагами`,
      vision: goal.vision ?? '',
    }))
  const achievements = data.goals
    .filter((goal) => goalDoneDays(data, goal.id) > 0)
    .map((goal) => {
      const first = goal.steps[0]?.title
      return first ? `${goal.title} — ${first}` : goal.title
    })
  const unfinished = data.goals
    .filter((goal) => goalDoneDays(data, goal.id) === 0)
    .map((goal) => goal.title)

  const saveReflection = () => {
    const trimmed = text.trim()
    if (!trimmed) return
    saveSummaryText(trimmed)
    setSaved(true)
  }

  return (
    <main className={pageStyles.page}>
      <ScreenHeader title="Итог 12 недель" icon="star" />
      <div className={pageStyles.stack}>
        <CycleStrip week={cycleWeek} />
        <Notice>
          {cycleWeek >= 12
            ? '12 недель позади. Не спешим — посмотри, какой была дорога'
            : `Неделя ${cycleWeek} из 12. Дорога только началась — страница соберётся к концу цикла`}
        </Notice>
        {data.goals.length === 0 ? <Notice>{EMPTY_SUMMARY}</Notice> : null}
        {road.length > 0 ? <BeforeAfterList rows={road} /> : null}
        {achievements.length > 0 || unfinished.length > 0 ? (
          <SummaryHighlights
            achievements={achievements}
            unfinished={unfinished}
            returnsCount={returnsCount(data)}
          />
        ) : null}
        <PastCycles archives={data.archives} />
        <Textarea
          label="Какой была эта дорога? Пара предложений — для себя, не для отчёта"
          placeholder="Например: тяжелее, чем думала, но я здесь"
          value={text}
          onChange={(event) => {
            setText(event.target.value)
            setSaved(false)
          }}
        />
        {saved ? <Notice kind="success">{SAVED_LINE}</Notice> : null}
        <Button disabled={!text.trim()} onClick={saveReflection}>
          Написать пару строк
        </Button>
        {built ? <Notice kind="success">{BUILT_LINE}</Notice> : null}
        <div className={pageStyles.actionsRow}>
          <Button onClick={() => setBuilt(true)}>Собрать страницу</Button>
          <Button variant="secondary" disabled={!built} onClick={() => setShareShown(true)}>
            Показать близким
          </Button>
        </div>
        {shareShown ? (
          <Notice>
            Просто подай телефон — покажешь эту страницу. Личные ответы и разговоры останутся с
            тобой
          </Notice>
        ) : null}
        <SummaryDoors
          showNewCycle={cycleWeek >= 12}
          onNewCycle={() => setCycleConfirm(true)}
          onPause={() => {
            setPaused(true)
            navigate('/')
          }}
          onFinish={() => setFinished(true)}
        />
        {finished ? (
          <Notice>
            Хорошо. Итоги этого цикла останутся здесь — возвращайся, когда захочешь
          </Notice>
        ) : null}
        {cycleConfirm ? (
          <Modal
            title="Двенадцать недель закончены"
            text={`Цикл ${data.archives.length + 1} закроется ${dateLabelRu(todayISO())}. Цели и отметки сохранятся в архиве — вернуться к этому циклу будет нельзя`}
            confirmLabel="Начать новый цикл"
            cancelLabel="Остаться в цикле"
            onConfirm={() => {
              startNewCycle()
              setCycleConfirm(false)
              navigate('/goals')
            }}
            onCancel={() => setCycleConfirm(false)}
          />
        ) : null}
      </div>
    </main>
  )
}
