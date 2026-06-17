import type { LevelName } from '@/types/jurisdiction'

export const LEVEL_BADGE_STYLES: Record<LevelName, string> = {
  NATIONAL: 'bg-slate-800 text-white',
  REGION: 'bg-blue-100 text-blue-800',
  ZONE: 'bg-emerald-100 text-emerald-800',
  WOREDA: 'bg-amber-100 text-amber-900',
  KEBELE: 'bg-purple-100 text-purple-800',
}

export function getLevelLabel(levelName: LevelName): string {
  return levelName.charAt(0) + levelName.slice(1).toLowerCase()
}
