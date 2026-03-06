import { describe, it, expect } from 'vitest'
import {
  Keys,
  isNavigationKey,
  isPrintableKey,
  isModifierKey,
  getNextCellPosition,
} from '../utils/keyboard'

describe('Keyboard Utils', () => {
  describe('Keys', () => {
    it('has correct key values', () => {
      expect(Keys.ARROW_UP).toBe('ArrowUp')
      expect(Keys.ARROW_DOWN).toBe('ArrowDown')
      expect(Keys.ARROW_LEFT).toBe('ArrowLeft')
      expect(Keys.ARROW_RIGHT).toBe('ArrowRight')
      expect(Keys.TAB).toBe('Tab')
      expect(Keys.ENTER).toBe('Enter')
      expect(Keys.ESCAPE).toBe('Escape')
      expect(Keys.SPACE).toBe(' ')
      expect(Keys.HOME).toBe('Home')
      expect(Keys.END).toBe('End')
      expect(Keys.DELETE).toBe('Delete')
      expect(Keys.BACKSPACE).toBe('Backspace')
    })
  })

  describe('isNavigationKey', () => {
    it('returns true for navigation keys', () => {
      expect(isNavigationKey('ArrowUp')).toBe(true)
      expect(isNavigationKey('ArrowDown')).toBe(true)
      expect(isNavigationKey('ArrowLeft')).toBe(true)
      expect(isNavigationKey('ArrowRight')).toBe(true)
      expect(isNavigationKey('Tab')).toBe(true)
      expect(isNavigationKey('Home')).toBe(true)
      expect(isNavigationKey('End')).toBe(true)
    })

    it('returns false for non-navigation keys', () => {
      expect(isNavigationKey('Enter')).toBe(false)
      expect(isNavigationKey('Escape')).toBe(false)
      expect(isNavigationKey('a')).toBe(false)
      expect(isNavigationKey(' ')).toBe(false)
    })
  })

  describe('isPrintableKey', () => {
    it('returns true for single character keys', () => {
      const event = { key: 'a', ctrlKey: false, metaKey: false, altKey: false } as KeyboardEvent
      expect(isPrintableKey(event)).toBe(true)
    })

    it('returns false for modifier combinations', () => {
      expect(isPrintableKey({ key: 'a', ctrlKey: true, metaKey: false, altKey: false } as KeyboardEvent)).toBe(false)
      expect(isPrintableKey({ key: 'a', ctrlKey: false, metaKey: true, altKey: false } as KeyboardEvent)).toBe(false)
      expect(isPrintableKey({ key: 'a', ctrlKey: false, metaKey: false, altKey: true } as KeyboardEvent)).toBe(false)
    })

    it('returns false for special keys', () => {
      expect(isPrintableKey({ key: 'Enter', ctrlKey: false, metaKey: false, altKey: false } as KeyboardEvent)).toBe(false)
      expect(isPrintableKey({ key: 'Shift', ctrlKey: false, metaKey: false, altKey: false } as KeyboardEvent)).toBe(false)
    })
  })

  describe('isModifierKey', () => {
    it('detects Ctrl', () => {
      expect(isModifierKey({ ctrlKey: true, metaKey: false } as KeyboardEvent)).toBe(true)
    })

    it('detects Meta (Cmd)', () => {
      expect(isModifierKey({ ctrlKey: false, metaKey: true } as KeyboardEvent)).toBe(true)
    })

    it('returns false when neither is pressed', () => {
      expect(isModifierKey({ ctrlKey: false, metaKey: false } as KeyboardEvent)).toBe(false)
    })
  })

  describe('getNextCellPosition', () => {
    const totalRows = 10
    const totalCols = 5

    it('moves up', () => {
      const next = getNextCellPosition(5, 2, totalRows, totalCols, 'ArrowUp')
      expect(next).toEqual({ rowIndex: 4, columnIndex: 2 })
    })

    it('moves down', () => {
      const next = getNextCellPosition(5, 2, totalRows, totalCols, 'ArrowDown')
      expect(next).toEqual({ rowIndex: 6, columnIndex: 2 })
    })

    it('moves left', () => {
      const next = getNextCellPosition(5, 2, totalRows, totalCols, 'ArrowLeft')
      expect(next).toEqual({ rowIndex: 5, columnIndex: 1 })
    })

    it('moves right', () => {
      const next = getNextCellPosition(5, 2, totalRows, totalCols, 'ArrowRight')
      expect(next).toEqual({ rowIndex: 5, columnIndex: 3 })
    })

    it('does not go above row 0', () => {
      const next = getNextCellPosition(0, 2, totalRows, totalCols, 'ArrowUp')
      expect(next).toEqual({ rowIndex: 0, columnIndex: 2 })
    })

    it('does not go below last row', () => {
      const next = getNextCellPosition(9, 2, totalRows, totalCols, 'ArrowDown')
      expect(next).toEqual({ rowIndex: 9, columnIndex: 2 })
    })

    it('does not go left of column 0', () => {
      const next = getNextCellPosition(5, 0, totalRows, totalCols, 'ArrowLeft')
      expect(next).toEqual({ rowIndex: 5, columnIndex: 0 })
    })

    it('does not go right of last column', () => {
      const next = getNextCellPosition(5, 4, totalRows, totalCols, 'ArrowRight')
      expect(next).toEqual({ rowIndex: 5, columnIndex: 4 })
    })

    describe('Tab navigation', () => {
      it('moves to next column', () => {
        const next = getNextCellPosition(0, 0, totalRows, totalCols, 'Tab')
        expect(next).toEqual({ rowIndex: 0, columnIndex: 1 })
      })

      it('wraps to next row at end of column', () => {
        const next = getNextCellPosition(0, 4, totalRows, totalCols, 'Tab')
        expect(next).toEqual({ rowIndex: 1, columnIndex: 0 })
      })

      it('Shift+Tab moves to previous column', () => {
        const next = getNextCellPosition(0, 2, totalRows, totalCols, 'Tab', true)
        expect(next).toEqual({ rowIndex: 0, columnIndex: 1 })
      })

      it('Shift+Tab wraps to previous row', () => {
        const next = getNextCellPosition(1, 0, totalRows, totalCols, 'Tab', true)
        expect(next).toEqual({ rowIndex: 0, columnIndex: 4 })
      })

      it('stays at bounds when at first cell with Shift+Tab', () => {
        const next = getNextCellPosition(0, 0, totalRows, totalCols, 'Tab', true)
        expect(next?.rowIndex).toBe(0)
      })
    })

    describe('Ctrl navigation', () => {
      it('Ctrl+Up goes to first row', () => {
        const next = getNextCellPosition(5, 2, totalRows, totalCols, 'ArrowUp', false, true)
        expect(next).toEqual({ rowIndex: 0, columnIndex: 2 })
      })

      it('Ctrl+Down goes to last row', () => {
        const next = getNextCellPosition(5, 2, totalRows, totalCols, 'ArrowDown', false, true)
        expect(next).toEqual({ rowIndex: 9, columnIndex: 2 })
      })

      it('Ctrl+Left goes to first column', () => {
        const next = getNextCellPosition(5, 2, totalRows, totalCols, 'ArrowLeft', false, true)
        expect(next).toEqual({ rowIndex: 5, columnIndex: 0 })
      })

      it('Ctrl+Right goes to last column', () => {
        const next = getNextCellPosition(5, 2, totalRows, totalCols, 'ArrowRight', false, true)
        expect(next).toEqual({ rowIndex: 5, columnIndex: 4 })
      })
    })

    describe('Home/End', () => {
      it('Home goes to first column', () => {
        const next = getNextCellPosition(5, 3, totalRows, totalCols, 'Home')
        expect(next).toEqual({ rowIndex: 5, columnIndex: 0 })
      })

      it('End goes to last column', () => {
        const next = getNextCellPosition(5, 1, totalRows, totalCols, 'End')
        expect(next).toEqual({ rowIndex: 5, columnIndex: 4 })
      })

      it('Ctrl+Home goes to first cell', () => {
        const next = getNextCellPosition(5, 3, totalRows, totalCols, 'Home', false, true)
        expect(next).toEqual({ rowIndex: 0, columnIndex: 0 })
      })

      it('Ctrl+End goes to last cell', () => {
        const next = getNextCellPosition(5, 1, totalRows, totalCols, 'End', false, true)
        expect(next).toEqual({ rowIndex: 9, columnIndex: 4 })
      })
    })

    it('returns null for unknown keys', () => {
      const next = getNextCellPosition(5, 2, totalRows, totalCols, 'a')
      expect(next).toBeNull()
    })
  })
})
