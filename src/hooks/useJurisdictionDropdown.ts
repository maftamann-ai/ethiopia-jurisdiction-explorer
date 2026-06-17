import { useCallback, useEffect, useMemo, useState } from 'react'
import { fetchDropdownChildren } from '@/services/jurisdictionApi'
import type { BreadcrumbPathItem, DropdownItem } from '@/types/jurisdiction'
import { getDropdownPath } from '@/utils/treeUtils'

export interface DropdownLevel {
  parentId: string | null
  levelName: string
  options: DropdownItem[]
  selectedId: string | null
  loading: boolean
  error: string | null
}

function createInitialLevel(): DropdownLevel {
  return {
    parentId: null,
    levelName: 'REGION',
    options: [],
    selectedId: null,
    loading: true,
    error: null,
  }
}

export function useJurisdictionDropdown(
  onSelectionChange?: (jurisdictionId: string | null) => void,
) {
  const [levels, setLevels] = useState<DropdownLevel[]>([createInitialLevel()])
  const [isHydratingFromPath, setIsHydratingFromPath] = useState(false)

  const selectedJurisdictionId = useMemo(() => {
    for (let index = levels.length - 1; index >= 0; index -= 1) {
      const selectedId = levels[index]?.selectedId
      if (selectedId) {
        return selectedId
      }
    }

    return null
  }, [levels])

  useEffect(() => {
    onSelectionChange?.(selectedJurisdictionId)
  }, [onSelectionChange, selectedJurisdictionId])

  const loadRootLevel = useCallback(async () => {
    setLevels([createInitialLevel()])

    try {
      const data = await fetchDropdownChildren()
      const levelName = data.items[0]?.level_name ?? 'REGION'

      // #region agent log
      fetch('http://127.0.0.1:7492/ingest/8ce4e390-c808-4258-ae23-6c56b04a0d5b',{method:'POST',headers:{'Content-Type':'application/json','X-Debug-Session-Id':'9e899c'},body:JSON.stringify({sessionId:'9e899c',location:'useJurisdictionDropdown.ts:loadRootLevel:success',message:'Root dropdown loaded',data:{count:data.count,levelName,itemCount:data.items.length},timestamp:Date.now(),hypothesisId:'E'})}).catch(()=>{});
      // #endregion

      setLevels([
        {
          parentId: null,
          levelName,
          options: data.items,
          selectedId: null,
          loading: false,
          error: null,
        },
      ])
    } catch (error) {
      // #region agent log
      fetch('http://127.0.0.1:7492/ingest/8ce4e390-c808-4258-ae23-6c56b04a0d5b',{method:'POST',headers:{'Content-Type':'application/json','X-Debug-Session-Id':'9e899c'},body:JSON.stringify({sessionId:'9e899c',location:'useJurisdictionDropdown.ts:loadRootLevel:error',message:'Root dropdown failed',data:{errorMessage:error instanceof Error?error.message:String(error)},timestamp:Date.now(),hypothesisId:'E'})}).catch(()=>{});
      // #endregion
      setLevels([
        {
          ...createInitialLevel(),
          loading: false,
          error:
            error instanceof Error
              ? error.message
              : 'Failed to load jurisdictions',
        },
      ])
    }
  }, [])

  useEffect(() => {
    void loadRootLevel()
  }, [loadRootLevel])

  const handleSelect = useCallback(async (levelIndex: number, value: string) => {
    const currentLevel = levels[levelIndex]
    if (!currentLevel) {
      return
    }

    const selectedItem = currentLevel.options.find(
      (item) => item.jurisdiction_id === value,
    )

    if (!selectedItem) {
      return
    }

    const nextLevels = levels
      .slice(0, levelIndex + 1)
      .map((level, index) =>
        index === levelIndex ? { ...level, selectedId: value, error: null } : level,
      )

    if (!selectedItem.has_children) {
      setLevels(nextLevels)
      return
    }

    setLevels([
      ...nextLevels,
      {
        parentId: selectedItem.jurisdiction_id,
        levelName: selectedItem.level_name,
        options: [],
        selectedId: null,
        loading: true,
        error: null,
      },
    ])

    try {
      const data = await fetchDropdownChildren(selectedItem.jurisdiction_id)
      const childLevelName = data.items[0]?.level_name ?? selectedItem.level_name

      setLevels((previousLevels) => {
        const trimmed = previousLevels.slice(0, levelIndex + 1)
        const updated = trimmed.map((level, index) =>
          index === levelIndex
            ? { ...level, selectedId: value, error: null }
            : level,
        )

        return [
          ...updated,
          {
            parentId: selectedItem.jurisdiction_id,
            levelName: childLevelName,
            options: data.items,
            selectedId: null,
            loading: false,
            error: null,
          },
        ]
      })
    } catch (error) {
      setLevels((previousLevels) => {
        const trimmed = previousLevels.slice(0, levelIndex + 1)
        return trimmed.map((level, index) =>
          index === levelIndex
            ? {
                ...level,
                selectedId: value,
                error:
                  error instanceof Error
                    ? error.message
                    : 'Failed to load child jurisdictions',
              }
            : level,
        )
      })
    }
  }, [levels])

  const setSelectionFromPath = useCallback(async (path: BreadcrumbPathItem[]) => {
    const dropdownPath = getDropdownPath(path)

    if (!dropdownPath.length) {
      return
    }

    setIsHydratingFromPath(true)

    try {
      const rootData = await fetchDropdownChildren()
      const builtLevels: DropdownLevel[] = [
        {
          parentId: null,
          levelName: rootData.items[0]?.level_name ?? 'REGION',
          options: rootData.items,
          selectedId: null,
          loading: false,
          error: null,
        },
      ]

      for (let index = 0; index < dropdownPath.length; index += 1) {
        const pathItem = dropdownPath[index]
        const currentLevel = builtLevels[index]

        if (!currentLevel) {
          break
        }

        const selectedItem = currentLevel.options.find(
          (item) => item.jurisdiction_id === pathItem.jurisdiction_id,
        )

        if (!selectedItem) {
          break
        }

        currentLevel.selectedId = pathItem.jurisdiction_id

        const isLast = index === dropdownPath.length - 1
        if (isLast || !selectedItem.has_children) {
          break
        }

        const childData = await fetchDropdownChildren(pathItem.jurisdiction_id)
        builtLevels.push({
          parentId: pathItem.jurisdiction_id,
          levelName: childData.items[0]?.level_name ?? selectedItem.level_name,
          options: childData.items,
          selectedId: null,
          loading: false,
          error: null,
        })
      }

      setLevels(builtLevels)
    } catch (error) {
      setLevels([
        {
          ...createInitialLevel(),
          loading: false,
          error:
            error instanceof Error
              ? error.message
              : 'Failed to populate dropdowns from selection',
        },
      ])
    } finally {
      setIsHydratingFromPath(false)
    }
  }, [])

  return {
    levels,
    selectedJurisdictionId,
    isHydratingFromPath,
    handleSelect,
    setSelectionFromPath,
    reload: loadRootLevel,
  }
}
