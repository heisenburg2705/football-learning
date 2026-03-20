'use client'

import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import type { LeaderboardEntry } from '@/types'

export function useLeaderboard() {
  const [entries, setEntries] = useState<LeaderboardEntry[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    async function fetch() {
      const { data } = await supabase
        .from('profiles')
        .select('id, name, avatar_url, points, level')
        .order('points', { ascending: false })
        .limit(10)

      if (data) {
        setEntries(
          data.map((row, i) => ({
            user_id: row.id,
            name: row.name,
            avatar: row.avatar_url,
            points: row.points,
            level: row.level,
            rank: i + 1,
          }))
        )
      }
      setIsLoading(false)
    }

    fetch()
  }, [])

  return { entries, isLoading }
}
