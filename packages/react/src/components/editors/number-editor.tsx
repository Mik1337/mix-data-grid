import React, { useState, useRef, useEffect, useCallback } from 'react'

interface NumberEditorProps {
  value: unknown
  onCommit: (value: unknown) => void
  onCancel: () => void
}

export function NumberEditor({ value, onCommit, onCancel }: NumberEditorProps) {
  const [localValue, setLocalValue] = useState(value != null ? String(value) : '')
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    inputRef.current?.focus()
    inputRef.current?.select()
  }, [])

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === 'Enter') {
        e.preventDefault()
        const num = localValue === '' ? null : Number(localValue)
        onCommit(num != null && isNaN(num) ? null : num)
      } else if (e.key === 'Escape') {
        e.preventDefault()
        onCancel()
      }
      e.stopPropagation()
    },
    [localValue, onCommit, onCancel],
  )

  const handleBlur = useCallback(() => {
    const num = localValue === '' ? null : Number(localValue)
    onCommit(num != null && isNaN(num) ? null : num)
  }, [localValue, onCommit])

  return (
    <input
      ref={inputRef}
      type="number"
      className="mdg-editor-input tabular-nums"
      value={localValue}
      onChange={(e) => setLocalValue(e.target.value)}
      onKeyDown={handleKeyDown}
      onBlur={handleBlur}
    />
  )
}
