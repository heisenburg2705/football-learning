'use client'

import { useState, useEffect, useCallback, useRef } from 'react'
import Link from 'next/link'
import { motion, AnimatePresence } from 'framer-motion'
import { PageWrapper } from '@/components/layout/PageWrapper'
import { Card } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { getCurrentUser } from '@/lib/auth'
import { updateUserPoints } from '@/lib/profile'
import type { User } from '@/types'

interface MemoryCard {
  id: number
  emoji: string
  isFlipped: boolean
  isMatched: boolean
}

type GamePhase = 'playing' | 'finished'

const EMOJIS = ['⚽', '🥅', '🏆', '🧤', '👟', '🎽', '🏟️', '🥇']

function buildDeck(): MemoryCard[] {
  const pairs = [...EMOJIS, ...EMOJIS]
  const shuffled = shuffleArray(pairs)
  return shuffled.map((emoji, idx) => ({
    id: idx,
    emoji,
    isFlipped: false,
    isMatched: false,
  }))
}

function shuffleArray<T>(array: T[]): T[] {
  const arr = [...array]
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[arr[i], arr[j]] = [arr[j], arr[i]]
  }
  return arr
}

function formatTime(seconds: number): string {
  const m = Math.floor(seconds / 60)
  const s = seconds % 60
  return `${m}:${s.toString().padStart(2, '0')}`
}

function getStars(moves: number): number {
  if (moves <= 12) return 3
  if (moves <= 18) return 2
  return 1
}

function getPointsForStars(stars: number): number {
  if (stars === 3) return 30
  if (stars === 2) return 20
  return 10
}

export default function MemoryMatchPage() {
  const [user, setUser] = useState<User | null>(null)
  const [deck, setDeck] = useState<MemoryCard[]>([])
  const [flippedIds, setFlippedIds] = useState<number[]>([])
  const [moves, setMoves] = useState(0)
  const [matchedPairs, setMatchedPairs] = useState(0)
  const [elapsed, setElapsed] = useState(0)
  const [phase, setPhase] = useState<GamePhase>('playing')
  const [isChecking, setIsChecking] = useState(false)
  const [pointsEarned, setPointsEarned] = useState(0)

  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const pointsAwardedRef = useRef(false)

  // Load user
  useEffect(() => {
    async function load() {
      const u = await getCurrentUser()
      setUser(u)
    }
    load()
  }, [])

  // Init deck
  useEffect(() => {
    setDeck(buildDeck())
  }, [])

  // Timer
  useEffect(() => {
    if (phase !== 'playing' || deck.length === 0) return
    timerRef.current = setInterval(() => {
      setElapsed((t) => t + 1)
    }, 1000)
    return () => {
      if (timerRef.current) clearInterval(timerRef.current)
    }
  }, [phase, deck.length])

  // Check for completion
  useEffect(() => {
    if (phase === 'playing' && matchedPairs === EMOJIS.length) {
      if (timerRef.current) clearInterval(timerRef.current)
      setPhase('finished')
    }
  }, [matchedPairs, phase])

  // Award points when finished
  useEffect(() => {
    if (phase === 'finished' && user && !pointsAwardedRef.current) {
      pointsAwardedRef.current = true
      const stars = getStars(moves)
      const pts = getPointsForStars(stars)
      setPointsEarned(pts)
      updateUserPoints(user.id, pts)
    }
  }, [phase, user, moves])

  const handleCardClick = useCallback(
    (cardId: number) => {
      if (isChecking) return
      if (flippedIds.includes(cardId)) return

      const card = deck.find((c) => c.id === cardId)
      if (!card || card.isMatched) return

      const newFlipped = [...flippedIds, cardId]
      setFlippedIds(newFlipped)

      // Flip the card in deck
      setDeck((prev) =>
        prev.map((c) => (c.id === cardId ? { ...c, isFlipped: true } : c)),
      )

      if (newFlipped.length === 2) {
        setMoves((m) => m + 1)
        setIsChecking(true)

        const [firstId, secondId] = newFlipped
        const firstCard = deck.find((c) => c.id === firstId)!
        const secondCard = deck.find((c) => c.id === secondId)!

        if (firstCard.emoji === secondCard.emoji) {
          // Match!
          setTimeout(() => {
            setDeck((prev) =>
              prev.map((c) =>
                c.id === firstId || c.id === secondId
                  ? { ...c, isMatched: true, isFlipped: true }
                  : c,
              ),
            )
            setMatchedPairs((p) => p + 1)
            setFlippedIds([])
            setIsChecking(false)
          }, 800)
        } else {
          // No match — flip back
          setTimeout(() => {
            setDeck((prev) =>
              prev.map((c) =>
                c.id === firstId || c.id === secondId
                  ? { ...c, isFlipped: false }
                  : c,
              ),
            )
            setFlippedIds([])
            setIsChecking(false)
          }, 800)
        }
      }
    },
    [isChecking, flippedIds, deck],
  )

  function restartGame() {
    if (timerRef.current) clearInterval(timerRef.current)
    pointsAwardedRef.current = false
    setDeck(buildDeck())
    setFlippedIds([])
    setMoves(0)
    setMatchedPairs(0)
    setElapsed(0)
    setPhase('playing')
    setIsChecking(false)
    setPointsEarned(0)
  }

  const stars = getStars(moves)

  // ── Finished screen ──────────────────────────────────────────────────────────
  if (phase === 'finished') {
    return (
      <PageWrapper>
        <div className="flex flex-col items-center gap-8 py-8">
          <motion.div
            initial={{ scale: 0.7, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.5, ease: 'backOut' }}
            className="flex flex-col items-center gap-3"
          >
            <span className="text-7xl">🎉</span>
            <h1 className="text-3xl font-extrabold text-gray-800 text-center">
              You matched them all!
            </h1>
          </motion.div>

          {/* Stars */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="flex gap-3"
          >
            {[1, 2, 3].map((s) => (
              <motion.span
                key={s}
                initial={{ scale: 0 }}
                animate={{ scale: s <= stars ? 1 : 0.6 }}
                transition={{ delay: 0.3 + s * 0.12, type: 'spring', stiffness: 300 }}
                className={`text-5xl ${s <= stars ? 'opacity-100' : 'opacity-25'}`}
              >
                ⭐
              </motion.span>
            ))}
          </motion.div>

          <Card className="w-full max-w-md flex flex-col gap-4 text-center">
            <div className="grid grid-cols-3 gap-4">
              <div className="flex flex-col items-center gap-1">
                <span className="text-3xl font-extrabold text-gray-800">{moves}</span>
                <span className="text-base text-gray-500">Moves</span>
              </div>
              <div className="flex flex-col items-center gap-1">
                <span className="text-3xl font-extrabold text-gray-800">
                  {formatTime(elapsed)}
                </span>
                <span className="text-base text-gray-500">Time</span>
              </div>
              <div className="flex flex-col items-center gap-1">
                <span className="text-3xl font-extrabold text-green-600">
                  {matchedPairs}/{EMOJIS.length}
                </span>
                <span className="text-base text-gray-500">Pairs</span>
              </div>
            </div>

            <div className="bg-amber-50 border-2 border-amber-200 rounded-2xl p-4 flex flex-col items-center gap-1">
              <span className="text-4xl font-extrabold text-amber-500">+{pointsEarned}</span>
              <span className="text-base text-gray-600 font-semibold">Points Earned!</span>
            </div>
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

  // ── Loading ───────────────────────────────────────────────────────────────────
  if (deck.length === 0) {
    return (
      <div className="min-h-screen bg-green-50 flex items-center justify-center">
        <span className="text-6xl animate-bounce">🃏</span>
      </div>
    )
  }

  // ── Playing ───────────────────────────────────────────────────────────────────
  return (
    <PageWrapper>
      <div className="flex flex-col gap-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-extrabold text-gray-800">🃏 Memory Match</h1>
        </div>

        {/* Stats bar */}
        <Card className="p-6">
          <div className="grid grid-cols-3 gap-2 text-center">
            <div className="flex flex-col items-center gap-1">
              <span className="text-2xl font-extrabold text-gray-800">{moves}</span>
              <span className="text-base text-gray-500">Moves</span>
            </div>
            <div className="flex flex-col items-center gap-1">
              <span className="text-2xl font-extrabold text-gray-800">
                {formatTime(elapsed)}
              </span>
              <span className="text-base text-gray-500">Time</span>
            </div>
            <div className="flex flex-col items-center gap-1">
              <span className="text-2xl font-extrabold text-green-600">
                {matchedPairs}/{EMOJIS.length}
              </span>
              <span className="text-base text-gray-500">Pairs</span>
            </div>
          </div>
        </Card>

        {/* Card grid — 4x4 */}
        <div className="grid grid-cols-4 gap-3">
          {deck.map((card) => (
            <button
              key={card.id}
              onClick={() => handleCardClick(card.id)}
              disabled={card.isFlipped || card.isMatched || isChecking}
              className="aspect-square rounded-2xl focus:outline-none focus-visible:ring-2 focus-visible:ring-green-500"
              aria-label={card.isFlipped || card.isMatched ? card.emoji : 'Hidden card'}
            >
              <div className="relative w-full h-full">
                <AnimatePresence mode="wait" initial={false}>
                  {card.isFlipped || card.isMatched ? (
                    <motion.div
                      key="front"
                      initial={{ scale: 0, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      exit={{ scale: 0, opacity: 0 }}
                      transition={{ duration: 0.2 }}
                      className={`
                        absolute inset-0 rounded-2xl shadow-md flex items-center justify-center
                        ${card.isMatched
                          ? 'bg-amber-100 border-2 border-amber-300'
                          : 'bg-white border-2 border-green-200'
                        }
                      `}
                    >
                      <span
                        className={`text-3xl sm:text-4xl select-none ${card.isMatched ? 'opacity-60' : 'opacity-100'}`}
                      >
                        {card.emoji}
                      </span>
                    </motion.div>
                  ) : (
                    <motion.div
                      key="back"
                      initial={{ scale: 0, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      exit={{ scale: 0, opacity: 0 }}
                      transition={{ duration: 0.2 }}
                      className="absolute inset-0 rounded-2xl bg-green-600 shadow-md flex items-center justify-center hover:bg-green-500 active:scale-95 transition-colors"
                    >
                      <span className="text-2xl sm:text-3xl select-none">⚽</span>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </button>
          ))}
        </div>
      </div>
    </PageWrapper>
  )
}
