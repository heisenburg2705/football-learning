'use client'

import { useEffect, useState } from 'react'
import { adminGetGameWords, adminCreateGameWord, adminDeleteGameWord } from '@/lib/admin'
import type { GameWord } from '@/types'

export default function AdminWordsPage() {
  const [words, setWords] = useState<GameWord[]>([])
  const [newWord, setNewWord] = useState('')
  const [adding, setAdding] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => { adminGetGameWords().then(setWords) }, [])

  async function handleAdd() {
    const trimmed = newWord.trim().toUpperCase()
    if (!trimmed) { setError('Word cannot be empty'); return }
    if (trimmed.length < 3) { setError('Word must be at least 3 characters'); return }
    if (!/^[A-Z]+$/i.test(trimmed)) { setError('Word must contain only letters'); return }

    setAdding(true)
    setError(null)
    const err = await adminCreateGameWord(trimmed)
    if (err) {
      setError(err)
      setAdding(false)
      return
    }

    const updated = await adminGetGameWords()
    setWords(updated)
    setNewWord('')
    setAdding(false)
  }

  async function handleDelete(id: string) {
    if (!confirm('Delete this word?')) return
    await adminDeleteGameWord(id)
    setWords((w) => w.filter((x) => x.id !== id))
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'Enter') handleAdd()
  }

  return (
    <div className="p-8 flex flex-col gap-6">
      <div>
        <h1 className="text-3xl font-extrabold text-gray-800">🔤 Word Scramble Words</h1>
        <p className="text-base text-gray-500">{words.length} words in the pool</p>
      </div>

      {/* Add form */}
      <div className="bg-white rounded-2xl shadow-md p-6 flex flex-col gap-3">
        <label className="text-base font-semibold text-gray-700">Add a new word</label>
        <div className="flex gap-3 flex-wrap">
          <input
            type="text"
            value={newWord}
            onChange={(e) => { setNewWord(e.target.value); setError(null) }}
            onKeyDown={handleKeyDown}
            placeholder="e.g. DRIBBLE"
            className="border border-gray-200 rounded-xl px-4 py-3 text-base outline-none focus:ring-2 focus:ring-green-500 flex-1 min-w-48"
          />
          <button
            onClick={handleAdd}
            disabled={adding}
            className="bg-green-600 text-white font-semibold px-5 py-3 rounded-xl hover:bg-green-700 transition-colors disabled:opacity-50"
          >
            {adding ? 'Adding…' : '+ Add Word'}
          </button>
        </div>
        {error && <p className="text-base text-red-500">⚠️ {error}</p>}
      </div>

      {/* Words grid */}
      {words.length === 0 ? (
        <p className="text-base text-gray-400 text-center py-8">No words yet.</p>
      ) : (
        <div className="flex flex-wrap gap-3">
          {words.map((w) => (
            <div
              key={w.id}
              className="bg-green-100 text-green-700 px-4 py-2 rounded-full font-semibold flex items-center gap-2"
            >
              <span className="text-base">{w.word}</span>
              <button
                onClick={() => handleDelete(w.id)}
                className="text-green-500 hover:text-red-500 font-bold text-lg leading-none transition-colors"
                aria-label={`Delete ${w.word}`}
              >
                ×
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
