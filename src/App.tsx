import { useCallback, useEffect, useState } from 'react'
import { CascadingDropdowns } from '@/components/CascadingDropdowns/CascadingDropdowns'
import { JurisdictionBreadcrumb } from '@/components/Breadcrumb/JurisdictionBreadcrumb'
import { JurisdictionSearchPanel } from '@/components/JurisdictionSearch/JurisdictionSearch'
import { JurisdictionTree } from '@/components/JurisdictionTree/JurisdictionTree'
import { useBreadcrumb } from '@/hooks/useBreadcrumb'
import { useJurisdictionDropdown } from '@/hooks/useJurisdictionDropdown'
import { useJurisdictionTree } from '@/hooks/useJurisdictionTree'
import type { SearchResult } from '@/types/jurisdiction'

function App() {
  useEffect(() => {
    // #region agent log
    fetch('http://127.0.0.1:7492/ingest/8ce4e390-c808-4258-ae23-6c56b04a0d5b',{method:'POST',headers:{'Content-Type':'application/json','X-Debug-Session-Id':'9e899c'},body:JSON.stringify({sessionId:'9e899c',location:'App.tsx:mount',message:'App mounted in browser',data:{apiBaseUrl:import.meta.env.VITE_API_BASE_URL??'fallback',href:window.location.href},timestamp:Date.now(),hypothesisId:'A,C'})}).catch(()=>{});
    // #endregion
  }, [])

  const [selectedJurisdictionId, setSelectedJurisdictionId] = useState<
    string | null
  >(null)

  const handleSelectionChange = useCallback((jurisdictionId: string | null) => {
    setSelectedJurisdictionId(jurisdictionId)
  }, [])

  const {
    levels,
    isHydratingFromPath,
    handleSelect,
    setSelectionFromPath,
  } = useJurisdictionDropdown(handleSelectionChange)

  const { label, path, loading, error } = useBreadcrumb(selectedJurisdictionId)
  const { tree, loading: treeLoading, error: treeError } = useJurisdictionTree()

  const highlightedPathIds = path.map((item) => item.jurisdiction_id)

  const handleSearchSelect = async (result: SearchResult) => {
    setSelectedJurisdictionId(result.jurisdictionId)
    await setSelectionFromPath(result.path)
  }

  return (
    <div className="min-h-screen bg-[#000080]">
      <header className="border-b border-[#e6c200] bg-[#ffd700]">
        <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
          <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">
            Ethiopian Jurisdiction Explorer
          </h1>
          <p className="mt-2 max-w-3xl text-sm text-slate-800 sm:text-base">
            Explore Ethiopia&apos;s administrative hierarchy through cascading
            dropdowns, an interactive tree, and search.
          </p>
        </div>
      </header>

      <main className="mx-auto grid max-w-7xl gap-6 px-4 py-6 sm:px-6 lg:grid-cols-2 lg:px-8">
        <section className="space-y-6">
          <JurisdictionSearchPanel onSelectResult={handleSearchSelect} />

          <div className="rounded-lg border border-slate-200 bg-white p-4">
            <h2 className="mb-4 text-base font-semibold text-slate-900">
              Location Selector
            </h2>
            <CascadingDropdowns
              levels={levels}
              isHydratingFromPath={isHydratingFromPath}
              onSelect={handleSelect}
            />
          </div>

          <JurisdictionBreadcrumb
            label={label}
            loading={loading}
            error={error}
          />
        </section>

        <section>
          <JurisdictionTree
            tree={tree}
            loading={treeLoading}
            error={treeError}
            highlightedPathIds={highlightedPathIds}
            selectedId={selectedJurisdictionId}
          />
        </section>
      </main>
    </div>
  )
}

export default App
