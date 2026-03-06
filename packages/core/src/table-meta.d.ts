import type { GridColumnDef } from './types'
import type { ColumnTypeDefinition } from './column-types'

declare module '@tanstack/react-table' {
  interface ColumnMeta<TData extends unknown, TValue> {
    gridColumn?: GridColumnDef<any>
    columnType?: ColumnTypeDefinition
  }
}
