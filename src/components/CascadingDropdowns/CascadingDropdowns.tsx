import type { DropdownItem } from '@/types/jurisdiction'
import { Spinner } from '@/components/ui/Spinner'

interface JurisdictionSelectProps {
  levelName: string
  options: DropdownItem[]
  value: string | null
  loading?: boolean
  disabled?: boolean
  error?: string | null
  onChange: (value: string) => void
}

export function JurisdictionSelect({
  levelName,
  options,
  value,
  loading = false,
  disabled = false,
  error,
  onChange,
}: JurisdictionSelectProps) {
  return (
    <div className="flex flex-col gap-2">
      <label className="text-sm font-medium text-slate-700">
        Select {levelName}
      </label>

      <div className="relative">
        <select
          className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 shadow-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:cursor-not-allowed disabled:bg-slate-100"
          disabled={disabled || loading || options.length === 0}
          value={value ?? ''}
          onChange={(event) => onChange(event.target.value)}
        >
          <option value="">
            {loading ? 'Loading options...' : `Choose a ${levelName.toLowerCase()}`}
          </option>
          {options.map((option) => (
            <option key={option.jurisdiction_id} value={option.jurisdiction_id}>
              {option.jurisdiction_name}
            </option>
          ))}
        </select>

        {loading ? (
          <div className="absolute inset-y-0 right-3 flex items-center">
            <span
              aria-hidden="true"
              className="h-4 w-4 animate-spin rounded-full border-2 border-slate-300 border-t-slate-700"
            />
          </div>
        ) : null}
      </div>

      {error ? <p className="text-sm text-red-600">{error}</p> : null}
    </div>
  )
}

interface CascadingDropdownsProps {
  levels: Array<{
    levelName: string
    options: DropdownItem[]
    selectedId: string | null
    loading: boolean
    error: string | null
  }>
  isHydratingFromPath?: boolean
  onSelect: (levelIndex: number, value: string) => void
}

export function CascadingDropdowns({
  levels,
  isHydratingFromPath = false,
  onSelect,
}: CascadingDropdownsProps) {
  if (levels.length === 1 && levels[0]?.loading) {
    return <Spinner label="Loading regions..." />
  }

  return (
    <div className="flex flex-col gap-4">
      {isHydratingFromPath ? (
        <Spinner label="Updating selection..." />
      ) : null}

      {levels.map((level, index) => (
        <JurisdictionSelect
          key={`${level.levelName}-${index}`}
          levelName={level.levelName}
          options={level.options}
          value={level.selectedId}
          loading={level.loading}
          disabled={isHydratingFromPath}
          error={level.error}
          onChange={(value) => onSelect(index, value)}
        />
      ))}
    </div>
  )
}
