import React, { useRef } from 'react'
import { useVirtualizer } from '@tanstack/react-virtual'
import { useDataGridContext } from '@mix-data-grid/core'
import { DataGridRow } from './data-grid-row'
import { DataGridGroupRow } from './data-grid-group-row'
import { DataGridAddRow } from './data-grid-add-row'

export function DataGridBody() {
  const grid = useDataGridContext()
  const parentRef = useRef<HTMLDivElement>(null)
  const rows = grid.table.getRowModel().rows

  const virtualizer = grid.options.enableVirtualization
    ? useVirtualizer({
        count: rows.length,
        getScrollElement: () => parentRef.current,
        estimateSize: () => grid.options.rowHeight,
        overscan: grid.options.overscan,
      })
    : null

  const virtualRows = virtualizer ? virtualizer.getVirtualItems() : null
  const totalSize = virtualizer ? virtualizer.getTotalSize() : 0

  return (
    <div ref={parentRef} className="mdg-body" role="rowgroup">
      {grid.options.enableVirtualization && virtualRows ? (
        <div style={{ height: totalSize, width: '100%', position: 'relative' }}>
          {virtualRows.map((virtualRow) => {
            const row = rows[virtualRow.index]
            if (!row) return null

            if (row.getIsGrouped()) {
              return (
                <div
                  key={row.id}
                  style={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    width: '100%',
                    height: virtualRow.size,
                    transform: `translateY(${virtualRow.start}px)`,
                  }}
                >
                  <DataGridGroupRow row={row} />
                </div>
              )
            }

            return (
              <div
                key={row.id}
                style={{
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  width: '100%',
                  height: virtualRow.size,
                  transform: `translateY(${virtualRow.start}px)`,
                }}
              >
                <DataGridRow row={row} rowIndex={virtualRow.index} />
              </div>
            )
          })}
        </div>
      ) : (
        // Non-virtualized rendering
        rows.map((row, index) => {
          if (row.getIsGrouped()) {
            return <DataGridGroupRow key={row.id} row={row} />
          }
          return <DataGridRow key={row.id} row={row} rowIndex={index} />
        })
      )}

      {/* Add Row button */}
      {grid.options.enableAddRow && <DataGridAddRow />}
    </div>
  )
}
