import type { LeaderboardEntry } from '@/types'

interface LeaderboardProps {
  entries: LeaderboardEntry[]
  currentUserId?: string
}

const rankEmojis: Record<number, string> = { 1: '🥇', 2: '🥈', 3: '🥉' }

export function Leaderboard({ entries, currentUserId }: LeaderboardProps) {
  return (
    <div className="flex flex-col gap-2">
      {entries.map((entry) => (
        <div
          key={entry.user_id}
          className={`
            flex items-center gap-4 px-5 py-3 rounded-xl transition-colors
            ${entry.user_id === currentUserId
              ? 'bg-amber-50 border-2 border-amber-400'
              : 'bg-white border border-gray-100'}
          `}
        >
          <span className="text-xl font-bold w-8 text-center">
            {rankEmojis[entry.rank] ?? `#${entry.rank}`}
          </span>
          <div className="w-9 h-9 rounded-full bg-green-100 flex items-center justify-center text-green-700 font-bold text-base shrink-0">
            {entry.avatar ?? entry.name.charAt(0).toUpperCase()}
          </div>
          <span className="text-base font-semibold text-gray-800 flex-1">{entry.name}</span>
          <span className="text-base font-bold text-amber-500">⭐ {entry.points.toLocaleString()}</span>
        </div>
      ))}
    </div>
  )
}
