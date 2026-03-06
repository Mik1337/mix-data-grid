// ─── Main Component ───────────────────────────────────────────────────
export { DataGrid, type DataGridProps } from './data-grid'

// ─── Sub-components (for composition) ─────────────────────────────────
export { DataGridHeader } from './components/header/data-grid-header'
export { DataGridHeaderCell } from './components/header/data-grid-header-cell'
export { DataGridAddColumn } from './components/header/data-grid-add-column'
export { DataGridBody } from './components/body/data-grid-body'
export { DataGridRow } from './components/body/data-grid-row'
export { DataGridCell } from './components/body/data-grid-cell'
export { DataGridGroupRow } from './components/body/data-grid-group-row'
export { DataGridAddRow } from './components/body/data-grid-add-row'
export { CellRenderer } from './components/body/cell-renderer'
export { CellEditor } from './components/body/cell-editor'
export { DataGridToolbar } from './components/toolbar/data-grid-toolbar'
export { DataGridSelectionToolbar } from './components/toolbar/selection-toolbar'
export { RecordDetailPanel } from './components/record-detail/record-detail-panel'
export { RecordDetailModal } from './components/record-detail/record-detail-modal'
export { RecordDetailField } from './components/record-detail/record-detail-field'

// ─── Editors ──────────────────────────────────────────────────────────
export { TextEditor } from './components/editors/text-editor'
export { NumberEditor } from './components/editors/number-editor'
export { SelectEditor } from './components/editors/select-editor'
export { CheckboxEditor } from './components/editors/checkbox-editor'
export { DateEditor } from './components/editors/date-editor'

// ─── Utilities ────────────────────────────────────────────────────────
export { cn } from './cn'

// ─── Re-export core ───────────────────────────────────────────────────
export {
  useDataGrid,
  useDataGridContext,
  DataGridContext,
  getColumnType,
  registerColumnType,
  getColumnTypeRegistry,
  getFilterFn,
  applyFilter,
  filterOperatorLabels,
  Keys,
  isNavigationKey,
  isPrintableKey,
  isModifierKey,
  getNextCellPosition,
  copyToClipboard,
  readFromClipboard,
  formatCellForClipboard,
  parseClipboardData,
} from '@mix-data-grid/core'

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
  ColumnTypeDefinition,
  FilterFn,
  SortingState,
  ColumnFiltersState,
  VisibilityState,
  ColumnPinningState,
  ExpandedState,
  GroupingState,
  RowSelectionState,
} from '@mix-data-grid/core'
