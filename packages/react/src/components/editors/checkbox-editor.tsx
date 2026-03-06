import React, { useCallback, useEffect } from 'react'

interface CheckboxEditorProps {
  value: unknown
  onCommit: (value: unknown) => void
  onCancel: () => void
}

export function CheckboxEditor({ value, onCommit, onCancel }: CheckboxEditorProps) {
  // Immediately toggle and commit
  useEffect(() => {
    onCommit(!value)
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <input
      type="checkbox"
      className="mdg-editor-checkbox"
      checked={Boolean(value)}
      readOnly
      tabIndex={-1}
    />
  )
}
