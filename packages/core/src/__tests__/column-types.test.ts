import { describe, it, expect } from 'vitest'
import {
  getColumnType,
  registerColumnType,
  getColumnTypeRegistry,
  type ColumnTypeDefinition,
} from '../column-types'

describe('Column Types', () => {
  describe('getColumnType', () => {
    it('returns text type for "text"', () => {
      const type = getColumnType('text')
      expect(type.type).toBe('text')
    })

    it('returns number type for "number"', () => {
      const type = getColumnType('number')
      expect(type.type).toBe('number')
    })

    it('returns text type as fallback for unknown types', () => {
      const type = getColumnType('unknown-type')
      expect(type.type).toBe('text')
    })

    it('returns all built-in types', () => {
      const types = ['text', 'number', 'checkbox', 'select', 'multi-select', 'date', 'url', 'email', 'attachment']
      types.forEach((t) => {
        const colType = getColumnType(t)
        expect(colType.type).toBe(t)
      })
    })
  })

  describe('Text type', () => {
    const textType = getColumnType('text')

    it('compares strings correctly', () => {
      expect(textType.compare('apple', 'banana')).toBeLessThan(0)
      expect(textType.compare('banana', 'apple')).toBeGreaterThan(0)
      expect(textType.compare('apple', 'apple')).toBe(0)
    })

    it('handles null values in comparison', () => {
      expect(textType.compare(null, 'hello')).toBeLessThan(0)
      expect(textType.compare('hello', null)).toBeGreaterThan(0)
    })

    it('formats values correctly', () => {
      expect(textType.formatValue('hello')).toBe('hello')
      expect(textType.formatValue(null)).toBe('')
      expect(textType.formatValue(undefined)).toBe('')
    })

    it('parses values correctly', () => {
      expect(textType.parseValue('hello')).toBe('hello')
    })

    it('validates values correctly', () => {
      expect(textType.validate('anything')).toBeNull()
      expect(textType.validate('')).toBeNull()
    })

    it('has correct default value', () => {
      expect(textType.defaultValue).toBe('')
    })

    it('has correct filter operators', () => {
      expect(textType.filterOperators).toContain('contains')
      expect(textType.filterOperators).toContain('equals')
      expect(textType.filterOperators).toContain('starts_with')
      expect(textType.filterOperators).toContain('is_empty')
    })
  })

  describe('Number type', () => {
    const numberType = getColumnType('number')

    it('compares numbers correctly', () => {
      expect(numberType.compare(1, 2)).toBeLessThan(0)
      expect(numberType.compare(2, 1)).toBeGreaterThan(0)
      expect(numberType.compare(5, 5)).toBe(0)
    })

    it('handles null values', () => {
      expect(numberType.compare(null, 5)).toBeLessThan(0)
    })

    it('formats values correctly', () => {
      expect(numberType.formatValue(42)).toBe('42')
      expect(numberType.formatValue(0)).toBe('0')
      expect(numberType.formatValue(null)).toBe('')
      expect(numberType.formatValue('')).toBe('')
    })

    it('parses values correctly', () => {
      expect(numberType.parseValue('42')).toBe(42)
      expect(numberType.parseValue('')).toBeNull()
      expect(numberType.parseValue('abc')).toBeNull()
    })

    it('validates values correctly', () => {
      expect(numberType.validate(42)).toBeNull()
      expect(numberType.validate(null)).toBeNull()
      expect(numberType.validate('')).toBeNull()
      expect(numberType.validate('abc')).toBe('Invalid number')
    })

    it('has correct filter operators', () => {
      expect(numberType.filterOperators).toContain('greater_than')
      expect(numberType.filterOperators).toContain('less_than')
      expect(numberType.filterOperators).toContain('between')
    })
  })

  describe('Checkbox type', () => {
    const checkboxType = getColumnType('checkbox')

    it('compares booleans correctly', () => {
      expect(checkboxType.compare(true, true)).toBe(0)
      expect(checkboxType.compare(false, false)).toBe(0)
      expect(checkboxType.compare(true, false)).toBeLessThan(0)
    })

    it('formats values correctly', () => {
      expect(checkboxType.formatValue(true)).toBe('true')
      expect(checkboxType.formatValue(false)).toBe('false')
    })

    it('parses values correctly', () => {
      expect(checkboxType.parseValue('true')).toBe(true)
      expect(checkboxType.parseValue('1')).toBe(true)
      expect(checkboxType.parseValue('false')).toBe(false)
      expect(checkboxType.parseValue('0')).toBe(false)
    })

    it('has default value of false', () => {
      expect(checkboxType.defaultValue).toBe(false)
    })
  })

  describe('Select type', () => {
    const selectType = getColumnType('select')

    it('compares strings', () => {
      expect(selectType.compare('a', 'b')).toBeLessThan(0)
    })

    it('formats values', () => {
      expect(selectType.formatValue('option1')).toBe('option1')
      expect(selectType.formatValue(null)).toBe('')
    })

    it('has correct filter operators', () => {
      expect(selectType.filterOperators).toContain('is_any_of')
    })
  })

  describe('Multi-select type', () => {
    const multiSelectType = getColumnType('multi-select')

    it('formats array values', () => {
      expect(multiSelectType.formatValue(['a', 'b', 'c'])).toBe('a, b, c')
      expect(multiSelectType.formatValue([])).toBe('')
    })

    it('parses comma-separated values', () => {
      expect(multiSelectType.parseValue('a, b, c')).toEqual(['a', 'b', 'c'])
      expect(multiSelectType.parseValue('')).toEqual([])
    })

    it('has default value of empty array', () => {
      expect(multiSelectType.defaultValue).toEqual([])
    })
  })

  describe('Date type', () => {
    const dateType = getColumnType('date')

    it('compares dates correctly', () => {
      expect(dateType.compare('2024-01-01', '2024-06-15')).toBeLessThan(0)
      expect(dateType.compare('2024-06-15', '2024-01-01')).toBeGreaterThan(0)
    })

    it('handles null dates in comparison', () => {
      expect(dateType.compare(null, '2024-01-01')).toBeLessThan(0)
    })

    it('formats dates', () => {
      const result = dateType.formatValue('2024-01-15T00:00:00.000Z')
      expect(result).toBeTruthy()
      expect(result).not.toBe('')
    })

    it('validates dates', () => {
      expect(dateType.validate('2024-01-15')).toBeNull()
      expect(dateType.validate('not-a-date')).toBe('Invalid date')
      expect(dateType.validate(null)).toBeNull()
    })

    it('has correct filter operators', () => {
      expect(dateType.filterOperators).toContain('before')
      expect(dateType.filterOperators).toContain('after')
    })
  })

  describe('URL type', () => {
    const urlType = getColumnType('url')

    it('validates URLs', () => {
      expect(urlType.validate('https://example.com')).toBeNull()
      expect(urlType.validate('not-a-url')).toBe('Invalid URL')
      expect(urlType.validate(null)).toBeNull()
      expect(urlType.validate('')).toBeNull()
    })
  })

  describe('Email type', () => {
    const emailType = getColumnType('email')

    it('validates emails', () => {
      expect(emailType.validate('user@example.com')).toBeNull()
      expect(emailType.validate('not-an-email')).toBe('Invalid email')
      expect(emailType.validate(null)).toBeNull()
      expect(emailType.validate('')).toBeNull()
    })
  })

  describe('Attachment type', () => {
    const attachmentType = getColumnType('attachment')

    it('formats file arrays', () => {
      expect(attachmentType.formatValue([{ name: 'file.pdf' }, { name: 'doc.txt' }])).toBe('file.pdf, doc.txt')
      expect(attachmentType.formatValue([])).toBe('')
      expect(attachmentType.formatValue(null)).toBe('')
    })

    it('has default value of empty array', () => {
      expect(attachmentType.defaultValue).toEqual([])
    })

    it('has minimal filter operators', () => {
      expect(attachmentType.filterOperators).toEqual(['is_empty', 'is_not_empty'])
    })
  })

  describe('registerColumnType', () => {
    it('registers a custom column type', () => {
      const customType: ColumnTypeDefinition = {
        type: 'custom',
        compare: (a, b) => 0,
        filterOperators: ['equals'],
        formatValue: (v) => `custom:${v}`,
        parseValue: (v) => v,
        validate: () => null,
        defaultValue: 'default',
      }

      registerColumnType('custom', customType)
      const retrieved = getColumnType('custom')
      expect(retrieved.type).toBe('custom')
      expect(retrieved.formatValue('test')).toBe('custom:test')
    })
  })

  describe('getColumnTypeRegistry', () => {
    it('returns all registered column types', () => {
      const registry = getColumnTypeRegistry()
      expect(Object.keys(registry)).toContain('text')
      expect(Object.keys(registry)).toContain('number')
      expect(Object.keys(registry)).toContain('checkbox')
    })

    it('returns a copy (not the original)', () => {
      const registry = getColumnTypeRegistry()
      registry['text'] = null as any
      const fresh = getColumnTypeRegistry()
      expect(fresh['text']).not.toBeNull()
    })
  })
})
