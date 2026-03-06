import React, { useRef, useCallback, useEffect } from 'react'
import {
  useDataGrid,
  DataGridContext,
  Keys,
  isNavigationKey,
  isPrintableKey,
  isModifierKey,
  getNextCellPosition,
  formatCellForClipboard,
  copyToClipboard,
  readFromClipboard,
} from '@mix-data-grid/core'
import type { DataGridOptions, ActiveCell } from '@mix-data-grid/core'
import { DataGridHeader } from './components/header/data-grid-header'
import { DataGridBody } from './components/body/data-grid-body'
import { DataGridToolbar } from './components/toolbar/data-grid-toolbar'
import { DataGridSelectionToolbar } from './components/toolbar/selection-toolbar'
import { RecordDetailPanel } from './components/record-detail/record-detail-panel'
import { RecordDetailModal } from './components/record-detail/record-detail-modal'
import { cn } from './cn'
import './styles/data-grid.css'

export interface DataGridProps<TData extends Record<string, unknown> = Record<string, unknown>>
  extends DataGridOptions<TData> {}

export function DataGrid<TData extends Record<string, unknown> = Record<string, unknown>>(
  props: DataGridProps<TData>,
) {
  const grid = useDataGrid(props)
  const containerRef = useRef<HTMLDivElement>(null)

  const visibleColumns = grid.columns.filter((col) => {
    const visibility = grid.table.getState().columnVisibility
    return visibility[col.id] !== false
  })

  // ─── Keyboard Navigation ─────────────────────────────────────────

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (!grid.options.enableKeyboardNavigation) return

      const totalRows = grid.table.getRowModel().rows.length
      const totalCols = visibleColumns.length

      // Escape: cancel edit or close record detail
      if (e.key === Keys.ESCAPE) {
        if (grid.editingCell) {
          grid.cancelEdit()
          e.preventDefault()
          return
        }
        if (grid.recordDetail.isOpen) {
          grid.closeRecordDetail()
          e.preventDefault()
          return
        }
        // Deselect active cell
        grid.setActiveCell(null)
        e.preventDefault()
        return
      }

      // If currently editing, let the editor handle keys (except Tab/Enter/Escape)
      if (grid.editingCell) {
        if (e.key === Keys.TAB) {
          // Commit and move
          e.preventDefault()
          // Editor should handle commit via onCommit
          grid.cancelEdit()
          const next = getNextCellPosition(
            grid.editingCell.rowIndex,
            grid.editingCell.columnIndex,
            totalRows,
            totalCols,
            Keys.TAB,
            e.shiftKey,
          )
          if (next) grid.setActiveCell(next)
        }
        return
      }

      // No active cell: first arrow key activates (0,0)
      if (!grid.activeCell) {
        if (isNavigationKey(e.key)) {
          grid.setActiveCell({ rowIndex: 0, columnIndex: 0 })
          e.preventDefault()
        }
        return
      }

      // Enter: start editing or commit and move down
      if (e.key === Keys.ENTER) {
        e.preventDefault()
        if (!grid.editingCell) {
          grid.startEditing(grid.activeCell)
        }
        return
      }

      // Navigation keys
      if (isNavigationKey(e.key)) {
        e.preventDefault()
        const next = getNextCellPosition(
          grid.activeCell.rowIndex,
          grid.activeCell.columnIndex,
          totalRows,
          totalCols,
          e.key,
          e.shiftKey,
          isModifierKey(e as unknown as KeyboardEvent),
        )
        if (next) grid.setActiveCell(next)
        return
      }

      // Delete / Backspace: clear cell
      if (e.key === Keys.DELETE || e.key === Keys.BACKSPACE) {
        e.preventDefault()
        const col = visibleColumns[grid.activeCell.columnIndex]
        if (col && col.editable !== false) {
          grid.setCellValue(grid.activeCell.rowIndex, col.id, '')
        }
        return
      }

      // Space on checkbox: toggle
      if (e.key === Keys.SPACE) {
        const col = visibleColumns[grid.activeCell.columnIndex]
        if (col?.type === 'checkbox') {
          e.preventDefault()
          const currentVal = grid.getCellValue(grid.activeCell.rowIndex, col.id)
          grid.setCellValue(grid.activeCell.rowIndex, col.id, !currentVal)
          return
        }
      }

      // Ctrl+C: copy
      if (isModifierKey(e as unknown as KeyboardEvent) && e.key === 'c') {
        const col = visibleColumns[grid.activeCell.columnIndex]
        if (col) {
          const value = grid.getCellValue(grid.activeCell.rowIndex, col.id)
          copyToClipboard(formatCellForClipboard(value))
        }
        return
      }

      // Ctrl+V: paste
      if (isModifierKey(e as unknown as KeyboardEvent) && e.key === 'v') {
        const col = visibleColumns[grid.activeCell.columnIndex]
        if (col && col.editable !== false) {
          readFromClipboard().then((text) => {
            if (text != null) {
              grid.setCellValue(grid.activeCell!.rowIndex, col.id, text)
            }
          })
        }
        return
      }

      // Printable key: start editing with that character
      if (isPrintableKey(e.nativeEvent)) {
        const col = visibleColumns[grid.activeCell.columnIndex]
        if (col && col.editable !== false && col.type !== 'checkbox') {
          grid.startEditing(grid.activeCell)
          // Don't prevent default — let the key go into the editor
        }
      }
    },
    [grid, visibleColumns],
  )

  // ─── Click outside to deselect ───────────────────────────────────

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        if (grid.editingCell) {
          grid.cancelEdit()
        }
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [grid])

  const selectedCount = grid.getSelectedRowIndices().length

  return (
    <DataGridContext.Provider value={grid as never}>
      <div
        ref={containerRef}
        className={cn('mdg-grid', props.className)}
        onKeyDown={handleKeyDown}
        tabIndex={0}
        role="grid"
        aria-rowcount={grid.data.length}
        aria-colcount={visibleColumns.length}
      >
        {/* Toolbar (filters) */}
        {grid.options.enableFiltering && grid.filterConditions.length > 0 && (
          <DataGridToolbar />
        )}

        {/* Selection toolbar */}
        {selectedCount > 0 && <DataGridSelectionToolbar count={selectedCount} />}

        {/* Header */}
        <DataGridHeader />

        {/* Body */}
        <DataGridBody />

        {/* Record Detail */}
        {grid.options.recordDetailView === 'panel' && grid.recordDetail.isOpen && (
          <RecordDetailPanel />
        )}
        {grid.options.recordDetailView === 'modal' && grid.recordDetail.isOpen && (
          <RecordDetailModal />
        )}
      </div>
    </DataGridContext.Provider>
  )
}
