import { ChevronDown, ChevronRight } from 'lucide-react'
import { useMemo, useState } from 'react'
import { LevelBadge } from '@/components/ui/LevelBadge'
import { Spinner } from '@/components/ui/Spinner'
import type { NormalizedTreeNode } from '@/types/jurisdiction'
import { countDirectChildren } from '@/utils/treeUtils'
import { cn } from '@/utils/cn'

interface TreeNodeRowProps {
  node: NormalizedTreeNode
  depth: number
  expandedIds: Set<string>
  highlightedPathIds: Set<string>
  selectedId: string | null
  onToggle: (nodeId: string) => void
}

function TreeNodeRow({
  node,
  depth,
  expandedIds,
  highlightedPathIds,
  selectedId,
  onToggle,
}: TreeNodeRowProps) {
  const hasChildren = node.children.length > 0
  const isExpanded = expandedIds.has(node.id)
  const isHighlighted = highlightedPathIds.has(node.id)
  const isSelected = selectedId === node.id
  const childCount = countDirectChildren(node)

  return (
    <div>
      <button
        type="button"
        className={cn(
          'flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-sm transition hover:bg-slate-100',
          isHighlighted && 'bg-blue-50 ring-1 ring-blue-200',
          isSelected && 'bg-blue-100 font-medium text-blue-900',
        )}
        style={{ paddingLeft: `${depth * 16 + 8}px` }}
        onClick={() => {
          if (hasChildren) {
            onToggle(node.id)
          }
        }}
      >
        {hasChildren ? (
          isExpanded ? (
            <ChevronDown className="h-4 w-4 shrink-0 text-slate-500" />
          ) : (
            <ChevronRight className="h-4 w-4 shrink-0 text-slate-500" />
          )
        ) : (
          <span className="inline-block h-4 w-4 shrink-0" />
        )}

        <span className="min-w-0 flex-1 truncate">{node.name}</span>

        {!isExpanded && hasChildren ? (
          <span className="shrink-0 text-xs text-slate-500">({childCount})</span>
        ) : null}

        <LevelBadge levelName={node.levelName} />
      </button>

      {hasChildren && isExpanded
        ? node.children.map((child) => (
            <TreeNodeRow
              key={child.id}
              node={child}
              depth={depth + 1}
              expandedIds={expandedIds}
              highlightedPathIds={highlightedPathIds}
              selectedId={selectedId}
              onToggle={onToggle}
            />
          ))
        : null}
    </div>
  )
}

interface JurisdictionTreeProps {
  tree: NormalizedTreeNode[]
  loading: boolean
  error: string | null
  highlightedPathIds: string[]
  selectedId: string | null
}

export function JurisdictionTree({
  tree,
  loading,
  error,
  highlightedPathIds,
  selectedId,
}: JurisdictionTreeProps) {
  const [userExpandedIds, setUserExpandedIds] = useState<Set<string>>(
    () => new Set(),
  )

  const expandedIds = useMemo(() => {
    const next = new Set(userExpandedIds)
    highlightedPathIds.slice(0, -1).forEach((id) => next.add(id))
    return next
  }, [highlightedPathIds, userExpandedIds])

  const highlightedSet = useMemo(
    () => new Set(highlightedPathIds),
    [highlightedPathIds],
  )

  const handleToggle = (nodeId: string) => {
    setUserExpandedIds((previous) => {
      const next = new Set(previous)
      if (next.has(nodeId)) {
        next.delete(nodeId)
      } else {
        next.add(nodeId)
      }
      return next
    })
  }

  return (
    <div className="flex h-full min-h-[420px] flex-col rounded-lg border border-slate-200 bg-white">
      <div className="border-b border-slate-200 px-4 py-3">
        <h2 className="text-base font-semibold text-slate-900">
          Jurisdiction Tree
        </h2>
        <p className="text-sm text-slate-500">
          Expand nodes to explore the hierarchy. Selected paths are highlighted.
        </p>
      </div>

      <div className="flex-1 overflow-auto p-2">
        {loading ? <Spinner label="Loading jurisdiction tree..." /> : null}

        {!loading && error ? (
          <p className="px-2 text-sm text-red-600">{error}</p>
        ) : null}

        {!loading && !error && tree.length === 0 ? (
          <p className="px-2 text-sm text-slate-500">No jurisdictions found.</p>
        ) : null}

        {!loading && !error
          ? tree.map((node) => (
              <TreeNodeRow
                key={node.id}
                node={node}
                depth={0}
                expandedIds={expandedIds}
                highlightedPathIds={highlightedSet}
                selectedId={selectedId}
                onToggle={handleToggle}
              />
            ))
          : null}
      </div>
    </div>
  )
}
