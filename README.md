# mix-data-grid

An Airtable-like React data grid with inline editing, sorting, filtering, virtualization, and more. Built on [TanStack Table](https://tanstack.com/table) with a headless core and a ready-to-use styled component package.

## Table of Contents

- [Installation](#installation)
- [Quick Start](#quick-start)
- [Column Types](#column-types)
- [Column Definition Reference](#column-definition-reference)
- [DataGrid Props Reference](#datagrid-props-reference)
- [Keyboard Shortcuts](#keyboard-shortcuts)
- [Cookbook](#cookbook)
  - [Read-only grid](#read-only-grid)
  - [Controlled sorting and filtering](#controlled-sorting-and-filtering)
  - [Programmatic filtering](#programmatic-filtering)
  - [Custom cell renderer](#custom-cell-renderer)
  - [Custom cell editor](#custom-cell-editor)
  - [Column pinning](#column-pinning)
  - [Row grouping](#row-grouping)
  - [Record detail view](#record-detail-view)
  - [Add row / add column handlers](#add-row--add-column-handlers)
  - [Row drag-to-reorder](#row-drag-to-reorder)
- [Headless Usage (Core Only)](#headless-usage-core-only)
- [DataGrid Instance API](#datagrid-instance-api)
- [Filter Operators](#filter-operators)
- [Styling](#styling)
- [Exported Components](#exported-components)
- [Troubleshooting](#troubleshooting)

---

## Installation

```bash
npm install mix-data-grid
# peer dependencies
npm install react react-dom
```

Import the stylesheet once at the top of your app:

```ts
import "mix-data-grid/styles.css";
```

> **Headless only** (no UI, bring your own components):
> ```bash
> npm install @mix-data-grid/core
> ```

---

## Quick Start

```tsx
import { useState } from "react";
import { DataGrid, type GridColumnDef } from "mix-data-grid";
import "mix-data-grid/styles.css";

interface Task {
  id: string;
  title: string;
  status: string;
  priority: number;
  dueDate: string;
  done: boolean;
}

const columns: GridColumnDef<Task>[] = [
  { id: "title",    accessorKey: "title",    header: "Title",    type: "text" },
  { id: "status",   accessorKey: "status",   header: "Status",   type: "select",
    meta: { type: "select", options: [
      { value: "todo",        label: "To Do",       color: "#ef4444" },
      { value: "in-progress", label: "In Progress", color: "#f59e0b" },
      { value: "done",        label: "Done",         color: "#22c55e" },
    ]},
  },
  { id: "priority", accessorKey: "priority", header: "Priority", type: "number" },
  { id: "dueDate",  accessorKey: "dueDate",  header: "Due Date", type: "date" },
  { id: "done",     accessorKey: "done",     header: "Complete", type: "checkbox" },
];

const initialData: Task[] = [
  { id: "1", title: "Design mockups",  status: "done",        priority: 1, dueDate: "2025-01-15", done: true  },
  { id: "2", title: "Build API",       status: "in-progress", priority: 2, dueDate: "2025-02-01", done: false },
  { id: "3", title: "Write tests",     status: "todo",        priority: 3, dueDate: "2025-02-15", done: false },
];

export default function App() {
  const [data, setData] = useState<Task[]>(initialData);

  return (
    <DataGrid<Task>
      data={data}
      columns={columns}
      onDataChange={setData}
      getRowId={(row) => row.id}
    />
  );
}
```

---

## Column Types

| Type           | Rendered as                          | Editor                        |
| -------------- | ------------------------------------ | ----------------------------- |
| `text`         | Plain text                           | Text input                    |
| `number`       | Tabular number                       | Number input                  |
| `select`       | Colored badge (single)               | Dropdown                      |
| `multi-select` | Multiple colored badges              | Multi-select dropdown         |
| `date`         | Formatted date string                | Date picker                   |
| `checkbox`     | Checkbox (read-only in cell)         | Checkbox (Space toggles)      |
| `url`          | Clickable link                       | Text input                    |
| `email`        | `mailto:` link                       | Text input                    |
| `attachment`   | File name list with 📎 icon          | Display-only                  |

**Select / multi-select colors** — pass a `color` (hex string) in each option to get a tinted badge. Without a custom color, a deterministic Tailwind palette color is used:

```ts
meta: {
  type: "select",
  options: [
    { value: "low",    label: "Low",    color: "#22c55e" },
    { value: "medium", label: "Medium", color: "#f59e0b" },
    { value: "high",   label: "High",   color: "#ef4444" },
  ],
},
```

---

## Column Definition Reference

```ts
interface GridColumnDef<TData> {
  // Required
  id: string;              // unique key used throughout the grid
  accessorKey: string;     // field name in your data objects
  header: string;          // column header label
  type: ColumnType;        // drives the renderer and editor

  // Sizing
  width?: number;          // initial width in px (default: 150)
  minWidth?: number;       // minimum resize width in px (default: 80)
  maxWidth?: number;       // maximum resize width in px

  // Behaviour
  resizable?: boolean;     // drag to resize (default: true)
  sortable?: boolean;      // click header to sort (default: true)
  filterable?: boolean;    // include in filter conditions (default: true)
  editable?: boolean;      // allow inline editing (default: true)
  hideable?: boolean;      // can be hidden via visibility API (default: true)
  pinned?: "left" | "right" | false;  // sticky column

  // Type metadata
  meta?: {
    type: ColumnType;
    options?: Array<{ value: string; label: string; color?: string }>; // select/multi-select
    dateFormat?: string;   // date-fns format string, e.g. "yyyy-MM-dd"
    placeholder?: string;  // shown in editor input
    required?: boolean;
    validate?: (value: unknown) => string | null;  // return error string or null
  };

  // Custom renderers (override the built-in ones)
  cell?: (info: CellRenderInfo<TData>) => ReactNode;
  editor?: (info: CellEditorInfo<TData>) => ReactNode;
  headerCell?: (info: HeaderRenderInfo<TData>) => ReactNode;

  // Grouping aggregation
  aggregationFn?: "sum" | "count" | "min" | "max" | "mean"
                | ((values: unknown[]) => unknown);
}
```

---

## DataGrid Props Reference

`<DataGrid>` accepts all fields from `DataGridOptions<TData>`:

```ts
// Data (required)
data: TData[];
columns: GridColumnDef<TData>[];

// ── Mutation callbacks ──────────────────────────────────────────────────────
onDataChange?: (data: TData[]) => void;
// called after any in-grid edit; simplest way to keep your state in sync

onCellChange?: (rowIndex: number, columnId: string, value: unknown, oldValue: unknown) => void;
// fired for each cell commit — useful for server sync or undo history

onRowAdd?: () => void;
// fired when the user clicks "+ Add row"; you create and append the new row

onRowDelete?: (rowIndices: number[]) => void;
// fired when the user bulk-deletes selected rows

onColumnAdd?: (column: Partial<GridColumnDef<TData>>) => void;
// fired when the user adds a column via the "+" header button
// column contains { id, accessorKey, header, type } from the wizard

onColumnDelete?: (columnId: string) => void;
onColumnReorder?: (columnIds: string[]) => void;
// columnIds is the new ordered array of all column IDs

onColumnResize?: (columnId: string, width: number) => void;
onSelectionChange?: (selectedRowIndices: number[]) => void;
onRowClick?: (rowIndex: number, row: TData) => void;
onRowReorder?: (fromIndex: number, toIndex: number) => void;

// ── Feature flags (default true unless noted) ──────────────────────────────
enableEditing?: boolean;
enableRowSelection?: boolean;
enableKeyboardNavigation?: boolean;
enableColumnResize?: boolean;
enableColumnReorder?: boolean;
enableSorting?: boolean;
enableMultiSort?: boolean;        // Shift+click for multi-column sort
enableFiltering?: boolean;
enableGrouping?: boolean;         // default: false
enableVirtualization?: boolean;   // row virtualization via @tanstack/virtual
enableAddRow?: boolean;
enableAddColumn?: boolean;
enableRowReorder?: boolean;       // default: false — drag handle per row
enableRowIndexColumn?: boolean;   // default: false — 1-based row number column

// ── Record detail view ──────────────────────────────────────────────────────
recordDetailView?: "panel" | "modal" | false;  // default: "panel"

// ── Controlled table state (optional) ──────────────────────────────────────
sorting?: SortingState;
onSortingChange?: (sorting: SortingState) => void;
columnFilters?: ColumnFiltersState;
onColumnFiltersChange?: (filters: ColumnFiltersState) => void;
grouping?: GroupingState;
onGroupingChange?: (grouping: GroupingState) => void;
rowSelection?: RowSelectionState;
onRowSelectionChange?: (selection: RowSelectionState) => void;
columnVisibility?: VisibilityState;
onColumnVisibilityChange?: (visibility: VisibilityState) => void;
columnPinning?: ColumnPinningState;
onColumnPinningChange?: (pinning: ColumnPinningState) => void;

// ── Virtualization tuning ───────────────────────────────────────────────────
rowHeight?: number;   // estimated row height in px (default: 36)
overscan?: number;    // rows to render outside viewport (default: 5)

// ── Misc ────────────────────────────────────────────────────────────────────
getRowId?: (row: TData, index: number) => string;
className?: string;
```

---

## Keyboard Shortcuts

| Key                     | Action                                       |
| ----------------------- | -------------------------------------------- |
| `Arrow keys`            | Move active cell                             |
| `Home` / `End`          | Jump to first / last column in current row   |
| `Ctrl+Home` / `Ctrl+End`| Jump to first / last row                     |
| `Enter`                 | Start editing active cell                    |
| `Tab` / `Shift+Tab`     | Commit and move to next / previous cell      |
| `Escape`                | Cancel edit → close detail panel → deselect |
| `Delete` / `Backspace`  | Clear cell value                             |
| `Space`                 | Toggle checkbox cells                        |
| `Ctrl+C`                | Copy active cell value                       |
| `Ctrl+V`                | Paste clipboard text into active cell        |
| Any printable key       | Open editor prefilled with that character    |

---

## Cookbook

### Read-only grid

Disable all mutation UI in one pass:

```tsx
<DataGrid
  data={data}
  columns={columns}
  enableEditing={false}
  enableAddRow={false}
  enableAddColumn={false}
  enableRowSelection={false}
  recordDetailView={false}
/>
```

To make individual columns non-editable while keeping editing on elsewhere, set `editable: false` on the column definition.

---

### Controlled sorting and filtering

Pass state down if you want to persist or share it:

```tsx
const [sorting, setSorting] = useState<SortingState>([{ id: "priority", desc: false }]);
const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);

<DataGrid
  data={data}
  columns={columns}
  sorting={sorting}
  onSortingChange={setSorting}
  columnFilters={columnFilters}
  onColumnFiltersChange={setColumnFilters}
/>
```

---

### Programmatic filtering

Use the `useDataGrid` hook directly to access the filter API:

```tsx
import { useDataGrid, DataGridContext } from "@mix-data-grid/core";
import { DataGridHeader, DataGridBody } from "mix-data-grid";

function GridWithFilter({ data, columns }) {
  const grid = useDataGrid({ data, columns, onDataChange: setData });

  function applyFilter() {
    grid.addFilterCondition({
      columnId: "status",
      operator: "equals",
      value: "todo",
    });
  }

  return (
    <DataGridContext.Provider value={grid}>
      <button onClick={applyFilter}>Show only To Do</button>
      <button onClick={grid.clearFilters}>Clear filters</button>
      <DataGridHeader />
      <DataGridBody />
    </DataGridContext.Provider>
  );
}
```

Available operators: `contains`, `not_contains`, `equals`, `not_equals`, `starts_with`, `ends_with`, `is_empty`, `is_not_empty`, `greater_than`, `less_than`, `greater_equal`, `less_equal`, `between`, `before`, `after`, `is_any_of`.

---

### Custom cell renderer

Use the `cell` field on a column to completely replace the read-only view:

```tsx
const columns: GridColumnDef<Row>[] = [
  {
    id: "score",
    accessorKey: "score",
    header: "Score",
    type: "number",
    cell: ({ value }) => {
      const n = Number(value);
      const color = n >= 80 ? "text-green-600" : n >= 50 ? "text-yellow-600" : "text-red-600";
      return <span className={`font-bold ${color}`}>{n}%</span>;
    },
  },
];
```

The `cell` callback receives:

```ts
interface CellRenderInfo<TData> {
  value: unknown;       // current cell value
  row: TData;           // full row data object
  rowIndex: number;
  column: GridColumnDef<TData>;
  isActive: boolean;    // is this the active (focused) cell?
  isEditing: boolean;   // is this cell currently being edited?
}
```

---

### Custom cell editor

Use the `editor` field to replace the edit-mode UI for a column:

```tsx
const columns: GridColumnDef<Row>[] = [
  {
    id: "color",
    accessorKey: "color",
    header: "Color",
    type: "text",
    editor: ({ value, onChange, onCommit, onCancel }) => (
      <input
        type="color"
        defaultValue={String(value ?? "#000000")}
        onChange={(e) => onChange(e.target.value)}
        onBlur={onCommit}
        onKeyDown={(e) => {
          if (e.key === "Enter") onCommit();
          if (e.key === "Escape") onCancel();
        }}
        autoFocus
        style={{ width: "100%", height: "100%", border: "none", padding: 0 }}
      />
    ),
  },
];
```

The `editor` callback receives:

```ts
interface CellEditorInfo<TData> {
  value: unknown;                  // current value (tracks onChange calls)
  onChange: (value: unknown) => void;  // update intermediate value
  onCommit: () => void;            // save the current value and close editor
  onCancel: () => void;            // discard and close editor
  row: TData;
  rowIndex: number;
  column: GridColumnDef<TData>;
}
```

---

### Column pinning

Set `pinned: "left"` in the column definition to freeze it during horizontal scroll:

```tsx
const columns: GridColumnDef<Row>[] = [
  { id: "name", accessorKey: "name", header: "Name", type: "text", pinned: "left" },
  // ... other columns
];
```

Or control it dynamically via the `columnPinning` / `onColumnPinningChange` props.

---

### Row grouping

Enable grouping and pass the column ID(s) to group by:

```tsx
<DataGrid
  data={data}
  columns={columns}
  enableGrouping
  grouping={["status"]}           // group rows by the "status" column
  onGroupingChange={setGrouping}  // optional — control from outside
/>
```

Group rows are collapsible. Each column can have an `aggregationFn` to show summary values (`"sum"`, `"count"`, `"min"`, `"max"`, `"mean"`, or a custom function).

---

### Record detail view

Clicking the `↗` expand button opens a side panel (default) or modal showing all fields for a row as editable inputs. Navigate between records with the `↑` / `↓` arrows in the panel header.

```tsx
// Side panel (default)
<DataGrid data={data} columns={columns} recordDetailView="panel" />

// Modal dialog
<DataGrid data={data} columns={columns} recordDetailView="modal" />

// Disabled
<DataGrid data={data} columns={columns} recordDetailView={false} />
```

To react to a row being opened:

```tsx
<DataGrid
  data={data}
  columns={columns}
  onRowClick={(rowIndex, row) => console.log("opened record:", row)}
/>
```

---

### Add row / add column handlers

The grid fires callbacks but does not mutate your data — you own the state:

```tsx
function App() {
  const [data, setData] = useState<Row[]>(initialData);
  const [columns, setColumns] = useState<GridColumnDef<Row>[]>(initialColumns);

  function handleRowAdd() {
    const newRow: Row = {
      id: crypto.randomUUID(),
      title: "",
      status: "todo",
      priority: 0,
      dueDate: "",
      done: false,
    };
    setData((prev) => [...prev, newRow]);
  }

  function handleColumnAdd(partial: Partial<GridColumnDef<Row>>) {
    const id = partial.id ?? `col_${Date.now()}`;
    const newCol: GridColumnDef<Row> = {
      id,
      accessorKey: id,
      header: partial.header ?? id,
      type: partial.type ?? "text",
    };
    setColumns((prev) => [...prev, newCol]);
    // also seed the new field on every existing row
    setData((prev) => prev.map((row) => ({ ...row, [id]: null })));
  }

  return (
    <DataGrid
      data={data}
      columns={columns}
      onDataChange={setData}
      onRowAdd={handleRowAdd}
      onColumnAdd={handleColumnAdd}
    />
  );
}
```

---

### Row drag-to-reorder

Enable the drag handle and wire up the reorder callback:

```tsx
function App() {
  const [data, setData] = useState<Row[]>(initialData);

  function handleRowReorder(fromIndex: number, toIndex: number) {
    setData((prev) => {
      const next = [...prev];
      const [moved] = next.splice(fromIndex, 1);
      next.splice(toIndex, 0, moved);
      return next;
    });
  }

  return (
    <DataGrid
      data={data}
      columns={columns}
      onDataChange={setData}
      enableRowReorder
      onRowReorder={handleRowReorder}
      // note: virtualization is automatically disabled when row reorder is on
    />
  );
}
```

---

## Headless Usage (Core Only)

Use `@mix-data-grid/core` to build a completely custom UI while reusing all the logic. Wrap your components in `DataGridContext.Provider` so they can call `useDataGridContext()`:

```tsx
import { useDataGrid, DataGridContext, type GridColumnDef } from "@mix-data-grid/core";

function MyGrid({ data, columns, onDataChange }) {
  const grid = useDataGrid({ data, columns, onDataChange });

  return (
    <DataGridContext.Provider value={grid}>
      <MyHeader />
      <MyBody />
    </DataGridContext.Provider>
  );
}

function MyBody() {
  const grid = useDataGridContext();

  return (
    <table>
      <tbody>
        {grid.table.getRowModel().rows.map((row, rowIndex) => (
          <tr key={row.id}>
            {row.getVisibleCells().map((cell, colIndex) => {
              const isEditing =
                grid.editingCell?.rowIndex === rowIndex &&
                grid.editingCell?.columnIndex === colIndex;

              return (
                <td
                  key={cell.id}
                  onDoubleClick={() => grid.startEditing({ rowIndex, columnIndex: colIndex })}
                >
                  {isEditing ? (
                    <input
                      defaultValue={String(cell.getValue() ?? "")}
                      autoFocus
                      onBlur={(e) => grid.commitEdit(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") grid.commitEdit((e.target as HTMLInputElement).value);
                        if (e.key === "Escape") grid.cancelEdit();
                      }}
                    />
                  ) : (
                    String(cell.getValue() ?? "")
                  )}
                </td>
              );
            })}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
```

---

## DataGrid Instance API

The object returned by `useDataGrid` (also available via `useDataGridContext()` inside the context):

```ts
// TanStack Table — full API at tanstack.com/table/latest/docs
table: Table<TData>

// Resolved options (with defaults applied)
options: ResolvedDataGridOptions<TData>

// ── Active cell ─────────────────────────────────────────────────────────────
activeCell: { rowIndex: number; columnIndex: number } | null
setActiveCell(cell: ActiveCell | null): void

// ── Editing ─────────────────────────────────────────────────────────────────
editingCell: { rowIndex: number; columnIndex: number; originalValue: unknown } | null
startEditing(cell: ActiveCell): void
commitEdit(value: unknown): void
cancelEdit(): void

// ── Record detail ────────────────────────────────────────────────────────────
recordDetail: { isOpen: boolean; rowIndex: number | null }
openRecordDetail(rowIndex: number): void
closeRecordDetail(): void
nextRecord(): void
previousRecord(): void

// ── Data access ──────────────────────────────────────────────────────────────
columns: GridColumnDef<TData>[]
data: TData[]
getCellValue(rowIndex: number, columnId: string): unknown
setCellValue(rowIndex: number, columnId: string, value: unknown): void

// ── Row selection ────────────────────────────────────────────────────────────
getSelectedRowIndices(): number[]
deleteSelectedRows(): void

// ── Column layout ────────────────────────────────────────────────────────────
columnOrder: string[]
setColumnOrder(order: string[]): void
columnSizing: Record<string, number>
setColumnSize(columnId: string, width: number): void

// ── Filter conditions (custom filter layer on top of TanStack filters) ───────
filterConditions: FilterCondition[]
addFilterCondition(condition: Omit<FilterCondition, "id">): void
removeFilterCondition(id: string): void
updateFilterCondition(id: string, updates: Partial<FilterCondition>): void
clearFilters(): void
```

---

## Filter Operators

| Operator        | Works on              |
| --------------- | --------------------- |
| `contains`      | text                  |
| `not_contains`  | text                  |
| `equals`        | text, number, date    |
| `not_equals`    | text, number, date    |
| `starts_with`   | text                  |
| `ends_with`     | text                  |
| `is_empty`      | any                   |
| `is_not_empty`  | any                   |
| `greater_than`  | number, date          |
| `less_than`     | number, date          |
| `greater_equal` | number, date          |
| `less_equal`    | number, date          |
| `between`       | number, date          |
| `before`        | date                  |
| `after`         | date                  |
| `is_any_of`     | text, select          |

---

## Styling

The stylesheet uses `mdg-` prefixed class names. Override any of them in your own CSS:

```css
/* Example: tighter rows */
.mdg-cell {
  min-height: 28px;
  font-size: 0.75rem;
}

/* Example: custom header background */
.mdg-header {
  background-color: #1e293b;
  color: white;
}
```

Every rendered component also accepts a `className` prop. The `cn()` utility (clsx + tailwind-merge) is exported for composing classes:

```tsx
import { DataGrid, cn } from "mix-data-grid";

<DataGrid
  className={cn("border-2 border-indigo-400 rounded-xl shadow-lg")}
  data={data}
  columns={columns}
/>
```

---

## Exported Components

| Component                  | Use case                                     |
| -------------------------- | -------------------------------------------- |
| `DataGrid`                 | Root all-in-one component                    |
| `DataGridHeader`           | Column headers with sort/resize/reorder      |
| `DataGridHeaderCell`       | Single header cell                           |
| `DataGridAddColumn`        | "+" button that opens the new-column wizard  |
| `DataGridBody`             | Virtualized row container                    |
| `DataGridRow`              | Single data row                              |
| `DataGridCell`             | Single data cell (handles active/edit state) |
| `DataGridGroupRow`         | Collapsible group header row                 |
| `DataGridAddRow`           | Full-width "+ Add row" button                |
| `DataGridToolbar`          | Active filter chips bar                      |
| `DataGridSelectionToolbar` | Bulk-action bar when rows are selected       |
| `RecordDetailPanel`        | Slide-in side panel record view              |
| `RecordDetailModal`        | Centered modal record view                   |
| `RecordDetailField`        | Single field row inside a detail view        |
| `CellRenderer`             | Type-aware read-only cell renderer           |
| `CellEditor`               | Type-aware cell editor switcher              |
| `TextEditor`               | Plain text input editor                      |
| `NumberEditor`             | Number input editor                          |
| `SelectEditor`             | Select / multi-select dropdown editor        |
| `CheckboxEditor`           | Checkbox editor                              |
| `DateEditor`               | Date picker editor                           |

---

## Troubleshooting

| Symptom | Fix |
| ------- | --- |
| Grid renders but has no styles | Add `import "mix-data-grid/styles.css"` to your app entry. |
| `Cannot find module 'mix-data-grid'` | Run `npm install`. For local dev use `npm link` or a `file:` path in `package.json`. |
| React hooks errors / "Invalid hook call" | You likely have two copies of React. Run `npm ls react` and deduplicate. |
| Edits don't persist | Wire up `onDataChange={setData}` — the grid never mutates your data directly. |
| Add row does nothing | Provide `onRowAdd` — the grid fires the event but you create and append the row. |
| Virtualization and row reorder conflict | Expected — when `enableRowReorder` is `true`, virtualization is automatically turned off. |
| ESM build errors in some bundlers | Ensure your bundler resolves the `"import"` export condition, or add `resolve.conditions: ["import"]` to your Vite/webpack config. |

---

## Development

```bash
npm install          # install all workspace deps
npm run build        # build @mix-data-grid/core then mix-data-grid
npm test             # vitest run (177 tests)
npm run test:watch   # watch mode
npm run lint         # tsc --noEmit type check
npm run clean        # remove dist/ folders
```

Run the in-repo demo:

```bash
npm run build
npm run dev -w examples/react-demo   # opens http://localhost:5174
```

## License

MIT
