'use client'

import Link from 'next/link'
import { motion } from 'framer-motion'
import { PageWrapper } from '@/components/layout/PageWrapper'
import { Card } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'

interface GameInfo {
  emoji: string
  title: string
  description: string
  difficulty: 'Easy' | 'Medium' | 'Hard'
  href: string
  color: string
}

const games: GameInfo[] = [
  {
    emoji: '🔤',
    title: 'Word Scramble',
    description: 'Unscramble football words before time runs out!',
    difficulty: 'Easy',
    href: '/games/word-scramble',
    color: 'bg-green-50 border-green-200',
  },
  {
    emoji: '🃏',
    title: 'Memory Match',
    description: 'Flip cards and find matching football pairs!',
    difficulty: 'Medium',
    href: '/games/memory-match',
    color: 'bg-amber-50 border-amber-200',
  },
  {
    emoji: '✅',
    title: 'True or False',
    description: 'Are you sure? Test your football knowledge with tricky facts!',
    difficulty: 'Easy',
    href: '/games/true-or-false',
    color: 'bg-blue-50 border-blue-200',
  },
  {
    emoji: '🌍',
    title: 'Player Quiz',
    description: 'Match famous footballers to their home country!',
    difficulty: 'Medium',
    href: '/games/player-quiz',
    color: 'bg-purple-50 border-purple-200',
  },
]

const difficultyStyles: Record<string, string> = {
  Easy: 'bg-green-100 text-green-700',
  Medium: 'bg-amber-100 text-amber-700',
  Hard: 'bg-red-100 text-red-700',
}

const containerVariants = {
  hidden: {},
  show: {
    transition: { staggerChildren: 0.1 },
  },
}

const cardVariants = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { duration: 0.3 } },
}

export default function GamesPage() {
  return (
    <PageWrapper>
      <div className="flex flex-col gap-8">
        {/* Header */}
        <div className="text-center flex flex-col items-center gap-3">
          <span className="text-6xl">🎮</span>
          <h1 className="text-3xl font-extrabold text-gray-800">Mini-Games</h1>
          <p className="text-base text-gray-500 max-w-md">
            Play fun football games, earn points, and become a football genius!
          </p>
        </div>

        {/* Game cards */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="show"
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"
        >
          {games.map((game) => (
            <Card
              key={game.href}
              variants={cardVariants}
              className={`border-2 ${game.color} flex flex-col gap-5`}
            >
              <div className="flex items-start gap-4">
                <span className="text-5xl">{game.emoji}</span>
                <div className="flex flex-col gap-2 flex-1">
                  <div className="flex items-center gap-3 flex-wrap">
                    <h2 className="text-xl font-bold text-gray-800">{game.title}</h2>
                    <span
                      className={`text-sm font-semibold px-3 py-1 rounded-full ${difficultyStyles[game.difficulty]}`}
                    >
                      {game.difficulty}
                    </span>
                  </div>
                  <p className="text-base text-gray-500">{game.description}</p>
                </div>
              </div>
              <div className="flex justify-end">
                <Link href={game.href}>
                  <Button variant="primary" size="md">
                    ▶ Play
                  </Button>
                </Link>
              </div>
            </Card>
          ))}
        </motion.div>

        {/* Encouragement banner */}
        <div className="bg-green-600 rounded-2xl p-6 text-center flex flex-col items-center gap-3">
          <span className="text-4xl">⭐</span>
          <h2 className="text-2xl font-bold text-white">Earn Points by Playing!</h2>
          <p className="text-base text-green-100">
            Every game you complete rewards you with points. The better you do, the more you earn!
          </p>
        </div>
      </div>
    </PageWrapper>
  )
}
