import React, { useRef, useState, useCallback, useEffect } from "react";
import { useVirtualizer } from "@tanstack/react-virtual";
import { useDataGridContext } from "@mix-data-grid/core";
import { DataGridRow } from "./data-grid-row";
import { DataGridGroupRow } from "./data-grid-group-row";
import { DataGridAddRow } from "./data-grid-add-row";

function getRowIndexFromPoint(x: number, y: number): number | null {
  const el = document.elementFromPoint(x, y);
  const rowEl = el?.closest("[data-row-index]");
  if (!rowEl) return null;
  const index = rowEl.getAttribute("data-row-index");
  return index != null ? parseInt(index, 10) : null;
}

export function DataGridBody() {
  const grid = useDataGridContext();
  const parentRef = useRef<HTMLDivElement>(null);
  const rows = grid.table.getRowModel().rows;

  const [draggingRowIndex, setDraggingRowIndex] = useState<number | null>(null);
  const [dragOverRowIndex, setDragOverRowIndex] = useState<number | null>(null);

  const useVirtual =
    grid.options.enableVirtualization && !grid.options.enableRowReorder;

  // Always call useVirtualizer unconditionally (hooks must not be conditional)
  const virtualizer = useVirtualizer({
    count: rows.length,
    getScrollElement: () => parentRef.current,
    estimateSize: () => grid.options.rowHeight,
    overscan: grid.options.overscan,
  });

  const virtualRows = useVirtual ? virtualizer.getVirtualItems() : null;
  const totalSize = useVirtual ? virtualizer.getTotalSize() : 0;

  const handleDragHandlePointerDown = useCallback((rowIndex: number) => {
    setDraggingRowIndex(rowIndex);
    setDragOverRowIndex(rowIndex);
  }, []);

  useEffect(() => {
    if (draggingRowIndex === null) return;

    const handlePointerMove = (e: PointerEvent) => {
      const index = getRowIndexFromPoint(e.clientX, e.clientY);
      setDragOverRowIndex(index ?? draggingRowIndex);
    };

    const handlePointerUp = () => {
      if (
        draggingRowIndex !== null &&
        dragOverRowIndex !== null &&
        dragOverRowIndex !== draggingRowIndex &&
        grid.options.onRowReorder
      ) {
        grid.options.onRowReorder(draggingRowIndex, dragOverRowIndex);
      }
      setDraggingRowIndex(null);
      setDragOverRowIndex(null);
      document.removeEventListener("pointermove", handlePointerMove);
      document.removeEventListener("pointerup", handlePointerUp);
      document.removeEventListener("pointercancel", handlePointerUp);
    };

    document.addEventListener("pointermove", handlePointerMove);
    document.addEventListener("pointerup", handlePointerUp);
    document.addEventListener("pointercancel", handlePointerUp);
    return () => {
      document.removeEventListener("pointermove", handlePointerMove);
      document.removeEventListener("pointerup", handlePointerUp);
      document.removeEventListener("pointercancel", handlePointerUp);
    };
  }, [
    draggingRowIndex,
    dragOverRowIndex,
    grid.options.enableRowReorder,
    grid.options.onRowReorder,
  ]);

  return (
    <div ref={parentRef} className="mdg-body" role="rowgroup">
      {useVirtual && virtualRows ? (
        <div style={{ height: totalSize, width: "100%", position: "relative" }}>
          {virtualRows.map((virtualRow) => {
            const row = rows[virtualRow.index];
            if (!row) return null;

            if (row.getIsGrouped()) {
              return (
                <div
                  key={row.id}
                  style={{
                    position: "absolute",
                    top: 0,
                    left: 0,
                    width: "100%",
                    height: virtualRow.size,
                    transform: `translateY(${virtualRow.start}px)`,
                  }}
                >
                  <DataGridGroupRow row={row} />
                </div>
              );
            }

            return (
              <div
                key={row.id}
                style={{
                  position: "absolute",
                  top: 0,
                  left: 0,
                  width: "100%",
                  height: virtualRow.size,
                  transform: `translateY(${virtualRow.start}px)`,
                }}
              >
                <DataGridRow row={row} rowIndex={virtualRow.index} />
              </div>
            );
          })}
        </div>
      ) : (
        rows.map((row, index) => {
          if (row.getIsGrouped()) {
            return <DataGridGroupRow key={row.id} row={row} />;
          }
          return (
            <DataGridRow
              key={row.id}
              row={row}
              rowIndex={index}
              onDragHandlePointerDown={
                grid.options.enableRowReorder
                  ? handleDragHandlePointerDown
                  : undefined
              }
              isDragOver={dragOverRowIndex === index}
            />
          );
        })
      )}

      {grid.options.enableAddRow && <DataGridAddRow />}
    </div>
  );
}
