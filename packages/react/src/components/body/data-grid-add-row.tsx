import React from "react";
import { useDataGridContext } from "@mix-data-grid/core";

export function DataGridAddRow() {
  const grid = useDataGridContext();

  return (
    <div
      className="mdg-add-row"
      onClick={() => grid.options.onRowAdd?.()}
      role="button"
      aria-label="Add new row"
    >
      <span className="mdg-add-row-icon">+</span>
      <span>Add row</span>
    </div>
  );
}
