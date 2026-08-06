import { useState, useCallback, useMemo, useEffect } from "react";
import {
  useReactTable,
  getCoreRowModel,
  getSortedRowModel,
  getFilteredRowModel,
  getGroupedRowModel,
  getExpandedRowModel,
  type ColumnDef,
  type SortingState,
  type ColumnFiltersState,
  type ColumnPinningState,
  type RowSelectionState,
  type VisibilityState,
  type GroupingState,
  type ExpandedState,
  type ColumnSizingState,
  type ColumnOrderState,
} from "@tanstack/react-table";
import type {
  DataGridOptions,
  DataGridInstance,
  GridColumnDef,
  ActiveCell,
  EditingCell,
  RecordDetailState,
  FilterCondition,
} from "../types";
import { getColumnType } from "../column-types";
import { applyFilter } from "../filters";

let filterIdCounter = 0;

function generateFilterId(): string {
  return `filter_${++filterIdCounter}`;
}

/** Default option values */
const defaults = {
  enableEditing: true,
  enableRowSelection: true,
  enableKeyboardNavigation: true,
  enableColumnResize: true,
  enableColumnReorder: true,
  enableSorting: true,
  enableMultiSort: true,
  enableFiltering: true,
  enableGrouping: false,
  enableVirtualization: true,
  enableAddRow: true,
  enableAddColumn: true,
  recordDetailView: "panel" as const,
  enableRowReorder: false,
  enableRowIndexColumn: false,
  rowHeight: 36,
  overscan: 5,
};

export function useDataGrid<
  TData extends Record<string, unknown> = Record<string, unknown>,
>(options: DataGridOptions<TData>): DataGridInstance<TData> {
  const resolvedOptions = {
    ...defaults,
    ...options,
    enableEditing: options.enableEditing ?? defaults.enableEditing,
    enableRowSelection:
      options.enableRowSelection ?? defaults.enableRowSelection,
    enableKeyboardNavigation:
      options.enableKeyboardNavigation ?? defaults.enableKeyboardNavigation,
    enableColumnResize:
      options.enableColumnResize ?? defaults.enableColumnResize,
    enableColumnReorder:
      options.enableColumnReorder ?? defaults.enableColumnReorder,
    enableSorting: options.enableSorting ?? defaults.enableSorting,
    enableMultiSort: options.enableMultiSort ?? defaults.enableMultiSort,
    enableFiltering: options.enableFiltering ?? defaults.enableFiltering,
    enableGrouping: options.enableGrouping ?? defaults.enableGrouping,
    enableVirtualization:
      options.enableVirtualization ?? defaults.enableVirtualization,
    enableAddRow: options.enableAddRow ?? defaults.enableAddRow,
    enableAddColumn: options.enableAddColumn ?? defaults.enableAddColumn,
    recordDetailView: options.recordDetailView ?? defaults.recordDetailView,
    enableRowReorder: options.enableRowReorder ?? defaults.enableRowReorder,
    enableRowIndexColumn:
      options.enableRowIndexColumn ?? defaults.enableRowIndexColumn,
    rowHeight: options.rowHeight ?? defaults.rowHeight,
    overscan: options.overscan ?? defaults.overscan,
  };

  // ─── Internal State ─────────────────────────────────────────────────

  const [sorting, setSorting] = useState<SortingState>(options.sorting ?? []);
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>(
    options.columnFilters ?? [],
  );
  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>(
    options.columnVisibility ?? {},
  );
  const [columnPinning, setColumnPinning] = useState<ColumnPinningState>(
    options.columnPinning ?? buildInitialPinning(options.columns),
  );
  const [rowSelection, setRowSelection] = useState<RowSelectionState>(
    options.rowSelection ?? {},
  );
  const [grouping, setGrouping] = useState<GroupingState>(
    options.grouping ?? [],
  );
  const [expanded, setExpanded] = useState<ExpandedState>({});
  const [columnOrder, setColumnOrder] = useState<ColumnOrderState>(
    options.columns.map((c) => c.id),
  );
  const [columnSizing, setColumnSizing] = useState<ColumnSizingState>(
    buildInitialSizing(options.columns),
  );

  const [activeCell, setActiveCell] = useState<ActiveCell | null>(null);
  const [editingCell, setEditingCell] = useState<EditingCell | null>(null);
  const [recordDetail, setRecordDetail] = useState<RecordDetailState>({
    isOpen: false,
    rowIndex: null,
  });
  const [filterConditions, setFilterConditions] = useState<FilterCondition[]>(
    [],
  );

  // When columns are added externally, append their ids to column order so they appear
  useEffect(() => {
    const optionIds = options.columns.map((c) => c.id);
    setColumnOrder((prev) => {
      const currentIds = new Set(prev);
      const missing = optionIds.filter((id) => !currentIds.has(id));
      if (missing.length === 0) return prev;
      return [...prev, ...missing];
    });
  }, [options.columns]);

  // ─── Convert GridColumnDef to TanStack ColumnDef ─────────────────────

  const tanstackColumns = useMemo(() => {
    return options.columns.map((col) => gridColumnToTanStack(col));
  }, [options.columns]);

  // ─── Custom filter function based on filterConditions ─────────────

  const globalFilterFn = useCallback(
    (row: { getValue: (columnId: string) => unknown }) => {
      if (filterConditions.length === 0) return true;
      return filterConditions.every((condition) => {
        const value = row.getValue(condition.columnId);
        return applyFilter(value, condition.operator, condition.value);
      });
    },
    [filterConditions],
  );

  // ─── TanStack Table ──────────────────────────────────────────────────

  const table = useReactTable({
    data: options.data,
    columns: tanstackColumns,
    state: {
      sorting: options.sorting ?? sorting,
      columnFilters: options.columnFilters ?? columnFilters,
      columnVisibility: options.columnVisibility ?? columnVisibility,
      columnPinning: options.columnPinning ?? columnPinning,
      rowSelection: options.rowSelection ?? rowSelection,
      grouping: options.grouping ?? grouping,
      expanded,
      columnOrder,
      columnSizing,
    },
    onSortingChange: (updater) => {
      const newState =
        typeof updater === "function" ? updater(sorting) : updater;
      setSorting(newState);
      options.onSortingChange?.(newState);
    },
    onColumnFiltersChange: (updater) => {
      const newState =
        typeof updater === "function" ? updater(columnFilters) : updater;
      setColumnFilters(newState);
      options.onColumnFiltersChange?.(newState);
    },
    onColumnVisibilityChange: (updater) => {
      const newState =
        typeof updater === "function" ? updater(columnVisibility) : updater;
      setColumnVisibility(newState);
      options.onColumnVisibilityChange?.(newState);
    },
    onColumnPinningChange: (updater) => {
      const newState =
        typeof updater === "function" ? updater(columnPinning) : updater;
      setColumnPinning(newState);
      options.onColumnPinningChange?.(newState);
    },
    onRowSelectionChange: (updater) => {
      const newState =
        typeof updater === "function" ? updater(rowSelection) : updater;
      setRowSelection(newState);
      // Convert to indices for callback
      const indices = Object.keys(newState)
        .filter((k) => newState[k])
        .map(Number);
      options.onSelectionChange?.(indices);
      options.onRowSelectionChange?.(newState);
    },
    onGroupingChange: (updater) => {
      const newState =
        typeof updater === "function" ? updater(grouping) : updater;
      setGrouping(newState);
      options.onGroupingChange?.(newState);
    },
    onExpandedChange: setExpanded,
    onColumnOrderChange: setColumnOrder,
    onColumnSizingChange: setColumnSizing,

    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: resolvedOptions.enableSorting
      ? getSortedRowModel()
      : undefined,
    getFilteredRowModel: resolvedOptions.enableFiltering
      ? getFilteredRowModel()
      : undefined,
    getGroupedRowModel: resolvedOptions.enableGrouping
      ? getGroupedRowModel()
      : undefined,
    getExpandedRowModel: resolvedOptions.enableGrouping
      ? getExpandedRowModel()
      : undefined,

    enableRowSelection: resolvedOptions.enableRowSelection,
    enableMultiSort: resolvedOptions.enableMultiSort,
    enableColumnResizing: resolvedOptions.enableColumnResize,
    enableSorting: resolvedOptions.enableSorting,
    enableFilters: resolvedOptions.enableFiltering,
    enableGrouping: resolvedOptions.enableGrouping,

    columnResizeMode: "onChange",
    getRowId: options.getRowId ?? ((_, index) => String(index)),

    globalFilterFn: globalFilterFn as never,
  });

  // ─── Editing ─────────────────────────────────────────────────────────

  const startEditing = useCallback(
    (cell: ActiveCell) => {
      if (!resolvedOptions.enableEditing) return;
      const col = options.columns[cell.columnIndex];
      if (col && col.editable === false) return;
      const currentValue = options.data[cell.rowIndex]?.[col?.accessorKey];
      setEditingCell({
        ...cell,
        originalValue: currentValue,
      });
      setActiveCell(cell);
    },
    [resolvedOptions.enableEditing, options.columns, options.data],
  );

  const commitEdit = useCallback(
    (value: unknown) => {
      if (!editingCell) return;
      const col = options.columns[editingCell.columnIndex];
      if (!col) return;

      const oldValue = editingCell.originalValue;
      options.onCellChange?.(
        editingCell.rowIndex,
        col.accessorKey,
        value,
        oldValue,
      );

      if (options.onDataChange) {
        const newData = [...options.data];
        newData[editingCell.rowIndex] = {
          ...newData[editingCell.rowIndex],
          [col.accessorKey]: value,
        };
        options.onDataChange(newData);
      }

      setEditingCell(null);
    },
    [editingCell, options],
  );

  const cancelEdit = useCallback(() => {
    setEditingCell(null);
  }, []);

  // ─── Record Detail ──────────────────────────────────────────────────

  const openRecordDetail = useCallback(
    (rowIndex: number) => {
      if (!resolvedOptions.recordDetailView) return;
      setRecordDetail({ isOpen: true, rowIndex });
      options.onRowClick?.(rowIndex, options.data[rowIndex]);
    },
    [resolvedOptions.recordDetailView, options],
  );

  const closeRecordDetail = useCallback(() => {
    setRecordDetail({ isOpen: false, rowIndex: null });
  }, []);

  const nextRecord = useCallback(() => {
    setRecordDetail((prev) => {
      if (prev.rowIndex == null) return prev;
      const next = Math.min(prev.rowIndex + 1, options.data.length - 1);
      return { isOpen: true, rowIndex: next };
    });
  }, [options.data.length]);

  const previousRecord = useCallback(() => {
    setRecordDetail((prev) => {
      if (prev.rowIndex == null) return prev;
      const prev_ = Math.max(prev.rowIndex - 1, 0);
      return { isOpen: true, rowIndex: prev_ };
    });
  }, []);

  // ─── Cell Value Getters/Setters ──────────────────────────────────────

  const getCellValue = useCallback(
    (rowIndex: number, columnId: string) => {
      const col = options.columns.find((c) => c.id === columnId);
      if (!col) return undefined;
      return options.data[rowIndex]?.[col.accessorKey];
    },
    [options.data, options.columns],
  );

  const setCellValue = useCallback(
    (rowIndex: number, columnId: string, value: unknown) => {
      const col = options.columns.find((c) => c.id === columnId);
      if (!col) return;

      const oldValue = options.data[rowIndex]?.[col.accessorKey];
      options.onCellChange?.(rowIndex, col.accessorKey, value, oldValue);

      if (options.onDataChange) {
        const newData = [...options.data];
        newData[rowIndex] = {
          ...newData[rowIndex],
          [col.accessorKey]: value,
        };
        options.onDataChange(newData);
      }
    },
    [options],
  );

  // ─── Selection ───────────────────────────────────────────────────────

  const getSelectedRowIndices = useCallback(() => {
    const currentSelection = options.rowSelection ?? rowSelection;
    return Object.keys(currentSelection)
      .filter((k) => currentSelection[k])
      .map(Number);
  }, [options.rowSelection, rowSelection]);

  const deleteSelectedRows = useCallback(() => {
    const indices = getSelectedRowIndices();
    if (indices.length === 0) return;
    options.onRowDelete?.(indices);

    if (options.onDataChange) {
      const indexSet = new Set(indices);
      const newData = options.data.filter((_, i) => !indexSet.has(i));
      options.onDataChange(newData);
    }

    // Clear selection
    const emptySelection: RowSelectionState = {};
    setRowSelection(emptySelection);
    options.onRowSelectionChange?.(emptySelection);
  }, [getSelectedRowIndices, options]);

  // ─── Column Order & Sizing ───────────────────────────────────────────

  const setColumnOrderWrapper = useCallback(
    (order: string[]) => {
      setColumnOrder(order);
      options.onColumnReorder?.(order);
    },
    [options],
  );

  const setColumnSize = useCallback(
    (columnId: string, width: number) => {
      setColumnSizing((prev) => ({ ...prev, [columnId]: width }));
      options.onColumnResize?.(columnId, width);
    },
    [options],
  );

  // ─── Filter Conditions ───────────────────────────────────────────────

  const addFilterCondition = useCallback(
    (condition: Omit<FilterCondition, "id">) => {
      setFilterConditions((prev) => [
        ...prev,
        { ...condition, id: generateFilterId() },
      ]);
    },
    [],
  );

  const removeFilterCondition = useCallback((id: string) => {
    setFilterConditions((prev) => prev.filter((c) => c.id !== id));
  }, []);

  const updateFilterCondition = useCallback(
    (id: string, updates: Partial<FilterCondition>) => {
      setFilterConditions((prev) =>
        prev.map((c) => (c.id === id ? { ...c, ...updates } : c)),
      );
    },
    [],
  );

  const clearFilters = useCallback(() => {
    setFilterConditions([]);
  }, []);

  // ─── Return Instance ─────────────────────────────────────────────────

  return {
    table,
    options: resolvedOptions,
    activeCell,
    setActiveCell,
    editingCell,
    startEditing,
    commitEdit,
    cancelEdit,
    recordDetail,
    openRecordDetail,
    closeRecordDetail,
    nextRecord,
    previousRecord,
    columns: options.columns,
    data: options.data,
    getCellValue,
    setCellValue,
    getSelectedRowIndices,
    deleteSelectedRows,
    columnOrder,
    setColumnOrder: setColumnOrderWrapper,
    columnSizing,
    setColumnSize,
    filterConditions,
    addFilterCondition,
    removeFilterCondition,
    updateFilterCondition,
    clearFilters,
  };
}

// ─── Helpers ────────────────────────────────────────────────────────────

function buildInitialPinning<TData>(
  columns: GridColumnDef<TData>[],
): ColumnPinningState {
  const left: string[] = [];
  const right: string[] = [];

  for (const col of columns) {
    if (col.pinned === "left") left.push(col.id);
    else if (col.pinned === "right") right.push(col.id);
  }

  return { left, right };
}

function buildInitialSizing<TData>(
  columns: GridColumnDef<TData>[],
): ColumnSizingState {
  const sizing: ColumnSizingState = {};
  for (const col of columns) {
    if (col.width) sizing[col.id] = col.width;
  }
  return sizing;
}

function gridColumnToTanStack<TData extends Record<string, unknown>>(
  col: GridColumnDef<TData>,
): ColumnDef<TData, unknown> {
  const colType = getColumnType(col.type);

  return {
    id: col.id,
    accessorKey: col.accessorKey,
    header: col.header,
    size: col.width ?? 150,
    minSize: col.minWidth ?? 80,
    maxSize: col.maxWidth ?? 800,
    enableResizing: col.resizable !== false,
    enableSorting: col.sortable !== false,
    enableColumnFilter: col.filterable !== false,
    enableGrouping: true,
    sortingFn: (rowA, rowB, columnId) => {
      const a = rowA.getValue(columnId);
      const b = rowB.getValue(columnId);
      return colType.compare(a, b);
    },
    aggregationFn: col.aggregationFn as never,
    meta: {
      gridColumn: col,
      columnType: colType,
    },
  };
}
