import React, { useCallback } from 'react'
import { type Row } from '@tanstack/react-table'
import { useDataGridContext, type GridColumnDef } from '@mix-data-grid/core'
import { DataGridCell } from './data-grid-cell'
import { cn } from '../../cn'

interface DataGridRowProps {
  row: Row<any>
  rowIndex: number
}

export function DataGridRow({ row, rowIndex }: DataGridRowProps) {
  const grid = useDataGridContext()
  const isSelected = row.getIsSelected()
  const visibleCells = row.getVisibleCells()

  const handleRowClick = useCallback(
    (e: React.MouseEvent) => {
      // Don't trigger on cell click — only on row expand icon or similar
    },
    [],
  )

  return (
    <div
      className={cn('mdg-row', isSelected && 'mdg-row--selected')}
      role="row"
      aria-rowindex={rowIndex + 1}
      aria-selected={isSelected}
      data-row-index={rowIndex}
    >
      {/* Selection checkbox */}
      {grid.options.enableRowSelection && (
        <div className="mdg-checkbox-cell mdg-cell" role="gridcell">
          <input
            type="checkbox"
            className="mdg-checkbox"
            checked={isSelected}
            onChange={row.getToggleSelectedHandler()}
            onClick={(e) => e.stopPropagation()}
            aria-label={`Select row ${rowIndex + 1}`}
          />
        </div>
      )}

      {/* Data cells */}
      {visibleCells.map((cell, colIndex) => {
        const gridColumn = cell.column.columnDef.meta?.gridColumn as GridColumnDef | undefined
        return (
          <DataGridCell
            key={cell.id}
            cell={cell}
            rowIndex={rowIndex}
            columnIndex={colIndex}
            gridColumn={gridColumn}
          />
        )
      })}
    </div>
  )
}
