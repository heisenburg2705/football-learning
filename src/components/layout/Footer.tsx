export function Footer() {
  return (
    <footer className="bg-white border-t border-gray-100">
      <div className="max-w-5xl mx-auto px-4 py-6 flex flex-col sm:flex-row items-center justify-between gap-2">
        <span className="flex items-center gap-2 text-green-600 font-bold text-base">
          ⚽ FootballIQ
        </span>
        <span className="text-sm text-gray-500">
          © {new Date().getFullYear()} FootballIQ. All rights reserved.
        </span>
      </div>
    </footer>
  )
}
