import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import pageStyles from './Page.module.css'
import styles from './AdminPage.module.css'
import ScreenHeader from '../components/ScreenHeader/ScreenHeader'
import Notice from '../components/Notice/Notice'
import EmptyState from '../components/EmptyState/EmptyState'
import Button from '../components/ui/Button'
import Input from '../components/ui/Input'
import Textarea from '../components/ui/Textarea'
import Chip from '../components/ui/Chip'
import Modal from '../components/Modal/Modal'
import {
  addGoal,
  exportData,
  removeGoal,
  removeMark,
  resetAll,
  saveAdminEdit,
  useAppData,
  type GoalRecord,
} from '../lib/store'
import { goalDoneDays } from '../lib/derive'
import { dayLabel } from '../lib/dates'
import { programDefaultDays } from '../utils/days'

const SPHERES = [
  'Здоровье и энергия',
  'Личное развитие',
  'Карьера и реализация',
  'Финансы',
  'Отношения',
  'Качество жизни',
  'Своя цель',
]

const MARK_LABELS: Record<string, string> = {
  done: 'сделано',
  shortened: 'уменьшено',
  moved: 'перенесено',
  removed: 'убрано',
}

const PRIVACY_LINE = 'Всё лежит только на этом устройстве и никуда не отправляется'
const EMPTY_TEXT = 'Пока ничего не сохранено — появится, когда пройдёшь первые шаги'

export default function AdminPage() {
  const navigate = useNavigate()
  const data = useAppData()
  const [editing, setEditing] = useState<GoalRecord | null>(null)
  const [titleDraft, setTitleDraft] = useState('')
  const [stepsDraft, setStepsDraft] = useState('')
  const [sphereDraft, setSphereDraft] = useState(SPHERES[0])
  const [addDraft, setAddDraft] = useState('')
  const [deleteId, setDeleteId] = useState<string | null>(null)
  const [resetOpen, setResetOpen] = useState(false)

  const goalById = new Map(data.goals.map((goal) => [goal.id, goal]))
  const recentMarks = [...data.marks]
    .sort((a, b) => (a.date < b.date ? 1 : -1))
    .slice(0, 10)
  const nothingStored =
    data.goals.length === 0 && data.marks.length === 0 && data.reviews.length === 0

  const startEdit = (goal: GoalRecord) => {
    setEditing(goal)
    setTitleDraft(goal.title)
    setStepsDraft(goal.steps.map((step) => step.title).join('\n'))
    setSphereDraft(goal.sphere)
  }

  // шаги узнаются по названию, отметки уезжают за своими шагами — как на «Программе цели»
  const saveEdit = () => {
    if (!editing || !titleDraft.trim()) return
    const lines = stepsDraft
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean)
    const programSlot = data.goals.filter((goal) => goal.steps.length > 0).length
    const takenDays = data.goals.flatMap((goal) => goal.steps.map((step) => step.days))
    saveAdminEdit(
      editing.id,
      titleDraft,
      sphereDraft,
      lines,
      programDefaultDays(programSlot, takenDays),
    )
    setEditing(null)
  }

  const addNewGoal = () => {
    const title = addDraft.trim()
    if (!title || data.goals.length >= 3) return
    addGoal(title, 'Своя цель')
    setAddDraft('')
  }

  const download = () => {
    const blob = new Blob([exportData()], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = 'my12weeks-data.json'
    link.click()
    URL.revokeObjectURL(url)
  }

  const deleteGoal = deleteId !== null ? data.goals.find((goal) => goal.id === deleteId) : undefined

  return (
    <main className={pageStyles.page}>
      <ScreenHeader title="Что помнит приложение" />
      <div className={pageStyles.stack}>
        <Notice>{PRIVACY_LINE}</Notice>
        {nothingStored ? (
          <EmptyState message={EMPTY_TEXT} actionText="Открыть начало" onAction={() => navigate('/')} />
        ) : null}

        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>Цели и программы</h2>
          {data.goals.length === 0 ? (
            <p className={styles.emptyLine}>Целей пока нет</p>
          ) : (
            <ul className={styles.rows}>
              {data.goals.map((goal) => (
                <li key={goal.id} className={styles.row}>
                  {editing?.id === goal.id ? (
                    <div className={styles.editForm}>
                      <Input
                        label="Название цели"
                        value={titleDraft}
                        onChange={(event) => setTitleDraft(event.target.value)}
                      />
                      <label className={styles.selectLabel}>
                        Сфера
                        <select
                          className={styles.select}
                          value={sphereDraft}
                          onChange={(event) => setSphereDraft(event.target.value)}
                        >
                          {SPHERES.map((sphere) => (
                            <option key={sphere} value={sphere}>
                              {sphere}
                            </option>
                          ))}
                        </select>
                      </label>
                      <Textarea
                        label="Шаги программы — по одному в строке"
                        rows={3}
                        value={stepsDraft}
                        onChange={(event) => setStepsDraft(event.target.value)}
                      />
                      <div className={pageStyles.actionsRow}>
                        <Button size="sm" disabled={!titleDraft.trim()} onClick={saveEdit}>
                          Сохранить
                        </Button>
                        <Button size="sm" variant="secondary" onClick={() => setEditing(null)}>
                          Отмена
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <>
                      <div className={styles.rowHead}>
                        <span className={styles.rowTitle}>{goal.title}</span>
                        <Chip>{goal.sphere}</Chip>
                      </div>
                      <p className={styles.rowMeta}>
                        Шагов: {goal.steps.length} · Дней с отметками: {goalDoneDays(data, goal.id)}
                      </p>
                      <div className={styles.rowActions}>
                        <Button size="sm" variant="secondary" onClick={() => startEdit(goal)}>
                          Правка
                        </Button>
                        <Button size="sm" variant="secondary" onClick={() => setDeleteId(goal.id)}>
                          Удалить
                        </Button>
                      </div>
                    </>
                  )}
                </li>
              ))}
            </ul>
          )}
          {data.goals.length < 3 ? (
            <div className={styles.addForm}>
              <Input
                label="Новая цель"
                placeholder="Например: плавание"
                value={addDraft}
                onChange={(event) => setAddDraft(event.target.value)}
              />
              <Button size="sm" disabled={!addDraft.trim()} onClick={addNewGoal}>
                Добавить цель
              </Button>
            </div>
          ) : null}
        </section>

        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>Отметки — последние</h2>
          {recentMarks.length === 0 ? (
            <p className={styles.emptyLine}>Отметок пока нет</p>
          ) : (
            <ul className={styles.rows}>
              {recentMarks.map((mark, index) => {
                const goal = goalById.get(mark.goalId)
                const step = goal?.steps[mark.stepIndex]?.title ?? '—'
                return (
                  <li
                    key={`${mark.date}-${mark.goalId}-${mark.stepIndex}-${index}`}
                    className={styles.row}
                  >
                    <div className={styles.rowHead}>
                      <span className={styles.rowTitle}>{dayLabel(mark.date)}</span>
                      <Chip muted>{MARK_LABELS[mark.mark] ?? mark.mark}</Chip>
                    </div>
                    <p className={styles.rowMeta}>
                      {goal ? `${goal.title} · ${step}` : 'цель удалена'}
                    </p>
                    <div className={styles.rowActions}>
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() => removeMark(mark.date, mark.goalId, mark.stepIndex)}
                      >
                        Убрать отметку
                      </Button>
                    </div>
                  </li>
                )
              })}
            </ul>
          )}
        </section>

        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>Встречи с собой</h2>
          {data.reviews.length === 0 ? (
            <p className={styles.emptyLine}>Встреч пока не было</p>
          ) : (
            <ul className={styles.rows}>
              {data.reviews.map((review) => (
                <li key={review.weekStart} className={styles.row}>
                  <div className={styles.rowHead}>
                    <span className={styles.rowTitle}>
                      Неделя с {dayLabel(review.weekStart)}
                    </span>
                    <Chip muted>
                      {review.mode === 'full'
                        ? 'полная'
                        : review.mode === 'quick'
                          ? 'быстрая'
                          : 'без режима'}
                      {review.done ? ' · прошла' : ' · не закончена'}
                    </Chip>
                  </div>
                  <ul className={styles.reviewAnswers}>
                    {review.entries.map((entry) => (
                      <li key={entry.questionId}>
                        {entry.questionText}:{' '}
                        {entry.status === 'answered' ? entry.answer : 'Не сейчас'}
                      </li>
                    ))}
                  </ul>
                  {review.notes.length > 0 ? (
                    <p className={styles.rowMeta}>Заметки: {review.notes.join('; ')}</p>
                  ) : null}
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>Обслуживание</h2>
          <div className={pageStyles.actionsRow}>
            <Button variant="secondary" onClick={download}>
              Скачать данные
            </Button>
            <Button variant="secondary" onClick={() => setResetOpen(true)}>
              Начать с чистого листа
            </Button>
          </div>
        </section>
      </div>

      {deleteId !== null && deleteGoal ? (
        <Modal
          title={`Удалить цель «${deleteGoal.title}»?`}
          text="Отметки этой цели тоже исчезнут. Это действие нельзя отменить"
          confirmLabel="Да, удалить"
          cancelLabel="Оставить"
          onConfirm={() => {
            removeGoal(deleteId)
            setDeleteId(null)
          }}
          onCancel={() => setDeleteId(null)}
        />
      ) : null}
      {resetOpen ? (
        <Modal
          title="Стереть все данные?"
          text="Цели, отметки и встречи исчезнут с этого устройства. Это действие нельзя отменить"
          confirmLabel="Стереть"
          cancelLabel="Оставить"
          onConfirm={() => {
            resetAll()
            setResetOpen(false)
            setEditing(null)
          }}
          onCancel={() => setResetOpen(false)}
        />
      ) : null}
    </main>
  )
}
