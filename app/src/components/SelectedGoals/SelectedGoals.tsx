import Chip from '../ui/Chip'
import SphereIcon, { sphereIconKind } from '../ui/SphereIcon'
import styles from './SelectedGoals.module.css'

type Goal = { title: string; sphere: string }

type SelectedGoalsProps = {
  goals: Goal[]
}

export default function SelectedGoals({ goals }: SelectedGoalsProps) {
  return (
    <ul className={styles.list}>
      {goals.map((goal) => {
        const kind = sphereIconKind(goal.sphere)
        return (
          <li key={goal.title} className={styles.goal}>
            <Chip>
              {kind ? <SphereIcon kind={kind} /> : null}
              {goal.sphere}
            </Chip>
            <span className={styles.title}>{goal.title}</span>
          </li>
        )
      })}
    </ul>
  )
}
