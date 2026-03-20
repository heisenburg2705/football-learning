'use client'

import { useEffect, useState } from 'react'
import { adminGetAllBadges, adminCreateBadge, adminUpdateBadge, adminDeleteBadge } from '@/lib/admin'
import type { Badge } from '@/types'

const emptyBadge = (): Omit<Badge, 'id' | 'earned_at'> => ({
  name: '',
  description: '',
  icon: '🏅',
  trigger_type: 'quizCount',
  trigger_value: 1,
})

export default function AdminBadgesPage() {
  const [badges, setBadges] = useState<Badge[]>([])
  const [showForm, setShowForm] = useState(false)
  const [editing, setEditing] = useState<Badge | null>(null)
  const [form, setForm] = useState(emptyBadge())
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => { adminGetAllBadges().then(setBadges) }, [])

  function openCreate() {
    setEditing(null)
    setForm(emptyBadge())
    setShowForm(true)
    setError(null)
  }

  function openEdit(badge: Badge) {
    setEditing(badge)
    setForm({ name: badge.name, description: badge.description, icon: badge.icon, trigger_type: badge.trigger_type, trigger_value: badge.trigger_value })
    setShowForm(true)
    setError(null)
  }

  async function handleSave() {
    if (!form.name.trim()) { setError('Name is required'); return }
    setSaving(true)
    const err = editing
      ? await adminUpdateBadge(editing.id, form)
      : await adminCreateBadge(form)
    if (err) { setError(err); setSaving(false); return }
    setBadges(await adminGetAllBadges())
    setShowForm(false)
    setSaving(false)
  }

  async function handleDelete(id: string) {
    if (!confirm('Delete this badge?')) return
    await adminDeleteBadge(id)
    setBadges((b) => b.filter((x) => x.id !== id))
  }

  return (
    <div className="p-8 flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-extrabold text-gray-800">🏅 Badges</h1>
          <p className="text-base text-gray-500">{badges.length} badges total</p>
        </div>
        <button onClick={openCreate} className="bg-green-600 text-white font-semibold px-5 py-3 rounded-xl hover:bg-green-700 transition-colors">
          + Add Badge
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {badges.map((badge) => (
          <div key={badge.id} className="bg-white rounded-2xl shadow-md p-6 flex flex-col gap-3">
            <div className="flex items-start justify-between">
              <span className="text-5xl">{badge.icon}</span>
              <div className="flex gap-2">
                <button onClick={() => openEdit(badge)} className="text-blue-600 hover:underline text-sm font-medium">Edit</button>
                <button onClick={() => handleDelete(badge.id)} className="text-red-500 hover:underline text-sm font-medium">Delete</button>
              </div>
            </div>
            <div>
              <p className="text-lg font-bold text-gray-800">{badge.name}</p>
              <p className="text-base text-gray-500">{badge.description}</p>
            </div>
            <p className="text-sm text-gray-400">
              Trigger: <span className="font-medium text-gray-600">{badge.trigger_type} ≥ {badge.trigger_value}</span>
            </p>
          </div>
        ))}
        {badges.length === 0 && (
          <p className="col-span-3 text-center text-base text-gray-400 py-16">No badges yet.</p>
        )}
      </div>

      {showForm && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md">
            <div className="flex items-center justify-between px-6 py-5 border-b border-gray-100">
              <h2 className="text-xl font-bold text-gray-800">{editing ? 'Edit Badge' : 'New Badge'}</h2>
              <button onClick={() => setShowForm(false)} className="text-gray-400 hover:text-gray-700 text-2xl">×</button>
            </div>

            <div className="px-6 py-6 flex flex-col gap-4">
              <div className="flex gap-4">
                <div className="flex flex-col gap-1 w-24">
                  <label className="text-base font-semibold text-gray-700">Icon</label>
                  <input value={form.icon} onChange={(e) => setForm({ ...form, icon: e.target.value })}
                    className="border border-gray-200 rounded-xl px-3 py-3 text-2xl text-center outline-none focus:ring-2 focus:ring-green-500" maxLength={2} />
                </div>
                <div className="flex flex-col gap-1 flex-1">
                  <label className="text-base font-semibold text-gray-700">Name *</label>
                  <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className="border border-gray-200 rounded-xl px-4 py-3 text-base outline-none focus:ring-2 focus:ring-green-500" />
                </div>
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-base font-semibold text-gray-700">Description</label>
                <input value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })}
                  className="border border-gray-200 rounded-xl px-4 py-3 text-base outline-none focus:ring-2 focus:ring-green-500" />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col gap-1">
                  <label className="text-base font-semibold text-gray-700">Trigger Type</label>
                  <select value={form.trigger_type} onChange={(e) => setForm({ ...form, trigger_type: e.target.value as any })}
                    className="border border-gray-200 rounded-xl px-4 py-3 text-base outline-none focus:ring-2 focus:ring-green-500">
                    <option value="quizCount">Quiz Count</option>
                    <option value="score">Score (%)</option>
                    <option value="streak">Streak</option>
                  </select>
                </div>
                <div className="flex flex-col gap-1">
                  <label className="text-base font-semibold text-gray-700">Trigger Value</label>
                  <input type="number" value={form.trigger_value} onChange={(e) => setForm({ ...form, trigger_value: Number(e.target.value) })}
                    className="border border-gray-200 rounded-xl px-4 py-3 text-base outline-none focus:ring-2 focus:ring-green-500" min={1} />
                </div>
              </div>

              {error && <p className="text-base text-red-500 bg-red-50 rounded-xl px-4 py-3">⚠️ {error}</p>}
            </div>

            <div className="px-6 py-5 border-t border-gray-100 flex justify-end gap-3">
              <button onClick={() => setShowForm(false)} className="px-5 py-3 rounded-xl border border-gray-200 text-base font-semibold text-gray-600 hover:bg-gray-50">Cancel</button>
              <button onClick={handleSave} disabled={saving} className="bg-green-600 text-white font-semibold px-6 py-3 rounded-xl hover:bg-green-700 transition-colors disabled:opacity-50">
                {saving ? 'Saving...' : editing ? 'Save Changes' : 'Create Badge'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
