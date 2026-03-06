import React from 'react'
import { useDataGridContext } from '@mix-data-grid/core'

interface SelectionToolbarProps {
  count: number
}

export function DataGridSelectionToolbar({ count }: SelectionToolbarProps) {
  const grid = useDataGridContext()

  return (
    <div className="mdg-selection-toolbar">
      <span className="font-medium">{count} row{count !== 1 ? 's' : ''} selected</span>

      <button
        className="px-2 py-1 text-xs bg-white border border-gray-300 rounded hover:bg-gray-50"
        onClick={() => grid.deleteSelectedRows()}
      >
        Delete
      </button>

      <button
        className="px-2 py-1 text-xs bg-white border border-gray-300 rounded hover:bg-gray-50 ml-auto"
        onClick={() => {
          const emptySelection = {}
          grid.table.resetRowSelection()
        }}
      >
        Deselect all
      </button>
    </div>
  )
}
