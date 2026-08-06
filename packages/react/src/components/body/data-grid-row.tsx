import React, { useCallback } from "react";
import { type Row } from "@tanstack/react-table";
import { useDataGridContext, type GridColumnDef } from "@mix-data-grid/core";
import { DataGridCell } from "./data-grid-cell";
import { cn } from "../../cn";

interface DataGridRowProps {
  row: Row<any>;
  rowIndex: number;
  onDragHandlePointerDown?: (rowIndex: number) => void;
  isDragOver?: boolean;
}

export function DataGridRow({
  row,
  rowIndex,
  onDragHandlePointerDown,
  isDragOver,
}: DataGridRowProps) {
  const grid = useDataGridContext();
  const isSelected = row.getIsSelected();
  const visibleCells = row.getVisibleCells();

  const handleExpandClick = useCallback(
    (e: React.MouseEvent) => {
      e.stopPropagation();
      grid.openRecordDetail(rowIndex);
    },
    [grid, rowIndex],
  );

  return (
    <div
      className={cn(
        "mdg-row",
        isSelected && "mdg-row--selected",
        isDragOver && "mdg-row--drag-over",
      )}
      role="row"
      aria-rowindex={rowIndex + 1}
      aria-selected={isSelected}
      data-row-index={rowIndex}
    >
      {/* Drag handle (row reorder) */}
      {grid.options.enableRowReorder && (
        <div
          className="mdg-drag-handle-cell mdg-cell"
          role="gridcell"
          onPointerDown={(e) => {
            if (e.button === 0) {
              e.currentTarget.setPointerCapture(e.pointerId);
              onDragHandlePointerDown?.(rowIndex);
            }
          }}
          aria-label={`Drag row ${rowIndex + 1} to reorder`}
        >
          <span className="select-none text-gray-400" aria-hidden>
            ⋮⋮
          </span>
        </div>
      )}

      {/* Row index */}
      {grid.options.enableRowIndexColumn && (
        <div
          className="mdg-row-index-cell mdg-cell"
          role="gridcell"
          aria-readonly
        >
          {rowIndex + 1}
        </div>
      )}

      {/* Selection checkbox */}
      {grid.options.enableRowSelection && (
        <div className="mdg-checkbox-cell mdg-cell" role="gridcell">
          <input
            type="checkbox"
            className="mdg-checkbox"
            checked={isSelected}
            onChange={row.getToggleSelectedHandler()}
            onClick={(e) => e.stopPropagation()}
            aria-label={`Select row ${rowIndex + 1}`}
          />
        </div>
      )}

      {/* Expand record detail */}
      {grid.options.recordDetailView && (
        <div className="mdg-expand-cell mdg-cell" role="gridcell">
          <button
            type="button"
            className="text-gray-400 hover:text-gray-600 p-1 rounded hover:bg-gray-100"
            onClick={handleExpandClick}
            aria-label="Expand record"
            tabIndex={-1}
          >
            <span aria-hidden>↗</span>
          </button>
        </div>
      )}

      {/* Data cells */}
      {visibleCells.map((cell, colIndex) => {
        const gridColumn = cell.column.columnDef.meta?.gridColumn as
          | GridColumnDef
          | undefined;
        return (
          <DataGridCell
            key={cell.id}
            cell={cell}
            rowIndex={rowIndex}
            columnIndex={colIndex}
            gridColumn={gridColumn}
          />
        );
      })}
    </div>
  );
}
