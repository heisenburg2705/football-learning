interface LevelBadgeProps {
  level: number
}

const levelLabels: Record<number, string> = {
  1: 'Rookie',
  2: 'Midfielder',
  3: 'Star Striker',
  4: 'Captain',
  5: 'Legend',
}

function getLabel(level: number): string {
  if (level <= 1) return levelLabels[1]
  if (level >= 5) return levelLabels[5]
  return levelLabels[level] ?? `Level ${level}`
}

export function LevelBadge({ level: level }: LevelBadgeProps) {
  return (
    <div className="flex items-center gap-2 bg-green-100 text-green-800 px-4 py-2 rounded-full">
      <span className="text-lg">🏅</span>
      <span className="text-base font-bold">Level {level}</span>
      <span className="text-sm text-green-600">— {getLabel(level)}</span>
    </div>
  )
}
