import React, { useCallback, useEffect } from 'react'
import { useDataGridContext } from '@mix-data-grid/core'
import { RecordDetailField } from './record-detail-field'

export function RecordDetailModal() {
  const grid = useDataGridContext()
  const { recordDetail } = grid

  if (!recordDetail.isOpen || recordDetail.rowIndex == null) return null

  const row = grid.data[recordDetail.rowIndex]
  if (!row) return null

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        grid.closeRecordDetail()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [grid])

  return (
    <div className="mdg-modal-overlay" onClick={() => grid.closeRecordDetail()}>
      <div
        className="mdg-modal"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-label="Record detail"
      >
        <div className="mdg-modal-header">
          <div className="mdg-panel-nav">
            <button
              className="mdg-panel-nav-btn"
              onClick={() => grid.previousRecord()}
              disabled={recordDetail.rowIndex <= 0}
              aria-label="Previous record"
            >
              {'\u2191'}
            </button>
            <button
              className="mdg-panel-nav-btn"
              onClick={() => grid.nextRecord()}
              disabled={recordDetail.rowIndex >= grid.data.length - 1}
              aria-label="Next record"
            >
              {'\u2193'}
            </button>
            <span className="text-xs text-gray-400 ml-2">
              {recordDetail.rowIndex + 1} of {grid.data.length}
            </span>
          </div>

          <button
            className="p-1 rounded hover:bg-gray-100 text-gray-500"
            onClick={() => grid.closeRecordDetail()}
            aria-label="Close"
          >
            {'\u2715'}
          </button>
        </div>

        <div className="mdg-modal-body">
          {grid.columns.map((column) => (
            <RecordDetailField
              key={column.id}
              column={column}
              value={row[column.accessorKey]}
              rowIndex={recordDetail.rowIndex!}
            />
          ))}
        </div>
      </div>
    </div>
  )
}
