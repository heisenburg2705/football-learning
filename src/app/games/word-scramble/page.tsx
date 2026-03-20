'use client'

import { useState, useEffect, useCallback, useRef } from 'react'
import Link from 'next/link'
import { motion, AnimatePresence } from 'framer-motion'
import { PageWrapper } from '@/components/layout/PageWrapper'
import { Card } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { ProgressBar } from '@/components/ui/ProgressBar'
import { getCurrentUser } from '@/lib/auth'
import { updateUserPoints } from '@/lib/profile'
import type { User } from '@/types'

type Phase = 'playing' | 'showing_correct' | 'finished'

const WORD_POOL = [
  'GOALKEEPER',
  'PENALTY',
  'OFFSIDE',
  'DRIBBLE',
  'REFEREE',
  'STADIUM',
  'FORMATION',
  'MIDFIELDER',
  'DEFENDER',
  'STRIKER',
]

const TOTAL_WORDS = 5
const SECONDS_PER_WORD = 30

function shuffleArray<T>(array: T[]): T[] {
  const arr = [...array]
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[arr[i], arr[j]] = [arr[j], arr[i]]
  }
  return arr
}

function scrambleWord(word: string): string {
  const letters = word.split('')
  let scrambled: string
  let attempts = 0
  do {
    scrambled = shuffleArray(letters).join('')
    attempts++
  } while (scrambled === word && attempts < 20)
  return scrambled
}

function pickGameWords(): string[] {
  return shuffleArray(WORD_POOL).slice(0, TOTAL_WORDS)
}

export default function WordScramblePage() {
  const [user, setUser] = useState<User | null>(null)
  const [gameWords, setGameWords] = useState<string[]>([])
  const [currentIndex, setCurrentIndex] = useState(0)
  const [scrambled, setScrambled] = useState<string[]>([])
  const [selected, setSelected] = useState<Array<{ letter: string; tileIndex: number }>>([])
  const [timeLeft, setTimeLeft] = useState(SECONDS_PER_WORD)
  const [score, setScore] = useState(0)
  const [correctCount, setCorrectCount] = useState(0)
  const [phase, setPhase] = useState<Phase>('playing')
  const [wrongShake, setWrongShake] = useState(false)
  const [correctFlash, setCorrectFlash] = useState(false)
  const [pointsAwarded, setPointsAwarded] = useState(false)
  const [totalPointsEarned, setTotalPointsEarned] = useState(0)

  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const pointsAwardedRef = useRef(false)

  const currentWord = gameWords[currentIndex] ?? ''

  // Load user
  useEffect(() => {
    async function load() {
      const u = await getCurrentUser()
      setUser(u)
    }
    load()
  }, [])

  // Init game words
  useEffect(() => {
    const words = pickGameWords()
    setGameWords(words)
    if (words.length > 0) {
      setScrambled(scrambleWord(words[0]).split(''))
    }
  }, [])

  // Timer
  useEffect(() => {
    if (phase !== 'playing') return
    if (gameWords.length === 0) return

    timerRef.current = setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) {
          clearInterval(timerRef.current!)
          handleTimeUp()
          return 0
        }
        return t - 1
      })
    }, 1000)

    return () => {
      if (timerRef.current) clearInterval(timerRef.current)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, currentIndex, gameWords])

  function clearTimer() {
    if (timerRef.current) {
      clearInterval(timerRef.current)
      timerRef.current = null
    }
  }

  function handleTimeUp() {
    clearTimer()
    setPhase('showing_correct')
    setTimeout(() => advanceToNext(false), 1800)
  }

  const advanceToNext = useCallback(
    (wasCorrect: boolean) => {
      const nextIndex = currentIndex + 1
      if (nextIndex >= TOTAL_WORDS) {
        setPhase('finished')
        return
      }
      setCurrentIndex(nextIndex)
      const nextWord = gameWords[nextIndex]
      setScrambled(scrambleWord(nextWord).split(''))
      setSelected([])
      setTimeLeft(SECONDS_PER_WORD)
      setCorrectFlash(false)
      setPhase('playing')
    },
    [currentIndex, gameWords],
  )

  function handleTileClick(letter: string, tileIndex: number) {
    if (phase !== 'playing') return
    if (selected.some((s) => s.tileIndex === tileIndex)) return

    const newSelected = [...selected, { letter, tileIndex }]
    setSelected(newSelected)

    if (newSelected.length === currentWord.length) {
      const attempt = newSelected.map((s) => s.letter).join('')
      if (attempt === currentWord) {
        handleCorrect()
      } else {
        triggerWrong(newSelected)
      }
    }
  }

  function handleCorrect() {
    clearTimer()
    const bonus = timeLeft > 15 ? 5 : 0
    const gained = 10 + bonus
    setScore((s) => s + gained)
    setCorrectCount((c) => c + 1)
    setCorrectFlash(true)
    setPhase('showing_correct')
    setTimeout(() => {
      advanceToNext(true)
    }, 900)
  }

  function triggerWrong(newSelected: Array<{ letter: string; tileIndex: number }>) {
    setWrongShake(true)
    setTimeout(() => {
      setWrongShake(false)
      setSelected([])
    }, 400)
  }

  function handleClear() {
    if (phase !== 'playing') return
    setSelected([])
  }

  // Award points when finished
  useEffect(() => {
    if (phase === 'finished' && user && !pointsAwardedRef.current) {
      pointsAwardedRef.current = true
      setPointsAwarded(true)
      const earned = score
      setTotalPointsEarned(earned)
      if (earned > 0) {
        updateUserPoints(user.id, earned)
      }
    }
  }, [phase, user, score])

  function restartGame() {
    pointsAwardedRef.current = false
    setPointsAwarded(false)
    setTotalPointsEarned(0)
    const words = pickGameWords()
    setGameWords(words)
    setCurrentIndex(0)
    setScrambled(scrambleWord(words[0]).split(''))
    setSelected([])
    setTimeLeft(SECONDS_PER_WORD)
    setScore(0)
    setCorrectCount(0)
    setPhase('playing')
    setCorrectFlash(false)
    setWrongShake(false)
  }

  const timerColor =
    timeLeft > 15
      ? 'text-green-600'
      : timeLeft > 7
        ? 'text-amber-500'
        : 'text-red-500'

  const progressPercent = ((currentIndex) / TOTAL_WORDS) * 100

  // ── Finished screen ──────────────────────────────────────────────────────────
  if (phase === 'finished') {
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
              <span className="text-green-600">
                {correctCount}/{TOTAL_WORDS}
              </span>{' '}
              words correct!
            </p>

            <div className="bg-amber-50 border-2 border-amber-200 rounded-2xl p-5 flex flex-col items-center gap-1">
              <span className="text-5xl font-extrabold text-amber-500">{score}</span>
              <span className="text-base text-gray-600 font-semibold">Total Points Scored</span>
            </div>

            {totalPointsEarned > 0 && (
              <motion.p
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-base text-green-700 font-semibold"
              >
                ⭐ +{totalPointsEarned} points added to your account!
              </motion.p>
            )}

            {totalPointsEarned === 0 && (
              <p className="text-base text-gray-500">
                Keep playing to earn points — you got this! 💪
              </p>
            )}
          </Card>

          <div className="flex flex-col sm:flex-row gap-4 w-full max-w-md">
            <Button variant="primary" size="lg" onClick={restartGame}>
              🔄 Play Again
            </Button>
            <Link href="/games" className="w-full sm:w-auto">
              <Button variant="secondary" size="lg">
                🎮 Back to Games
              </Button>
            </Link>
          </div>
        </div>
      </PageWrapper>
    )
  }

  // ── Loading state ─────────────────────────────────────────────────────────────
  if (gameWords.length === 0) {
    return (
      <div className="min-h-screen bg-green-50 flex items-center justify-center">
        <span className="text-6xl animate-bounce">🔤</span>
      </div>
    )
  }

  const answerLetters = selected.map((s) => s.letter)

  return (
    <PageWrapper>
      <div className="flex flex-col gap-6">
        {/* Header row */}
        <div className="flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <h1 className="text-2xl font-extrabold text-gray-800">🔤 Word Scramble</h1>
            <div className="flex items-center gap-2">
              <span className="text-base font-semibold text-gray-500">Score:</span>
              <span className="text-xl font-extrabold text-green-600">{score}</span>
            </div>
          </div>
          <ProgressBar
            value={progressPercent}
            label={`Word ${currentIndex + 1} of ${TOTAL_WORDS}`}
          />
        </div>

        {/* Timer */}
        <div className="flex justify-center">
          <motion.div
            key={timeLeft}
            initial={{ scale: 1.2 }}
            animate={{ scale: 1 }}
            transition={{ duration: 0.2 }}
            className={`text-5xl font-extrabold tabular-nums ${timerColor}`}
          >
            {timeLeft}s
          </motion.div>
        </div>

        {/* Scrambled tiles */}
        <Card className="flex flex-col gap-4">
          <p className="text-base font-semibold text-gray-500 text-center">
            Tap the letters in the right order!
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <AnimatePresence mode="popLayout">
              {scrambled.map((letter, idx) => {
                const isUsed = selected.some((s) => s.tileIndex === idx)
                return (
                  <motion.button
                    key={`tile-${idx}`}
                    layout
                    initial={{ scale: 0.8, opacity: 0 }}
                    animate={{ scale: 1, opacity: isUsed ? 0.3 : 1 }}
                    transition={{ duration: 0.15 }}
                    onClick={() => handleTileClick(letter, idx)}
                    disabled={isUsed || phase !== 'playing'}
                    className={`
                      w-14 h-14 sm:w-16 sm:h-16 rounded-xl font-extrabold text-xl text-white
                      flex items-center justify-center select-none
                      transition-transform
                      ${isUsed
                        ? 'bg-green-300 cursor-not-allowed'
                        : 'bg-green-600 hover:bg-green-500 active:scale-95 cursor-pointer shadow-md'
                      }
                    `}
                  >
                    {letter}
                  </motion.button>
                )
              })}
            </AnimatePresence>
          </div>
        </Card>

        {/* Answer slots */}
        <Card className="flex flex-col gap-4">
          <p className="text-base font-semibold text-gray-500 text-center">Your answer:</p>

          <motion.div
            animate={
              wrongShake
                ? { x: [-8, 8, -8, 8, 0] }
                : correctFlash
                  ? { scale: [1, 1.05, 1] }
                  : { x: 0, scale: 1 }
            }
            transition={{ duration: 0.3 }}
            className="flex flex-wrap justify-center gap-2"
          >
            {Array.from({ length: currentWord.length }).map((_, idx) => {
              const letter = answerLetters[idx]
              return (
                <div
                  key={`slot-${idx}`}
                  className={`
                    w-12 h-12 sm:w-14 sm:h-14 rounded-xl flex items-center justify-center
                    font-extrabold text-xl border-2 transition-colors
                    ${letter
                      ? correctFlash
                        ? 'bg-green-100 border-green-500 text-green-700'
                        : 'bg-white border-green-400 text-gray-800'
                      : 'bg-white border-dashed border-gray-300 text-transparent'
                    }
                  `}
                >
                  {letter ?? '_'}
                </div>
              )
            })}
          </motion.div>

          {phase === 'showing_correct' && !correctFlash && (
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-center text-base font-bold text-red-500"
            >
              The answer was: <span className="text-green-700">{currentWord}</span>
            </motion.p>
          )}

          <div className="flex justify-center">
            <Button
              variant="secondary"
              size="sm"
              onClick={handleClear}
              disabled={selected.length === 0 || phase !== 'playing'}
            >
              Clear
            </Button>
          </div>
        </Card>
      </div>
    </PageWrapper>
  )
}
