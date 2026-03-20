'use client'

import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { PageWrapper } from '@/components/layout/PageWrapper'
import { Header } from '@/components/layout/Header'
import { Footer } from '@/components/layout/Footer'
import { QuizCard } from '@/components/quiz/QuizCard'
import { getCurrentUser } from '@/lib/auth'
import type { Quiz, User } from '@/types'

const containerVariants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.1 } },
}

export default function QuizListPage() {
  const router = useRouter()
  const [quizzes, setQuizzes] = useState<Quiz[]>([])
  const [user, setUser] = useState<User | null>(null)

  useEffect(() => {
    fetch('/api/quizzes').then((r) => r.json()).then(setQuizzes)
    getCurrentUser().then(setUser)
  }, [])

  return (
    <div className="min-h-screen bg-green-50 flex flex-col">
      <Header userName={user?.name} userPoints={user?.points} />
      <PageWrapper>
        <div className="flex flex-col gap-8">
          <div>
            <h1 className="text-3xl font-extrabold text-gray-800">⚽ Quizzes</h1>
            <p className="text-base text-gray-500 mt-1">
              Pick a quiz and test your football knowledge!
            </p>
          </div>

          {quizzes.length === 0 ? (
            <div className="flex flex-col items-center gap-4 py-16 text-center">
              <span className="text-6xl">🏗️</span>
              <p className="text-base text-gray-500">No quizzes yet — check back soon!</p>
            </div>
          ) : (
            <motion.div
              variants={containerVariants}
              initial="hidden"
              animate="visible"
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"
            >
              {quizzes.map((quiz) => (
                <QuizCard
                  key={quiz.id}
                  id={quiz.id}
                  title={quiz.title}
                  description={quiz.description}
                  difficulty={quiz.difficulty}
                  pointsReward={quiz.points_reward}
                  questionCount={quiz.questions?.length ?? 0}
                  onStart={(id) => router.push(`/quiz/${id}`)}
                />
              ))}
            </motion.div>
          )}
        </div>
      </PageWrapper>
      <Footer />
    </div>
  )
}
