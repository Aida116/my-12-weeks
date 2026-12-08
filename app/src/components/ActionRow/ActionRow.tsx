import { useState } from 'react'
import Button from '../ui/Button'
import Chip from '../ui/Chip'
import SphereIcon, { sphereIconKind } from '../ui/SphereIcon'
import Modal from '../Modal/Modal'
import styles from './ActionRow.module.css'

type ActionStatus = 'todo' | 'done' | 'moved'

// «Уменьшить» спрашивает число: минуты человека, не молчаливый дефолт
const SHORTEN_MINUTES = [10, 15, 20, 25, 30]

type ActionRowProps = {
  title: string
  sphere: string
  status?: ActionStatus
  statusLabel?: string
  dropped?: boolean
  // шаг приехал на сегодня сверх расписания (перенесён накануне) — одна тихая пометка
  movedIn?: boolean
  hasMinutes?: boolean
  onMark?: () => void
  onShorten?: (minutes: number) => void
  onMove?: () => void
  onDrop?: () => void
  onUnmark?: () => void
}

export default function ActionRow({
  title,
  sphere,
  status = 'todo',
  statusLabel,
  dropped,
  movedIn = false,
  hasMinutes = false,
  onMark,
  onShorten,
  onMove,
  onDrop,
  onUnmark,
}: ActionRowProps) {
  const [confirmDrop, setConfirmDrop] = useState(false)
  const [shortenOpen, setShortenOpen] = useState(false)
  const [localDropped, setLocalDropped] = useState(false)
  const isDropped = dropped ?? localDropped
  const showMovedNote = movedIn && status === 'todo'
  const sphereKind = sphereIconKind(sphere)

  if (isDropped) {
    return (
      <div className={[styles.row, styles.done].join(' ')}>
        <div className={styles.head}>
          <span className={styles.title}>{title}</span>
          <Chip muted>убрано</Chip>
        </div>
      </div>
    )
  }

  return (
    <div
      className={[styles.row, status === 'todo' ? '' : styles.done]
        .filter(Boolean)
        .join(' ')}
    >
      <div className={styles.head}>
        {status === 'done' ? (
          <svg className={styles.check} viewBox="0 0 24 24" aria-hidden="true" focusable="false">
            <path
              d="M5 13l4 4 10-10"
              fill="none"
              stroke="var(--color-success)"
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        ) : null}
        <span className={styles.title}>{title}</span>
        <Chip>
          {sphereKind ? <SphereIcon kind={sphereKind} /> : null}
          {sphere}
        </Chip>
        {status !== 'todo' && statusLabel ? <Chip muted>{statusLabel}</Chip> : null}
      </div>
      {status === 'done' ? (
        <div className={styles.actions}>
          <Button variant="secondary" size="sm" onClick={onUnmark}>
            Снять
          </Button>
        </div>
      ) : null}
      {/* перенесённый сразу видно: серый, без действий дня, вернуть — одним нажатием */}
      {status === 'moved' ? (
        <div className={styles.actions}>
          <Button variant="secondary" size="sm" onClick={onUnmark}>
            Вернуть
          </Button>
        </div>
      ) : null}
      {status === 'todo' ? (
        <>
          <div className={styles.actions}>
            <Button size="sm" onClick={onMark}>
              Отметить
            </Button>
          </div>
          <div className={styles.fate}>
            <span className={styles.fateLabel}>Что сделать с шагом?</span>
            <div className={styles.fateButtons}>
              {hasMinutes ? (
                <Button variant="secondary" size="sm" onClick={() => setShortenOpen(true)}>
                  Уменьшить
                </Button>
              ) : null}
              <Button variant="secondary" size="sm" onClick={onMove}>
                Перенести
              </Button>
              <Button variant="secondary" size="sm" onClick={() => setConfirmDrop(true)}>
                Отказаться
              </Button>
            </div>
            {hasMinutes ? (
              <p className={styles.fateHelp}>
                Уменьшить — короткая версия сегодня · Перенести — на завтра, без штрафов ·
                Отказаться — честно убрать, не провал
              </p>
            ) : (
              <p className={styles.fateHelp}>
                Перенести — на завтра, без штрафов · Отказаться — честно убрать, не провал
              </p>
            )}
            {shortenOpen ? (
              <div className={styles.shortenPanel}>
                <span className={styles.shortenLabel}>Сколько сегодня получилось?</span>
                <div className={styles.shortenChips}>
                  {SHORTEN_MINUTES.map((minutes) => (
                    <button
                      key={minutes}
                      type="button"
                      className={styles.shortenChip}
                      onClick={() => {
                        setShortenOpen(false)
                        onShorten?.(minutes)
                      }}
                    >
                      {minutes} мин
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  className={styles.shortenCancel}
                  onClick={() => setShortenOpen(false)}
                >
                  Отмена
                </button>
              </div>
            ) : null}
            {showMovedNote ? (
              <p className={styles.fateNote}>Переехал с вчера — сегодня сверх расписания</p>
            ) : null}
          </div>
        </>
      ) : null}
      {confirmDrop ? (
        <Modal
          title="Убрать шаг из недели?"
          text="Честно и без красного следа — это не провал. План подстроится под оставшиеся дни"
          confirmLabel="Да, убрать"
          cancelLabel="Оставить"
          onConfirm={() => {
            setLocalDropped(true)
            setConfirmDrop(false)
            onDrop?.()
          }}
          onCancel={() => setConfirmDrop(false)}
        />
      ) : null}
    </div>
  )
}
