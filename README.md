# mix-data-grid

An Airtable-like React data grid with inline editing, sorting, filtering, virtualization, and more. Built on [TanStack Table](https://tanstack.com/table) with a shadcn-inspired architecture: a headless core package for logic and a styled React component package using Tailwind CSS.

## Features

- **Inline cell editing** — double-click or press Enter to edit, Escape to cancel
- **9 column types** — text, number, select, multi-select, date, checkbox, url, email, attachment
- **Keyboard navigation** — arrow keys, Tab, Enter, Home/End, Ctrl+arrows, copy/paste
- **Virtualized scrolling** — handles thousands of rows via `@tanstack/react-virtual`
- **Sorting** — click headers, multi-sort with Shift+click
- **Filtering** — 16 filter operators (contains, equals, between, before/after, etc.)
- **Column pinning** — freeze columns to the left with sticky positioning
- **Column resizing** — drag column borders to resize
- **Column reordering** — reorder via drag and drop (`@dnd-kit`)
- **Row selection** — checkbox column with select-all and bulk delete
- **Row grouping** — collapsible groups with aggregate counts
- **Record detail view** — side panel or modal dialog with prev/next navigation
- **Add row/column UX** — "+" buttons and a new-column wizard with type picker
- **Fully typed** — complete TypeScript support with generic data types

## Architecture

```
mix-data-grid-monorepo/
├── packages/core/        @mix-data-grid/core  — headless hooks, types, logic
└── packages/react/       mix-data-grid         — styled React components (Tailwind)
```

**`@mix-data-grid/core`** contains the `useDataGrid` hook, type definitions, column type registry, filter system, keyboard utilities, and clipboard helpers. It has no UI — use it to build your own components.

**`mix-data-grid`** provides ready-to-use styled components (`<DataGrid>`, `<DataGridHeader>`, `<DataGridBody>`, etc.) that compose the core hook with Tailwind-based styles. Every component accepts `className` for customization via `cn()` (clsx + tailwind-merge).

## Installation

```bash
# Styled components (includes core as a dependency)
npm install mix-data-grid

# Or headless core only
npm install @mix-data-grid/core
```

### Peer dependencies

```bash
npm install react react-dom
```

## Quick Start

```tsx
import { useState } from 'react'
import { DataGrid, type GridColumnDef } from 'mix-data-grid'
import 'mix-data-grid/styles.css'

interface Task {
  id: string
  title: string
  status: string
  priority: number
  dueDate: string
  done: boolean
}

const columns: GridColumnDef<Task>[] = [
  { id: 'title', accessorKey: 'title', header: 'Title', type: 'text' },
  {
    id: 'status',
    accessorKey: 'status',
    header: 'Status',
    type: 'select',
    meta: {
      type: 'select',
      options: [
        { value: 'todo', label: 'To Do', color: '#ef4444' },
        { value: 'in-progress', label: 'In Progress', color: '#f59e0b' },
        { value: 'done', label: 'Done', color: '#22c55e' },
      ],
    },
  },
  { id: 'priority', accessorKey: 'priority', header: 'Priority', type: 'number' },
  { id: 'dueDate', accessorKey: 'dueDate', header: 'Due Date', type: 'date' },
  { id: 'done', accessorKey: 'done', header: 'Complete', type: 'checkbox' },
]

function App() {
  const [data, setData] = useState<Task[]>([
    { id: '1', title: 'Design mockups', status: 'done', priority: 1, dueDate: '2025-01-15', done: true },
    { id: '2', title: 'Build API', status: 'in-progress', priority: 2, dueDate: '2025-02-01', done: false },
    { id: '3', title: 'Write tests', status: 'todo', priority: 3, dueDate: '2025-02-15', done: false },
  ])

  return (
    <DataGrid
      data={data}
      columns={columns}
      onDataChange={setData}
      onCellChange={(rowIndex, columnId, value, oldValue) => {
        console.log(`Cell [${rowIndex}, ${columnId}]: ${oldValue} → ${value}`)
      }}
      getRowId={(row) => row.id}
    />
  )
}
```

## Column Types

| Type | Description | Editor |
|------|-------------|--------|
| `text` | Plain text | Text input |
| `number` | Numeric values | Number input |
| `select` | Single selection from options | Dropdown |
| `multi-select` | Multiple selections | Multi-select dropdown |
| `date` | Date values | Date picker input |
| `checkbox` | Boolean toggle | Checkbox (Space key toggles) |
| `url` | URLs (rendered as links) | Text input with validation |
| `email` | Email addresses (rendered as mailto links) | Text input with validation |
| `attachment` | File references | Display-only |

### Column Definition

```ts
interface GridColumnDef<TData> {
  id: string              // Unique column identifier
  accessorKey: string     // Data field key
  header: string          // Display name
  type: ColumnType        // Column type (determines renderer/editor)
  width?: number          // Width in px (default: 150)
  minWidth?: number       // Min width in px (default: 80)
  maxWidth?: number       // Max width in px
  resizable?: boolean     // Enable resize (default: true)
  sortable?: boolean      // Enable sort (default: true)
  filterable?: boolean    // Enable filter (default: true)
  editable?: boolean      // Enable editing (default: true)
  pinned?: 'left' | 'right' | false
  meta?: ColumnTypeMeta   // Type-specific config (options, dateFormat, etc.)
  cell?: (info) => ReactNode      // Custom cell renderer
  editor?: (info) => ReactNode    // Custom cell editor
  headerCell?: (info) => ReactNode // Custom header renderer
  aggregationFn?: 'sum' | 'count' | 'min' | 'max' | 'mean' | ((values: unknown[]) => unknown)
}
```

## DataGrid Props

All props from `DataGridOptions` are passed directly to `<DataGrid>`:

```ts
interface DataGridOptions<TData> {
  // Required
  data: TData[]
  columns: GridColumnDef<TData>[]

  // Callbacks
  onDataChange?: (data: TData[]) => void
  onCellChange?: (rowIndex: number, columnId: string, value: unknown, oldValue: unknown) => void
  onRowAdd?: () => void
  onRowDelete?: (rowIndices: number[]) => void
  onColumnAdd?: (column: Partial<GridColumnDef<TData>>) => void
  onColumnDelete?: (columnId: string) => void
  onColumnReorder?: (columnIds: string[]) => void
  onColumnResize?: (columnId: string, width: number) => void
  onSelectionChange?: (selectedRowIndices: number[]) => void
  onRowClick?: (rowIndex: number, row: TData) => void

  // Feature toggles (all default to true, except enableGrouping which defaults to false)
  enableEditing?: boolean
  enableRowSelection?: boolean
  enableKeyboardNavigation?: boolean
  enableColumnResize?: boolean
  enableColumnReorder?: boolean
  enableSorting?: boolean
  enableMultiSort?: boolean
  enableFiltering?: boolean
  enableGrouping?: boolean        // default: false
  enableVirtualization?: boolean
  enableAddRow?: boolean
  enableAddColumn?: boolean
  recordDetailView?: 'panel' | 'modal' | false  // default: 'panel'

  // Controlled state (optional — uncontrolled by default)
  sorting?: SortingState
  onSortingChange?: (sorting: SortingState) => void
  columnFilters?: ColumnFiltersState
  onColumnFiltersChange?: (filters: ColumnFiltersState) => void
  grouping?: GroupingState
  onGroupingChange?: (grouping: GroupingState) => void
  rowSelection?: RowSelectionState
  onRowSelectionChange?: (selection: RowSelectionState) => void
  columnVisibility?: VisibilityState
  onColumnVisibilityChange?: (visibility: VisibilityState) => void
  columnPinning?: ColumnPinningState
  onColumnPinningChange?: (pinning: ColumnPinningState) => void

  // Virtualization
  rowHeight?: number   // default: 36
  overscan?: number    // default: 5

  // Misc
  getRowId?: (row: TData, index: number) => string
  className?: string
}
```

## Headless Usage (Core Only)

Use `@mix-data-grid/core` directly to build completely custom UI:

```tsx
import { useDataGrid, type GridColumnDef, type DataGridOptions } from '@mix-data-grid/core'

function CustomGrid({ data, columns }: { data: MyData[]; columns: GridColumnDef<MyData>[] }) {
  const grid = useDataGrid({ data, columns, onDataChange: /* ... */ })

  return (
    <table>
      <thead>
        <tr>
          {grid.table.getHeaderGroups().map(headerGroup =>
            headerGroup.headers.map(header => (
              <th key={header.id} onClick={header.column.getToggleSortingHandler()}>
                {header.column.columnDef.header as string}
                {header.column.getIsSorted() === 'asc' ? ' ↑' : header.column.getIsSorted() === 'desc' ? ' ↓' : ''}
              </th>
            ))
          )}
        </tr>
      </thead>
      <tbody>
        {grid.table.getRowModel().rows.map((row, rowIndex) => (
          <tr key={row.id}>
            {row.getVisibleCells().map((cell, colIndex) => (
              <td
                key={cell.id}
                onDoubleClick={() => grid.startEditing({ rowIndex, columnIndex: colIndex })}
              >
                {grid.editingCell?.rowIndex === rowIndex && grid.editingCell?.columnIndex === colIndex
                  ? <input defaultValue={String(cell.getValue())} onBlur={(e) => grid.commitEdit(e.target.value)} />
                  : String(cell.getValue() ?? '')
                }
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  )
}
```

## DataGrid Instance API

The `useDataGrid` hook returns a `DataGridInstance` with the following API:

```ts
interface DataGridInstance<TData> {
  table: Table<TData>                           // TanStack Table instance
  options: ResolvedOptions                       // Resolved options with defaults

  // Active cell
  activeCell: ActiveCell | null
  setActiveCell: (cell: ActiveCell | null) => void

  // Editing
  editingCell: EditingCell | null
  startEditing: (cell: ActiveCell) => void
  commitEdit: (value: unknown) => void
  cancelEdit: () => void

  // Record detail
  recordDetail: RecordDetailState
  openRecordDetail: (rowIndex: number) => void
  closeRecordDetail: () => void
  nextRecord: () => void
  previousRecord: () => void

  // Data
  columns: GridColumnDef<TData>[]
  data: TData[]
  getCellValue: (rowIndex: number, columnId: string) => unknown
  setCellValue: (rowIndex: number, columnId: string, value: unknown) => void

  // Selection
  getSelectedRowIndices: () => number[]
  deleteSelectedRows: () => void

  // Column layout
  columnOrder: string[]
  setColumnOrder: (order: string[]) => void
  columnSizing: Record<string, number>
  setColumnSize: (columnId: string, width: number) => void

  // Filtering
  filterConditions: FilterCondition[]
  addFilterCondition: (condition: Omit<FilterCondition, 'id'>) => void
  removeFilterCondition: (id: string) => void
  updateFilterCondition: (id: string, updates: Partial<FilterCondition>) => void
  clearFilters: () => void
}
```

## Keyboard Shortcuts

| Key | Action |
|-----|--------|
| Arrow keys | Navigate between cells |
| Tab / Shift+Tab | Move to next/previous cell |
| Enter | Start editing active cell |
| Escape | Cancel edit / close detail / deselect |
| Delete / Backspace | Clear cell value |
| Space | Toggle checkbox cells |
| Home / End | Jump to first/last column |
| Ctrl+Home / Ctrl+End | Jump to first/last row |
| Ctrl+C | Copy cell value |
| Ctrl+V | Paste into cell |
| Any printable key | Start editing with that character |

## Customizing Styles

Every component accepts a `className` prop. The `cn()` utility (clsx + tailwind-merge) is exported for composing classes:

```tsx
import { DataGrid, cn } from 'mix-data-grid'

<DataGrid
  className="border-2 border-blue-500 rounded-lg"
  data={data}
  columns={columns}
  onDataChange={setData}
/>
```

The default styles use CSS classes prefixed with `mdg-` (e.g., `mdg-grid`, `mdg-header`, `mdg-cell`). Override them in your CSS or use Tailwind's `@apply` directive.

## Exported Components

The react package exports all sub-components for granular composition:

| Component | Description |
|-----------|-------------|
| `DataGrid` | Root component (includes everything) |
| `DataGridHeader` | Column headers with sort indicators |
| `DataGridHeaderCell` | Individual header cell |
| `DataGridBody` | Virtualized row container |
| `DataGridRow` | Single data row |
| `DataGridCell` | Single data cell |
| `DataGridGroupRow` | Collapsible group header row |
| `DataGridAddRow` | "Add row" button row |
| `DataGridAddColumn` | "Add column" button header |
| `DataGridToolbar` | Filter bar |
| `DataGridSelectionToolbar` | Bulk actions toolbar |
| `RecordDetailPanel` | Side panel record detail view |
| `RecordDetailModal` | Modal record detail view |
| `RecordDetailField` | Individual field in record detail |
| `CellRenderer` | Type-specific read-only cell renderer |
| `CellEditor` | Type-specific cell editor |
| `TextEditor` | Text input editor |
| `NumberEditor` | Number input editor |
| `SelectEditor` | Select dropdown editor |
| `CheckboxEditor` | Checkbox editor |
| `DateEditor` | Date picker editor |

## Filter Operators

| Operator | Description |
|----------|-------------|
| `contains` | Text contains value |
| `not_contains` | Text does not contain value |
| `equals` | Exact match |
| `not_equals` | Not equal |
| `starts_with` | Text starts with value |
| `ends_with` | Text ends with value |
| `is_empty` | Value is empty/null |
| `is_not_empty` | Value is not empty |
| `greater_than` | Number/date greater than |
| `less_than` | Number/date less than |
| `greater_equal` | Greater than or equal |
| `less_equal` | Less than or equal |
| `between` | Between two values |
| `before` | Date before value |
| `after` | Date after value |
| `is_any_of` | Value is one of a set |

## Development

```bash
# Install dependencies
npm install

# Build both packages (core first, then react)
npm run build

# Run tests
npm test

# Watch mode
npm run test:watch

# Type checking
npm run lint

# Clean build artifacts
npm run clean
```

## Tech Stack

- [TanStack Table v8](https://tanstack.com/table) — core table logic
- [TanStack Virtual v3](https://tanstack.com/virtual) — row virtualization
- [@dnd-kit](https://dndkit.com/) — drag and drop for column reordering
- [Tailwind CSS](https://tailwindcss.com/) — default styling
- [clsx](https://github.com/lukeed/clsx) + [tailwind-merge](https://github.com/dcastil/tailwind-merge) — class composition
- [date-fns](https://date-fns.org/) — date formatting
- [Vite](https://vite.dev/) — build tooling
- [Vitest](https://vitest.dev/) + [React Testing Library](https://testing-library.com/docs/react-testing-library/intro/) — testing

## License

MIT
