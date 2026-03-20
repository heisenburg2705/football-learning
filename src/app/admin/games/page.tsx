'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { adminGetGameSettings, adminUpdateGameSetting } from '@/lib/admin'
import type { GameSetting } from '@/types'

export default function AdminGamesPage() {
  const [games, setGames] = useState<GameSetting[]>([])
  const [pointInputs, setPointInputs] = useState<Record<string, number>>({})
  const [saving, setSaving] = useState<Record<string, boolean>>({})

  useEffect(() => {
    adminGetGameSettings().then((data) => {
      setGames(data)
      const inputs: Record<string, number> = {}
      data.forEach((g) => { inputs[g.id] = g.points_reward })
      setPointInputs(inputs)
    })
  }, [])

  async function handleToggle(id: string, newValue: boolean) {
    setGames((prev) => prev.map((g) => g.id === id ? { ...g, is_enabled: newValue } : g))
    await adminUpdateGameSetting(id, { is_enabled: newValue })
  }

  async function handleSavePoints(id: string) {
    setSaving((prev) => ({ ...prev, [id]: true }))
    await adminUpdateGameSetting(id, { points_reward: pointInputs[id] })
    setGames((prev) => prev.map((g) => g.id === id ? { ...g, points_reward: pointInputs[id] } : g))
    setSaving((prev) => ({ ...prev, [id]: false }))
  }

  return (
    <div className="p-8 flex flex-col gap-6">
      <div>
        <h1 className="text-3xl font-extrabold text-gray-800">🎮 Games</h1>
        <p className="text-base text-gray-500">{games.length} games total</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {games.map((game) => (
          <div key={game.id} className="bg-white rounded-2xl shadow-md p-6 flex flex-col gap-4">
            {/* Game header */}
            <div className="flex items-center gap-3">
              <span className="text-4xl">{game.emoji}</span>
              <div>
                <h2 className="text-lg font-bold text-gray-800">{game.name}</h2>
                <span className={`text-sm font-semibold ${game.is_enabled ? 'text-green-600' : 'text-gray-400'}`}>
                  {game.is_enabled ? 'Enabled' : 'Disabled'}
                </span>
              </div>
            </div>

            {/* Toggle */}
            <div className="flex items-center gap-3">
              <span className="text-base font-semibold text-gray-600">Active</span>
              <button
                onClick={() => handleToggle(game.id, !game.is_enabled)}
                className={`relative inline-flex h-7 w-14 items-center rounded-full transition-colors ${game.is_enabled ? 'bg-green-600' : 'bg-gray-300'}`}
              >
                <span className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition-transform ${game.is_enabled ? 'translate-x-8' : 'translate-x-1'}`} />
              </button>
            </div>

            {/* Points */}
            <div className="flex flex-col gap-2">
              <span className="text-base font-semibold text-gray-600">Points Reward</span>
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  value={pointInputs[game.id] ?? game.points_reward}
                  onChange={(e) => setPointInputs((prev) => ({ ...prev, [game.id]: Number(e.target.value) }))}
                  className="border border-gray-200 rounded-xl px-3 py-2 text-base outline-none focus:ring-2 focus:ring-green-500 w-24"
                  min={0}
                />
                <button
                  onClick={() => handleSavePoints(game.id)}
                  disabled={saving[game.id]}
                  className="bg-green-600 text-white font-semibold px-4 py-2 rounded-xl hover:bg-green-700 transition-colors disabled:opacity-50 text-base"
                >
                  {saving[game.id] ? 'Saving…' : 'Save'}
                </button>
              </div>
            </div>

            {/* Content management links */}
            {game.id === 'word-scramble' && (
              <Link
                href="/admin/games/words"
                className="text-base font-semibold text-green-600 hover:underline"
              >
                📝 Manage Words
              </Link>
            )}
            {game.id === 'true-or-false' && (
              <Link
                href="/admin/games/trivia"
                className="text-base font-semibold text-green-600 hover:underline"
              >
                📝 Manage Facts
              </Link>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}
