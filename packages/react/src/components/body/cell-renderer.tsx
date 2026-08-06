import React from 'react'
import { type GridColumnDef, getColumnType } from '@mix-data-grid/core'
import { cn } from '../../cn'

interface CellRendererProps {
  value: unknown
  column?: GridColumnDef
}

// Default colors for select tags
const TAG_COLORS = [
  'bg-blue-100 text-blue-800',
  'bg-green-100 text-green-800',
  'bg-yellow-100 text-yellow-800',
  'bg-purple-100 text-purple-800',
  'bg-pink-100 text-pink-800',
  'bg-indigo-100 text-indigo-800',
  'bg-red-100 text-red-800',
  'bg-orange-100 text-orange-800',
  'bg-teal-100 text-teal-800',
]

function resolveTagProps(
  value: string,
  options?: { value: string; color?: string }[],
): { className?: string; style?: React.CSSProperties } {
  const option = options?.find((o) => o.value === value)
  if (option?.color) {
    // hex color — use inline styles so the browser can apply it
    return {
      style: {
        backgroundColor: option.color + '22',
        color: option.color,
        border: `1px solid ${option.color}44`,
      },
    }
  }
  // Deterministic Tailwind class based on value hash
  let hash = 0
  for (let i = 0; i < value.length; i++) {
    hash = ((hash << 5) - hash + value.charCodeAt(i)) | 0
  }
  return { className: TAG_COLORS[Math.abs(hash) % TAG_COLORS.length] }
}

export function CellRenderer({ value, column }: CellRendererProps) {
  if (!column) {
    return <span className="truncate">{String(value ?? '')}</span>
  }

  // Custom renderer
  if (column.cell) {
    return (
      <>
        {column.cell({
          value,
          row: {} as any,
          rowIndex: 0,
          column,
          isActive: false,
          isEditing: false,
        })}
      </>
    )
  }

  switch (column.type) {
    case 'checkbox':
      return (
        <input
          type="checkbox"
          className="mdg-editor-checkbox"
          checked={Boolean(value)}
          readOnly
          tabIndex={-1}
        />
      )

    case 'select': {
      if (!value) return <span className="text-gray-400 truncate">&mdash;</span>
      const strVal = String(value)
      const { className, style } = resolveTagProps(strVal, column.meta?.options)
      return (
        <span className={cn('mdg-select-tag', className)} style={style}>
          {column.meta?.options?.find((o) => o.value === strVal)?.label ?? strVal}
        </span>
      )
    }

    case 'multi-select': {
      const values = Array.isArray(value) ? value : []
      if (values.length === 0) return <span className="text-gray-400 truncate">&mdash;</span>
      return (
        <div className="flex flex-wrap gap-1 overflow-hidden">
          {values.map((v: string) => {
            const { className, style } = resolveTagProps(v, column.meta?.options)
            return (
              <span key={v} className={cn('mdg-select-tag', className)} style={style}>
                {column.meta?.options?.find((o) => o.value === v)?.label ?? v}
              </span>
            )
          })}
        </div>
      )
    }

    case 'url': {
      const urlStr = String(value ?? '')
      if (!urlStr) return <span className="text-gray-400 truncate">&mdash;</span>
      return (
        <a
          href={urlStr}
          target="_blank"
          rel="noopener noreferrer"
          className="text-blue-600 hover:underline truncate"
          onClick={(e) => e.stopPropagation()}
        >
          {urlStr}
        </a>
      )
    }

    case 'email': {
      const emailStr = String(value ?? '')
      if (!emailStr) return <span className="text-gray-400 truncate">&mdash;</span>
      return (
        <a
          href={`mailto:${emailStr}`}
          className="text-blue-600 hover:underline truncate"
          onClick={(e) => e.stopPropagation()}
        >
          {emailStr}
        </a>
      )
    }

    case 'date': {
      const colType = getColumnType('date')
      const formatted = colType.formatValue(value)
      if (!formatted) return <span className="text-gray-400 truncate">&mdash;</span>
      return <span className="truncate">{formatted}</span>
    }

    case 'number': {
      if (value == null || value === '') return <span className="text-gray-400 truncate">&mdash;</span>
      return <span className="truncate tabular-nums">{String(value)}</span>
    }

    case 'attachment': {
      const files = Array.isArray(value) ? value : []
      if (files.length === 0) return <span className="text-gray-400 truncate">&mdash;</span>
      return (
        <div className="flex items-center gap-1 truncate">
          <span className="text-gray-400">{'\uD83D\uDCCE'}</span>
          <span className="truncate">{files.map((f: any) => f.name || f).join(', ')}</span>
        </div>
      )
    }

    case 'text':
    default: {
      const strVal = String(value ?? '')
      if (!strVal) return <span className="text-gray-400 truncate">&mdash;</span>
      return <span className="truncate">{strVal}</span>
    }
  }
}
