'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { motion } from 'framer-motion'
import { PageWrapper } from '@/components/layout/PageWrapper'
import { Header } from '@/components/layout/Header'
import { Footer } from '@/components/layout/Footer'
import { Card } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { LevelBadge } from '@/components/gamification/LevelBadge'
import { Leaderboard } from '@/components/gamification/Leaderboard'
import { getCurrentUser } from '@/lib/auth'
import { getUserLessonReads } from '@/lib/profile'
import { useLeaderboard } from '@/hooks/useLeaderboard'
import { supabase } from '@/lib/supabase'
import type { User, Progress } from '@/types'

export default function DashboardPage() {
  const [user, setUser] = useState<User | null>(null)
  const [recentAttempts, setRecentAttempts] = useState<Progress[]>([])
  const [lessonsRead, setLessonsRead] = useState(0)
  const { entries: leaderboard, isLoading: lbLoading } = useLeaderboard()

  useEffect(() => {
    async function load() {
      const u = await getCurrentUser()
      setUser(u)

      if (u) {
        const [attemptsData, reads] = await Promise.all([
          supabase
            .from('quiz_attempts')
            .select('user_id, quiz_id, score, completed_at')
            .eq('user_id', u.id)
            .order('completed_at', { ascending: false })
            .limit(3),
          getUserLessonReads(u.id),
        ])
        if (attemptsData.data) setRecentAttempts(attemptsData.data as Progress[])
        setLessonsRead(reads.length)
      }
    }
    load()
  }, [])

  const pointsToNextLevel = user ? (user.level * 200) - user.points : 0
  const progressToNext = user ? Math.min(100, (user.points % 200) / 2) : 0

  if (!user) {
    return (
      <div className="min-h-screen bg-green-50 flex items-center justify-center">
        <span className="text-6xl animate-bounce">⚽</span>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-green-50 flex flex-col">
      <Header userName={user.name} userPoints={user.points} />
      <PageWrapper>
        <div className="flex flex-col gap-6">

          {/* Welcome hero */}
          <div className="bg-green-600 rounded-2xl p-6">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
              {/* Left: name + level */}
              <div className="flex flex-col gap-3">
                <h1 className="text-3xl font-extrabold text-white">
                  Hey, {user.name}! ⚽
                </h1>
                <LevelBadge level={user.level} />
              </div>

              {/* Right: points + progress */}
              <div className="flex flex-col gap-3 w-full sm:max-w-[220px]">
                {/* Points — big and white */}
                <div className="flex items-end gap-2">
                  <span className="text-5xl font-extrabold text-white leading-none">
                    {user.points.toLocaleString()}
                  </span>
                  <span className="text-lg font-semibold text-green-200 mb-1">pts</span>
                </div>

                {/* Level progress */}
                <div className="flex flex-col gap-1.5">
                  <div className="flex justify-between text-sm font-semibold">
                    <span className="text-green-100">Level {user.level}</span>
                    <span className="text-green-100">Level {user.level + 1} — {pointsToNextLevel} pts away</span>
                  </div>
                  {/* Custom progress bar with white track */}
                  <div className="w-full bg-white/30 rounded-full h-3 overflow-hidden">
                    <motion.div
                      className="h-full rounded-full bg-amber-400"
                      initial={{ width: 0 }}
                      animate={{ width: `${progressToNext}%` }}
                      transition={{ duration: 0.8, ease: 'easeOut' }}
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Stats row */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {[
              { emoji: '📚', label: 'Lessons Read', value: lessonsRead },
              { emoji: '📝', label: 'Quizzes Done', value: recentAttempts.length },
              { emoji: '🏅', label: 'Badges', value: user.badges.length },
              { emoji: '⭐', label: 'Total Points', value: user.points },
            ].map((stat) => (
              <Card key={stat.label} className="flex flex-col items-center text-center gap-1 p-6">
                <span className="text-3xl">{stat.emoji}</span>
                <span className="text-2xl font-extrabold text-gray-800">{stat.value}</span>
                <span className="text-sm text-gray-500">{stat.label}</span>
              </Card>
            ))}
          </div>

          {/* Recent activity */}
          <Card>
            <h2 className="text-2xl font-bold text-gray-800 mb-4">Recent Activity</h2>
            {recentAttempts.length === 0 ? (
              <p className="text-base text-gray-500">No quizzes completed yet. Start one!</p>
            ) : (
              <div className="flex flex-col gap-3">
                {recentAttempts.map((attempt, i) => (
                  <div key={i} className="flex items-center justify-between py-2 border-b border-gray-100 last:border-0">
                    <span className="text-base text-gray-800">Quiz completed</span>
                    <span className="text-base font-bold text-green-600">Score: {attempt.score}</span>
                  </div>
                ))}
              </div>
            )}
          </Card>

          {/* CTA */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Card className="flex flex-col gap-4">
              <span className="text-4xl">📚</span>
              <div className="flex flex-col gap-1 flex-1">
                <h2 className="text-xl font-bold text-gray-800">Learn something new</h2>
                <p className="text-base text-gray-500">Read lessons and grow your football knowledge!</p>
              </div>
              <Link href="/learn" className="w-full">
                <Button variant="secondary" size="lg">Browse Lessons</Button>
              </Link>
            </Card>
            <Card className="flex flex-col gap-4">
              <span className="text-4xl">⚡</span>
              <div className="flex flex-col gap-1 flex-1">
                <h2 className="text-xl font-bold text-gray-800">Ready for a quiz?</h2>
                <p className="text-base text-gray-500">Test your knowledge and earn points!</p>
              </div>
              <Link href="/quiz" className="w-full">
                <Button variant="primary" size="lg">Start a Quiz</Button>
              </Link>
            </Card>
            <Card className="flex flex-col gap-4">
              <span className="text-4xl">🎮</span>
              <div className="flex flex-col gap-1 flex-1">
                <h2 className="text-xl font-bold text-gray-800">Play Mini-Games</h2>
                <p className="text-base text-gray-500">Word scramble, memory match, and more!</p>
              </div>
              <Link href="/games" className="w-full">
                <Button variant="secondary" size="lg">Play Now</Button>
              </Link>
            </Card>
          </div>

          {/* Leaderboard */}
          <Card>
            <h2 className="text-2xl font-bold text-gray-800 mb-4">🏆 Leaderboard</h2>
            {lbLoading ? (
              <p className="text-base text-gray-500">Loading...</p>
            ) : (
              <Leaderboard entries={leaderboard.slice(0, 5)} currentUserId={user.id} />
            )}
          </Card>

        </div>
      </PageWrapper>
      <Footer />
    </div>
  )
}
