import type {
  SortingState,
  ColumnFiltersState,
  VisibilityState,
  ColumnPinningState,
  ExpandedState,
  GroupingState,
  RowSelectionState,
  Row,
  Table,
  Header,
  Cell,
} from "@tanstack/react-table";

// ─── Column Type System ───────────────────────────────────────────────

export type ColumnType =
  | "text"
  | "number"
  | "select"
  | "multi-select"
  | "date"
  | "checkbox"
  | "url"
  | "email"
  | "attachment";

export interface SelectOption {
  value: string;
  label: string;
  color?: string;
}

export interface ColumnTypeMeta {
  type: ColumnType;
  options?: SelectOption[];
  dateFormat?: string;
  placeholder?: string;
  required?: boolean;
  /** Custom validation function */
  validate?: (value: unknown) => string | null;
}

// ─── Column Definition ───────────────────────────────────────────────

export interface GridColumnDef<TData = unknown> {
  /** Unique column identifier */
  id: string;
  /** Accessor key for the data field */
  accessorKey: string;
  /** Display name in header */
  header: string;
  /** Column type (determines renderer/editor) */
  type: ColumnType;
  /** Width in pixels (default: 150) */
  width?: number;
  /** Minimum width in pixels (default: 80) */
  minWidth?: number;
  /** Maximum width in pixels */
  maxWidth?: number;
  /** Whether the column is resizable (default: true) */
  resizable?: boolean;
  /** Whether the column is sortable (default: true) */
  sortable?: boolean;
  /** Whether the column is filterable (default: true) */
  filterable?: boolean;
  /** Whether the column is editable (default: true) */
  editable?: boolean;
  /** Whether the column can be hidden (default: true) */
  hideable?: boolean;
  /** Pin column to left or right */
  pinned?: "left" | "right" | false;
  /** Column type metadata (options, format, etc.) */
  meta?: ColumnTypeMeta;
  /** Custom cell renderer */
  cell?: (info: CellRenderInfo<TData>) => React.ReactNode;
  /** Custom editor renderer */
  editor?: (info: CellEditorInfo<TData>) => React.ReactNode;
  /** Custom header renderer */
  headerCell?: (info: HeaderRenderInfo<TData>) => React.ReactNode;
  /** Aggregation function for grouping */
  aggregationFn?:
    | "sum"
    | "count"
    | "min"
    | "max"
    | "mean"
    | ((values: unknown[]) => unknown);
}

// ─── Cell Info Types ──────────────────────────────────────────────────

export interface CellRenderInfo<TData = unknown> {
  value: unknown;
  row: TData;
  rowIndex: number;
  column: GridColumnDef<TData>;
  isActive: boolean;
  isEditing: boolean;
}

export interface CellEditorInfo<TData = unknown> {
  value: unknown;
  onChange: (value: unknown) => void;
  onCommit: () => void;
  onCancel: () => void;
  row: TData;
  rowIndex: number;
  column: GridColumnDef<TData>;
}

export interface HeaderRenderInfo<TData = unknown> {
  column: GridColumnDef<TData>;
  sortDirection: "asc" | "desc" | false;
  isSorted: boolean;
  toggleSort: () => void;
}

// ─── Active Cell ──────────────────────────────────────────────────────

export interface ActiveCell {
  rowIndex: number;
  columnIndex: number;
}

// ─── Editing State ────────────────────────────────────────────────────

export interface EditingCell extends ActiveCell {
  originalValue: unknown;
}

// ─── Filter Types ─────────────────────────────────────────────────────

export type FilterOperator =
  | "contains"
  | "not_contains"
  | "equals"
  | "not_equals"
  | "starts_with"
  | "ends_with"
  | "is_empty"
  | "is_not_empty"
  | "greater_than"
  | "less_than"
  | "greater_equal"
  | "less_equal"
  | "between"
  | "before"
  | "after"
  | "is_any_of";

export interface FilterCondition {
  id: string;
  columnId: string;
  operator: FilterOperator;
  value: unknown;
}

// ─── Record Detail View ───────────────────────────────────────────────

export type RecordDetailMode = "panel" | "modal" | false;

export interface RecordDetailState {
  isOpen: boolean;
  rowIndex: number | null;
}

// ─── DataGrid Options ─────────────────────────────────────────────────

export interface DataGridOptions<
  TData extends Record<string, unknown> = Record<string, unknown>,
> {
  /** The data array */
  data: TData[];
  /** Column definitions */
  columns: GridColumnDef<TData>[];
  /** Callback when data changes (for controlled updates) */
  onDataChange?: (data: TData[]) => void;
  /** Callback when a cell value changes */
  onCellChange?: (
    rowIndex: number,
    columnId: string,
    value: unknown,
    oldValue: unknown,
  ) => void;
  /** Callback when a row is added */
  onRowAdd?: () => void;
  /** Callback when rows are deleted */
  onRowDelete?: (rowIndices: number[]) => void;
  /** Callback when a column is added */
  onColumnAdd?: (column: Partial<GridColumnDef<TData>>) => void;
  /** Callback when a column is deleted */
  onColumnDelete?: (columnId: string) => void;
  /** Callback when column order changes */
  onColumnReorder?: (columnIds: string[]) => void;
  /** Callback when column is resized */
  onColumnResize?: (columnId: string, width: number) => void;
  /** Callback when selection changes */
  onSelectionChange?: (selectedRowIndices: number[]) => void;
  /** Callback when a row is clicked (for record detail) */
  onRowClick?: (rowIndex: number, row: TData) => void;
  /** Callback when rows are reordered via drag (fromIndex, toIndex) */
  onRowReorder?: (fromIndex: number, toIndex: number) => void;

  // ─── Feature Toggles ─────────────────────
  /** Enable inline cell editing (default: true) */
  enableEditing?: boolean;
  /** Enable row selection with checkboxes (default: true) */
  enableRowSelection?: boolean;
  /** Enable keyboard navigation (default: true) */
  enableKeyboardNavigation?: boolean;
  /** Enable column resizing (default: true) */
  enableColumnResize?: boolean;
  /** Enable column reordering via drag (default: true) */
  enableColumnReorder?: boolean;
  /** Enable sorting (default: true) */
  enableSorting?: boolean;
  /** Enable multi-column sorting (default: true) */
  enableMultiSort?: boolean;
  /** Enable filtering (default: true) */
  enableFiltering?: boolean;
  /** Enable row grouping (default: false) */
  enableGrouping?: boolean;
  /** Enable virtualized scrolling (default: true) */
  enableVirtualization?: boolean;
  /** Enable add row button (default: true) */
  enableAddRow?: boolean;
  /** Enable add column button (default: true) */
  enableAddColumn?: boolean;
  /** Enable row reorder via drag handle (default: false) */
  enableRowReorder?: boolean;
  /** Show row index column (1, 2, 3...) (default: false) */
  enableRowIndexColumn?: boolean;
  /** Record detail view mode */
  recordDetailView?: RecordDetailMode;

  // ─── Controlled State ─────────────────────
  /** Controlled sorting state */
  sorting?: SortingState;
  /** Controlled sorting state setter */
  onSortingChange?: (sorting: SortingState) => void;
  /** Controlled filter state */
  columnFilters?: ColumnFiltersState;
  /** Controlled filter state setter */
  onColumnFiltersChange?: (filters: ColumnFiltersState) => void;
  /** Controlled grouping state */
  grouping?: GroupingState;
  /** Controlled grouping state setter */
  onGroupingChange?: (grouping: GroupingState) => void;
  /** Controlled row selection state */
  rowSelection?: RowSelectionState;
  /** Controlled row selection state setter */
  onRowSelectionChange?: (selection: RowSelectionState) => void;
  /** Controlled column visibility state */
  columnVisibility?: VisibilityState;
  /** Controlled column visibility state setter */
  onColumnVisibilityChange?: (visibility: VisibilityState) => void;
  /** Controlled column pinning state */
  columnPinning?: ColumnPinningState;
  /** Controlled column pinning state setter */
  onColumnPinningChange?: (pinning: ColumnPinningState) => void;

  // ─── Virtualization ───────────────────────
  /** Estimated row height in pixels (default: 36) */
  rowHeight?: number;
  /** Number of rows to render outside visible area (default: 5) */
  overscan?: number;

  /** Get a unique row ID */
  getRowId?: (row: TData, index: number) => string;

  /** Custom className for the grid container */
  className?: string;
}

// ─── DataGrid Instance ────────────────────────────────────────────────

export interface DataGridInstance<
  TData extends Record<string, unknown> = Record<string, unknown>,
> {
  /** TanStack Table instance */
  table: Table<TData>;
  /** The resolved options */
  options: Required<
    Pick<
      DataGridOptions<TData>,
      | "enableEditing"
      | "enableRowSelection"
      | "enableKeyboardNavigation"
      | "enableColumnResize"
      | "enableColumnReorder"
      | "enableSorting"
      | "enableMultiSort"
      | "enableFiltering"
      | "enableGrouping"
      | "enableVirtualization"
      | "enableAddRow"
      | "enableAddColumn"
      | "recordDetailView"
      | "enableRowReorder"
      | "enableRowIndexColumn"
      | "rowHeight"
      | "overscan"
    >
  > &
    DataGridOptions<TData>;

  /** Currently active cell */
  activeCell: ActiveCell | null;
  /** Set active cell */
  setActiveCell: (cell: ActiveCell | null) => void;

  /** Currently editing cell */
  editingCell: EditingCell | null;
  /** Start editing a cell */
  startEditing: (cell: ActiveCell) => void;
  /** Commit the current edit */
  commitEdit: (value: unknown) => void;
  /** Cancel the current edit */
  cancelEdit: () => void;

  /** Record detail state */
  recordDetail: RecordDetailState;
  /** Open record detail for a row */
  openRecordDetail: (rowIndex: number) => void;
  /** Close record detail */
  closeRecordDetail: () => void;
  /** Navigate to next record in detail view */
  nextRecord: () => void;
  /** Navigate to previous record in detail view */
  previousRecord: () => void;

  /** Column definitions (resolved) */
  columns: GridColumnDef<TData>[];
  /** Current data */
  data: TData[];

  /** Get cell value */
  getCellValue: (rowIndex: number, columnId: string) => unknown;
  /** Set cell value */
  setCellValue: (rowIndex: number, columnId: string, value: unknown) => void;

  /** Get selected row indices */
  getSelectedRowIndices: () => number[];
  /** Delete selected rows */
  deleteSelectedRows: () => void;

  /** Column order (array of column IDs) */
  columnOrder: string[];
  /** Set column order */
  setColumnOrder: (order: string[]) => void;

  /** Column sizing state */
  columnSizing: Record<string, number>;
  /** Set column size */
  setColumnSize: (columnId: string, width: number) => void;

  /** Filter conditions */
  filterConditions: FilterCondition[];
  /** Add a filter condition */
  addFilterCondition: (condition: Omit<FilterCondition, "id">) => void;
  /** Remove a filter condition */
  removeFilterCondition: (id: string) => void;
  /** Update a filter condition */
  updateFilterCondition: (
    id: string,
    updates: Partial<FilterCondition>,
  ) => void;
  /** Clear all filter conditions */
  clearFilters: () => void;
}

// ─── Re-exports from TanStack ─────────────────────────────────────────

export type {
  SortingState,
  ColumnFiltersState,
  VisibilityState,
  ColumnPinningState,
  ExpandedState,
  GroupingState,
  RowSelectionState,
  Row,
  Table,
  Header,
  Cell,
};
