'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useParams, useRouter } from 'next/navigation'
import { PageWrapper } from '@/components/layout/PageWrapper'
import { Header } from '@/components/layout/Header'
import { Footer } from '@/components/layout/Footer'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { QuizProgress } from '@/components/quiz/QuizProgress'
import { QuestionDisplay } from '@/components/quiz/QuestionDisplay'
import { QuizResult } from '@/components/quiz/QuizResult'
import { useQuiz } from '@/hooks/useQuiz'
import { getCurrentUser } from '@/lib/auth'
import { saveQuizAttempt, updateUserPoints } from '@/lib/profile'
import type { Quiz, User } from '@/types'

export default function QuizPage() {
  const { id } = useParams<{ id: string }>()
  const router = useRouter()
  const [quiz, setQuiz] = useState<Quiz | null>(null)
  const [user, setUser] = useState<User | null>(null)
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    fetch(`/api/quizzes/${id}`).then((r) => r.json()).then(setQuiz)
    getCurrentUser().then(setUser)
  }, [id])

  const questions = quiz?.questions ?? []
  const {
    currentQuestionIndex,
    selectedAnswer,
    score,
    isComplete,
    currentQuestion,
    isLastQuestion,
    percentageScore,
    selectAnswer,
    nextQuestion,
    resetQuiz,
  } = useQuiz(questions)

  // Save results when quiz completes
  useEffect(() => {
    if (isComplete && quiz && user && !saved) {
      setSaved(true)
      const pointsEarned = Math.round((score / questions.length) * quiz.points_reward)
      saveQuizAttempt(user.id, quiz.id, score, questions.length)
      updateUserPoints(user.id, pointsEarned)
    }
  }, [isComplete, quiz, user, saved, score, questions.length])

  if (!quiz) {
    return (
      <div className="min-h-screen bg-green-50 flex items-center justify-center">
        <span className="text-6xl animate-bounce">⚽</span>
      </div>
    )
  }

  const pointsEarned = Math.round((score / questions.length) * quiz.points_reward)

  return (
    <div className="min-h-screen bg-green-50 flex flex-col">
      <Header userName={user?.name} userPoints={user?.points} />
      <PageWrapper>
        <div>
        {isComplete ? (
          <QuizResult
            score={score}
            total={questions.length}
            pointsEarned={pointsEarned}
            onPlayAgain={resetQuiz}
          />
        ) : (
          <div className="flex flex-col gap-6">
            {/* Quiz title */}
            <div>
              <Link href="/quiz" className="text-sm text-gray-500 hover:text-green-600 flex items-center gap-1 mb-3 w-fit">
                ← Back to Quizzes
              </Link>
              <h1 className="text-2xl font-bold text-gray-800">{quiz.title}</h1>
            </div>

            <QuizProgress
              current={currentQuestionIndex + 1}
              total={questions.length}
            />

            {currentQuestion && (
              <Card>
                <QuestionDisplay
                  question={currentQuestion}
                  selectedAnswer={selectedAnswer}
                  onSelect={selectAnswer}
                  revealed={selectedAnswer !== null}
                />
              </Card>
            )}

            {selectedAnswer !== null && (
              <div className="flex justify-end">
                <Button
                  variant="primary"
                  size="lg"
                  onClick={nextQuestion}
                >
                  {isLastQuestion ? '🏁 Finish Quiz' : 'Next Question →'}
                </Button>
              </div>
            )}

            {/* Score ticker */}
            <div className="flex items-center justify-between text-sm text-gray-500">
              <span>✅ {score} correct so far</span>
              <span>{percentageScore}%</span>
            </div>
          </div>
        )}
        </div>
      </PageWrapper>
      <Footer />
    </div>
  )
}
