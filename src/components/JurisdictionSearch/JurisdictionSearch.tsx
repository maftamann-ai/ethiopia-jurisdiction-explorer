import { Search } from 'lucide-react'
import { useState } from 'react'
import { LevelBadge } from '@/components/ui/LevelBadge'
import { Spinner } from '@/components/ui/Spinner'
import { useJurisdictionSearch } from '@/hooks/useJurisdictionSearch'
import type { SearchResult } from '@/types/jurisdiction'

interface JurisdictionSearchProps {
  onSelectResult: (result: SearchResult) => void
}

export function JurisdictionSearchPanel({
  onSelectResult,
}: JurisdictionSearchProps) {
  const [query, setQuery] = useState('')
  const { results, loading, error } = useJurisdictionSearch(query)

  return (
    <div className="rounded-lg border border-slate-200 bg-white p-4">
      <label
        htmlFor="jurisdiction-search"
        className="mb-2 block text-sm font-medium text-slate-700"
      >
        Search jurisdictions
      </label>

      <div className="relative">
        <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <input
          id="jurisdiction-search"
          type="search"
          placeholder="Search by exact jurisdiction name..."
          className="w-full rounded-lg border border-slate-300 py-2 pr-3 pl-9 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
      </div>

      <div className="mt-4 space-y-2">
        {loading ? <Spinner label="Searching..." /> : null}
        {error ? <p className="text-sm text-red-600">{error}</p> : null}

        {!loading && !error && query.trim() && results.length === 0 ? (
          <p className="text-sm text-slate-500">No results found.</p>
        ) : null}

        {!loading
          ? results.map((result) => (
              <button
                key={result.jurisdictionId}
                type="button"
                className="flex w-full flex-col gap-1 rounded-lg border border-slate-200 px-3 py-2 text-left transition hover:border-blue-300 hover:bg-blue-50"
                onClick={() => onSelectResult(result)}
              >
                <span className="flex items-center gap-2 text-sm font-medium text-slate-900">
                  {result.jurisdictionName}
                  <LevelBadge levelName={result.levelName} />
                </span>
                <span className="text-xs text-slate-500">
                  {result.breadcrumbLabel}
                </span>
              </button>
            ))
          : null}
      </div>
    </div>
  )
}
