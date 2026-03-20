export default function DashboardLoading() {
  return (
    <div className="min-h-screen bg-green-50 flex items-center justify-center">
      <div className="flex flex-col items-center gap-4">
        <span className="text-6xl animate-bounce">⚽</span>
        <p className="text-base font-semibold text-gray-500">Loading dashboard...</p>
      </div>
    </div>
  )
}
