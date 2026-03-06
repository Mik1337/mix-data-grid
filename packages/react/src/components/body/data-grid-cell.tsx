import React, { useCallback, useMemo } from 'react'
import { type Cell } from '@tanstack/react-table'
import { useDataGridContext, type GridColumnDef } from '@mix-data-grid/core'
import { CellRenderer } from './cell-renderer'
import { CellEditor } from './cell-editor'
import { cn } from '../../cn'

interface DataGridCellProps {
  cell: Cell<any, unknown>
  rowIndex: number
  columnIndex: number
  gridColumn?: GridColumnDef
}

export function DataGridCell({ cell, rowIndex, columnIndex, gridColumn }: DataGridCellProps) {
  const grid = useDataGridContext()

  const isActive =
    grid.activeCell?.rowIndex === rowIndex &&
    grid.activeCell?.columnIndex === columnIndex

  const isEditing =
    grid.editingCell?.rowIndex === rowIndex &&
    grid.editingCell?.columnIndex === columnIndex

  const isPinned = cell.column.getIsPinned()
  const columnWidth = cell.column.getSize()

  const handleClick = useCallback(
    (e: React.MouseEvent) => {
      e.stopPropagation()
      grid.setActiveCell({ rowIndex, columnIndex })
    },
    [grid, rowIndex, columnIndex],
  )

  const handleDoubleClick = useCallback(
    (e: React.MouseEvent) => {
      e.stopPropagation()
      if (gridColumn?.editable !== false && grid.options.enableEditing) {
        grid.startEditing({ rowIndex, columnIndex })
      }
    },
    [grid, rowIndex, columnIndex, gridColumn],
  )

  // For record detail: clicking the expand icon
  const handleExpandClick = useCallback(
    (e: React.MouseEvent) => {
      e.stopPropagation()
      grid.openRecordDetail(rowIndex)
    },
    [grid, rowIndex],
  )

  const value = cell.getValue()

  return (
    <div
      className={cn(
        'mdg-cell',
        isActive && !isEditing && 'mdg-cell--active',
        isEditing && 'mdg-cell--editing',
        isPinned === 'left' && 'mdg-pinned-left mdg-pinned-shadow',
      )}
      style={{ width: columnWidth, minWidth: columnWidth }}
      onClick={handleClick}
      onDoubleClick={handleDoubleClick}
      role="gridcell"
      aria-colindex={columnIndex + 1}
      data-row-index={rowIndex}
      data-col-index={columnIndex}
    >
      {/* Expand icon for first column */}
      {columnIndex === 0 && grid.options.recordDetailView && (
        <button
          className="mr-1 text-gray-300 hover:text-gray-500 text-xs flex-shrink-0"
          onClick={handleExpandClick}
          aria-label="Expand record"
          tabIndex={-1}
        >
          {'\u2197'}
        </button>
      )}

      {isEditing && gridColumn ? (
        <CellEditor
          value={value}
          column={gridColumn}
          rowIndex={rowIndex}
          onCommit={(newValue) => grid.commitEdit(newValue)}
          onCancel={() => grid.cancelEdit()}
        />
      ) : (
        <CellRenderer value={value} column={gridColumn} />
      )}
    </div>
  )
}
