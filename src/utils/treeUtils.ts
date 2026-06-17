import type {
  BreadcrumbPathItem,
  ExploreTreeData,
  LevelGroup,
  NormalizedTreeNode,
  RawJurisdiction,
  SearchResult,
} from '@/types/jurisdiction'

export function normalizeLevelGroups(
  levelGroups: LevelGroup[] | undefined,
): NormalizedTreeNode[] {
  if (!levelGroups?.length) {
    return []
  }

  const nodes: NormalizedTreeNode[] = []

  for (const group of levelGroups) {
    for (const jurisdiction of group.jurisdictions) {
      nodes.push(normalizeJurisdiction(jurisdiction, group))
    }
  }

  return nodes
}

function normalizeJurisdiction(
  jurisdiction: RawJurisdiction,
  group: LevelGroup,
): NormalizedTreeNode {
  return {
    id: jurisdiction.jurisdiction_id,
    name: jurisdiction.jurisdiction_name,
    levelName: group.level_name,
    levelOrder: group.level_order,
    children: normalizeLevelGroups(jurisdiction.children),
  }
}

export function normalizeTree(data: ExploreTreeData): NormalizedTreeNode[] {
  return normalizeLevelGroups(data.tree)
}

export function countDirectChildren(node: NormalizedTreeNode): number {
  return node.children.length
}

export function findPathToNode(
  nodes: NormalizedTreeNode[],
  targetId: string,
  currentPath: string[] = [],
): string[] | null {
  for (const node of nodes) {
    const nextPath = [...currentPath, node.id]

    if (node.id === targetId) {
      return nextPath
    }

    const childPath = findPathToNode(node.children, targetId, nextPath)
    if (childPath) {
      return childPath
    }
  }

  return null
}

export function extractSearchResults(
  tree: LevelGroup[],
  query: string,
  ancestry: BreadcrumbPathItem[] = [],
): SearchResult[] {
  const normalizedQuery = query.trim().toLowerCase()
  if (!normalizedQuery) {
    return []
  }

  const results: SearchResult[] = []

  for (const group of tree) {
    for (const jurisdiction of group.jurisdictions) {
      const pathItem: BreadcrumbPathItem = {
        jurisdiction_id: jurisdiction.jurisdiction_id,
        jurisdiction_name: jurisdiction.jurisdiction_name,
        level_name: group.level_name,
        level_order: group.level_order,
      }

      const nextAncestry = [...ancestry, pathItem]

      if (jurisdiction.jurisdiction_name.toLowerCase() === normalizedQuery) {
        results.push({
          jurisdictionId: jurisdiction.jurisdiction_id,
          jurisdictionName: jurisdiction.jurisdiction_name,
          levelName: group.level_name,
          breadcrumbLabel: nextAncestry
            .map((item) => item.jurisdiction_name)
            .join(' > '),
          path: nextAncestry,
        })
      }

      if (jurisdiction.children?.length) {
        results.push(
          ...extractSearchResults(
            jurisdiction.children,
            query,
            nextAncestry,
          ),
        )
      }
    }
  }

  return results
}

export function getDropdownPath(
  path: BreadcrumbPathItem[],
): BreadcrumbPathItem[] {
  return path.filter((item) => item.level_name !== 'NATIONAL')
}
