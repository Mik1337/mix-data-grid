import React, { useState, useRef, useEffect, useCallback } from 'react'

interface DateEditorProps {
  value: unknown
  onCommit: (value: unknown) => void
  onCancel: () => void
}

export function DateEditor({ value, onCommit, onCancel }: DateEditorProps) {
  const [localValue, setLocalValue] = useState(() => {
    if (!value) return ''
    try {
      const date = new Date(value as string)
      return date.toISOString().split('T')[0]
    } catch {
      return ''
    }
  })
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    inputRef.current?.focus()
  }, [])

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === 'Enter') {
        e.preventDefault()
        onCommit(localValue ? new Date(localValue).toISOString() : null)
      } else if (e.key === 'Escape') {
        e.preventDefault()
        onCancel()
      }
      e.stopPropagation()
    },
    [localValue, onCommit, onCancel],
  )

  const handleBlur = useCallback(() => {
    onCommit(localValue ? new Date(localValue).toISOString() : null)
  }, [localValue, onCommit])

  return (
    <input
      ref={inputRef}
      type="date"
      className="mdg-editor-input"
      value={localValue}
      onChange={(e) => setLocalValue(e.target.value)}
      onKeyDown={handleKeyDown}
      onBlur={handleBlur}
    />
  )
}
