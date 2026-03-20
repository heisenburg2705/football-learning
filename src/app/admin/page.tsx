'use client'

import { useEffect, useState } from 'react'
import { getAdminStats, adminGetLogs } from '@/lib/admin'
import type { AdminStats, AttemptLog } from '@/types'

export default function AdminDashboard() {
  const [stats, setStats] = useState<AdminStats | null>(null)
  const [logs, setLogs] = useState<AttemptLog[]>([])

  useEffect(() => {
    getAdminStats().then(setStats)
    adminGetLogs(5).then(setLogs)
  }, [])

  const statCards = [
    { label: 'Total Users', value: stats?.total_users ?? '...', icon: '👥', color: 'bg-blue-50 text-blue-700' },
    { label: 'Lessons', value: stats?.total_lessons ?? '...', icon: '📚', color: 'bg-teal-50 text-teal-700' },
    { label: 'Total Quizzes', value: stats?.total_quizzes ?? '...', icon: '📝', color: 'bg-green-50 text-green-700' },
    { label: 'Quiz Attempts', value: stats?.total_attempts ?? '...', icon: '🎯', color: 'bg-amber-50 text-amber-700' },
    { label: 'Total Badges', value: stats?.total_badges ?? '...', icon: '🏅', color: 'bg-purple-50 text-purple-700' },
  ]

  return (
    <div className="p-8 flex flex-col gap-8">
      <div>
        <h1 className="text-3xl font-extrabold text-gray-800">Dashboard</h1>
        <p className="text-base text-gray-500 mt-1">Welcome to the FootballIQ admin panel.</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        {statCards.map((s) => (
          <div key={s.label} className={`rounded-2xl p-6 flex flex-col gap-2 ${s.color}`}>
            <span className="text-3xl">{s.icon}</span>
            <span className="text-3xl font-extrabold">{s.value}</span>
            <span className="text-sm font-semibold">{s.label}</span>
          </div>
        ))}
      </div>

      {/* Recent logs */}
      <div className="bg-white rounded-2xl shadow-md p-6">
        <h2 className="text-xl font-bold text-gray-800 mb-4">Recent Activity</h2>
        {logs.length === 0 ? (
          <p className="text-base text-gray-400">No activity yet.</p>
        ) : (
          <table className="w-full text-base">
            <thead>
              <tr className="text-left text-gray-500 border-b border-gray-100">
                <th className="pb-3 font-semibold">User</th>
                <th className="pb-3 font-semibold">Quiz</th>
                <th className="pb-3 font-semibold">Score</th>
                <th className="pb-3 font-semibold">Date</th>
              </tr>
            </thead>
            <tbody>
              {logs.map((log) => (
                <tr key={log.id} className="border-b border-gray-50 last:border-0">
                  <td className="py-3 font-medium text-gray-800">{log.user_name}</td>
                  <td className="py-3 text-gray-600">{log.quiz_title}</td>
                  <td className="py-3">
                    <span className="font-bold text-green-600">{log.score}</span>
                    <span className="text-gray-400">/{log.total}</span>
                  </td>
                  <td className="py-3 text-gray-400">{new Date(log.completed_at).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}
