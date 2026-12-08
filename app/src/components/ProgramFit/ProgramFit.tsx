import { useState } from 'react'
import Button from '../ui/Button'
import Chip from '../ui/Chip'
import Input from '../ui/Input'
import Textarea from '../ui/Textarea'
import Modal from '../Modal/Modal'
import CompanionDialog from '../CompanionDialog/CompanionDialog'
import {
  cleanEntry,
  cleanStepTitle,
  daysLabel,
  minutesInTitle,
  stepMinutes,
  WEEK_DAY_LABELS,
} from '../../utils/days'
import type { GoalStep } from '../../lib/companionApi'
import styles from './ProgramFit.module.css'

const DURATIONS = [10, 15, 20, 30, 45]

export type ProgramStep = {
  title: string
  days: number[]
  minutes?: number
  removed?: boolean
}

export type { GoalStep }

type ProgramFitProps = {
  goal: string
  sphere?: string
  vision?: string
  words?: string
  compact?: boolean
  addPlaceholder?: string
  actions?: ProgramStep[]
  steps?: ProgramStep[]
  onStepsChange?: (steps: ProgramStep[]) => void
  advice?: GoalStep | null
  adviceBusy?: boolean
  adviceLeft?: number
  adviceOffline?: boolean
  onAdvise?: () => void
  onAcceptAdvice?: () => void
  onDismissAdvice?: () => void
  // свой новый шаг без названных дней встаёт на сдвинутый дефолт, не на пн·ср·пт всех программ
  defaultDays?: number[]
  // панель «Изменить» получает и название шага — правка после подтверждения программы
  renameSteps?: boolean
}

function toggleDay(days: number[], day: number): number[] {
  if (days.includes(day)) {
    const next = days.filter((item) => item !== day)
    return next.length === 0 ? days : next
  }
  return [...days, day].sort((a, b) => a - b)
}

export default function ProgramFit({
  goal,
  sphere,
  vision,
  words,
  compact = false,
  addPlaceholder,
  actions = [],
  steps,
  onStepsChange,
  advice = null,
  adviceBusy = false,
  adviceLeft = 0,
  adviceOffline = false,
  onAdvise,
  onAcceptAdvice,
  onDismissAdvice,
  defaultDays,
  renameSteps = false,
}: ProgramFitProps) {
  const [ownSteps, setOwnSteps] = useState<ProgramStep[]>(() => actions)
  const [openIndex, setOpenIndex] = useState<number | null>(null)
  const [confirmIndex, setConfirmIndex] = useState<number | null>(null)
  const [addDraft, setAddDraft] = useState('')
  const controlled = steps !== undefined
  const view = controlled ? steps : ownSteps

  const applySteps = (next: ProgramStep[]) => {
    if (controlled) onStepsChange?.(next)
    else setOwnSteps(next)
  }

  const addStep = () => {
    const raw = cleanEntry(addDraft)
    if (!raw || raw.length > 160) return
    // минуты, написанные в названии, переезжают в поле; неназванное — «без времени», не дефолт-число
    const minutes = minutesInTitle(raw) ?? 0
    // чистим только хвост: середина названия принадлежит человеку
    const title = cleanStepTitle(raw)
    // дни человек не называл — дефолт-пара со сдвигом
    applySteps([...view, { title, days: defaultDays ?? [1, 4], minutes, removed: false }])
    setAddDraft('')
  }

  const updateStep = (index: number, patch: Partial<ProgramStep>) => {
    applySteps(view.map((step, i) => (i === index ? { ...step, ...patch } : step)))
  }

  return (
    <div className={styles.program}>
      {words ? <p className={styles.wordsLine}>Твои слова: „{words}“</p> : null}
      {compact ? null : (
        <div className={words ? `${styles.head} ${styles.headPlain}` : styles.head}>
          {sphere ? <Chip>{sphere}</Chip> : null}
          <span className={styles.goal}>{goal}</span>
        </div>
      )}
      {vision ? <p className={styles.visionLine}>Зачем: {vision}</p> : null}
      <ul className={styles.actions}>
        {view.map((step, index) => {
          const minutes = stepMinutes(step)
          return (
            <li key={index} className={styles.action}>
              <div className={styles.stepHead}>
                <span className={styles.actionTitle}>{step.title}</span>
                {step.removed ? <Chip muted>убрано</Chip> : null}
              </div>
              {step.removed ? null : (
                <>
                  <p className={styles.daysLine}>
                    {daysLabel(step.days)}
                    {step.minutes ? ` · ${step.minutes} мин` : ''}
                  </p>
                  <div className={styles.fit}>
                    <Button
                      variant="secondary"
                      size="sm"
                      aria-expanded={openIndex === index}
                      onClick={() =>
                        setOpenIndex((current) => (current === index ? null : index))
                      }
                    >
                      {openIndex === index ? 'Свернуть' : 'Настроить'}
                    </Button>
                  </div>
                  {openIndex === index ? (
                    <div className={styles.panel}>
                      {renameSteps ? (
                        <div className={styles.panelRow}>
                          <Textarea
                            label="Название шага"
                            hideLabel
                            rows={2}
                            maxLength={160}
                            className={styles.titleField}
                            value={step.title}
                            onChange={(event) => updateStep(index, { title: event.target.value })}
                          />
                        </div>
                      ) : null}
                      {/* минуты — отдельное число, не часть названия. «Без времени» стоит по умолчанию:
                          число, которого человек не называл, не записывается как его решение */}
                      <div className={styles.panelRow}>
                        <span className={styles.panelLabel}>Сколько минут?</span>
                        <div className={styles.panelChips}>
                          <button
                            type="button"
                            className={[styles.chip, minutes === 0 ? styles.chipActive : '']
                              .filter(Boolean)
                              .join(' ')}
                            aria-pressed={minutes === 0}
                            onClick={() => updateStep(index, { minutes: 0 })}
                          >
                            Без времени
                          </button>
                          {DURATIONS.map((value) => (
                            <button
                              key={value}
                              type="button"
                              className={[styles.chip, minutes === value ? styles.chipActive : '']
                                .filter(Boolean)
                                .join(' ')}
                              aria-pressed={minutes === value}
                              onClick={() => updateStep(index, { minutes: value })}
                            >
                              {value}
                            </button>
                          ))}
                        </div>
                      </div>
                      <div className={styles.panelRow}>
                        <span className={styles.panelLabel}>В какие дни?</span>
                        <button
                          type="button"
                          className={styles.allDaysBtn}
                          onClick={() => updateStep(index, { days: [1, 2, 3, 4, 5, 6, 7] })}
                        >
                          На все дни
                        </button>
                        <div className={styles.panelChips}>
                          {WEEK_DAY_LABELS.map((label, dayIndex) => {
                            const day = dayIndex + 1
                            const active = step.days.includes(day)
                            return (
                              <button
                                key={label}
                                type="button"
                                className={[styles.chip, active ? styles.chipActive : '']
                                  .filter(Boolean)
                                  .join(' ')}
                                aria-pressed={active}
                                onClick={() => updateStep(index, { days: toggleDay(step.days, day) })}
                              >
                                {label}
                              </button>
                            )
                          })}
                        </div>
                      </div>
                      {/* удаление — отдельно от чипов, красным контуром: не спутать с минутами и днями */}
                      <div className={styles.removeRow}>
                        <Button variant="secondary" size="sm" className={styles.removeBtn} onClick={() => setConfirmIndex(index)}>
                          Убрать
                        </Button>
                      </div>
                    </div>
                  ) : null}
                </>
              )}
              {confirmIndex === index ? (
                <Modal
                  title="Убрать шаг?"
                  text="Отметки по нему тоже уйдут"
                  confirmLabel="Да, убрать"
                  cancelLabel="Оставить"
                  onConfirm={() => {
                    applySteps(
                      view.map((item, i) => (i === index ? { ...item, removed: true } : item)),
                    )
                    setOpenIndex((current) => (current === index ? null : current))
                    setConfirmIndex(null)
                  }}
                  onCancel={() => setConfirmIndex(null)}
                />
              ) : null}
            </li>
          )
        })}
      </ul>
      <form
        className={styles.addRow}
        onSubmit={(event) => {
          event.preventDefault()
          addStep()
        }}
      >
        <Input
          label="Свой шаг"
          hideLabel
          placeholder={addPlaceholder ?? 'что сделаешь'}
          maxLength={160}
          value={addDraft}
          onChange={(event) => setAddDraft(event.target.value)}
        />
        <Button size="sm" type="submit" disabled={!addDraft.trim()}>
          Добавить шаг
        </Button>
      </form>
      {/* без модели блока советчика нет вовсе: ни кнопки, ни упоминания, что что-то не подключено */}
      {onAdvise && !adviceOffline ? (
        <div className={styles.adviceRow}>
          <Button
            size="sm"
            variant="secondary"
            disabled={adviceBusy || adviceLeft <= 0 || adviceOffline}
            onClick={onAdvise}
          >
            Посоветовать шаг
          </Button>
          {adviceBusy ? (
            <span className={styles.adviceNote}>Секунду, подбираю шаг</span>
          ) : adviceOffline ? (
            <span className={styles.adviceNote}>Модель сейчас не подключена — назови шаг сам</span>
          ) : adviceLeft <= 0 ? (
            <span className={styles.adviceNote}>Подсказки на это знакомство закончились</span>
          ) : null}
        </div>
      ) : null}
      {advice ? (
        <div className={styles.advice}>
          <CompanionDialog>Вот ещё шаг: „{advice.title}“</CompanionDialog>
          <div className={styles.adviceActions}>
            <Button size="sm" onClick={onAcceptAdvice}>
              Взять этот
            </Button>
            <Button size="sm" variant="secondary" disabled={adviceBusy} onClick={onAdvise}>
              Другой вариант
            </Button>
            <button type="button" className={styles.adviceDoor} onClick={onDismissAdvice}>
              Не сейчас
            </button>
          </div>
        </div>
      ) : null}
    </div>
  )
}
