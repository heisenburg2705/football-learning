'use client'

import { useEffect, useState } from 'react'
import { PageWrapper } from '@/components/layout/PageWrapper'
import { Header } from '@/components/layout/Header'
import { Footer } from '@/components/layout/Footer'
import { Card } from '@/components/ui/Card'
import { Badge } from '@/components/ui/Badge'
import { getCurrentUser } from '@/lib/auth'
import type { User, Badge as BadgeType } from '@/types'

type Filter = 'all' | 'earned' | 'locked'

export default function BadgesPage() {
  const [user, setUser] = useState<User | null>(null)
  const [allBadges, setAllBadges] = useState<BadgeType[]>([])
  const [filter, setFilter] = useState<Filter>('all')

  useEffect(() => {
    getCurrentUser().then(setUser)
    fetch('/api/badges').then((r) => r.json()).then(setAllBadges)
  }, [])

  const earnedIds = new Set(user?.badges.map((b) => b.id) ?? [])

  const filtered = allBadges.filter((b) => {
    if (filter === 'earned') return earnedIds.has(b.id)
    if (filter === 'locked') return !earnedIds.has(b.id)
    return true
  })

  return (
    <div className="min-h-screen bg-green-50 flex flex-col">
      <Header userName={user?.name} userPoints={user?.points} />
      <PageWrapper>
        <div className="flex flex-col gap-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h1 className="text-3xl font-extrabold text-gray-800">🏅 Badges</h1>
              <p className="text-base text-gray-500 mt-1">
                {earnedIds.size} / {allBadges.length} badges earned
              </p>
            </div>

            {/* Filter tabs */}
            <div className="flex rounded-xl overflow-hidden border border-gray-200">
              {(['all', 'earned', 'locked'] as Filter[]).map((f) => (
                <button
                  key={f}
                  onClick={() => setFilter(f)}
                  className={`px-4 py-2 text-base font-semibold capitalize transition-colors ${
                    filter === f
                      ? 'bg-green-600 text-white'
                      : 'bg-white text-gray-500 hover:bg-green-50'
                  }`}
                >
                  {f}
                </button>
              ))}
            </div>
          </div>

          <Card>
            {filtered.length === 0 ? (
              <p className="text-base text-gray-500 text-center py-8">
                {filter === 'earned' ? 'No badges earned yet — complete quizzes to unlock them!' : 'No badges here.'}
              </p>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                {filtered.map((b) => {
                  const earned = earnedIds.has(b.id)
                  const earnedAt = user?.badges.find((ub) => ub.id === b.id)?.earned_at
                  return (
                    <Badge
                      key={b.id}
                      badge={{ ...b, earned_at: earnedAt }}
                      size="lg"
                      earned={earned}
                    />
                  )
                })}
              </div>
            )}
          </Card>
        </div>
      </PageWrapper>
      <Footer />
    </div>
  )
}
