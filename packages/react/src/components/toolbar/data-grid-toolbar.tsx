import React from 'react'
import { useDataGridContext, filterOperatorLabels } from '@mix-data-grid/core'

export function DataGridToolbar() {
  const grid = useDataGridContext()

  if (grid.filterConditions.length === 0) return null

  return (
    <div className="mdg-toolbar">
      <span className="text-xs text-gray-500 mr-2">Filters:</span>
      <div className="mdg-filter-bar">
        {grid.filterConditions.map((condition) => {
          const column = grid.columns.find((c) => c.id === condition.columnId)
          return (
            <div key={condition.id} className="mdg-filter-chip">
              <span className="font-medium">{column?.header ?? condition.columnId}</span>
              <span className="mx-1 text-gray-500">
                {filterOperatorLabels[condition.operator]}
              </span>
              {condition.value != null && (
                <span>{String(condition.value)}</span>
              )}
              <button
                className="mdg-filter-chip-remove"
                onClick={() => grid.removeFilterCondition(condition.id)}
                aria-label="Remove filter"
              >
                x
              </button>
            </div>
          )
        })}

        <button
          className="text-xs text-gray-400 hover:text-gray-600 px-2 py-1"
          onClick={() => grid.clearFilters()}
        >
          Clear all
        </button>
      </div>
    </div>
  )
}
