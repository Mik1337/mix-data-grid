import { createContext, useContext } from 'react'
import type { DataGridInstance } from '../types'

export const DataGridContext = createContext<DataGridInstance | null>(null)

export function useDataGridContext<TData extends Record<string, unknown> = Record<string, unknown>>(): DataGridInstance<TData> {
  const context = useContext(DataGridContext)
  if (!context) {
    throw new Error('useDataGridContext must be used within a <DataGrid> component')
  }
  return context as DataGridInstance<TData>
}
