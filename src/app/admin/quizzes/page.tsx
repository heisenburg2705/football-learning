'use client'

import { useEffect, useState } from 'react'
import { adminGetAllQuizzes, adminCreateQuiz, adminUpdateQuiz, adminDeleteQuiz } from '@/lib/admin'
import type { Quiz, Question, DifficultyLevel } from '@/types'

const emptyQuestion = (): Question => ({
  id: crypto.randomUUID(),
  text: '',
  options: ['', '', '', ''],
  correct_answer: 0,
  explanation: '',
})

const emptyQuiz = (): Omit<Quiz, 'id' | 'created_at' | 'updated_at'> => ({
  title: '',
  description: '',
  difficulty: 'easy',
  points_reward: 50,
  questions: [emptyQuestion()],
  is_published: true,
})

export default function AdminQuizzesPage() {
  const [quizzes, setQuizzes] = useState<Quiz[]>([])
  const [showForm, setShowForm] = useState(false)
  const [editing, setEditing] = useState<Quiz | null>(null)
  const [form, setForm] = useState(emptyQuiz())
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => { adminGetAllQuizzes().then(setQuizzes) }, [])

  function openCreate() {
    setEditing(null)
    setForm(emptyQuiz())
    setShowForm(true)
    setError(null)
  }

  function openEdit(quiz: Quiz) {
    setEditing(quiz)
    setForm({
      title: quiz.title,
      description: quiz.description ?? '',
      difficulty: quiz.difficulty,
      points_reward: quiz.points_reward,
      questions: quiz.questions.length > 0 ? quiz.questions : [emptyQuestion()],
      is_published: quiz.is_published,
    })
    setShowForm(true)
    setError(null)
  }

  async function handleSave() {
    if (!form.title.trim()) { setError('Title is required'); return }
    setSaving(true)
    setError(null)

    if (editing) {
      const err = await adminUpdateQuiz(editing.id, form)
      if (err) { setError(err); setSaving(false); return }
    } else {
      const { error: err } = await adminCreateQuiz(form)
      if (err) { setError(err); setSaving(false); return }
    }

    const updated = await adminGetAllQuizzes()
    setQuizzes(updated)
    setShowForm(false)
    setSaving(false)
  }

  async function handleDelete(id: string) {
    if (!confirm('Delete this quiz?')) return
    await adminDeleteQuiz(id)
    setQuizzes((q) => q.filter((x) => x.id !== id))
  }

  function updateQuestion(index: number, field: keyof Question, value: any) {
    setForm((f) => {
      const qs = [...f.questions]
      qs[index] = { ...qs[index], [field]: value }
      return { ...f, questions: qs }
    })
  }

  function updateOption(qIndex: number, oIndex: number, value: string) {
    setForm((f) => {
      const qs = [...f.questions]
      const opts = [...qs[qIndex].options]
      opts[oIndex] = value
      qs[qIndex] = { ...qs[qIndex], options: opts }
      return { ...f, questions: qs }
    })
  }

  const difficultyColor: Record<DifficultyLevel, string> = {
    easy: 'bg-green-100 text-green-700',
    medium: 'bg-amber-100 text-amber-700',
    hard: 'bg-red-100 text-red-700',
  }

  return (
    <div className="p-8 flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-extrabold text-gray-800">📝 Quizzes</h1>
          <p className="text-base text-gray-500">{quizzes.length} quizzes total</p>
        </div>
        <button onClick={openCreate} className="bg-green-600 text-white font-semibold px-5 py-3 rounded-xl hover:bg-green-700 transition-colors">
          + Add Quiz
        </button>
      </div>

      {/* Quiz list */}
      <div className="bg-white rounded-2xl shadow-md overflow-hidden">
        {quizzes.length === 0 ? (
          <p className="p-8 text-base text-gray-400 text-center">No quizzes yet.</p>
        ) : (
          <table className="w-full text-base">
            <thead className="bg-gray-50">
              <tr className="text-left text-gray-500">
                <th className="px-6 py-4 font-semibold">Title</th>
                <th className="px-6 py-4 font-semibold">Difficulty</th>
                <th className="px-6 py-4 font-semibold">Questions</th>
                <th className="px-6 py-4 font-semibold">Points</th>
                <th className="px-6 py-4 font-semibold">Status</th>
                <th className="px-6 py-4 font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody>
              {quizzes.map((quiz) => (
                <tr key={quiz.id} className="border-t border-gray-100 hover:bg-gray-50">
                  <td className="px-6 py-4 font-medium text-gray-800">{quiz.title}</td>
                  <td className="px-6 py-4">
                    <span className={`px-3 py-1 rounded-full text-sm font-semibold ${difficultyColor[quiz.difficulty]}`}>
                      {quiz.difficulty}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-gray-600">{quiz.questions.length}</td>
                  <td className="px-6 py-4 text-amber-600 font-bold">⭐ {quiz.points_reward}</td>
                  <td className="px-6 py-4">
                    <span className={`px-3 py-1 rounded-full text-sm font-semibold ${quiz.is_published ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                      {quiz.is_published ? 'Published' : 'Draft'}
                    </span>
                  </td>
                  <td className="px-6 py-4 flex gap-2">
                    <button onClick={() => openEdit(quiz)} className="text-blue-600 hover:underline font-medium">Edit</button>
                    <button onClick={() => handleDelete(quiz.id)} className="text-red-500 hover:underline font-medium">Delete</button>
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
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-2xl">
            <div className="flex items-center justify-between px-6 py-5 border-b border-gray-100">
              <h2 className="text-xl font-bold text-gray-800">{editing ? 'Edit Quiz' : 'New Quiz'}</h2>
              <button onClick={() => setShowForm(false)} className="text-gray-400 hover:text-gray-700 text-2xl">×</button>
            </div>

            <div className="px-6 py-6 flex flex-col gap-5 max-h-[70vh] overflow-y-auto">
              {/* Basic info */}
              <div className="flex flex-col gap-1">
                <label className="text-base font-semibold text-gray-700">Title *</label>
                <input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })}
                  className="border border-gray-200 rounded-xl px-4 py-3 text-base outline-none focus:ring-2 focus:ring-green-500" />
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-base font-semibold text-gray-700">Description</label>
                <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })}
                  rows={2} className="border border-gray-200 rounded-xl px-4 py-3 text-base outline-none focus:ring-2 focus:ring-green-500 resize-none" />
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div className="flex flex-col gap-1">
                  <label className="text-base font-semibold text-gray-700">Difficulty</label>
                  <select value={form.difficulty} onChange={(e) => setForm({ ...form, difficulty: e.target.value as DifficultyLevel })}
                    className="border border-gray-200 rounded-xl px-4 py-3 text-base outline-none focus:ring-2 focus:ring-green-500">
                    <option value="easy">Easy</option>
                    <option value="medium">Medium</option>
                    <option value="hard">Hard</option>
                  </select>
                </div>
                <div className="flex flex-col gap-1">
                  <label className="text-base font-semibold text-gray-700">Points</label>
                  <input type="number" value={form.points_reward} onChange={(e) => setForm({ ...form, points_reward: Number(e.target.value) })}
                    className="border border-gray-200 rounded-xl px-4 py-3 text-base outline-none focus:ring-2 focus:ring-green-500" />
                </div>
                <div className="flex flex-col gap-1 justify-end">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input type="checkbox" checked={form.is_published} onChange={(e) => setForm({ ...form, is_published: e.target.checked })}
                      className="w-5 h-5 rounded accent-green-600" />
                    <span className="text-base font-semibold text-gray-700">Published</span>
                  </label>
                </div>
              </div>

              {/* Questions */}
              <div className="flex flex-col gap-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-bold text-gray-800">Questions</h3>
                  <button onClick={() => setForm((f) => ({ ...f, questions: [...f.questions, emptyQuestion()] }))}
                    className="text-green-600 font-semibold text-base hover:underline">+ Add Question</button>
                </div>

                {form.questions.map((q, qi) => (
                  <div key={q.id} className="border border-gray-200 rounded-xl p-4 flex flex-col gap-3">
                    <div className="flex items-center justify-between">
                      <span className="text-base font-bold text-gray-600">Q{qi + 1}</span>
                      {form.questions.length > 1 && (
                        <button onClick={() => setForm((f) => ({ ...f, questions: f.questions.filter((_, i) => i !== qi) }))}
                          className="text-red-400 text-sm hover:underline">Remove</button>
                      )}
                    </div>

                    <input placeholder="Question text" value={q.text} onChange={(e) => updateQuestion(qi, 'text', e.target.value)}
                      className="border border-gray-200 rounded-xl px-4 py-3 text-base outline-none focus:ring-2 focus:ring-green-500 w-full" />

                    <div className="flex flex-col gap-2">
                      {q.options.map((opt, oi) => (
                        <div key={oi} className="flex items-center gap-2">
                          <input type="radio" name={`correct-${qi}`} checked={q.correct_answer === oi}
                            onChange={() => updateQuestion(qi, 'correct_answer', oi)} className="accent-green-600 w-4 h-4 shrink-0" />
                          <input placeholder={`Option ${oi + 1}`} value={opt} onChange={(e) => updateOption(qi, oi, e.target.value)}
                            className="border border-gray-200 rounded-xl px-4 py-2 text-base outline-none focus:ring-2 focus:ring-green-500 flex-1" />
                        </div>
                      ))}
                    </div>

                    <input placeholder="Explanation (optional)" value={q.explanation} onChange={(e) => updateQuestion(qi, 'explanation', e.target.value)}
                      className="border border-gray-200 rounded-xl px-4 py-2 text-base outline-none focus:ring-2 focus:ring-green-500 w-full" />
                  </div>
                ))}
              </div>

              {error && <p className="text-base text-red-500 bg-red-50 rounded-xl px-4 py-3">⚠️ {error}</p>}
            </div>

            <div className="px-6 py-5 border-t border-gray-100 flex justify-end gap-3">
              <button onClick={() => setShowForm(false)} className="px-5 py-3 rounded-xl border border-gray-200 text-base font-semibold text-gray-600 hover:bg-gray-50">Cancel</button>
              <button onClick={handleSave} disabled={saving} className="bg-green-600 text-white font-semibold px-6 py-3 rounded-xl hover:bg-green-700 transition-colors disabled:opacity-50">
                {saving ? 'Saving...' : editing ? 'Save Changes' : 'Create Quiz'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
