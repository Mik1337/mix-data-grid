/** Keyboard key constants */
export const Keys = {
  ARROW_UP: 'ArrowUp',
  ARROW_DOWN: 'ArrowDown',
  ARROW_LEFT: 'ArrowLeft',
  ARROW_RIGHT: 'ArrowRight',
  TAB: 'Tab',
  ENTER: 'Enter',
  ESCAPE: 'Escape',
  SPACE: ' ',
  HOME: 'Home',
  END: 'End',
  DELETE: 'Delete',
  BACKSPACE: 'Backspace',
} as const

export type KeyName = (typeof Keys)[keyof typeof Keys]

/** Check if a keyboard event should trigger navigation */
const NAVIGATION_KEYS: ReadonlySet<string> = new Set([
  Keys.ARROW_UP,
  Keys.ARROW_DOWN,
  Keys.ARROW_LEFT,
  Keys.ARROW_RIGHT,
  Keys.TAB,
  Keys.HOME,
  Keys.END,
])

export function isNavigationKey(key: string): boolean {
  return NAVIGATION_KEYS.has(key)
}

/** Check if the key is a printable character (triggers edit mode) */
export function isPrintableKey(e: KeyboardEvent): boolean {
  if (e.ctrlKey || e.metaKey || e.altKey) return false
  return e.key.length === 1
}

/** Check if Ctrl (or Cmd on Mac) is pressed */
export function isModifierKey(e: KeyboardEvent | React.KeyboardEvent): boolean {
  return e.ctrlKey || e.metaKey
}

/** Navigate to the next cell based on key and grid dimensions */
export function getNextCellPosition(
  currentRow: number,
  currentCol: number,
  totalRows: number,
  totalCols: number,
  key: string,
  shiftKey: boolean = false,
  ctrlKey: boolean = false,
): { rowIndex: number; columnIndex: number } | null {
  let nextRow = currentRow
  let nextCol = currentCol

  switch (key) {
    case Keys.ARROW_UP:
      nextRow = ctrlKey ? 0 : Math.max(0, currentRow - 1)
      break
    case Keys.ARROW_DOWN:
      nextRow = ctrlKey ? totalRows - 1 : Math.min(totalRows - 1, currentRow + 1)
      break
    case Keys.ARROW_LEFT:
      nextCol = ctrlKey ? 0 : Math.max(0, currentCol - 1)
      break
    case Keys.ARROW_RIGHT:
      nextCol = ctrlKey ? totalCols - 1 : Math.min(totalCols - 1, currentCol + 1)
      break
    case Keys.TAB:
      if (shiftKey) {
        nextCol = currentCol - 1
        if (nextCol < 0) {
          nextCol = totalCols - 1
          nextRow = currentRow - 1
        }
      } else {
        nextCol = currentCol + 1
        if (nextCol >= totalCols) {
          nextCol = 0
          nextRow = currentRow + 1
        }
      }
      // Wrap around bounds
      if (nextRow < 0) nextRow = 0
      if (nextRow >= totalRows) nextRow = totalRows - 1
      break
    case Keys.HOME:
      if (ctrlKey) {
        nextRow = 0
        nextCol = 0
      } else {
        nextCol = 0
      }
      break
    case Keys.END:
      if (ctrlKey) {
        nextRow = totalRows - 1
        nextCol = totalCols - 1
      } else {
        nextCol = totalCols - 1
      }
      break
    default:
      return null
  }

  return { rowIndex: nextRow, columnIndex: nextCol }
}
