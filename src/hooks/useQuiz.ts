'use client'

import { useState, useCallback } from 'react'
import type { Question } from '@/types'

interface UseQuizReturn {
  currentQuestionIndex: number
  selectedAnswer: number | null
  answers: (number | null)[]
  score: number
  isComplete: boolean
  currentQuestion: Question | null
  isLastQuestion: boolean
  percentageScore: number
  selectAnswer: (index: number) => void
  nextQuestion: () => void
  resetQuiz: () => void
}

export function useQuiz(questions: Question[]): UseQuizReturn {
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0)
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null)
  const [answers, setAnswers] = useState<(number | null)[]>(
    Array(questions.length).fill(null)
  )
  const [score, setScore] = useState(0)
  const [isComplete, setIsComplete] = useState(false)

  const currentQuestion = questions[currentQuestionIndex] ?? null
  const isLastQuestion = currentQuestionIndex === questions.length - 1
  const percentageScore = questions.length > 0 ? Math.round((score / questions.length) * 100) : 0

  const selectAnswer = useCallback((index: number) => {
    if (selectedAnswer !== null) return
    setSelectedAnswer(index)

    const newAnswers = [...answers]
    newAnswers[currentQuestionIndex] = index
    setAnswers(newAnswers)

    if (currentQuestion && index === currentQuestion.correct_answer) {
      setScore((s) => s + 1)
    }
  }, [selectedAnswer, answers, currentQuestionIndex, currentQuestion])

  const nextQuestion = useCallback(() => {
    if (selectedAnswer === null) return

    if (isLastQuestion) {
      setIsComplete(true)
    } else {
      setCurrentQuestionIndex((i) => i + 1)
      setSelectedAnswer(null)
    }
  }, [selectedAnswer, isLastQuestion])

  const resetQuiz = useCallback(() => {
    setCurrentQuestionIndex(0)
    setSelectedAnswer(null)
    setAnswers(Array(questions.length).fill(null))
    setScore(0)
    setIsComplete(false)
  }, [questions.length])

  return {
    currentQuestionIndex,
    selectedAnswer,
    answers,
    score,
    isComplete,
    currentQuestion,
    isLastQuestion,
    percentageScore,
    selectAnswer,
    nextQuestion,
    resetQuiz,
  }
}
