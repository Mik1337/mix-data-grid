import { useState, useCallback } from "react";
import { DataGrid, type GridColumnDef, getColumnType } from "mix-data-grid";
import "mix-data-grid/styles.css";

// Rows are flexible: id plus any column keys
type GridRow = Record<string, unknown> & { id: string };

const initialColumns: GridColumnDef<GridRow>[] = [
  { id: "title", accessorKey: "title", header: "Title", type: "text" },
  {
    id: "status",
    accessorKey: "status",
    header: "Status",
    type: "select",
    meta: {
      type: "select",
      options: [
        { value: "todo", label: "To Do", color: "#ef4444" },
        { value: "in-progress", label: "In Progress", color: "#f59e0b" },
        { value: "done", label: "Done", color: "#22c55e" },
      ],
    },
  },
  {
    id: "priority",
    accessorKey: "priority",
    header: "Priority",
    type: "number",
  },
  {
    id: "dueDate",
    accessorKey: "dueDate",
    header: "Due Date",
    type: "date",
  },
  {
    id: "done",
    accessorKey: "done",
    header: "Complete",
    type: "checkbox",
  },
];

const initialData: GridRow[] = [
  {
    id: "1",
    title: "Design mockups",
    status: "done",
    priority: 1,
    dueDate: "2025-01-15",
    done: true,
  },
  {
    id: "2",
    title: "Build API",
    status: "in-progress",
    priority: 2,
    dueDate: "2025-02-01",
    done: false,
  },
  {
    id: "3",
    title: "Write tests",
    status: "todo",
    priority: 3,
    dueDate: "2025-02-15",
    done: false,
  },
];

function createEmptyRow(columns: GridColumnDef<GridRow>[]): GridRow {
  const row: GridRow = {
    id:
      typeof crypto !== "undefined" && crypto.randomUUID
        ? crypto.randomUUID()
        : `row_${Date.now()}_${Math.random().toString(36).slice(2)}`,
  };
  for (const col of columns) {
    const key = col.accessorKey as string;
    if (key === "id") continue;
    const def = getColumnType(col.type);
    row[key] = def.defaultValue;
  }
  return row;
}

export default function App() {
  const [data, setData] = useState<GridRow[]>(initialData);
  const [columns, setColumns] =
    useState<GridColumnDef<GridRow>[]>(initialColumns);

  const handleRowAdd = useCallback(() => {
    setData((prev) => [...prev, createEmptyRow(columns)]);
  }, [columns]);

  const handleColumnAdd = useCallback(
    (column: Partial<GridColumnDef<GridRow>>) => {
      const id = (column.id ?? column.accessorKey ?? "col") as string;
      const accessorKey = (column.accessorKey ?? id) as string;
      const header = (column.header ?? id) as string;
      const type = column.type ?? "text";
      const def = getColumnType(type);
      const newCol: GridColumnDef<GridRow> = {
        id,
        accessorKey,
        header,
        type: type as GridColumnDef<GridRow>["type"],
        ...(type === "select" && {
          meta: {
            type: "select",
            options: [],
          },
        }),
        ...(type === "multi-select" && {
          meta: {
            type: "multi-select",
            options: [],
          },
        }),
      };
      setColumns((prev) => [...prev, newCol]);
      setData((prev) =>
        prev.map((row) => ({
          ...row,
          [accessorKey]: def.defaultValue,
        })),
      );
    },
    [],
  );

  const handleColumnReorder = useCallback((columnIds: string[]) => {
    setColumns((prev) => {
      const byId = new Map(prev.map((c) => [c.id, c]));
      const reordered = columnIds
        .map((id) => byId.get(id))
        .filter((c): c is GridColumnDef<GridRow> => c != null);
      return reordered.length ? reordered : prev;
    });
  }, []);

  const handleRowDelete = useCallback((rowIndices: number[]) => {
    setData((prev) => prev.filter((_, index) => !rowIndices.includes(index)));
  }, []);

  const handleRowReorder = useCallback((fromIndex: number, toIndex: number) => {
    setData((prev) => {
      const next = [...prev];
      const [removed] = next.splice(fromIndex, 1);
      next.splice(toIndex, 0, removed);
      return next;
    });
  }, []);

  return (
    <div style={{ maxWidth: 960, margin: "0 auto" }}>
      <h1 style={{ marginBottom: 8 }}>mix-data-grid example</h1>
      <p style={{ color: "#666", marginBottom: 24 }}>
        <strong>Create:</strong> Click the &quot;+&quot; below to add a row;
        click &quot;+&quot; in the header to add a column.{" "}
        <strong>Reorder:</strong> Drag the ⋮⋮ handle to reorder rows; drag
        column headers to reorder columns. <strong>Expand:</strong> Click ↗ to
        open the record detail panel. <strong>Edit:</strong> Double-click a cell
        or press Enter. <strong>Delete:</strong> Select rows and click
        &quot;Delete&quot; in the toolbar.
      </p>
      <DataGrid<GridRow>
        data={data}
        columns={columns}
        onDataChange={setData}
        onRowAdd={handleRowAdd}
        onColumnAdd={handleColumnAdd}
        onColumnReorder={handleColumnReorder}
        onRowReorder={handleRowReorder}
        onRowDelete={handleRowDelete}
        onCellChange={(rowIndex, columnId, value, oldValue) => {
          console.log(
            `Cell [${rowIndex}, ${columnId}]: ${String(oldValue)} → ${String(value)}`,
          );
        }}
        getRowId={(row) => String(row.id)}
        enableAddRow
        enableAddColumn
        enableColumnReorder
        enableRowReorder
        enableRowIndexColumn
        enableRowSelection
        recordDetailView="panel"
      />
    </div>
  );
}
