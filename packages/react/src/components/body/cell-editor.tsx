import React, { useState } from 'react'
import type { GridColumnDef } from '@mix-data-grid/core'
import { TextEditor } from '../editors/text-editor'
import { NumberEditor } from '../editors/number-editor'
import { SelectEditor } from '../editors/select-editor'
import { CheckboxEditor } from '../editors/checkbox-editor'
import { DateEditor } from '../editors/date-editor'

interface CellEditorProps {
  value: unknown
  column: GridColumnDef
  rowIndex: number
  onCommit: (value: unknown) => void
  onCancel: () => void
}

export function CellEditor({ value, column, rowIndex, onCommit, onCancel }: CellEditorProps) {
  const [currentValue, setCurrentValue] = useState(value)

  // Custom editor
  if (column.editor) {
    return (
      <>
        {column.editor({
          value: currentValue,
          onChange: setCurrentValue,
          onCommit: () => onCommit(currentValue),
          onCancel,
          row: {} as any,
          rowIndex,
          column,
        })}
      </>
    )
  }

  switch (column.type) {
    case 'checkbox':
      return <CheckboxEditor value={value} onCommit={onCommit} onCancel={onCancel} />
    case 'select':
      return (
        <SelectEditor
          value={value}
          options={column.meta?.options ?? []}
          onCommit={onCommit}
          onCancel={onCancel}
        />
      )
    case 'multi-select':
      return (
        <SelectEditor
          value={value}
          options={column.meta?.options ?? []}
          multiple
          onCommit={onCommit}
          onCancel={onCancel}
        />
      )
    case 'number':
      return <NumberEditor value={value} onCommit={onCommit} onCancel={onCancel} />
    case 'date':
      return <DateEditor value={value} onCommit={onCommit} onCancel={onCancel} />
    case 'text':
    case 'url':
    case 'email':
    default:
      return (
        <TextEditor
          value={value}
          onCommit={onCommit}
          onCancel={onCancel}
          placeholder={column.meta?.placeholder}
        />
      )
  }
}
