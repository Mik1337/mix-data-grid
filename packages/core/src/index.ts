// ─── Types ────────────────────────────────────────────────────────────
export type {
  ColumnType,
  SelectOption,
  ColumnTypeMeta,
  GridColumnDef,
  CellRenderInfo,
  CellEditorInfo,
  HeaderRenderInfo,
  ActiveCell,
  EditingCell,
  FilterOperator,
  FilterCondition,
  RecordDetailMode,
  RecordDetailState,
  DataGridOptions,
  DataGridInstance,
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
} from './types'

// ─── Hooks ────────────────────────────────────────────────────────────
export { useDataGrid } from './hooks/use-data-grid'
export { DataGridContext, useDataGridContext } from './hooks/use-grid-context'

// ─── Column Types ─────────────────────────────────────────────────────
export {
  getColumnType,
  registerColumnType,
  getColumnTypeRegistry,
  type ColumnTypeDefinition,
} from './column-types'

// ─── Filters ──────────────────────────────────────────────────────────
export {
  getFilterFn,
  applyFilter,
  filterOperatorLabels,
  type FilterFn,
} from './filters'

// ─── Utils ────────────────────────────────────────────────────────────
export {
  Keys,
  isNavigationKey,
  isPrintableKey,
  isModifierKey,
  getNextCellPosition,
} from './utils/keyboard'

export {
  copyToClipboard,
  readFromClipboard,
  formatCellForClipboard,
  parseClipboardData,
} from './utils/clipboard'
