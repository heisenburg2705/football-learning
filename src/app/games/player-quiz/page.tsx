'use client'

import { useState, useEffect, useRef } from 'react'
import Link from 'next/link'
import { motion, AnimatePresence } from 'framer-motion'
import { PageWrapper } from '@/components/layout/PageWrapper'
import { Card } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { getCurrentUser } from '@/lib/auth'
import { updateUserPoints } from '@/lib/profile'
import type { User } from '@/types'

interface Player {
  name: string
  country: string
  flag: string
  hint: string
}

const PLAYERS: Player[] = [
  { name: 'Kylian Mbappé', country: 'France', flag: '🇫🇷', hint: 'Plays for Real Madrid' },
  { name: 'Lionel Messi', country: 'Argentina', flag: '🇦🇷', hint: 'Won the 2022 World Cup' },
  { name: 'Cristiano Ronaldo', country: 'Portugal', flag: '🇵🇹', hint: 'Known as CR7' },
  { name: 'Erling Haaland', country: 'Norway', flag: '🇳🇴', hint: 'Plays for Man City' },
  { name: 'Mohamed Salah', country: 'Egypt', flag: '🇪🇬', hint: 'Liverpool winger' },
  { name: 'Neymar Jr', country: 'Brazil', flag: '🇧🇷', hint: 'Known for his dribbling' },
  { name: 'Robert Lewandowski', country: 'Poland', flag: '🇵🇱', hint: 'Plays for Barcelona' },
  { name: 'Son Heung-min', country: 'South Korea', flag: '🇰🇷', hint: 'Tottenham captain' },
  { name: 'Kevin De Bruyne', country: 'Belgium', flag: '🇧🇪', hint: 'Known as KDB' },
  { name: 'Harry Kane', country: 'England', flag: '🏴󠁧󠁢󠁥󠁮󠁧󠁿', hint: 'Plays for Bayern Munich' },
  { name: 'Vinicius Jr', country: 'Brazil', flag: '🇧🇷', hint: 'Real Madrid winger' },
  { name: 'Jude Bellingham', country: 'England', flag: '🏴󠁧󠁢󠁥󠁮󠁧󠁿', hint: 'Plays for Real Madrid' },
  { name: 'Pedri', country: 'Spain', flag: '🇪🇸', hint: 'Barcelona midfielder' },
  { name: 'Lamine Yamal', country: 'Spain', flag: '🇪🇸', hint: 'Youngest ever Euro scorer' },
  { name: 'Phil Foden', country: 'England', flag: '🏴󠁧󠁢󠁥󠁮󠁧󠁿', hint: 'Man City midfielder' },
]

const TOTAL_QUESTIONS = 10
const POINTS_PER_CORRECT = 10
const MAX_LIVES = 3

type Phase = 'playing' | 'feedback' | 'finished'

interface Option {
  country: string
  flag: string
}

function shuffleArray<T>(array: T[]): T[] {
  const arr = [...array]
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[arr[i], arr[j]] = [arr[j], arr[i]]
  }
  return arr
}

function pickOptions(correct: Player, allPlayers: Player[]): Option[] {
  const wrongPool = allPlayers.filter((p) => p.country !== correct.country)
  const wrongs = shuffleArray(wrongPool).slice(0, 3).map((p) => ({ country: p.country, flag: p.flag }))
  const correctOpt: Option = { country: correct.country, flag: correct.flag }
  // Deduplicate by country
  const combined = shuffleArray([correctOpt, ...wrongs])
  const seen = new Set<string>()
  const unique: Option[] = []
  for (const opt of combined) {
    if (!seen.has(opt.country)) {
      seen.add(opt.country)
      unique.push(opt)
    }
  }
  // Ensure we have 4 options; if dedup removed some, pad from remaining
  if (unique.length < 4) {
    const remaining = allPlayers.filter((p) => !seen.has(p.country))
    for (const p of shuffleArray(remaining)) {
      if (unique.length >= 4) break
      if (!seen.has(p.country)) {
        seen.add(p.country)
        unique.push({ country: p.country, flag: p.flag })
      }
    }
  }
  return shuffleArray(unique.slice(0, 4))
}

export default function PlayerQuizPage() {
  const [user, setUser] = useState<User | null>(null)
  const [gamePlayers, setGamePlayers] = useState<Player[]>([])
  const [currentIndex, setCurrentIndex] = useState(0)
  const [options, setOptions] = useState<Option[]>([])
  const [lives, setLives] = useState(MAX_LIVES)
  const [score, setScore] = useState(0)
  const [correctCount, setCorrectCount] = useState(0)
  const [phase, setPhase] = useState<Phase>('playing')
  const [feedbackCorrect, setFeedbackCorrect] = useState<boolean | null>(null)
  const [selectedCountry, setSelectedCountry] = useState<string | null>(null)
  const [shake, setShake] = useState(false)
  const awardedRef = useRef(false)

  useEffect(() => {
    getCurrentUser().then(setUser)
    const picked = shuffleArray(PLAYERS).slice(0, TOTAL_QUESTIONS)
    setGamePlayers(picked)
  }, [])

  useEffect(() => {
    if (gamePlayers.length > 0 && currentIndex < gamePlayers.length) {
      setOptions(pickOptions(gamePlayers[currentIndex], PLAYERS))
    }
  }, [currentIndex, gamePlayers])

  function handleAnswer(opt: Option) {
    if (phase !== 'playing') return
    const current = gamePlayers[currentIndex]
    const correct = opt.country === current.country

    setSelectedCountry(opt.country)
    setFeedbackCorrect(correct)
    setPhase('feedback')

    if (correct) {
      setScore((s) => s + POINTS_PER_CORRECT)
      setCorrectCount((c) => c + 1)
    } else {
      setLives((l) => {
        const newLives = l - 1
        if (newLives <= 0) {
          setTimeout(() => setPhase('finished'), 1500)
          return newLives
        }
        return newLives
      })
      setShake(true)
      setTimeout(() => setShake(false), 500)
    }

    const nextIndex = currentIndex + 1
    if (nextIndex >= TOTAL_QUESTIONS) {
      setTimeout(() => setPhase('finished'), 1500)
    } else if (correct || lives > 1) {
      setTimeout(() => {
        setCurrentIndex(nextIndex)
        setPhase('playing')
        setFeedbackCorrect(null)
        setSelectedCountry(null)
      }, 1500)
    }
  }

  function restartGame() {
    awardedRef.current = false
    const picked = shuffleArray(PLAYERS).slice(0, TOTAL_QUESTIONS)
    setGamePlayers(picked)
    setCurrentIndex(0)
    setLives(MAX_LIVES)
    setScore(0)
    setCorrectCount(0)
    setPhase('playing')
    setFeedbackCorrect(null)
    setSelectedCountry(null)
    setShake(false)
  }

  // Award points once when finished
  useEffect(() => {
    if (phase === 'finished' && user && !awardedRef.current) {
      awardedRef.current = true
      if (score > 0) {
        updateUserPoints(user.id, score)
      }
    }
  }, [phase, user, score])

  function getStars() {
    if (correctCount === 10) return '⭐⭐⭐'
    if (correctCount >= 7) return '⭐⭐'
    if (correctCount >= 4) return '⭐'
    return ''
  }

  if (gamePlayers.length === 0) {
    return (
      <div className="min-h-screen bg-green-50 flex items-center justify-center">
        <span className="text-6xl animate-bounce">🌍</span>
      </div>
    )
  }

  if (phase === 'finished') {
    const stars = getStars()
    return (
      <PageWrapper>
        <div className="flex flex-col items-center gap-8 py-8">
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.4, ease: 'backOut' }}
            className="text-8xl"
          >
            🌍
          </motion.div>

          {stars && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-5xl"
            >
              {stars}
            </motion.div>
          )}

          <h1 className="text-3xl font-extrabold text-gray-800 text-center">
            {correctCount === 10 ? 'Football Expert!' : correctCount >= 7 ? 'Great Knowledge!' : 'Keep Learning!'}
          </h1>

          <Card className="w-full max-w-md flex flex-col gap-5 text-center">
            <p className="text-xl font-bold text-gray-800">
              <span className="text-green-600">{correctCount}</span> / {TOTAL_QUESTIONS} correct
            </p>
            <p className="text-base text-gray-600 font-semibold">
              Lives remaining: {Array.from({ length: lives }).map((_, i) => '❤️').join('')}{lives === 0 ? 'None' : ''}
            </p>

            <div className="bg-amber-50 border-2 border-amber-200 rounded-2xl p-5 flex flex-col items-center gap-1">
              <span className="text-5xl font-extrabold text-amber-500">{score}</span>
              <span className="text-base text-gray-600 font-semibold">Points Earned</span>
            </div>

            {score > 0 && (
              <motion.p
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-base text-green-700 font-semibold"
              >
                ⭐ +{score} points added to your account!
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

  const currentPlayer = gamePlayers[currentIndex]

  return (
    <PageWrapper>
      <div className="flex flex-col gap-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-extrabold text-gray-800">🌍 Player Quiz</h1>
          <div className="flex items-center gap-3">
            <span className="text-base font-semibold text-gray-500">Score:</span>
            <span className="text-xl font-extrabold text-green-600">{score}</span>
          </div>
        </div>

        {/* Progress + lives */}
        <div className="flex flex-col gap-2">
          <div className="flex justify-between items-center">
            <span className="text-base font-semibold text-gray-500">
              Question {currentIndex + 1} of {TOTAL_QUESTIONS}
            </span>
            <span className="text-base font-semibold text-gray-600">
              {Array.from({ length: lives }).map((_, i) => '❤️').join('')}
              {Array.from({ length: MAX_LIVES - lives }).map((_, i) => '🖤').join('')}
            </span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-3">
            <div
              className="bg-green-600 h-3 rounded-full transition-all duration-300"
              style={{ width: `${(currentIndex / TOTAL_QUESTIONS) * 100}%` }}
            />
          </div>
        </div>

        {/* Player card */}
        <AnimatePresence mode="wait">
          <motion.div
            key={currentIndex}
            initial={{ opacity: 0, x: 60 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -60 }}
            transition={{ duration: 0.3 }}
          >
            <motion.div
              animate={shake ? { x: [-8, 8, -8, 8, 0] } : { x: 0 }}
              transition={{ duration: 0.4 }}
            >
              <Card className="flex flex-col items-center gap-3 py-8 text-center">
                <p className="text-base text-gray-500 font-semibold">Which country does this player represent?</p>
                <p className="text-3xl font-extrabold text-gray-800">{currentPlayer.name}</p>
                <p className="text-base text-gray-400 italic">{currentPlayer.hint}</p>

                {phase === 'feedback' && (
                  <motion.p
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className={`text-lg font-bold mt-2 ${feedbackCorrect ? 'text-green-600' : 'text-red-500'}`}
                  >
                    {feedbackCorrect
                      ? `✓ Correct! ${currentPlayer.flag} ${currentPlayer.country}`
                      : `✗ It was ${currentPlayer.flag} ${currentPlayer.country}`}
                  </motion.p>
                )}
              </Card>
            </motion.div>
          </motion.div>
        </AnimatePresence>

        {/* Options grid */}
        <div className="grid grid-cols-2 gap-3">
          {options.map((opt) => {
            let btnClass = 'flex items-center gap-3 p-4 rounded-xl border-2 border-gray-200 bg-white hover:border-green-600 hover:bg-green-50 transition-colors text-left font-semibold text-base'
            if (phase === 'feedback') {
              if (opt.country === currentPlayer.country) {
                btnClass = 'flex items-center gap-3 p-4 rounded-xl border-2 border-green-500 bg-green-50 text-left font-semibold text-base'
              } else if (opt.country === selectedCountry && !feedbackCorrect) {
                btnClass = 'flex items-center gap-3 p-4 rounded-xl border-2 border-red-400 bg-red-50 text-left font-semibold text-base'
              }
            }
            return (
              <button
                key={opt.country}
                className={btnClass}
                onClick={() => handleAnswer(opt)}
                disabled={phase !== 'playing'}
              >
                <span className="text-3xl">{opt.flag}</span>
                <span>{opt.country}</span>
              </button>
            )
          })}
        </div>
      </div>
    </PageWrapper>
  )
}
