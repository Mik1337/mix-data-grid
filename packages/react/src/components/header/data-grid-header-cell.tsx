import React, { useCallback } from 'react'
import { flexRender, type Header } from '@tanstack/react-table'
import { useDataGridContext, type GridColumnDef } from '@mix-data-grid/core'
import { cn } from '../../cn'

interface DataGridHeaderCellProps {
  header: Header<any, unknown>
  columnIndex: number
}

const COLUMN_TYPE_ICONS: Record<string, string> = {
  text: 'Aa',
  number: '#',
  checkbox: '\u2611',
  select: '\u25BC',
  'multi-select': '\u25BC\u25BC',
  date: '\uD83D\uDCC5',
  url: '\uD83D\uDD17',
  email: '@',
  attachment: '\uD83D\uDCCE',
}

export function DataGridHeaderCell({ header, columnIndex }: DataGridHeaderCellProps) {
  const grid = useDataGridContext()
  const gridColumn = header.column.columnDef.meta?.gridColumn as GridColumnDef | undefined
  const canSort = header.column.getCanSort()
  const isSorted = header.column.getIsSorted()
  const isPinned = header.column.getIsPinned()

  const handleSort = useCallback(() => {
    if (canSort) {
      header.column.toggleSorting(undefined, grid.options.enableMultiSort)
    }
  }, [canSort, header.column, grid.options.enableMultiSort])

  const columnWidth = header.getSize()

  return (
    <div
      className={cn(
        'mdg-header-cell',
        canSort && 'mdg-header-cell--sortable',
        isPinned === 'left' && 'mdg-pinned-left mdg-pinned-shadow',
      )}
      style={{ width: columnWidth, minWidth: columnWidth }}
      onClick={handleSort}
      role="columnheader"
      aria-sort={isSorted === 'asc' ? 'ascending' : isSorted === 'desc' ? 'descending' : 'none'}
      aria-colindex={columnIndex + 1}
    >
      {/* Type icon */}
      {gridColumn && (
        <span className="mdg-type-icon">{COLUMN_TYPE_ICONS[gridColumn.type] || 'Aa'}</span>
      )}

      {/* Header text */}
      <span className="truncate flex-1">
        {header.isPlaceholder
          ? null
          : flexRender(header.column.columnDef.header, header.getContext())}
      </span>

      {/* Sort indicator */}
      {isSorted && (
        <span className={cn('mdg-sort-icon', 'mdg-sort-icon--active')}>
          {isSorted === 'asc' ? '\u2191' : '\u2193'}
        </span>
      )}

      {/* Resize handle */}
      {grid.options.enableColumnResize && header.column.getCanResize() && (
        <div
          className={cn(
            'mdg-resize-handle',
            header.column.getIsResizing() && 'mdg-resize-handle--active',
          )}
          onMouseDown={header.getResizeHandler()}
          onTouchStart={header.getResizeHandler()}
          onClick={(e) => e.stopPropagation()}
        />
      )}
    </div>
  )
}
