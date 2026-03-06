import React, { useState, useRef, useEffect, useCallback } from 'react'

interface TextEditorProps {
  value: unknown
  onCommit: (value: unknown) => void
  onCancel: () => void
  placeholder?: string
}

export function TextEditor({ value, onCommit, onCancel, placeholder }: TextEditorProps) {
  const [localValue, setLocalValue] = useState(String(value ?? ''))
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    inputRef.current?.focus()
    inputRef.current?.select()
  }, [])

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === 'Enter') {
        e.preventDefault()
        onCommit(localValue)
      } else if (e.key === 'Escape') {
        e.preventDefault()
        onCancel()
      }
      // Stop propagation to prevent grid keyboard handler
      e.stopPropagation()
    },
    [localValue, onCommit, onCancel],
  )

  const handleBlur = useCallback(() => {
    onCommit(localValue)
  }, [localValue, onCommit])

  return (
    <input
      ref={inputRef}
      type="text"
      className="mdg-editor-input"
      value={localValue}
      onChange={(e) => setLocalValue(e.target.value)}
      onKeyDown={handleKeyDown}
      onBlur={handleBlur}
      placeholder={placeholder}
    />
  )
}
