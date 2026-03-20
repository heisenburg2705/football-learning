'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import { motion } from 'framer-motion'
import { PageWrapper } from '@/components/layout/PageWrapper'
import { Header } from '@/components/layout/Header'
import { Footer } from '@/components/layout/Footer'
import { Card } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { getCurrentUser } from '@/lib/auth'
import { markLessonRead } from '@/lib/profile'
import type { Lesson, User } from '@/types'

const difficultyColor: Record<string, string> = {
  easy: 'bg-green-100 text-green-700',
  medium: 'bg-amber-100 text-amber-700',
  hard: 'bg-red-100 text-red-700',
}

export default function LessonPage() {
  const { slug } = useParams<{ slug: string }>()
  const router = useRouter()
  const [lesson, setLesson] = useState<Lesson | null>(null)
  const [user, setUser] = useState<User | null>(null)
  const [marked, setMarked] = useState(false)
  const [notFound, setNotFound] = useState(false)

  useEffect(() => {
    async function load() {
      const [lessonData, u] = await Promise.all([
        fetch(`/api/lessons/${slug}`).then((r) => r.ok ? r.json() : null),
        getCurrentUser(),
      ])
      if (!lessonData) { setNotFound(true); return }
      setLesson(lessonData)
      setUser(u)
    }
    load()
  }, [slug])

  // Auto-mark as read after 5 seconds of viewing
  useEffect(() => {
    if (!lesson || !user || marked) return
    const timer = setTimeout(async () => {
      await markLessonRead(user.id, lesson.id)
      setMarked(true)
    }, 5000)
    return () => clearTimeout(timer)
  }, [lesson, user, marked])

  if (notFound) {
    return (
      <div className="min-h-screen bg-green-50 flex flex-col">
        <Header />
        <PageWrapper>
          <div>
            <Card className="text-center flex flex-col items-center gap-4 py-12">
              <span className="text-6xl">😕</span>
              <h1 className="text-2xl font-bold text-gray-800">Lesson not found</h1>
              <Button variant="primary" onClick={() => router.push('/learn')}>← Back to Learn</Button>
            </Card>
          </div>
        </PageWrapper>
        <Footer />
      </div>
    )
  }

  if (!lesson) {
    return (
      <div className="min-h-screen bg-green-50 flex items-center justify-center">
        <span className="text-6xl animate-bounce">📖</span>
      </div>
    )
  }

  // Render content: paragraphs split by double newlines, headers by #
  const renderContent = (content: string) => {
    return content.split('\n\n').map((block, i) => {
      if (block.startsWith('# ')) {
        return <h2 key={i} className="text-2xl font-bold text-gray-800 mt-6 mb-2">{block.slice(2)}</h2>
      }
      if (block.startsWith('## ')) {
        return <h3 key={i} className="text-xl font-semibold text-gray-700 mt-4 mb-2">{block.slice(3)}</h3>
      }
      if (block.startsWith('- ')) {
        const items = block.split('\n').filter((l) => l.startsWith('- '))
        return (
          <ul key={i} className="list-disc list-inside space-y-1 text-base text-gray-700">
            {items.map((item, j) => <li key={j}>{item.slice(2)}</li>)}
          </ul>
        )
      }
      return <p key={i} className="text-base text-gray-700 leading-relaxed">{block}</p>
    })
  }

  return (
    <div className="min-h-screen bg-green-50 flex flex-col">
      <Header userName={user?.name} userPoints={user?.points} />
      <PageWrapper>
        <div className="flex flex-col gap-6">

          {/* Back link */}
          <Link href="/learn" className="text-sm text-gray-500 hover:text-green-600 flex items-center gap-1 w-fit">
            ← Back to Learn
          </Link>

          {/* Lesson header */}
          <div className="bg-green-600 rounded-2xl p-6 flex flex-col gap-3">
            <span className="text-6xl">{lesson.cover_emoji}</span>
            <h1 className="text-3xl font-extrabold text-white leading-snug">{lesson.title}</h1>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="bg-white/20 text-white text-sm font-semibold px-3 py-1 rounded-full">
                {lesson.category}
              </span>
              <span className="bg-white/20 text-white text-sm font-semibold px-3 py-1 rounded-full capitalize">
                {lesson.difficulty}
              </span>
              <span className="text-green-100 text-sm">⏱ {lesson.reading_time} min read</span>
              {marked && (
                <motion.span
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  className="bg-amber-400 text-white text-sm font-bold px-3 py-1 rounded-full"
                >
                  ✓ Completed!
                </motion.span>
              )}
            </div>
          </div>

          {/* Content */}
          <Card>
            <div className="flex flex-col gap-4">
              {renderContent(lesson.content)}
            </div>
          </Card>

          {/* Footer actions */}
          <div className="flex flex-col sm:flex-row gap-3">
            {lesson.related_quiz_id && (
              <Link href={`/quiz/${lesson.related_quiz_id}`} className="flex-1">
                <Button variant="primary" size="lg" className="w-full">
                  🧠 Test Your Knowledge →
                </Button>
              </Link>
            )}
            <Link href="/learn" className="flex-1">
              <Button variant="secondary" size="lg" className="w-full">
                📚 More Lessons
              </Button>
            </Link>
          </div>

        </div>
      </PageWrapper>
      <Footer />
    </div>
  )
}
