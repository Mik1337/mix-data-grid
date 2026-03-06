import React, { useState, useRef, useEffect, useCallback } from 'react'
import type { SelectOption } from '@mix-data-grid/core'
import { cn } from '../../cn'

interface SelectEditorProps {
  value: unknown
  options: SelectOption[]
  multiple?: boolean
  onCommit: (value: unknown) => void
  onCancel: () => void
}

export function SelectEditor({ value, options, multiple, onCommit, onCancel }: SelectEditorProps) {
  const [isOpen, setIsOpen] = useState(true)
  const [search, setSearch] = useState('')
  const [selectedValues, setSelectedValues] = useState<string[]>(() => {
    if (multiple && Array.isArray(value)) return value
    if (value) return [String(value)]
    return []
  })
  const containerRef = useRef<HTMLDivElement>(null)
  const searchRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    searchRef.current?.focus()
  }, [])

  const filteredOptions = options.filter((opt) =>
    opt.label.toLowerCase().includes(search.toLowerCase()),
  )

  const handleSelect = useCallback(
    (optionValue: string) => {
      if (multiple) {
        setSelectedValues((prev) => {
          const next = prev.includes(optionValue)
            ? prev.filter((v) => v !== optionValue)
            : [...prev, optionValue]
          return next
        })
      } else {
        onCommit(optionValue)
      }
    },
    [multiple, onCommit],
  )

  const handleDone = useCallback(() => {
    if (multiple) {
      onCommit(selectedValues)
    }
  }, [multiple, selectedValues, onCommit])

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault()
        onCancel()
      } else if (e.key === 'Enter' && multiple) {
        e.preventDefault()
        handleDone()
      }
      e.stopPropagation()
    },
    [onCancel, multiple, handleDone],
  )

  return (
    <div
      ref={containerRef}
      className="w-full relative"
      onKeyDown={handleKeyDown}
    >
      <input
        ref={searchRef}
        type="text"
        className="mdg-editor-input border-b border-gray-200"
        placeholder="Search..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        onBlur={() => {
          // Delay to allow click on option
          setTimeout(() => {
            if (multiple) {
              handleDone()
            } else {
              onCancel()
            }
          }, 200)
        }}
      />

      <div className="absolute top-full left-0 right-0 bg-white border border-gray-200 rounded-b-md shadow-lg max-h-48 overflow-y-auto z-50">
        {filteredOptions.map((opt) => {
          const isSelected = selectedValues.includes(opt.value)
          return (
            <div
              key={opt.value}
              className={cn(
                'px-3 py-1.5 text-sm cursor-pointer hover:bg-gray-100',
                isSelected && 'bg-blue-50 text-blue-700',
              )}
              onMouseDown={(e) => {
                e.preventDefault()
                handleSelect(opt.value)
              }}
            >
              {multiple && (
                <span className="mr-2">{isSelected ? '\u2611' : '\u2610'}</span>
              )}
              {opt.label}
            </div>
          )
        })}

        {filteredOptions.length === 0 && (
          <div className="px-3 py-2 text-sm text-gray-400">No options found</div>
        )}
      </div>
    </div>
  )
}
