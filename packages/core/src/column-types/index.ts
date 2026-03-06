import type { FilterOperator } from '../types'

export interface ColumnTypeDefinition {
  type: string
  /** Sort comparator */
  compare: (a: unknown, b: unknown) => number
  /** Available filter operators for this type */
  filterOperators: FilterOperator[]
  /** Format value for display */
  formatValue: (value: unknown) => string
  /** Parse input string to typed value */
  parseValue: (input: string) => unknown
  /** Validate a value */
  validate: (value: unknown) => string | null
  /** Default value for new cells */
  defaultValue: unknown
}

const textType: ColumnTypeDefinition = {
  type: 'text',
  compare: (a, b) => String(a ?? '').localeCompare(String(b ?? '')),
  filterOperators: ['contains', 'not_contains', 'equals', 'not_equals', 'starts_with', 'ends_with', 'is_empty', 'is_not_empty'],
  formatValue: (value) => String(value ?? ''),
  parseValue: (input) => input,
  validate: () => null,
  defaultValue: '',
}

const numberType: ColumnTypeDefinition = {
  type: 'number',
  compare: (a, b) => (Number(a) || 0) - (Number(b) || 0),
  filterOperators: ['equals', 'not_equals', 'greater_than', 'less_than', 'greater_equal', 'less_equal', 'between', 'is_empty', 'is_not_empty'],
  formatValue: (value) => {
    if (value == null || value === '') return ''
    return String(value)
  },
  parseValue: (input) => {
    if (input === '') return null
    const num = Number(input)
    return isNaN(num) ? null : num
  },
  validate: (value) => {
    if (value == null || value === '') return null
    if (typeof value === 'number' && isNaN(value)) return 'Invalid number'
    if (typeof value === 'string' && isNaN(Number(value))) return 'Invalid number'
    return null
  },
  defaultValue: null,
}

const checkboxType: ColumnTypeDefinition = {
  type: 'checkbox',
  compare: (a, b) => (a === b ? 0 : a ? -1 : 1),
  filterOperators: ['equals'],
  formatValue: (value) => (value ? 'true' : 'false'),
  parseValue: (input) => input === 'true' || input === '1',
  validate: () => null,
  defaultValue: false,
}

const selectType: ColumnTypeDefinition = {
  type: 'select',
  compare: (a, b) => String(a ?? '').localeCompare(String(b ?? '')),
  filterOperators: ['equals', 'not_equals', 'is_any_of', 'is_empty', 'is_not_empty'],
  formatValue: (value) => String(value ?? ''),
  parseValue: (input) => input,
  validate: () => null,
  defaultValue: '',
}

const multiSelectType: ColumnTypeDefinition = {
  type: 'multi-select',
  compare: (a, b) => {
    const aArr = Array.isArray(a) ? a : []
    const bArr = Array.isArray(b) ? b : []
    return aArr.join(',').localeCompare(bArr.join(','))
  },
  filterOperators: ['contains', 'not_contains', 'is_empty', 'is_not_empty', 'is_any_of'],
  formatValue: (value) => {
    if (Array.isArray(value)) return value.join(', ')
    return String(value ?? '')
  },
  parseValue: (input) => input.split(',').map((s) => s.trim()).filter(Boolean),
  validate: () => null,
  defaultValue: [],
}

const dateType: ColumnTypeDefinition = {
  type: 'date',
  compare: (a, b) => {
    const da = a ? new Date(a as string).getTime() : 0
    const db = b ? new Date(b as string).getTime() : 0
    return da - db
  },
  filterOperators: ['equals', 'not_equals', 'before', 'after', 'between', 'is_empty', 'is_not_empty'],
  formatValue: (value) => {
    if (!value) return ''
    try {
      const date = new Date(value as string)
      return date.toLocaleDateString()
    } catch {
      return String(value)
    }
  },
  parseValue: (input) => {
    if (!input) return null
    const date = new Date(input)
    return isNaN(date.getTime()) ? null : date.toISOString()
  },
  validate: (value) => {
    if (value == null || value === '') return null
    const date = new Date(value as string)
    return isNaN(date.getTime()) ? 'Invalid date' : null
  },
  defaultValue: null,
}

const urlType: ColumnTypeDefinition = {
  type: 'url',
  compare: (a, b) => String(a ?? '').localeCompare(String(b ?? '')),
  filterOperators: ['contains', 'not_contains', 'equals', 'not_equals', 'starts_with', 'is_empty', 'is_not_empty'],
  formatValue: (value) => String(value ?? ''),
  parseValue: (input) => input,
  validate: (value) => {
    if (value == null || value === '') return null
    try {
      new URL(value as string)
      return null
    } catch {
      return 'Invalid URL'
    }
  },
  defaultValue: '',
}

const emailType: ColumnTypeDefinition = {
  type: 'email',
  compare: (a, b) => String(a ?? '').localeCompare(String(b ?? '')),
  filterOperators: ['contains', 'not_contains', 'equals', 'not_equals', 'is_empty', 'is_not_empty'],
  formatValue: (value) => String(value ?? ''),
  parseValue: (input) => input,
  validate: (value) => {
    if (value == null || value === '') return null
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    return emailRegex.test(value as string) ? null : 'Invalid email'
  },
  defaultValue: '',
}

const attachmentType: ColumnTypeDefinition = {
  type: 'attachment',
  compare: (a, b) => {
    const aName = Array.isArray(a) ? a.map((f) => f.name).join(',') : ''
    const bName = Array.isArray(b) ? b.map((f) => f.name).join(',') : ''
    return aName.localeCompare(bName)
  },
  filterOperators: ['is_empty', 'is_not_empty'],
  formatValue: (value) => {
    if (Array.isArray(value)) return value.map((f) => f.name || f).join(', ')
    return value ? String(value) : ''
  },
  parseValue: (input) => input,
  validate: () => null,
  defaultValue: [],
}

const columnTypeRegistry: Record<string, ColumnTypeDefinition> = {
  text: textType,
  number: numberType,
  checkbox: checkboxType,
  select: selectType,
  'multi-select': multiSelectType,
  date: dateType,
  url: urlType,
  email: emailType,
  attachment: attachmentType,
}

export function getColumnType(type: string): ColumnTypeDefinition {
  return columnTypeRegistry[type] || textType
}

export function registerColumnType(type: string, definition: ColumnTypeDefinition): void {
  columnTypeRegistry[type] = definition
}

export function getColumnTypeRegistry(): Record<string, ColumnTypeDefinition> {
  return { ...columnTypeRegistry }
}
