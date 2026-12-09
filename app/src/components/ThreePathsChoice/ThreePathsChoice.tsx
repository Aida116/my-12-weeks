import Button from '../ui/Button'
import styles from './ThreePathsChoice.module.css'

type Path = { title: string; caption: string }

const DEFAULT_PATHS: [Path, Path, Path] = [
  { title: 'Продолжить цикл', caption: 'Пропущенное не переносится, путь тот же' },
  { title: 'Начать заново', caption: 'Новый цикл, опыт прежнего при тебе' },
  { title: 'Взять паузу', caption: 'Приложение подождёт. Отдых — тоже часть пути' },
]

type ThreePathsChoiceProps = {
  paths?: [Path, Path, Path]
  onChoose?: (pathIndex: number) => void
}

export default function ThreePathsChoice({ paths = DEFAULT_PATHS, onChoose }: ThreePathsChoiceProps) {
  return (
    <ul className={styles.paths}>
      {paths.map((path, index) => (
        <li key={path.title} className={styles.path}>
          <Button variant={index === 0 ? 'primary' : 'secondary'} onClick={() => onChoose?.(index)}>
            {path.title}
          </Button>
          <span className={styles.caption}>{path.caption}</span>
        </li>
      ))}
    </ul>
  )
}
