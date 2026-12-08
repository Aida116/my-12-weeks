// похожая цель — мягкая проверка, не запрет: «Прогуляться» и «Прогуляться вместе»
// могут быть разными, поэтому выбор всегда за человеком
const STOP_WORDS = new Set([
  'больше',
  'меньше',
  'стать',
  'стала',
  'хочу',
  'буду',
  'делать',
  'время',
  'каждый',
  'день',
  'дня',
  'свой',
  'своё',
  'себе',
  'есть',
])

function words(text: string): string[] {
  return (
    text
      .toLowerCase()
      .match(/\p{L}+/gu)
      ?.filter((word) => word.length >= 4 && !STOP_WORDS.has(word)) ?? []
  )
}

export function findSimilarGoal(
  title: string,
  goals: { id: string; title: string }[],
): { id: string; title: string } | null {
  const own = words(title)
  if (own.length === 0) return null
  const lower = title.toLowerCase()
  for (const goal of goals) {
    const other = goal.title.toLowerCase()
    if (other.includes(lower) || lower.includes(other)) return { id: goal.id, title: goal.title }
    if (own.some((word) => words(goal.title).includes(word))) {
      return { id: goal.id, title: goal.title }
    }
  }
  return null
}
