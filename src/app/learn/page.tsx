'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { motion } from 'framer-motion'
import { PageWrapper } from '@/components/layout/PageWrapper'
import { Header } from '@/components/layout/Header'
import { Footer } from '@/components/layout/Footer'
import { Card } from '@/components/ui/Card'
import { getCurrentUser } from '@/lib/auth'
import { getUserLessonReads } from '@/lib/profile'
import type { Lesson, User } from '@/types'

const difficultyColor: Record<string, string> = {
  easy: 'bg-green-100 text-green-700',
  medium: 'bg-amber-100 text-amber-700',
  hard: 'bg-red-100 text-red-700',
}

const containerVariants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.08 } },
}

const itemVariants = {
  hidden: { opacity: 0, y: 16 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.3 } },
}

export default function LearnPage() {
  const [user, setUser] = useState<User | null>(null)
  const [lessons, setLessons] = useState<Lesson[]>([])
  const [readIds, setReadIds] = useState<Set<string>>(new Set())
  const [activeCategory, setActiveCategory] = useState('All')

  useEffect(() => {
    async function load() {
      const [u, data] = await Promise.all([
        getCurrentUser(),
        fetch('/api/lessons').then((r) => r.json()),
      ])
      setUser(u)
      setLessons(data)
      if (u) {
        const ids = await getUserLessonReads(u.id)
        setReadIds(new Set(ids))
      }
    }
    load()
  }, [])

  const filtered = lessons.filter((l) =>
    activeCategory === 'All' ? true : l.category === activeCategory
  )

  const categories = ['All', ...Array.from(new Set(lessons.map((l) => l.category)))]

  return (
    <div className="min-h-screen bg-green-50 flex flex-col">
      <Header userName={user?.name} userPoints={user?.points} />
      <PageWrapper>
        <div className="flex flex-col gap-6">

          {/* Page header */}
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <h1 className="text-3xl font-extrabold text-gray-800">📚 Learn Football</h1>
              <p className="text-base text-gray-500 mt-1">
                {readIds.size} / {lessons.length} lessons completed
              </p>
            </div>
            <div className="flex items-center gap-2 bg-amber-50 text-amber-700 font-semibold px-4 py-2 rounded-xl text-sm self-start sm:self-auto">
              ⭐ Read lessons to earn points!
            </div>
          </div>

          {/* Category tabs */}
          <div className="flex gap-2 flex-wrap">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`px-4 py-2 rounded-full text-sm font-semibold transition-colors ${
                  activeCategory === cat
                    ? 'bg-green-600 text-white'
                    : 'bg-white text-gray-500 border border-gray-200 hover:border-green-400 hover:text-green-600'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Lessons grid */}
          {filtered.length === 0 ? (
            <div className="flex flex-col items-center gap-4 py-20 text-center">
              <span className="text-6xl">📖</span>
              <p className="text-base text-gray-500">No lessons yet — check back soon!</p>
            </div>
          ) : (
            <motion.div
              variants={containerVariants}
              initial="hidden"
              animate="visible"
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5"
            >
              {filtered.map((lesson) => {
                const isRead = readIds.has(lesson.id)
                return (
                  <motion.div key={lesson.id} variants={itemVariants}>
                    <Link href={`/learn/${lesson.slug}`} className="block h-full">
                      <div className={`bg-white rounded-2xl shadow-md p-6 h-full flex flex-col gap-3 border-2 transition-all hover:shadow-lg hover:-translate-y-0.5 ${
                        isRead ? 'border-green-300' : 'border-transparent'
                      }`}>
                        {/* Emoji + read badge */}
                        <div className="flex items-start justify-between">
                          <span className="text-5xl">{lesson.cover_emoji}</span>
                          {isRead && (
                            <span className="text-xs font-bold bg-green-100 text-green-700 px-2 py-1 rounded-full">
                              ✓ Done
                            </span>
                          )}
                        </div>

                        {/* Title */}
                        <div className="flex-1">
                          <h2 className="text-lg font-bold text-gray-800 leading-snug">{lesson.title}</h2>
                        </div>

                        {/* Meta row */}
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-xs font-semibold bg-gray-100 text-gray-500 px-2 py-1 rounded-full">
                            {lesson.category}
                          </span>
                          <span className={`text-xs font-semibold px-2 py-1 rounded-full ${difficultyColor[lesson.difficulty]}`}>
                            {lesson.difficulty}
                          </span>
                          <span className="text-xs text-gray-400 ml-auto">
                            ⏱ {lesson.reading_time} min read
                          </span>
                        </div>
                      </div>
                    </Link>
                  </motion.div>
                )
              })}
            </motion.div>
          )}
        </div>
      </PageWrapper>
      <Footer />
    </div>
  )
}
