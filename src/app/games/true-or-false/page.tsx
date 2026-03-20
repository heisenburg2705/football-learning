'use client'

import { useState, useEffect, useRef } from 'react'
import Link from 'next/link'
import { motion, AnimatePresence } from 'framer-motion'
import { PageWrapper } from '@/components/layout/PageWrapper'
import { Card } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { supabase } from '@/lib/supabase'
import { getCurrentUser } from '@/lib/auth'
import { updateUserPoints } from '@/lib/profile'
import type { TriviaFact, User } from '@/types'

const FALLBACK_FACTS: TriviaFact[] = [
  { id: '1', statement: 'A standard football match lasts 90 minutes.', is_true: true },
  { id: '2', statement: 'The goalkeeper can use hands anywhere on the pitch.', is_true: false },
  { id: '3', statement: 'A penalty kick is taken from 11 metres away.', is_true: true },
  { id: '4', statement: 'Brazil has won the FIFA World Cup 5 times.', is_true: true },
  { id: '5', statement: 'A yellow card means the player is sent off immediately.', is_true: false },
  { id: '6', statement: 'Extra time consists of two 15-minute halves.', is_true: true },
  { id: '7', statement: 'A player can score directly from a throw-in.', is_true: false },
  { id: '8', statement: 'The FIFA World Cup is held every 4 years.', is_true: true },
]

const TOTAL_QUESTIONS = 7
const SECONDS_PER_QUESTION = 10

type Phase = 'loading' | 'playing' | 'feedback' | 'finished'

interface GameState {
  facts: TriviaFact[]
  current: number
  score: number
  correctCount: number
  phase: Phase
  feedbackCorrect: boolean | null
  timeLeft: number
}

function shuffleArray<T>(array: T[]): T[] {
  const arr = [...array]
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[arr[i], arr[j]] = [arr[j], arr[i]]
  }
  return arr
}

export default function TrueOrFalsePage() {
  const [user, setUser] = useState<User | null>(null)
  const [state, setState] = useState<GameState>({
    facts: [],
    current: 0,
    score: 0,
    correctCount: 0,
    phase: 'loading',
    feedbackCorrect: null,
    timeLeft: SECONDS_PER_QUESTION,
  })
  const [feedbackMessage, setFeedbackMessage] = useState('')
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const awardedRef = useRef(false)
  const startTimeRef = useRef(SECONDS_PER_QUESTION)

  // Load user and facts
  useEffect(() => {
    async function load() {
      const [u, { data }] = await Promise.all([
        getCurrentUser(),
        supabase.from('trivia_facts').select('*'),
      ])
      setUser(u)

      const raw: TriviaFact[] = (data && data.length >= TOTAL_QUESTIONS)
        ? (data as TriviaFact[])
        : FALLBACK_FACTS

      const picked = shuffleArray(raw).slice(0, TOTAL_QUESTIONS)
      setState((prev) => ({ ...prev, facts: picked, phase: 'playing', timeLeft: SECONDS_PER_QUESTION }))
    }
    load()
  }, [])

  // Timer
  useEffect(() => {
    if (state.phase !== 'playing' || state.facts.length === 0) return

    startTimeRef.current = SECONDS_PER_QUESTION

    timerRef.current = setInterval(() => {
      setState((prev) => {
        if (prev.phase !== 'playing') {
          clearInterval(timerRef.current!)
          return prev
        }
        if (prev.timeLeft <= 1) {
          clearInterval(timerRef.current!)
          // time's up — auto wrong
          handleTimeUp(prev)
          return { ...prev, timeLeft: 0 }
        }
        return { ...prev, timeLeft: prev.timeLeft - 1 }
      })
    }, 1000)

    return () => {
      if (timerRef.current) clearInterval(timerRef.current)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.phase, state.current, state.facts.length])

  function clearTimer() {
    if (timerRef.current) {
      clearInterval(timerRef.current)
      timerRef.current = null
    }
  }

  function handleTimeUp(prev: GameState) {
    setFeedbackMessage('⏰ Time\'s up!')
    setState((s) => ({ ...s, phase: 'feedback', feedbackCorrect: false }))
    setTimeout(() => advance(), 1500)
  }

  function handleAnswer(answer: boolean) {
    clearTimer()
    const currentFact = state.facts[state.current]
    const correct = answer === currentFact.is_true
    const secondsElapsed = SECONDS_PER_QUESTION - state.timeLeft
    const pointsGained = correct ? Math.max(3, 10 - secondsElapsed) : 0

    if (correct) {
      setFeedbackMessage('✓ Correct!')
    } else {
      setFeedbackMessage(`✗ Wrong! The answer was ${currentFact.is_true ? 'TRUE' : 'FALSE'}`)
    }

    setState((prev) => ({
      ...prev,
      phase: 'feedback',
      feedbackCorrect: correct,
      score: prev.score + pointsGained,
      correctCount: prev.correctCount + (correct ? 1 : 0),
    }))

    setTimeout(() => advance(), 1500)
  }

  function advance() {
    setState((prev) => {
      const nextIndex = prev.current + 1
      if (nextIndex >= TOTAL_QUESTIONS) {
        return { ...prev, phase: 'finished' }
      }
      return {
        ...prev,
        current: nextIndex,
        phase: 'playing',
        feedbackCorrect: null,
        timeLeft: SECONDS_PER_QUESTION,
      }
    })
  }

  function restartGame() {
    clearTimer()
    awardedRef.current = false
    const picked = shuffleArray(state.facts.length >= TOTAL_QUESTIONS ? state.facts : FALLBACK_FACTS).slice(0, TOTAL_QUESTIONS)
    setState({
      facts: picked,
      current: 0,
      score: 0,
      correctCount: 0,
      phase: 'playing',
      feedbackCorrect: null,
      timeLeft: SECONDS_PER_QUESTION,
    })
  }

  // Award points once when finished
  useEffect(() => {
    if (state.phase === 'finished' && user && !awardedRef.current) {
      awardedRef.current = true
      if (state.score > 0) {
        updateUserPoints(user.id, state.score)
      }
    }
  }, [state.phase, user, state.score])

  const timerBarColor =
    state.timeLeft > 6
      ? 'bg-green-600'
      : state.timeLeft > 3
        ? 'bg-amber-400'
        : 'bg-red-500'

  const timerPercent = (state.timeLeft / SECONDS_PER_QUESTION) * 100

  // Loading
  if (state.phase === 'loading') {
    return (
      <div className="min-h-screen bg-green-50 flex items-center justify-center">
        <span className="text-6xl animate-bounce">✅</span>
      </div>
    )
  }

  // Finished screen
  if (state.phase === 'finished') {
    const accuracy = Math.round((state.correctCount / TOTAL_QUESTIONS) * 100)
    return (
      <PageWrapper>
        <div className="flex flex-col items-center gap-8 py-8">
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.4, ease: 'backOut' }}
            className="text-8xl"
          >
            🏆
          </motion.div>
          <h1 className="text-3xl font-extrabold text-gray-800 text-center">Game Over!</h1>

          <Card className="w-full max-w-md flex flex-col gap-5 text-center">
            <p className="text-xl font-bold text-gray-800">
              You got{' '}
              <span className="text-green-600">{state.correctCount}/{TOTAL_QUESTIONS}</span>{' '}
              correct!
            </p>
            <p className="text-base text-gray-600 font-semibold">Accuracy: {accuracy}%</p>

            <div className="bg-amber-50 border-2 border-amber-200 rounded-2xl p-5 flex flex-col items-center gap-1">
              <span className="text-5xl font-extrabold text-amber-500">{state.score}</span>
              <span className="text-base text-gray-600 font-semibold">Points Earned</span>
            </div>

            {state.score > 0 && (
              <motion.p
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-base text-green-700 font-semibold"
              >
                ⭐ +{state.score} points added to your account!
              </motion.p>
            )}
          </Card>

          <div className="flex flex-col sm:flex-row gap-4 w-full max-w-md">
            <Button variant="primary" size="lg" onClick={restartGame}>
              🔄 Play Again
            </Button>
            <Link href="/games" className="w-full sm:w-auto">
              <Button variant="secondary" size="lg">
                ← Back to Games
              </Button>
            </Link>
          </div>
        </div>
      </PageWrapper>
    )
  }

  const currentFact = state.facts[state.current]

  return (
    <PageWrapper>
      <div className="flex flex-col gap-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-extrabold text-gray-800">✅ True or False</h1>
          <div className="flex items-center gap-2">
            <span className="text-base font-semibold text-gray-500">Score:</span>
            <span className="text-xl font-extrabold text-green-600">{state.score}</span>
          </div>
        </div>

        {/* Progress */}
        <div className="flex flex-col gap-2">
          <div className="flex justify-between text-base font-semibold text-gray-500">
            <span>Question {state.current + 1} of {TOTAL_QUESTIONS}</span>
            <span>{state.correctCount} correct</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-3">
            <div
              className="bg-green-600 h-3 rounded-full transition-all duration-300"
              style={{ width: `${((state.current) / TOTAL_QUESTIONS) * 100}%` }}
            />
          </div>
        </div>

        {/* Timer bar */}
        <div className="flex flex-col gap-1">
          <div className="flex justify-between text-base font-semibold">
            <span className="text-gray-500">Time left</span>
            <span className={
              state.timeLeft > 6 ? 'text-green-600' : state.timeLeft > 3 ? 'text-amber-500' : 'text-red-500'
            }>
              {state.timeLeft}s
            </span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-4">
            <div
              className={`${timerBarColor} h-4 rounded-full transition-all duration-1000`}
              style={{ width: `${timerPercent}%` }}
            />
          </div>
        </div>

        {/* Fact card */}
        <AnimatePresence mode="wait">
          <motion.div
            key={state.current}
            initial={{ opacity: 0, x: 60 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -60 }}
            transition={{ duration: 0.3 }}
          >
            <Card className="flex flex-col items-center gap-4 py-8 text-center">
              <p className="text-xl font-bold text-gray-800 leading-relaxed">
                {currentFact?.statement}
              </p>

              {/* Feedback */}
              {state.phase === 'feedback' && (
                <motion.p
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className={`text-lg font-bold ${state.feedbackCorrect ? 'text-green-600' : 'text-red-500'}`}
                >
                  {feedbackMessage}
                </motion.p>
              )}
            </Card>
          </motion.div>
        </AnimatePresence>

        {/* Answer buttons */}
        <div className="flex flex-col sm:flex-row gap-4">
          <motion.button
            whileTap={{ scale: 0.95 }}
            onClick={() => state.phase === 'playing' && handleAnswer(true)}
            disabled={state.phase !== 'playing'}
            className="flex-1 bg-green-600 hover:bg-green-700 text-white font-bold py-5 rounded-xl text-xl transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            ✅ TRUE
          </motion.button>
          <motion.button
            whileTap={{ scale: 0.95 }}
            onClick={() => state.phase === 'playing' && handleAnswer(false)}
            disabled={state.phase !== 'playing'}
            className="flex-1 bg-red-500 hover:bg-red-600 text-white font-bold py-5 rounded-xl text-xl transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            ❌ FALSE
          </motion.button>
        </div>
      </div>
    </PageWrapper>
  )
}
