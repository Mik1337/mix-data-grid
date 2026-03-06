import { describe, it, expect } from 'vitest'
import {
  getFilterFn,
  applyFilter,
  filterOperatorLabels,
} from '../filters'

describe('Filters', () => {
  describe('contains', () => {
    it('matches substring', () => {
      expect(applyFilter('hello world', 'contains', 'world')).toBe(true)
      expect(applyFilter('hello world', 'contains', 'xyz')).toBe(false)
    })

    it('is case-insensitive', () => {
      expect(applyFilter('Hello World', 'contains', 'hello')).toBe(true)
    })

    it('handles null', () => {
      expect(applyFilter(null, 'contains', 'test')).toBe(false)
    })
  })

  describe('not_contains', () => {
    it('rejects substring', () => {
      expect(applyFilter('hello world', 'not_contains', 'world')).toBe(false)
      expect(applyFilter('hello world', 'not_contains', 'xyz')).toBe(true)
    })
  })

  describe('equals', () => {
    it('matches exact string', () => {
      expect(applyFilter('hello', 'equals', 'hello')).toBe(true)
      expect(applyFilter('hello', 'equals', 'world')).toBe(false)
    })

    it('is case-insensitive', () => {
      expect(applyFilter('Hello', 'equals', 'hello')).toBe(true)
    })

    it('handles booleans', () => {
      expect(applyFilter(true, 'equals', true)).toBe(true)
      expect(applyFilter(true, 'equals', false)).toBe(false)
    })

    it('handles null', () => {
      expect(applyFilter(null, 'equals', null)).toBe(true)
    })
  })

  describe('not_equals', () => {
    it('rejects exact match', () => {
      expect(applyFilter('hello', 'not_equals', 'hello')).toBe(false)
      expect(applyFilter('hello', 'not_equals', 'world')).toBe(true)
    })

    it('handles null', () => {
      expect(applyFilter(null, 'not_equals', null)).toBe(false)
    })
  })

  describe('starts_with', () => {
    it('matches prefix', () => {
      expect(applyFilter('hello world', 'starts_with', 'hello')).toBe(true)
      expect(applyFilter('hello world', 'starts_with', 'world')).toBe(false)
    })

    it('is case-insensitive', () => {
      expect(applyFilter('Hello', 'starts_with', 'hello')).toBe(true)
    })
  })

  describe('ends_with', () => {
    it('matches suffix', () => {
      expect(applyFilter('hello world', 'ends_with', 'world')).toBe(true)
      expect(applyFilter('hello world', 'ends_with', 'hello')).toBe(false)
    })
  })

  describe('is_empty', () => {
    it('matches null, undefined, empty string', () => {
      expect(applyFilter(null, 'is_empty', null)).toBe(true)
      expect(applyFilter(undefined, 'is_empty', null)).toBe(true)
      expect(applyFilter('', 'is_empty', null)).toBe(true)
    })

    it('matches empty array', () => {
      expect(applyFilter([], 'is_empty', null)).toBe(true)
    })

    it('rejects non-empty values', () => {
      expect(applyFilter('hello', 'is_empty', null)).toBe(false)
      expect(applyFilter(['a'], 'is_empty', null)).toBe(false)
    })
  })

  describe('is_not_empty', () => {
    it('rejects null, undefined, empty string', () => {
      expect(applyFilter(null, 'is_not_empty', null)).toBe(false)
      expect(applyFilter(undefined, 'is_not_empty', null)).toBe(false)
      expect(applyFilter('', 'is_not_empty', null)).toBe(false)
    })

    it('matches non-empty values', () => {
      expect(applyFilter('hello', 'is_not_empty', null)).toBe(true)
      expect(applyFilter(['a'], 'is_not_empty', null)).toBe(true)
    })
  })

  describe('greater_than', () => {
    it('compares numbers', () => {
      expect(applyFilter(10, 'greater_than', 5)).toBe(true)
      expect(applyFilter(5, 'greater_than', 10)).toBe(false)
      expect(applyFilter(5, 'greater_than', 5)).toBe(false)
    })
  })

  describe('less_than', () => {
    it('compares numbers', () => {
      expect(applyFilter(5, 'less_than', 10)).toBe(true)
      expect(applyFilter(10, 'less_than', 5)).toBe(false)
      expect(applyFilter(5, 'less_than', 5)).toBe(false)
    })
  })

  describe('greater_equal', () => {
    it('compares numbers', () => {
      expect(applyFilter(10, 'greater_equal', 5)).toBe(true)
      expect(applyFilter(5, 'greater_equal', 5)).toBe(true)
      expect(applyFilter(4, 'greater_equal', 5)).toBe(false)
    })
  })

  describe('less_equal', () => {
    it('compares numbers', () => {
      expect(applyFilter(5, 'less_equal', 10)).toBe(true)
      expect(applyFilter(5, 'less_equal', 5)).toBe(true)
      expect(applyFilter(6, 'less_equal', 5)).toBe(false)
    })
  })

  describe('between', () => {
    it('checks range', () => {
      expect(applyFilter(5, 'between', [1, 10])).toBe(true)
      expect(applyFilter(1, 'between', [1, 10])).toBe(true)
      expect(applyFilter(10, 'between', [1, 10])).toBe(true)
      expect(applyFilter(0, 'between', [1, 10])).toBe(false)
      expect(applyFilter(11, 'between', [1, 10])).toBe(false)
    })

    it('handles invalid filter value', () => {
      expect(applyFilter(5, 'between', 'not-array')).toBe(false)
      expect(applyFilter(5, 'between', [1])).toBe(false)
    })
  })

  describe('before', () => {
    it('compares dates', () => {
      expect(applyFilter('2024-01-01', 'before', '2024-06-15')).toBe(true)
      expect(applyFilter('2024-06-15', 'before', '2024-01-01')).toBe(false)
    })

    it('handles null', () => {
      expect(applyFilter(null, 'before', '2024-01-01')).toBe(false)
      expect(applyFilter('2024-01-01', 'before', null)).toBe(false)
    })
  })

  describe('after', () => {
    it('compares dates', () => {
      expect(applyFilter('2024-06-15', 'after', '2024-01-01')).toBe(true)
      expect(applyFilter('2024-01-01', 'after', '2024-06-15')).toBe(false)
    })
  })

  describe('is_any_of', () => {
    it('matches against array of values', () => {
      expect(applyFilter('a', 'is_any_of', ['a', 'b', 'c'])).toBe(true)
      expect(applyFilter('d', 'is_any_of', ['a', 'b', 'c'])).toBe(false)
    })

    it('handles array cell values (multi-select)', () => {
      expect(applyFilter(['a', 'b'], 'is_any_of', ['b', 'c'])).toBe(true)
      expect(applyFilter(['a', 'b'], 'is_any_of', ['c', 'd'])).toBe(false)
    })

    it('handles non-array filter value', () => {
      expect(applyFilter('a', 'is_any_of', 'not-array')).toBe(false)
    })
  })

  describe('getFilterFn', () => {
    it('returns a function for each operator', () => {
      const operators = [
        'contains', 'not_contains', 'equals', 'not_equals',
        'starts_with', 'ends_with', 'is_empty', 'is_not_empty',
        'greater_than', 'less_than', 'greater_equal', 'less_equal',
        'between', 'before', 'after', 'is_any_of',
      ] as const

      operators.forEach((op) => {
        expect(typeof getFilterFn(op)).toBe('function')
      })
    })
  })

  describe('filterOperatorLabels', () => {
    it('has labels for all operators', () => {
      expect(filterOperatorLabels.contains).toBe('contains')
      expect(filterOperatorLabels.equals).toBe('is')
      expect(filterOperatorLabels.greater_than).toBe('greater than')
      expect(filterOperatorLabels.is_any_of).toBe('is any of')
    })
  })
})
