import { useEffect, useState } from 'react'
import { fetchBreadcrumb } from '@/services/jurisdictionApi'
import type { BreadcrumbPathItem } from '@/types/jurisdiction'

const EMPTY_BREADCRUMB = {
  label: null,
  path: [] as BreadcrumbPathItem[],
  loading: false,
  error: null as string | null,
}

export function useBreadcrumb(jurisdictionId: string | null) {
  const [label, setLabel] = useState<string | null>(null)
  const [path, setPath] = useState<BreadcrumbPathItem[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!jurisdictionId) {
      return
    }

    let cancelled = false
    const activeId = jurisdictionId

    async function loadBreadcrumb() {
      setLoading(true)
      setError(null)

      try {
        const data = await fetchBreadcrumb(activeId)
        if (!cancelled) {
          setLabel(data.label)
          setPath(data.path)
        }
      } catch (breadcrumbError) {
        if (!cancelled) {
          setLabel(null)
          setPath([])
          setError(
            breadcrumbError instanceof Error
              ? breadcrumbError.message
              : 'Failed to load breadcrumb',
          )
        }
      } finally {
        if (!cancelled) {
          setLoading(false)
        }
      }
    }

    void loadBreadcrumb()

    return () => {
      cancelled = true
    }
  }, [jurisdictionId])

  if (!jurisdictionId) {
    return EMPTY_BREADCRUMB
  }

  return { label, path, loading, error }
}
