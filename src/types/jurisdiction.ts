export type LevelName = 'NATIONAL' | 'REGION' | 'ZONE' | 'WOREDA' | 'KEBELE'

export interface DropdownItem {
  jurisdiction_id: string
  jurisdiction_name: string
  level_name: LevelName
  level_order: number
  has_children: boolean
}

export interface JurisdictionParent {
  jurisdiction_id: string
  jurisdiction_name: string
  level_name: LevelName
  level_order: number
  has_children: boolean
}

export interface DropdownData {
  count: number
  items: DropdownItem[]
  parent: JurisdictionParent
}

export interface BreadcrumbPathItem {
  jurisdiction_id: string
  jurisdiction_name: string
  level_name: LevelName
  level_order: number
}

export interface BreadcrumbData {
  label: string
  path: BreadcrumbPathItem[]
}

export interface RawJurisdiction {
  jurisdiction_id: string
  jurisdiction_name: string
  is_active?: boolean
  children?: LevelGroup[]
}

export interface LevelGroup {
  level_id?: string
  level_name: LevelName
  level_order: number
  jurisdictions: RawJurisdiction[]
}

export interface LevelDefinition {
  level_id: string
  level_name: LevelName
  level_order: number
}

export interface ExploreTreeData {
  total_nodes: number
  levels: LevelDefinition[]
  tree: LevelGroup[]
}

export interface NormalizedTreeNode {
  id: string
  name: string
  levelName: LevelName
  levelOrder: number
  children: NormalizedTreeNode[]
}

export interface ApiResponse<T> {
  success: boolean
  data: T
  message?: string
}

export interface SearchResult {
  jurisdictionId: string
  jurisdictionName: string
  levelName: LevelName
  breadcrumbLabel: string
  path: BreadcrumbPathItem[]
}
