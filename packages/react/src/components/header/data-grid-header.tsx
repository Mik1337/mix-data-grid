import React from 'react'
import { useDataGridContext } from '@mix-data-grid/core'
import { DataGridHeaderCell } from './data-grid-header-cell'
import { DataGridAddColumn } from './data-grid-add-column'
import { cn } from '../../cn'
import { flexRender } from '@tanstack/react-table'

export function DataGridHeader() {
  const grid = useDataGridContext()
  const headerGroups = grid.table.getHeaderGroups()

  return (
    <div className="mdg-header" role="rowgroup">
      {headerGroups.map((headerGroup) => (
        <div key={headerGroup.id} className="mdg-header-row" role="row">
          {/* Selection checkbox header */}
          {grid.options.enableRowSelection && (
            <div className="mdg-checkbox-cell mdg-header-cell" role="columnheader">
              <input
                type="checkbox"
                className="mdg-checkbox"
                checked={grid.table.getIsAllRowsSelected()}
                onChange={grid.table.getToggleAllRowsSelectedHandler()}
                aria-label="Select all rows"
              />
            </div>
          )}

          {headerGroup.headers.map((header, index) => (
            <DataGridHeaderCell
              key={header.id}
              header={header}
              columnIndex={index}
            />
          ))}

          {/* Add column button */}
          {grid.options.enableAddColumn && <DataGridAddColumn />}
        </div>
      ))}
    </div>
  )
}
