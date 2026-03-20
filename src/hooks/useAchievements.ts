'use client'

import { useMemo } from 'react'
import type { Badge, User } from '@/types'

interface AchievementStats {
  quizzesCompleted: number
  highestScore: number
  currentStreak: number
}

export function useAchievements(
  user: User | null,
  allBadges: Badge[],
  stats: AchievementStats
): Badge[] {
  return useMemo(() => {
    if (!user) return []

    const earnedBadgeIds = new Set(user.badges.map((b) => b.id))

    return allBadges.filter((badge) => {
      if (earnedBadgeIds.has(badge.id)) return false

      switch (badge.trigger_type) {
        case 'quizCount':
          return stats.quizzesCompleted >= (badge.trigger_value ?? 0)
        case 'score':
          return stats.highestScore >= (badge.trigger_value ?? 0)
        case 'streak':
          return stats.currentStreak >= (badge.trigger_value ?? 0)
        default:
          return false
      }
    })
  }, [user, allBadges, stats])
}
