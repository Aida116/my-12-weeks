import { useState } from 'react'
import Button from '../ui/Button'
import Chip from '../ui/Chip'
import CompanionDialog from '../CompanionDialog/CompanionDialog'
import Input from '../ui/Input'
import SphereIcon, { type SphereIconKind } from '../ui/SphereIcon'
import styles from './GoalPicker.module.css'

type Sphere = { id: SphereIconKind; title: string; description: string; examples: string }

const SPHERES: Sphere[] = [
  {
    id: 'health',
    title: 'Здоровье и энергия',
    description: 'Сон, тело, привычки — фундамент, на котором стоит всё остальное',
    examples: 'перестать есть на бегу, делать зарядку без силы воли',
  },
  {
    id: 'growth',
    title: 'Личное развитие',
    description: 'Навыки, знания, творчество — то, что растит тебя как человека',
    examples: 'дочитать начатую книгу, разобрать курс по заметкам',
  },
  {
    id: 'career',
    title: 'Карьера и реализация',
    description: 'Работа, рост, своё дело — половина жизни, и она может нравиться',
    examples: 'обновить резюме, собрать портфолио',
  },
  {
    id: 'finance',
    title: 'Финансы',
    description: 'Деньги под контролем: учёт, накопления, спокойствие',
    examples: 'записывать траты, откладывать понемногу с каждой выплаты',
  },
  {
    id: 'relations',
    title: 'Отношения',
    description: 'Близкие и важные люди: время вместе, разговоры, тепло',
    examples: 'ужин без телефонов, звонить родным раз в неделю',
  },
  {
    id: 'life',
    title: 'Качество жизни',
    description: 'Дом, быт, «для себя» — жизнь, в которой хочется быть',
    examples: 'разобрать один шкаф, вечер для себя без сериалов',
  },
]

export type SelectedGoal = { title: string; sphere: string; hasSteps?: boolean }

const OWN_SPHERE = 'Своя цель'

type GoalPickerProps = {
  caption?: string
  canAdd?: boolean
  goals?: SelectedGoal[]
  onAddGoal?: (goal: SelectedGoal) => void
  onDoubt?: () => void
  onOwnDraftChange?: (value: string) => void
}

export default function GoalPicker({
  caption,
  canAdd = true,
  goals = [],
  onAddGoal,
  onDoubt,
  onOwnDraftChange,
}: GoalPickerProps) {
  const [openId, setOpenId] = useState<SphereIconKind | null>(null)
  const [draft, setDraft] = useState('')
  const [ownDraft, setOwnDraft] = useState('')
  // цели из нижнего поля живут со сферой «Своя цель» — показываем их рядом с полем,
  // иначе на экране не видно, что они сохранены
  const ownGoals = goals.filter((goal) => goal.sphere === OWN_SPHERE)

  const toggleSphere = (id: SphereIconKind) => {
    setOpenId(openId === id ? null : id)
    setDraft('')
  }

  const submitSphere = (sphere: Sphere) => {
    const title = draft.trim()
    if (!title || !onAddGoal) return
    onAddGoal({ title, sphere: sphere.title })
    setDraft('')
    setOpenId(null)
  }

  const submitOwn = () => {
    const title = ownDraft.trim()
    if (!title || !onAddGoal) return
    onAddGoal({ title, sphere: OWN_SPHERE })
    setOwnDraft('')
    onOwnDraftChange?.('')
  }

  const changeOwnDraft = (value: string) => {
    setOwnDraft(value)
    onOwnDraftChange?.(value)
  }

  return (
    <div className={styles.picker}>
      {caption ? <p className={styles.caption}>{caption}</p> : null}
      <ul className={styles.list}>
        {SPHERES.map((sphere) => {
          const sphereGoals = goals.filter((goal) => goal.sphere === sphere.title)
          const open = openId === sphere.id
          return (
            <li key={sphere.id} className={styles.sphere}>
              <button
                type="button"
                className={styles.sphereHead}
                aria-expanded={open}
                onClick={() => toggleSphere(sphere.id)}
              >
                <span className={styles.iconBadge}>
                  <SphereIcon kind={sphere.id} />
                </span>
                <span className={styles.sphereText}>
                  <span className={styles.sphereTitle}>{sphere.title}</span>
                  <span className={styles.sphereDescription}>{sphere.description}</span>
                </span>
                <svg
                  className={open ? `${styles.chevron} ${styles.chevronOpen}` : styles.chevron}
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                  focusable="false"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M6 9l6 6 6-6" />
                </svg>
              </button>
              {sphereGoals.length > 0 ? (
                <div className={styles.sphereGoals}>
                  {sphereGoals.map((goal, index) => (
                    <span key={`${goal.title}-${index}`} className={styles.goalChip}>
                      <Chip>{goal.title}</Chip>
                      {goal.hasSteps === false ? (
                        <span className={styles.stepTag}>без шагов</span>
                      ) : null}
                    </span>
                  ))}
                </div>
              ) : null}
              {open ? (
                <div className={styles.ask}>
                  <CompanionDialog>
                    Например: {sphere.examples}. Как это звучит твоими словами?
                  </CompanionDialog>
                  <form
                    className={styles.askForm}
                    onSubmit={(event) => {
                      event.preventDefault()
                      submitSphere(sphere)
                    }}
                  >
                    <Input
                      label={sphere.title}
                      hideLabel
                      placeholder="Своими словами"
                      value={draft}
                      onChange={(event) => setDraft(event.target.value)}
                    />
                    <Button size="sm" type="submit" disabled={!canAdd}>
                      Ответить
                    </Button>
                  </form>
                </div>
              ) : null}
            </li>
          )
        })}
      </ul>
      <form
        className={styles.ownGoal}
        onSubmit={(event) => {
          event.preventDefault()
          submitOwn()
        }}
      >
        <Input
          label="Своя цель"
          placeholder="Своими словами"
          value={ownDraft}
          onChange={(event) => changeOwnDraft(event.target.value)}
        />
        <Button size="sm" type="submit" disabled={!ownDraft.trim()}>
          Ответить
        </Button>
      </form>
      {ownGoals.length > 0 ? (
        <div className={styles.sphereGoals}>
          {ownGoals.map((goal, index) => (
            <span key={`${goal.title}-${index}`} className={styles.goalChip}>
              <Chip>{goal.title}</Chip>
              {goal.hasSteps === false ? <span className={styles.stepTag}>без шагов</span> : null}
            </span>
          ))}
        </div>
      ) : null}
      {onDoubt ? (
        <div className={styles.doubt}>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => {
              setOpenId(null)
              onDoubt()
            }}
          >
            Не знаю, что выбрать
          </Button>
        </div>
      ) : null}
    </div>
  )
}
