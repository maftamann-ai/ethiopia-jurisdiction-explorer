import { useEffect, useState } from 'react'
import { fetchJurisdictionTree } from '@/services/jurisdictionApi'
import type { NormalizedTreeNode } from '@/types/jurisdiction'
import { normalizeTree } from '@/utils/treeUtils'

export function useJurisdictionTree() {
  const [tree, setTree] = useState<NormalizedTreeNode[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false

    async function loadTree() {
      setLoading(true)
      setError(null)

      try {
        const data = await fetchJurisdictionTree()
        if (!cancelled) {
          const normalized = normalizeTree(data)
          // #region agent log
          fetch('http://127.0.0.1:7492/ingest/8ce4e390-c808-4258-ae23-6c56b04a0d5b',{method:'POST',headers:{'Content-Type':'application/json','X-Debug-Session-Id':'9e899c'},body:JSON.stringify({sessionId:'9e899c',location:'useJurisdictionTree.ts:loadTree:success',message:'Tree loaded',data:{totalNodes:data.total_nodes,rootCount:normalized.length},timestamp:Date.now(),hypothesisId:'E'})}).catch(()=>{});
          // #endregion
          setTree(normalized)
        }
      } catch (treeError) {
        if (!cancelled) {
          // #region agent log
          fetch('http://127.0.0.1:7492/ingest/8ce4e390-c808-4258-ae23-6c56b04a0d5b',{method:'POST',headers:{'Content-Type':'application/json','X-Debug-Session-Id':'9e899c'},body:JSON.stringify({sessionId:'9e899c',location:'useJurisdictionTree.ts:loadTree:error',message:'Tree load failed',data:{errorMessage:treeError instanceof Error?treeError.message:String(treeError)},timestamp:Date.now(),hypothesisId:'E'})}).catch(()=>{});
          // #endregion
          setTree([])
          setError(
            treeError instanceof Error
              ? treeError.message
              : 'Failed to load jurisdiction tree',
          )
        }
      } finally {
        if (!cancelled) {
          setLoading(false)
        }
      }
    }

    void loadTree()

    return () => {
      cancelled = true
    }
  }, [])

  return { tree, loading, error }
}
