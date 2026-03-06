import type { GridColumnDef } from '@mix-data-grid/core'

declare module '@tanstack/react-table' {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  interface ColumnMeta<TData extends unknown, TValue> {
    gridColumn?: GridColumnDef<any>
    columnType?: {
      type: string
      compare: (a: unknown, b: unknown) => number
      filterOperators: string[]
      formatValue: (value: unknown) => string
      parseValue: (input: string) => unknown
      validate: (value: unknown) => string | null
      defaultValue: unknown
    }
  }
}
