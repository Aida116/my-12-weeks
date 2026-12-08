export const ENTRY_TEXT_KEY = 'my12weeks-entry-text'

export function readEntryText(): string {
  try {
    return (window.localStorage.getItem(ENTRY_TEXT_KEY) ?? '').trim()
  } catch {
    return ''
  }
}

export function writeEntryText(text: string): void {
  try {
    window.localStorage.setItem(ENTRY_TEXT_KEY, text)
  } catch {
    // хранилище недоступно — возврат на «Знакомстве» просто не сработает
  }
}
