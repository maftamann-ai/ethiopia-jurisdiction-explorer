import type { LevelName } from '@/types/jurisdiction'
import { LEVEL_BADGE_STYLES } from '@/constants/levelColors'
import { cn } from '@/utils/cn'

interface LevelBadgeProps {
  levelName: LevelName
  className?: string
}

export function LevelBadge({ levelName, className }: LevelBadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium',
        LEVEL_BADGE_STYLES[levelName],
        className,
      )}
    >
      {levelName}
    </span>
  )
}
