'use client'

import Link from 'next/link'
import { Button } from '@/components/ui/Button'

interface ErrorProps {
  reset: () => void
}

export default function QuizError({ reset }: ErrorProps) {
  return (
    <div className="min-h-screen bg-green-50 flex items-center justify-center px-4">
      <div className="flex flex-col items-center text-center gap-6 max-w-md">
        <span className="text-8xl">🏗️</span>
        <h1 className="text-3xl font-extrabold text-gray-800">Quiz not found!</h1>
        <p className="text-base text-gray-500">
          This quiz might have been removed or doesn&apos;t exist. Try picking another one!
        </p>
        <div className="flex flex-col sm:flex-row gap-3">
          <Button variant="primary" size="lg" onClick={reset}>🔄 Try Again</Button>
          <Link href="/quiz">
            <Button variant="secondary" size="lg">📚 All Quizzes</Button>
          </Link>
        </div>
      </div>
    </div>
  )
}
