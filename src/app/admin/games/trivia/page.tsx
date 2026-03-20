'use client'

import { useEffect, useState } from 'react'
import { adminGetTrivia, adminCreateTrivia, adminUpdateTrivia, adminDeleteTrivia } from '@/lib/admin'
import type { TriviaFact } from '@/types'

const emptyFact = (): Omit<TriviaFact, 'id' | 'created_at'> => ({
  statement: '',
  is_true: true,
})

export default function AdminTriviaPage() {
  const [facts, setFacts] = useState<TriviaFact[]>([])
  const [showForm, setShowForm] = useState(false)
  const [editing, setEditing] = useState<TriviaFact | null>(null)
  const [form, setForm] = useState(emptyFact())
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => { adminGetTrivia().then(setFacts) }, [])

  function openCreate() {
    setEditing(null)
    setForm(emptyFact())
    setShowForm(true)
    setError(null)
  }

  function openEdit(fact: TriviaFact) {
    setEditing(fact)
    setForm({ statement: fact.statement, is_true: fact.is_true })
    setShowForm(true)
    setError(null)
  }

  async function handleSave() {
    if (!form.statement.trim()) { setError('Statement is required'); return }
    setSaving(true)
    setError(null)

    if (editing) {
      const err = await adminUpdateTrivia(editing.id, form)
      if (err) { setError(err); setSaving(false); return }
    } else {
      const err = await adminCreateTrivia(form)
      if (err) { setError(err); setSaving(false); return }
    }

    const updated = await adminGetTrivia()
    setFacts(updated)
    setShowForm(false)
    setSaving(false)
  }

  async function handleDelete(id: string) {
    if (!confirm('Delete this trivia fact?')) return
    await adminDeleteTrivia(id)
    setFacts((f) => f.filter((x) => x.id !== id))
  }

  return (
    <div className="p-8 flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-extrabold text-gray-800">✅ Trivia Facts</h1>
          <p className="text-base text-gray-500">{facts.length} facts total</p>
        </div>
        <button onClick={openCreate} className="bg-green-600 text-white font-semibold px-5 py-3 rounded-xl hover:bg-green-700 transition-colors">
          + Add Fact
        </button>
      </div>

      {/* Fact list */}
      <div className="bg-white rounded-2xl shadow-md overflow-hidden">
        {facts.length === 0 ? (
          <p className="p-8 text-base text-gray-400 text-center">No trivia facts yet.</p>
        ) : (
          <table className="w-full text-base">
            <thead className="bg-gray-50">
              <tr className="text-left text-gray-500">
                <th className="px-6 py-4 font-semibold">Statement</th>
                <th className="px-6 py-4 font-semibold">Answer</th>
                <th className="px-6 py-4 font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody>
              {facts.map((fact) => (
                <tr key={fact.id} className="border-t border-gray-100 hover:bg-gray-50">
                  <td className="px-6 py-4 text-gray-800">{fact.statement}</td>
                  <td className="px-6 py-4">
                    <span className={`px-3 py-1 rounded-full text-sm font-semibold ${fact.is_true ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                      {fact.is_true ? 'TRUE' : 'FALSE'}
                    </span>
                  </td>
                  <td className="px-6 py-4 flex gap-2">
                    <button onClick={() => openEdit(fact)} className="text-blue-600 hover:underline font-medium">Edit</button>
                    <button onClick={() => handleDelete(fact.id)} className="text-red-500 hover:underline font-medium">Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Modal form */}
      {showForm && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-start justify-center overflow-auto py-8 px-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg">
            <div className="flex items-center justify-between px-6 py-5 border-b border-gray-100">
              <h2 className="text-xl font-bold text-gray-800">{editing ? 'Edit Fact' : 'New Fact'}</h2>
              <button onClick={() => setShowForm(false)} className="text-gray-400 hover:text-gray-700 text-2xl">×</button>
            </div>

            <div className="px-6 py-6 flex flex-col gap-5">
              <div className="flex flex-col gap-1">
                <label className="text-base font-semibold text-gray-700">Statement *</label>
                <textarea
                  value={form.statement}
                  onChange={(e) => setForm({ ...form, statement: e.target.value })}
                  rows={3}
                  className="border border-gray-200 rounded-xl px-4 py-3 text-base outline-none focus:ring-2 focus:ring-green-500 resize-none"
                  placeholder="Enter the trivia statement…"
                />
              </div>

              <div className="flex flex-col gap-2">
                <label className="text-base font-semibold text-gray-700">Answer</label>
                <div className="flex gap-3">
                  <button
                    onClick={() => setForm({ ...form, is_true: true })}
                    className={`flex-1 py-3 rounded-xl font-bold text-base border-2 transition-colors ${form.is_true ? 'bg-green-600 text-white border-green-600' : 'bg-white text-gray-600 border-gray-200 hover:border-green-400'}`}
                  >
                    ✅ TRUE
                  </button>
                  <button
                    onClick={() => setForm({ ...form, is_true: false })}
                    className={`flex-1 py-3 rounded-xl font-bold text-base border-2 transition-colors ${!form.is_true ? 'bg-red-500 text-white border-red-500' : 'bg-white text-gray-600 border-gray-200 hover:border-red-400'}`}
                  >
                    ❌ FALSE
                  </button>
                </div>
              </div>

              {error && <p className="text-base text-red-500 bg-red-50 rounded-xl px-4 py-3">⚠️ {error}</p>}
            </div>

            <div className="px-6 py-5 border-t border-gray-100 flex justify-end gap-3">
              <button onClick={() => setShowForm(false)} className="px-5 py-3 rounded-xl border border-gray-200 text-base font-semibold text-gray-600 hover:bg-gray-50">Cancel</button>
              <button onClick={handleSave} disabled={saving} className="bg-green-600 text-white font-semibold px-6 py-3 rounded-xl hover:bg-green-700 transition-colors disabled:opacity-50">
                {saving ? 'Saving…' : editing ? 'Save Changes' : 'Create Fact'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
