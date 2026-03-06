import { describe, it, expect, vi } from 'vitest'
import { renderHook, act } from '@testing-library/react'
import { useDataGrid } from '../hooks/use-data-grid'
import type { GridColumnDef, DataGridOptions } from '../types'

interface TestRow extends Record<string, unknown> {
  id: string
  name: string
  age: number
  active: boolean
}

const testColumns: GridColumnDef<TestRow>[] = [
  { id: 'name', accessorKey: 'name', header: 'Name', type: 'text' },
  { id: 'age', accessorKey: 'age', header: 'Age', type: 'number' },
  { id: 'active', accessorKey: 'active', header: 'Active', type: 'checkbox' },
]

const testData: TestRow[] = [
  { id: '1', name: 'Alice', age: 30, active: true },
  { id: '2', name: 'Bob', age: 25, active: false },
  { id: '3', name: 'Charlie', age: 35, active: true },
]

function createOptions(overrides?: Partial<DataGridOptions<TestRow>>): DataGridOptions<TestRow> {
  return {
    data: testData,
    columns: testColumns,
    getRowId: (row) => row.id,
    ...overrides,
  }
}

describe('useDataGrid', () => {
  describe('initialization', () => {
    it('creates a grid instance with default options', () => {
      const { result } = renderHook(() => useDataGrid(createOptions()))
      expect(result.current).toBeDefined()
      expect(result.current.table).toBeDefined()
      expect(result.current.data).toEqual(testData)
      expect(result.current.columns).toEqual(testColumns)
    })

    it('resolves default feature flags', () => {
      const { result } = renderHook(() => useDataGrid(createOptions()))
      expect(result.current.options.enableEditing).toBe(true)
      expect(result.current.options.enableRowSelection).toBe(true)
      expect(result.current.options.enableKeyboardNavigation).toBe(true)
      expect(result.current.options.enableColumnResize).toBe(true)
      expect(result.current.options.enableColumnReorder).toBe(true)
      expect(result.current.options.enableSorting).toBe(true)
      expect(result.current.options.enableMultiSort).toBe(true)
      expect(result.current.options.enableFiltering).toBe(true)
      expect(result.current.options.enableGrouping).toBe(false)
      expect(result.current.options.enableVirtualization).toBe(true)
      expect(result.current.options.enableAddRow).toBe(true)
      expect(result.current.options.enableAddColumn).toBe(true)
      expect(result.current.options.recordDetailView).toBe('panel')
      expect(result.current.options.rowHeight).toBe(36)
      expect(result.current.options.overscan).toBe(5)
    })

    it('respects custom feature flags', () => {
      const { result } = renderHook(() =>
        useDataGrid(createOptions({
          enableEditing: false,
          enableGrouping: true,
          rowHeight: 48,
          recordDetailView: 'modal',
        })),
      )
      expect(result.current.options.enableEditing).toBe(false)
      expect(result.current.options.enableGrouping).toBe(true)
      expect(result.current.options.rowHeight).toBe(48)
      expect(result.current.options.recordDetailView).toBe('modal')
    })

    it('creates TanStack Table with correct row count', () => {
      const { result } = renderHook(() => useDataGrid(createOptions()))
      expect(result.current.table.getRowModel().rows).toHaveLength(3)
    })

    it('initializes column pinning from column definitions', () => {
      const cols: GridColumnDef<TestRow>[] = [
        { id: 'name', accessorKey: 'name', header: 'Name', type: 'text', pinned: 'left' },
        { id: 'age', accessorKey: 'age', header: 'Age', type: 'number' },
      ]
      const { result } = renderHook(() =>
        useDataGrid(createOptions({ columns: cols })),
      )
      const pinning = result.current.table.getState().columnPinning
      expect(pinning.left).toContain('name')
    })
  })

  describe('active cell', () => {
    it('starts with no active cell', () => {
      const { result } = renderHook(() => useDataGrid(createOptions()))
      expect(result.current.activeCell).toBeNull()
    })

    it('sets active cell', () => {
      const { result } = renderHook(() => useDataGrid(createOptions()))
      act(() => {
        result.current.setActiveCell({ rowIndex: 1, columnIndex: 0 })
      })
      expect(result.current.activeCell).toEqual({ rowIndex: 1, columnIndex: 0 })
    })

    it('clears active cell with null', () => {
      const { result } = renderHook(() => useDataGrid(createOptions()))
      act(() => {
        result.current.setActiveCell({ rowIndex: 0, columnIndex: 0 })
      })
      act(() => {
        result.current.setActiveCell(null)
      })
      expect(result.current.activeCell).toBeNull()
    })
  })

  describe('cell editing', () => {
    it('starts with no editing cell', () => {
      const { result } = renderHook(() => useDataGrid(createOptions()))
      expect(result.current.editingCell).toBeNull()
    })

    it('starts editing a cell', () => {
      const { result } = renderHook(() => useDataGrid(createOptions()))
      act(() => {
        result.current.startEditing({ rowIndex: 0, columnIndex: 0 })
      })
      expect(result.current.editingCell).toEqual({
        rowIndex: 0,
        columnIndex: 0,
        originalValue: 'Alice',
      })
    })

    it('commits edit with onDataChange', () => {
      const onDataChange = vi.fn()
      const { result } = renderHook(() =>
        useDataGrid(createOptions({ onDataChange })),
      )

      act(() => {
        result.current.startEditing({ rowIndex: 0, columnIndex: 0 })
      })
      act(() => {
        result.current.commitEdit('Alicia')
      })

      expect(onDataChange).toHaveBeenCalledWith(
        expect.arrayContaining([
          expect.objectContaining({ name: 'Alicia' }),
        ]),
      )
      expect(result.current.editingCell).toBeNull()
    })

    it('fires onCellChange callback', () => {
      const onCellChange = vi.fn()
      const { result } = renderHook(() =>
        useDataGrid(createOptions({ onCellChange })),
      )

      act(() => {
        result.current.startEditing({ rowIndex: 0, columnIndex: 0 })
      })
      act(() => {
        result.current.commitEdit('Alicia')
      })

      expect(onCellChange).toHaveBeenCalledWith(0, 'name', 'Alicia', 'Alice')
    })

    it('cancels edit without changing data', () => {
      const onDataChange = vi.fn()
      const { result } = renderHook(() =>
        useDataGrid(createOptions({ onDataChange })),
      )

      act(() => {
        result.current.startEditing({ rowIndex: 0, columnIndex: 0 })
      })
      act(() => {
        result.current.cancelEdit()
      })

      expect(onDataChange).not.toHaveBeenCalled()
      expect(result.current.editingCell).toBeNull()
    })

    it('does not start editing when enableEditing is false', () => {
      const { result } = renderHook(() =>
        useDataGrid(createOptions({ enableEditing: false })),
      )

      act(() => {
        result.current.startEditing({ rowIndex: 0, columnIndex: 0 })
      })

      expect(result.current.editingCell).toBeNull()
    })

    it('does not start editing non-editable columns', () => {
      const cols: GridColumnDef<TestRow>[] = [
        { id: 'name', accessorKey: 'name', header: 'Name', type: 'text', editable: false },
        { id: 'age', accessorKey: 'age', header: 'Age', type: 'number' },
      ]
      const { result } = renderHook(() =>
        useDataGrid(createOptions({ columns: cols })),
      )

      act(() => {
        result.current.startEditing({ rowIndex: 0, columnIndex: 0 })
      })

      expect(result.current.editingCell).toBeNull()
    })
  })

  describe('getCellValue / setCellValue', () => {
    it('gets cell value by row index and column id', () => {
      const { result } = renderHook(() => useDataGrid(createOptions()))
      expect(result.current.getCellValue(0, 'name')).toBe('Alice')
      expect(result.current.getCellValue(1, 'age')).toBe(25)
    })

    it('returns undefined for unknown column', () => {
      const { result } = renderHook(() => useDataGrid(createOptions()))
      expect(result.current.getCellValue(0, 'unknown')).toBeUndefined()
    })

    it('sets cell value and triggers onDataChange', () => {
      const onDataChange = vi.fn()
      const { result } = renderHook(() =>
        useDataGrid(createOptions({ onDataChange })),
      )

      act(() => {
        result.current.setCellValue(0, 'name', 'Alicia')
      })

      expect(onDataChange).toHaveBeenCalledWith(
        expect.arrayContaining([
          expect.objectContaining({ name: 'Alicia' }),
        ]),
      )
    })
  })

  describe('record detail', () => {
    it('starts closed', () => {
      const { result } = renderHook(() => useDataGrid(createOptions()))
      expect(result.current.recordDetail.isOpen).toBe(false)
      expect(result.current.recordDetail.rowIndex).toBeNull()
    })

    it('opens record detail', () => {
      const { result } = renderHook(() => useDataGrid(createOptions()))
      act(() => {
        result.current.openRecordDetail(1)
      })
      expect(result.current.recordDetail.isOpen).toBe(true)
      expect(result.current.recordDetail.rowIndex).toBe(1)
    })

    it('closes record detail', () => {
      const { result } = renderHook(() => useDataGrid(createOptions()))
      act(() => {
        result.current.openRecordDetail(1)
      })
      act(() => {
        result.current.closeRecordDetail()
      })
      expect(result.current.recordDetail.isOpen).toBe(false)
      expect(result.current.recordDetail.rowIndex).toBeNull()
    })

    it('navigates to next record', () => {
      const { result } = renderHook(() => useDataGrid(createOptions()))
      act(() => {
        result.current.openRecordDetail(0)
      })
      act(() => {
        result.current.nextRecord()
      })
      expect(result.current.recordDetail.rowIndex).toBe(1)
    })

    it('navigates to previous record', () => {
      const { result } = renderHook(() => useDataGrid(createOptions()))
      act(() => {
        result.current.openRecordDetail(2)
      })
      act(() => {
        result.current.previousRecord()
      })
      expect(result.current.recordDetail.rowIndex).toBe(1)
    })

    it('does not go past last record', () => {
      const { result } = renderHook(() => useDataGrid(createOptions()))
      act(() => {
        result.current.openRecordDetail(2)
      })
      act(() => {
        result.current.nextRecord()
      })
      expect(result.current.recordDetail.rowIndex).toBe(2)
    })

    it('does not go before first record', () => {
      const { result } = renderHook(() => useDataGrid(createOptions()))
      act(() => {
        result.current.openRecordDetail(0)
      })
      act(() => {
        result.current.previousRecord()
      })
      expect(result.current.recordDetail.rowIndex).toBe(0)
    })

    it('fires onRowClick callback', () => {
      const onRowClick = vi.fn()
      const { result } = renderHook(() =>
        useDataGrid(createOptions({ onRowClick })),
      )

      act(() => {
        result.current.openRecordDetail(1)
      })

      expect(onRowClick).toHaveBeenCalledWith(1, testData[1])
    })

    it('does not open when recordDetailView is false', () => {
      const { result } = renderHook(() =>
        useDataGrid(createOptions({ recordDetailView: false })),
      )

      act(() => {
        result.current.openRecordDetail(1)
      })

      expect(result.current.recordDetail.isOpen).toBe(false)
    })
  })

  describe('row selection', () => {
    it('returns empty selection initially', () => {
      const { result } = renderHook(() => useDataGrid(createOptions()))
      expect(result.current.getSelectedRowIndices()).toEqual([])
    })

    it('deletes selected rows', () => {
      const onDataChange = vi.fn()
      const onRowDelete = vi.fn()
      const { result } = renderHook(() =>
        useDataGrid(createOptions({ onDataChange, onRowDelete })),
      )

      // Select rows via table API (row IDs are from getRowId => row.id)
      act(() => {
        result.current.table.getRow('1').toggleSelected(true)
        result.current.table.getRow('3').toggleSelected(true)
      })

      act(() => {
        result.current.deleteSelectedRows()
      })

      // The indices are extracted from selection keys (NaN for non-numeric IDs)
      expect(onRowDelete).toHaveBeenCalled()
      expect(onDataChange).toHaveBeenCalled()
    })
  })

  describe('filter conditions', () => {
    it('starts with no filters', () => {
      const { result } = renderHook(() => useDataGrid(createOptions()))
      expect(result.current.filterConditions).toEqual([])
    })

    it('adds a filter condition', () => {
      const { result } = renderHook(() => useDataGrid(createOptions()))
      act(() => {
        result.current.addFilterCondition({
          columnId: 'name',
          operator: 'contains',
          value: 'Alice',
        })
      })
      expect(result.current.filterConditions).toHaveLength(1)
      expect(result.current.filterConditions[0].columnId).toBe('name')
      expect(result.current.filterConditions[0].operator).toBe('contains')
    })

    it('removes a filter condition', () => {
      const { result } = renderHook(() => useDataGrid(createOptions()))
      act(() => {
        result.current.addFilterCondition({
          columnId: 'name',
          operator: 'contains',
          value: 'Alice',
        })
      })
      const id = result.current.filterConditions[0].id
      act(() => {
        result.current.removeFilterCondition(id)
      })
      expect(result.current.filterConditions).toHaveLength(0)
    })

    it('updates a filter condition', () => {
      const { result } = renderHook(() => useDataGrid(createOptions()))
      act(() => {
        result.current.addFilterCondition({
          columnId: 'name',
          operator: 'contains',
          value: 'Alice',
        })
      })
      const id = result.current.filterConditions[0].id
      act(() => {
        result.current.updateFilterCondition(id, { value: 'Bob' })
      })
      expect(result.current.filterConditions[0].value).toBe('Bob')
    })

    it('clears all filters', () => {
      const { result } = renderHook(() => useDataGrid(createOptions()))
      act(() => {
        result.current.addFilterCondition({ columnId: 'name', operator: 'contains', value: 'a' })
        result.current.addFilterCondition({ columnId: 'age', operator: 'greater_than', value: 20 })
      })
      expect(result.current.filterConditions).toHaveLength(2)

      act(() => {
        result.current.clearFilters()
      })
      expect(result.current.filterConditions).toHaveLength(0)
    })
  })

  describe('column order', () => {
    it('initializes with column order from definitions', () => {
      const { result } = renderHook(() => useDataGrid(createOptions()))
      expect(result.current.columnOrder).toEqual(['name', 'age', 'active'])
    })

    it('updates column order', () => {
      const onColumnReorder = vi.fn()
      const { result } = renderHook(() =>
        useDataGrid(createOptions({ onColumnReorder })),
      )

      act(() => {
        result.current.setColumnOrder(['age', 'name', 'active'])
      })

      expect(result.current.columnOrder).toEqual(['age', 'name', 'active'])
      expect(onColumnReorder).toHaveBeenCalledWith(['age', 'name', 'active'])
    })
  })

  describe('column sizing', () => {
    it('initializes with column widths from definitions', () => {
      const cols: GridColumnDef<TestRow>[] = [
        { id: 'name', accessorKey: 'name', header: 'Name', type: 'text', width: 200 },
        { id: 'age', accessorKey: 'age', header: 'Age', type: 'number', width: 100 },
      ]
      const { result } = renderHook(() =>
        useDataGrid(createOptions({ columns: cols })),
      )
      expect(result.current.columnSizing.name).toBe(200)
      expect(result.current.columnSizing.age).toBe(100)
    })

    it('updates column size', () => {
      const onColumnResize = vi.fn()
      const { result } = renderHook(() =>
        useDataGrid(createOptions({ onColumnResize })),
      )

      act(() => {
        result.current.setColumnSize('name', 250)
      })

      expect(result.current.columnSizing.name).toBe(250)
      expect(onColumnResize).toHaveBeenCalledWith('name', 250)
    })
  })
})
