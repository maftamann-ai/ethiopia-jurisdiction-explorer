import { Spinner } from '@/components/ui/Spinner'

interface JurisdictionBreadcrumbProps {
  label: string | null
  loading: boolean
  error: string | null
}

export function JurisdictionBreadcrumb({
  label,
  loading,
  error,
}: JurisdictionBreadcrumbProps) {
  return (
    <div className="rounded-lg border border-slate-200 bg-white p-4">
      <p className="mb-2 text-sm font-medium text-slate-700">Selected path</p>

      {loading ? <Spinner label="Loading breadcrumb..." /> : null}

      {!loading && error ? (
        <p className="text-sm text-red-600">{error}</p>
      ) : null}

      {!loading && !error && label ? (
        <p className="text-sm text-slate-900">{label}</p>
      ) : null}

      {!loading && !error && !label ? (
        <p className="text-sm text-slate-500">
          Select a region to begin exploring jurisdictions.
        </p>
      ) : null}
    </div>
  )
}
