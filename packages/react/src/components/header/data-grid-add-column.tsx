import React, { useState, useRef, useEffect, useCallback } from 'react'
import { useDataGridContext, type ColumnType } from '@mix-data-grid/core'
import { cn } from '../../cn'

const COLUMN_TYPES: { type: ColumnType; label: string; icon: string }[] = [
  { type: 'text', label: 'Text', icon: 'Aa' },
  { type: 'number', label: 'Number', icon: '#' },
  { type: 'select', label: 'Select', icon: '\u25BC' },
  { type: 'multi-select', label: 'Multi Select', icon: '\u25BC\u25BC' },
  { type: 'checkbox', label: 'Checkbox', icon: '\u2611' },
  { type: 'date', label: 'Date', icon: '\uD83D\uDCC5' },
  { type: 'url', label: 'URL', icon: '\uD83D\uDD17' },
  { type: 'email', label: 'Email', icon: '@' },
  { type: 'attachment', label: 'Attachment', icon: '\uD83D\uDCCE' },
]

export function DataGridAddColumn() {
  const grid = useDataGridContext()
  const [isOpen, setIsOpen] = useState(false)
  const [name, setName] = useState('')
  const [selectedType, setSelectedType] = useState<ColumnType>('text')
  const dialogRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (isOpen && inputRef.current) {
      inputRef.current.focus()
    }
  }, [isOpen])

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dialogRef.current && !dialogRef.current.contains(e.target as Node)) {
        setIsOpen(false)
      }
    }
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside)
      return () => document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [isOpen])

  const handleAdd = useCallback(() => {
    if (!name.trim()) return
    const id = name.toLowerCase().replace(/\s+/g, '_')
    grid.options.onColumnAdd?.({
      id,
      accessorKey: id,
      header: name,
      type: selectedType,
    })
    setName('')
    setSelectedType('text')
    setIsOpen(false)
  }, [name, selectedType, grid.options])

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === 'Enter') {
        handleAdd()
      } else if (e.key === 'Escape') {
        setIsOpen(false)
      }
      e.stopPropagation()
    },
    [handleAdd],
  )

  return (
    <div className="relative">
      <div
        className="mdg-add-column"
        onClick={() => setIsOpen(true)}
        role="button"
        aria-label="Add column"
      >
        +
      </div>

      {isOpen && (
        <div ref={dialogRef} className="mdg-new-column-dialog" onKeyDown={handleKeyDown}>
          <input
            ref={inputRef}
            className="mdg-new-column-input"
            placeholder="Column name..."
            value={name}
            onChange={(e) => setName(e.target.value)}
          />

          <div className="mdg-new-column-type-list">
            {COLUMN_TYPES.map((ct) => (
              <div
                key={ct.type}
                className={cn(
                  'mdg-new-column-type-item',
                  selectedType === ct.type && 'mdg-new-column-type-item--selected',
                )}
                onClick={() => setSelectedType(ct.type)}
              >
                <span className="mdg-type-icon">{ct.icon}</span>
                <span>{ct.label}</span>
              </div>
            ))}
          </div>

          <button
            className="mt-2 w-full px-3 py-1.5 text-sm bg-blue-500 text-white rounded-md hover:bg-blue-600 disabled:opacity-50"
            onClick={handleAdd}
            disabled={!name.trim()}
          >
            Add Column
          </button>
        </div>
      )}
    </div>
  )
}
