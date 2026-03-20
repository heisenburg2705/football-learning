'use client'

import { useEffect, useState } from 'react'
import { adminGetAllLessons, adminCreateLesson, adminUpdateLesson, adminDeleteLesson, adminGetAllQuizzes } from '@/lib/admin'
import type { Lesson, Quiz, DifficultyLevel } from '@/types'

const CATEGORIES = ['Rules', 'Positions', 'History', 'Skills', 'Tactics']

function slugify(text: string) {
  return text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')
}

type LessonForm = Omit<Lesson, 'id' | 'created_at' | 'updated_at'>

const emptyForm = (): LessonForm => ({
  title: '',
  slug: '',
  content: '',
  category: 'Rules',
  cover_emoji: '📖',
  reading_time: 3,
  difficulty: 'easy',
  related_quiz_id: null,
  is_published: true,
})

export default function AdminLessonsPage() {
  const [lessons, setLessons] = useState<Lesson[]>([])
  const [quizzes, setQuizzes] = useState<Quiz[]>([])
  const [showForm, setShowForm] = useState(false)
  const [editing, setEditing] = useState<Lesson | null>(null)
  const [form, setForm] = useState<LessonForm>(emptyForm())
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [search, setSearch] = useState('')

  useEffect(() => {
    adminGetAllLessons().then(setLessons)
    adminGetAllQuizzes().then(setQuizzes)
  }, [])

  const filtered = lessons.filter((l) =>
    l.title.toLowerCase().includes(search.toLowerCase()) ||
    l.category.toLowerCase().includes(search.toLowerCase())
  )

  function openCreate() {
    setEditing(null)
    setForm(emptyForm())
    setShowForm(true)
    setError(null)
  }

  function openEdit(lesson: Lesson) {
    setEditing(lesson)
    setForm({
      title: lesson.title,
      slug: lesson.slug,
      content: lesson.content,
      category: lesson.category,
      cover_emoji: lesson.cover_emoji,
      reading_time: lesson.reading_time,
      difficulty: lesson.difficulty,
      related_quiz_id: lesson.related_quiz_id ?? null,
      is_published: lesson.is_published,
    })
    setShowForm(true)
    setError(null)
  }

  function handleTitleChange(title: string) {
    setForm((f) => ({ ...f, title, slug: editing ? f.slug : slugify(title) }))
  }

  async function handleSave() {
    if (!form.title.trim()) { setError('Title is required'); return }
    if (!form.slug.trim()) { setError('Slug is required'); return }
    if (!form.content.trim()) { setError('Content is required'); return }
    setSaving(true)
    const err = editing
      ? await adminUpdateLesson(editing.id, form)
      : (await adminCreateLesson(form)).error
    if (err) { setError(err); setSaving(false); return }
    setLessons(await adminGetAllLessons())
    setShowForm(false)
    setSaving(false)
  }

  async function handleDelete(id: string) {
    if (!confirm('Delete this lesson?')) return
    await adminDeleteLesson(id)
    setLessons((ls) => ls.filter((l) => l.id !== id))
  }

  return (
    <div className="p-8 flex flex-col gap-6">
      {/* Header */}
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-3xl font-extrabold text-gray-800">📚 Lessons</h1>
          <p className="text-base text-gray-500">{lessons.length} lessons total</p>
        </div>
        <div className="flex gap-3">
          <input
            placeholder="Search lessons..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="border border-gray-200 rounded-xl px-4 py-3 text-base outline-none focus:ring-2 focus:ring-green-500 w-56"
          />
          <button
            onClick={openCreate}
            className="bg-green-600 text-white font-semibold px-5 py-3 rounded-xl hover:bg-green-700 transition-colors whitespace-nowrap"
          >
            + Add Lesson
          </button>
        </div>
      </div>

      {/* Lessons table */}
      <div className="bg-white rounded-2xl shadow-md overflow-hidden">
        <table className="w-full text-base">
          <thead className="bg-gray-50">
            <tr className="text-left text-gray-500">
              <th className="px-6 py-4 font-semibold">Lesson</th>
              <th className="px-6 py-4 font-semibold">Category</th>
              <th className="px-6 py-4 font-semibold">Difficulty</th>
              <th className="px-6 py-4 font-semibold">Read Time</th>
              <th className="px-6 py-4 font-semibold">Status</th>
              <th className="px-6 py-4 font-semibold">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((lesson) => (
              <tr key={lesson.id} className="border-t border-gray-100 hover:bg-gray-50">
                <td className="px-6 py-4">
                  <div className="flex items-center gap-3">
                    <span className="text-2xl">{lesson.cover_emoji}</span>
                    <div>
                      <p className="font-semibold text-gray-800">{lesson.title}</p>
                      <p className="text-sm text-gray-400">/learn/{lesson.slug}</p>
                    </div>
                  </div>
                </td>
                <td className="px-6 py-4">
                  <span className="px-3 py-1 rounded-full text-sm font-semibold bg-blue-100 text-blue-700">
                    {lesson.category}
                  </span>
                </td>
                <td className="px-6 py-4">
                  <span className={`px-3 py-1 rounded-full text-sm font-semibold capitalize ${
                    lesson.difficulty === 'easy' ? 'bg-green-100 text-green-700' :
                    lesson.difficulty === 'medium' ? 'bg-amber-100 text-amber-700' :
                    'bg-red-100 text-red-700'
                  }`}>
                    {lesson.difficulty}
                  </span>
                </td>
                <td className="px-6 py-4 text-gray-500">⏱ {lesson.reading_time} min</td>
                <td className="px-6 py-4">
                  <span className={`px-3 py-1 rounded-full text-sm font-semibold ${
                    lesson.is_published ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'
                  }`}>
                    {lesson.is_published ? 'Published' : 'Draft'}
                  </span>
                </td>
                <td className="px-6 py-4 flex gap-3">
                  <button onClick={() => openEdit(lesson)} className="text-blue-600 hover:underline font-medium">Edit</button>
                  <button onClick={() => handleDelete(lesson.id)} className="text-red-500 hover:underline font-medium">Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {filtered.length === 0 && (
          <p className="text-center text-base text-gray-400 py-12">No lessons found.</p>
        )}
      </div>

      {/* Form Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-start justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-2xl my-8">
            <div className="flex items-center justify-between px-6 py-5 border-b border-gray-100">
              <h2 className="text-xl font-bold text-gray-800">{editing ? 'Edit Lesson' : 'New Lesson'}</h2>
              <button onClick={() => setShowForm(false)} className="text-gray-400 hover:text-gray-700 text-2xl">×</button>
            </div>

            <div className="px-6 py-6 flex flex-col gap-4">
              {/* Emoji + Title */}
              <div className="flex gap-3">
                <div className="flex flex-col gap-1 w-20">
                  <label className="text-base font-semibold text-gray-700">Icon</label>
                  <input
                    value={form.cover_emoji}
                    onChange={(e) => setForm({ ...form, cover_emoji: e.target.value })}
                    className="border border-gray-200 rounded-xl px-3 py-3 text-2xl text-center outline-none focus:ring-2 focus:ring-green-500"
                    maxLength={2}
                  />
                </div>
                <div className="flex flex-col gap-1 flex-1">
                  <label className="text-base font-semibold text-gray-700">Title *</label>
                  <input
                    value={form.title}
                    onChange={(e) => handleTitleChange(e.target.value)}
                    className="border border-gray-200 rounded-xl px-4 py-3 text-base outline-none focus:ring-2 focus:ring-green-500"
                    placeholder="e.g. Offside Rule Explained"
                  />
                </div>
              </div>

              {/* Slug */}
              <div className="flex flex-col gap-1">
                <label className="text-base font-semibold text-gray-700">Slug *</label>
                <input
                  value={form.slug}
                  onChange={(e) => setForm({ ...form, slug: e.target.value })}
                  className="border border-gray-200 rounded-xl px-4 py-3 text-base outline-none focus:ring-2 focus:ring-green-500 font-mono text-sm"
                  placeholder="offside-rule-explained"
                />
              </div>

              {/* Category + Difficulty + Reading time */}
              <div className="grid grid-cols-3 gap-3">
                <div className="flex flex-col gap-1">
                  <label className="text-base font-semibold text-gray-700">Category</label>
                  <select
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                    className="border border-gray-200 rounded-xl px-4 py-3 text-base outline-none focus:ring-2 focus:ring-green-500"
                  >
                    {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
                <div className="flex flex-col gap-1">
                  <label className="text-base font-semibold text-gray-700">Difficulty</label>
                  <select
                    value={form.difficulty}
                    onChange={(e) => setForm({ ...form, difficulty: e.target.value as DifficultyLevel })}
                    className="border border-gray-200 rounded-xl px-4 py-3 text-base outline-none focus:ring-2 focus:ring-green-500"
                  >
                    <option value="easy">Easy</option>
                    <option value="medium">Medium</option>
                    <option value="hard">Hard</option>
                  </select>
                </div>
                <div className="flex flex-col gap-1">
                  <label className="text-base font-semibold text-gray-700">Read Time (min)</label>
                  <input
                    type="number"
                    value={form.reading_time}
                    onChange={(e) => setForm({ ...form, reading_time: Number(e.target.value) })}
                    min={1}
                    max={30}
                    className="border border-gray-200 rounded-xl px-4 py-3 text-base outline-none focus:ring-2 focus:ring-green-500"
                  />
                </div>
              </div>

              {/* Related quiz */}
              <div className="flex flex-col gap-1">
                <label className="text-base font-semibold text-gray-700">Related Quiz (optional)</label>
                <select
                  value={form.related_quiz_id ?? ''}
                  onChange={(e) => setForm({ ...form, related_quiz_id: e.target.value || null })}
                  className="border border-gray-200 rounded-xl px-4 py-3 text-base outline-none focus:ring-2 focus:ring-green-500"
                >
                  <option value="">— None —</option>
                  {quizzes.map((q) => <option key={q.id} value={q.id}>{q.title}</option>)}
                </select>
              </div>

              {/* Content */}
              <div className="flex flex-col gap-1">
                <label className="text-base font-semibold text-gray-700">
                  Content *
                  <span className="text-xs font-normal text-gray-400 ml-2">Use # for headings, ## for subheadings, - for bullets. Separate sections with a blank line.</span>
                </label>
                <textarea
                  value={form.content}
                  onChange={(e) => setForm({ ...form, content: e.target.value })}
                  rows={12}
                  className="border border-gray-200 rounded-xl px-4 py-3 text-base outline-none focus:ring-2 focus:ring-green-500 font-mono resize-y"
                  placeholder={'# What is Offside?\n\nThe offside rule is one of the most important rules in football.\n\n## When is a player offside?\n\n- A player is in an offside position if they are closer to the opponent\'s goal line than both the ball and the second-to-last opponent.\n\n## Why does it exist?\n\nThe rule exists to prevent goal-hanging and promote fair play.'}
                />
              </div>

              {/* Published toggle */}
              <label className="flex items-center gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.is_published}
                  onChange={(e) => setForm({ ...form, is_published: e.target.checked })}
                  className="w-5 h-5 accent-green-600"
                />
                <span className="text-base font-semibold text-gray-700">Published (visible to students)</span>
              </label>

              {error && <p className="text-base text-red-500 bg-red-50 rounded-xl px-4 py-3">⚠️ {error}</p>}
            </div>

            <div className="px-6 py-5 border-t border-gray-100 flex justify-end gap-3">
              <button
                onClick={() => setShowForm(false)}
                className="px-5 py-3 rounded-xl border border-gray-200 text-base font-semibold text-gray-600 hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                onClick={handleSave}
                disabled={saving}
                className="bg-green-600 text-white font-semibold px-6 py-3 rounded-xl hover:bg-green-700 transition-colors disabled:opacity-50"
              >
                {saving ? 'Saving...' : editing ? 'Save Changes' : 'Create Lesson'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
