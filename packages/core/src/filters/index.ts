import type { FilterOperator } from '../types'

export type FilterFn = (cellValue: unknown, filterValue: unknown) => boolean

const filterOperatorFns: Record<FilterOperator, FilterFn> = {
  contains: (cell, filter) =>
    String(cell ?? '').toLowerCase().includes(String(filter ?? '').toLowerCase()),

  not_contains: (cell, filter) =>
    !String(cell ?? '').toLowerCase().includes(String(filter ?? '').toLowerCase()),

  equals: (cell, filter) => {
    if (cell == null && filter == null) return true
    if (typeof cell === 'boolean') return cell === filter
    return String(cell ?? '').toLowerCase() === String(filter ?? '').toLowerCase()
  },

  not_equals: (cell, filter) => {
    if (cell == null && filter == null) return false
    return String(cell ?? '').toLowerCase() !== String(filter ?? '').toLowerCase()
  },

  starts_with: (cell, filter) =>
    String(cell ?? '').toLowerCase().startsWith(String(filter ?? '').toLowerCase()),

  ends_with: (cell, filter) =>
    String(cell ?? '').toLowerCase().endsWith(String(filter ?? '').toLowerCase()),

  is_empty: (cell) =>
    cell == null || cell === '' || (Array.isArray(cell) && cell.length === 0),

  is_not_empty: (cell) =>
    cell != null && cell !== '' && !(Array.isArray(cell) && cell.length === 0),

  greater_than: (cell, filter) =>
    Number(cell) > Number(filter),

  less_than: (cell, filter) =>
    Number(cell) < Number(filter),

  greater_equal: (cell, filter) =>
    Number(cell) >= Number(filter),

  less_equal: (cell, filter) =>
    Number(cell) <= Number(filter),

  between: (cell, filter) => {
    if (!Array.isArray(filter) || filter.length !== 2) return false
    const val = Number(cell)
    return val >= Number(filter[0]) && val <= Number(filter[1])
  },

  before: (cell, filter) => {
    if (!cell || !filter) return false
    return new Date(cell as string).getTime() < new Date(filter as string).getTime()
  },

  after: (cell, filter) => {
    if (!cell || !filter) return false
    return new Date(cell as string).getTime() > new Date(filter as string).getTime()
  },

  is_any_of: (cell, filter) => {
    if (!Array.isArray(filter)) return false
    if (Array.isArray(cell)) {
      return cell.some((v) => filter.includes(v))
    }
    return filter.includes(cell)
  },
}

export function getFilterFn(operator: FilterOperator): FilterFn {
  return filterOperatorFns[operator]
}

export function applyFilter(cellValue: unknown, operator: FilterOperator, filterValue: unknown): boolean {
  const fn = getFilterFn(operator)
  return fn(cellValue, filterValue)
}

export const filterOperatorLabels: Record<FilterOperator, string> = {
  contains: 'contains',
  not_contains: 'does not contain',
  equals: 'is',
  not_equals: 'is not',
  starts_with: 'starts with',
  ends_with: 'ends with',
  is_empty: 'is empty',
  is_not_empty: 'is not empty',
  greater_than: 'greater than',
  less_than: 'less than',
  greater_equal: 'greater than or equal to',
  less_equal: 'less than or equal to',
  between: 'is between',
  before: 'is before',
  after: 'is after',
  is_any_of: 'is any of',
}
