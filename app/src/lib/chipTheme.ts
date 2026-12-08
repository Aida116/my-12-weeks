// тема, выбранная плашкой на Целях: живёт до перехода на Знакомство в рамках SPA
type ChipTheme = { title: string; sphere: string }

let chipTheme: ChipTheme | null = null

export function setChipTheme(theme: ChipTheme): void {
  chipTheme = theme
}

export function readChipTheme(): ChipTheme | null {
  return chipTheme
}
