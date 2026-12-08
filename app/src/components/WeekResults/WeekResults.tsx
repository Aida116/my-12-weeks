import { useEffect, useState } from 'react'
import styles from './WeekResults.module.css'

type WeekResultsRow = { goal: string; steps: string }

type WeekResultsProps = {
  rows: WeekResultsRow[]
  label?: string
  notes?: string[]
  onNotesChange?: (notes: string[]) => void
}

const UNDO_MS = 10000

export default function WeekResults({
  rows,
  label = 'На этой неделе',
  notes: initialNotes,
  onNotesChange,
}: WeekResultsProps) {
  const [notes, setNotes] = useState<string[]>(initialNotes ?? [])
  const [editingIndex, setEditingIndex] = useState<number | null>(null)
  const [adding, setAdding] = useState(false)
  const [draft, setDraft] = useState('')
  const [removed, setRemoved] = useState<{ text: string; index: number } | null>(null)

  const commit = (next: string[]) => {
    setNotes(next)
    onNotesChange?.(next)
  }

  useEffect(() => {
    if (!removed) return
    const timer = window.setTimeout(() => setRemoved(null), UNDO_MS)
    return () => window.clearTimeout(timer)
  }, [removed])

  const startEdit = (index: number) => {
    setEditingIndex(index)
    setDraft(notes[index] ?? '')
  }

  const removeNote = (index: number) => {
    setRemoved({ text: notes[index] ?? '', index })
    commit(notes.filter((_, i) => i !== index))
  }

  const saveEdit = (index: number) => {
    const value = draft.trim()
    setEditingIndex(null)
    if (!value) {
      removeNote(index)
      return
    }
    commit(notes.map((item, i) => (i === index ? value : item)))
  }

  const restoreNote = () => {
    if (!removed) return
    const next = [...notes]
    next.splice(Math.min(removed.index, next.length), 0, removed.text)
    commit(next)
    setRemoved(null)
  }

  const saveNew = () => {
    const value = draft.trim()
    setAdding(false)
    if (value) commit([...notes, value])
  }

  return (
    <div className={styles.results}>
      <span className={styles.label}>{label}:</span>
      <div className={styles.chips}>
        {rows.map((row, index) => (
          <span key={`${row.goal}-${index}`} className={styles.chip}>
            {row.goal} — {row.steps}
          </span>
        ))}
      </div>
      {notes.length > 0 || adding || removed ? (
        <div className={styles.notes}>
          <span className={styles.notesLabel}>Плюс то, что изменилось:</span>
          <div className={styles.noteChips}>
            {notes.map((note, index) =>
              editingIndex === index ? (
                <input
                  key={`edit-${index}`}
                  className={styles.noteInput}
                  value={draft}
                  autoFocus
                  aria-label="Поправить заметку"
                  onFocus={(event) => event.target.select()}
                  onChange={(event) => setDraft(event.target.value)}
                  onKeyDown={(event) => {
                    if (event.key === 'Enter') saveEdit(index)
                    if (event.key === 'Escape') setEditingIndex(null)
                  }}
                  onBlur={() => saveEdit(index)}
                />
              ) : (
                <button
                  key={`note-${index}`}
                  type="button"
                  className={styles.noteChip}
                  onClick={() => startEdit(index)}
                >
                  {note}
                  <svg
                    className={styles.noteEdit}
                    viewBox="0 0 24 24"
                    aria-hidden="true"
                    focusable="false"
                    fill="none"
                    stroke="var(--color-text-secondary)"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25z" />
                    <path d="M20.71 7.04c.39-.39.39-1.02 0-1.41l-2.34-2.34a.9959.9959 0 0 0-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z" />
                  </svg>
                </button>
              ),
            )}
            {adding ? (
              <input
                className={styles.noteInput}
                value={draft}
                autoFocus
                placeholder="Например: просыпаться стало легче"
                aria-label="Новая заметка"
                onChange={(event) => setDraft(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === 'Enter') saveNew()
                  if (event.key === 'Escape') setAdding(false)
                }}
                onBlur={() => saveNew()}
              />
            ) : (
              <button
                type="button"
                className={styles.noteAdd}
                aria-label="Добавить заметку"
                onClick={() => {
                  setAdding(true)
                  setDraft('')
                }}
              >
                +
              </button>
            )}
          </div>
          {removed ? (
            <p className={styles.undo}>
              убрано ·{' '}
              <button type="button" className={styles.undoButton} onClick={restoreNote}>
                вернуть
              </button>
            </p>
          ) : null}
        </div>
      ) : (
        <button
          type="button"
          className={styles.addEntry}
          onClick={() => {
            setAdding(true)
            setDraft('')
          }}
        >
          добавить, что изменилось
        </button>
      )}
    </div>
  )
}
