import React, { useState, useCallback } from 'react'
import { useDataGridContext, type GridColumnDef, getColumnType } from '@mix-data-grid/core'

interface RecordDetailFieldProps {
  column: GridColumnDef<any>
  value: unknown
  rowIndex: number
}

const COLUMN_TYPE_ICONS: Record<string, string> = {
  text: 'Aa',
  number: '#',
  checkbox: '\u2611',
  select: '\u25BC',
  'multi-select': '\u25BC\u25BC',
  date: '\uD83D\uDCC5',
  url: '\uD83D\uDD17',
  email: '@',
  attachment: '\uD83D\uDCCE',
}

export function RecordDetailField({ column, value, rowIndex }: RecordDetailFieldProps) {
  const grid = useDataGridContext()
  const [localValue, setLocalValue] = useState(value)
  const [isEditing, setIsEditing] = useState(false)

  const handleCommit = useCallback(
    (newValue: unknown) => {
      grid.setCellValue(rowIndex, column.id, newValue)
      setLocalValue(newValue)
      setIsEditing(false)
    },
    [grid, rowIndex, column.id],
  )

  const renderFieldEditor = () => {
    if (column.editable === false) {
      return renderReadOnly()
    }

    switch (column.type) {
      case 'checkbox':
        return (
          <input
            type="checkbox"
            className="mdg-editor-checkbox"
            checked={Boolean(localValue)}
            onChange={(e) => handleCommit(e.target.checked)}
          />
        )

      case 'select':
        return (
          <select
            className="mdg-panel-field-value"
            value={String(localValue ?? '')}
            onChange={(e) => handleCommit(e.target.value)}
          >
            <option value="">--</option>
            {column.meta?.options?.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        )

      case 'multi-select':
        return (
          <div className="flex flex-wrap gap-1">
            {column.meta?.options?.map((opt) => {
              const selected = Array.isArray(localValue) && localValue.includes(opt.value)
              return (
                <button
                  key={opt.value}
                  className={`px-2 py-0.5 text-xs rounded-full border ${
                    selected
                      ? 'bg-blue-100 text-blue-800 border-blue-300'
                      : 'bg-gray-50 text-gray-600 border-gray-200'
                  }`}
                  onClick={() => {
                    const current = Array.isArray(localValue) ? localValue : []
                    const next = selected
                      ? current.filter((v: string) => v !== opt.value)
                      : [...current, opt.value]
                    handleCommit(next)
                  }}
                >
                  {opt.label}
                </button>
              )
            })}
          </div>
        )

      case 'number':
        return (
          <input
            type="number"
            className="mdg-panel-field-value tabular-nums"
            value={localValue != null ? String(localValue) : ''}
            onChange={(e) => setLocalValue(e.target.value === '' ? null : Number(e.target.value))}
            onBlur={() => handleCommit(localValue)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') handleCommit(localValue)
              e.stopPropagation()
            }}
          />
        )

      case 'date':
        return (
          <input
            type="date"
            className="mdg-panel-field-value"
            value={localValue ? new Date(localValue as string).toISOString().split('T')[0] : ''}
            onChange={(e) => {
              const val = e.target.value ? new Date(e.target.value).toISOString() : null
              handleCommit(val)
            }}
          />
        )

      case 'url':
      case 'email':
      case 'text':
      default:
        return (
          <input
            type={column.type === 'email' ? 'email' : column.type === 'url' ? 'url' : 'text'}
            className="mdg-panel-field-value"
            value={String(localValue ?? '')}
            onChange={(e) => setLocalValue(e.target.value)}
            onBlur={() => handleCommit(localValue)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') handleCommit(localValue)
              e.stopPropagation()
            }}
            placeholder={column.meta?.placeholder}
          />
        )
    }
  }

  const renderReadOnly = () => {
    const colType = getColumnType(column.type)
    return (
      <div className="mdg-panel-field-value bg-gray-50 text-gray-500 cursor-not-allowed">
        {colType.formatValue(value) || '\u2014'}
      </div>
    )
  }

  return (
    <div className="mdg-panel-field">
      <label className="mdg-panel-field-label">
        <span className="mr-1">{COLUMN_TYPE_ICONS[column.type] || 'Aa'}</span>
        {column.header}
      </label>
      {renderFieldEditor()}
    </div>
  )
}
