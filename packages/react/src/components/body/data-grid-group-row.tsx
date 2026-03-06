import React from 'react'
import { type Row } from '@tanstack/react-table'
import { cn } from '../../cn'

interface DataGridGroupRowProps {
  row: Row<any>
}

export function DataGridGroupRow({ row }: DataGridGroupRowProps) {
  const isExpanded = row.getIsExpanded()

  return (
    <div
      className="mdg-group-row"
      onClick={() => row.toggleExpanded()}
      role="row"
      aria-expanded={isExpanded}
    >
      <span className={cn('mdg-group-toggle', isExpanded && 'mdg-group-toggle--expanded')}>
        {'\u25B6'}
      </span>
      <span>{String(row.groupingValue ?? '')}</span>
      <span className="mdg-group-count">({row.subRows.length})</span>
    </div>
  )
}
