import React from "react";
import { useDataGridContext } from "@mix-data-grid/core";
import { DataGridHeaderCell } from "./data-grid-header-cell";
import { DataGridAddColumn } from "./data-grid-add-column";
import { cn } from "../../cn";
import { flexRender } from "@tanstack/react-table";

export function DataGridHeader() {
  const grid = useDataGridContext();
  const headerGroups = grid.table.getHeaderGroups();

  return (
    <div className="mdg-header" role="rowgroup">
      {headerGroups.map((headerGroup) => (
        <div key={headerGroup.id} className="mdg-header-row" role="row">
          {/* Drag handle column header (for row reorder) */}
          {grid.options.enableRowReorder && (
            <div
              className="mdg-header-cell mdg-drag-handle-cell"
              style={{ width: 32, minWidth: 32 }}
              role="columnheader"
              aria-label="Drag to reorder"
            />
          )}

          {/* Row index column header */}
          {grid.options.enableRowIndexColumn && (
            <div
              className="mdg-header-cell mdg-row-index-cell"
              style={{ width: 40, minWidth: 40 }}
              role="columnheader"
            >
              №
            </div>
          )}

          {/* Selection checkbox header */}
          {grid.options.enableRowSelection && (
            <div
              className="mdg-checkbox-cell mdg-header-cell"
              role="columnheader"
            >
              <input
                type="checkbox"
                className="mdg-checkbox"
                checked={grid.table.getIsAllRowsSelected()}
                onChange={grid.table.getToggleAllRowsSelectedHandler()}
                aria-label="Select all rows"
              />
            </div>
          )}

          {/* Expand column header (for record detail) */}
          {grid.options.recordDetailView && (
            <div
              className="mdg-header-cell mdg-expand-cell"
              style={{ width: 36, minWidth: 36 }}
              role="columnheader"
              aria-label="Expand"
            />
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
  );
}
