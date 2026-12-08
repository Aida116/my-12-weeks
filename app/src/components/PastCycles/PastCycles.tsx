import { useState } from 'react'
import styles from './PastCycles.module.css'
import { dateLabelRu } from '../../lib/dates'
import { plural } from '../../utils/plural'
import type { CycleArchive } from '../../lib/store'

type PastCyclesProps = {
  archives: CycleArchive[]
}

// «N дней сделано» — дни с хоть одной сделанной отметкой, не идеальные дни
function doneDays(cycle: CycleArchive): number {
  return new Set(
    cycle.marks
      .filter((mark) => mark.mark === 'done' || mark.mark === 'shortened')
      .map((mark) => mark.date),
  ).size
}

function shortLine(text: string, limit: number): string {
  const trimmed = text.trim()
  return trimmed.length <= limit ? trimmed : trimmed.slice(0, limit - 1) + '…'
}

export default function PastCycles({ archives }: PastCyclesProps) {
  const [expanded, setExpanded] = useState<number | null>(null)
  if (archives.length === 0) return null
  return (
    <section className={styles.block}>
      <p className={styles.heading}>Прошлые циклы</p>
      <ul className={styles.list}>
        {archives.map((cycle, index) => {
          const days = doneDays(cycle)
          const period = cycle.cycleStart
            ? `с ${dateLabelRu(cycle.cycleStart)} по ${dateLabelRu(cycle.archivedAt)}`
            : `закрыт ${dateLabelRu(cycle.archivedAt)}`
          const text = cycle.summaryText.trim()
          return (
            <li key={`${cycle.archivedAt}-${index}`} className={styles.row}>
              Цикл {index + 1} · {period} · {days} {plural(days, ['день', 'дня', 'дней'])} сделано
              {text ? (
                <button
                  type="button"
                  className={styles.textDoor}
                  onClick={() => setExpanded(expanded === index ? null : index)}
                >
                  {expanded === index ? text : shortLine(text, 60)}
                </button>
              ) : null}
            </li>
          )
        })}
      </ul>
    </section>
  )
}
