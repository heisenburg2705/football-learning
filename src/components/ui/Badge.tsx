import type { Badge as BadgeType } from '@/types'

interface BadgeProps {
  badge: BadgeType
  size?: 'sm' | 'lg'
  earned?: boolean
}

export function Badge({ badge, size = 'sm', earned = false }: BadgeProps) {
  return (
    <div
      className={`
        flex flex-col items-center gap-2 rounded-2xl p-4
        transition-all duration-300
        ${earned
          ? 'bg-amber-50 shadow-md ring-2 ring-amber-400'
          : 'bg-gray-100 opacity-50 grayscale'
        }
        ${size === 'lg' ? 'min-w-[120px]' : 'min-w-[80px]'}
      `}
    >
      <span className={size === 'lg' ? 'text-4xl' : 'text-2xl'}>
        {badge.icon}
      </span>
      <span className={`font-semibold text-center text-gray-800 ${size === 'lg' ? 'text-base' : 'text-sm'}`}>
        {badge.name}
      </span>
      {earned && badge.earned_at && (
        <span className="text-sm text-gray-500">
          {new Date(badge.earned_at).toLocaleDateString()}
        </span>
      )}
    </div>
  )
}
