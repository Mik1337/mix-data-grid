import { describe, it, expect, vi } from 'vitest'
import {
  formatCellForClipboard,
  parseClipboardData,
} from '../utils/clipboard'

describe('Clipboard Utils', () => {
  describe('formatCellForClipboard', () => {
    it('formats null/undefined to empty string', () => {
      expect(formatCellForClipboard(null)).toBe('')
      expect(formatCellForClipboard(undefined)).toBe('')
    })

    it('formats strings', () => {
      expect(formatCellForClipboard('hello')).toBe('hello')
    })

    it('formats numbers', () => {
      expect(formatCellForClipboard(42)).toBe('42')
    })

    it('formats booleans', () => {
      expect(formatCellForClipboard(true)).toBe('true')
      expect(formatCellForClipboard(false)).toBe('false')
    })

    it('formats arrays', () => {
      expect(formatCellForClipboard(['a', 'b', 'c'])).toBe('a, b, c')
    })
  })

  describe('parseClipboardData', () => {
    it('parses single cell', () => {
      expect(parseClipboardData('hello')).toEqual([['hello']])
    })

    it('parses tab-separated values', () => {
      expect(parseClipboardData('a\tb\tc')).toEqual([['a', 'b', 'c']])
    })

    it('parses multi-row data', () => {
      expect(parseClipboardData('a\tb\nc\td')).toEqual([
        ['a', 'b'],
        ['c', 'd'],
      ])
    })
  })
})
