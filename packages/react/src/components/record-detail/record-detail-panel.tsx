import React, { useCallback, useEffect } from 'react'
import { useDataGridContext } from '@mix-data-grid/core'
import { RecordDetailField } from './record-detail-field'

export function RecordDetailPanel() {
  const grid = useDataGridContext()
  const { recordDetail } = grid

  if (!recordDetail.isOpen || recordDetail.rowIndex == null) return null

  const row = grid.data[recordDetail.rowIndex]
  if (!row) return null

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === 'Escape') {
        grid.closeRecordDetail()
        e.stopPropagation()
      }
    },
    [grid],
  )

  // Trap focus
  useEffect(() => {
    const handleGlobalKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        grid.closeRecordDetail()
      }
    }
    window.addEventListener('keydown', handleGlobalKeyDown)
    return () => window.removeEventListener('keydown', handleGlobalKeyDown)
  }, [grid])

  return (
    <>
      {/* Overlay */}
      <div className="mdg-panel-overlay" onClick={() => grid.closeRecordDetail()} />

      {/* Panel */}
      <div className="mdg-panel" role="dialog" aria-label="Record detail" onKeyDown={handleKeyDown}>
        <div className="mdg-panel-header">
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

        <div className="mdg-panel-body">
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
    </>
  )
}
