'use client'

import { useEffect, useState } from 'react'
import { adminGetLogs } from '@/lib/admin'
import type { AttemptLog } from '@/types'

export default function AdminLogsPage() {
  const [logs, setLogs] = useState<AttemptLog[]>([])
  const [search, setSearch] = useState('')

  useEffect(() => { adminGetLogs(100).then(setLogs) }, [])

  const filtered = logs.filter((l) =>
    l.user_name.toLowerCase().includes(search.toLowerCase()) ||
    l.quiz_title.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="p-8 flex flex-col gap-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-gray-800">📋 Activity Logs</h1>
          <p className="text-base text-gray-500">{logs.length} quiz attempts recorded</p>
        </div>
        <input
          placeholder="Search user or quiz..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="border border-gray-200 rounded-xl px-4 py-3 text-base outline-none focus:ring-2 focus:ring-green-500 w-64"
        />
      </div>

      <div className="bg-white rounded-2xl shadow-md overflow-hidden">
        <table className="w-full text-base">
          <thead className="bg-gray-50">
            <tr className="text-left text-gray-500">
              <th className="px-6 py-4 font-semibold">User</th>
              <th className="px-6 py-4 font-semibold">Quiz</th>
              <th className="px-6 py-4 font-semibold">Score</th>
              <th className="px-6 py-4 font-semibold">Percentage</th>
              <th className="px-6 py-4 font-semibold">Date & Time</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((log) => {
              const pct = log.total > 0 ? Math.round((log.score / log.total) * 100) : 0
              return (
                <tr key={log.id} className="border-t border-gray-100 hover:bg-gray-50">
                  <td className="px-6 py-4 font-medium text-gray-800">{log.user_name}</td>
                  <td className="px-6 py-4 text-gray-600">{log.quiz_title}</td>
                  <td className="px-6 py-4">
                    <span className="font-bold text-green-600">{log.score}</span>
                    <span className="text-gray-400">/{log.total}</span>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`px-3 py-1 rounded-full text-sm font-bold ${
                      pct >= 80 ? 'bg-green-100 text-green-700' :
                      pct >= 60 ? 'bg-amber-100 text-amber-700' :
                      'bg-red-100 text-red-700'
                    }`}>
                      {pct}%
                    </span>
                  </td>
                  <td className="px-6 py-4 text-gray-400">
                    {new Date(log.completed_at).toLocaleString()}
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
        {filtered.length === 0 && (
          <p className="text-center text-base text-gray-400 py-12">No logs found.</p>
        )}
      </div>
    </div>
  )
}
