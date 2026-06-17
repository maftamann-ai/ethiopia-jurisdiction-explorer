import { useEffect, useState } from 'react'
import { searchJurisdictions } from '@/services/jurisdictionApi'
import type { SearchResult } from '@/types/jurisdiction'
import { extractSearchResults } from '@/utils/treeUtils'

export function useJurisdictionSearch(query: string, debounceMs = 300) {
  const trimmedQuery = query.trim()
  const [debouncedQuery, setDebouncedQuery] = useState(trimmedQuery)
  const [results, setResults] = useState<SearchResult[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      setDebouncedQuery(trimmedQuery)
    }, debounceMs)

    return () => {
      window.clearTimeout(timeoutId)
    }
  }, [debounceMs, trimmedQuery])

  useEffect(() => {
    if (!debouncedQuery) {
      return
    }

    let cancelled = false

    async function runSearch() {
      setLoading(true)
      setError(null)

      try {
        const data = await searchJurisdictions(debouncedQuery)
        if (!cancelled) {
          setResults(extractSearchResults(data.tree, debouncedQuery))
        }
      } catch (searchError) {
        if (!cancelled) {
          setResults([])
          setError(
            searchError instanceof Error
              ? searchError.message
              : 'Failed to search jurisdictions',
          )
        }
      } finally {
        if (!cancelled) {
          setLoading(false)
        }
      }
    }

    void runSearch()

    return () => {
      cancelled = true
    }
  }, [debouncedQuery])

  if (!trimmedQuery) {
    return { results: [], loading: false, error: null }
  }

  return { results, loading, error }
}
