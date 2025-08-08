export function Footer() {
  return (
    <footer className="relative mt-20 border-t border-purple-100/50">
      <div className="absolute inset-0 bg-gradient-to-r from-purple-50/50 to-blue-50/50"></div>
      <div className="relative max-w-4xl mx-auto px-4 py-12">
        <div className="text-center">
          <div className="flex items-center justify-center gap-2 mb-4">
            <span className="text-2xl">💬</span>
            <span className="text-lg font-bold bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent">
              Unfortunate Quotes
            </span>
          </div>
          
          <p className="text-gray-600 mb-6 max-w-md mx-auto">
            Curating the most amusing, awkward, and unexpectedly honest moments from public figures.
          </p>
          
          <div className="flex flex-wrap justify-center gap-6 text-sm text-gray-500 mb-6">
            <span className="flex items-center gap-1">
              <span className="w-1.5 h-1.5 bg-green-400 rounded-full"></span>
              Privacy-first design
            </span>
            <span className="flex items-center gap-1">
              <span className="w-1.5 h-1.5 bg-purple-400 rounded-full"></span>
              Anonymous reactions
            </span>
            <span className="flex items-center gap-1">
              <span className="w-1.5 h-1.5 bg-blue-400 rounded-full"></span>
              Open for everyone
            </span>
          </div>
          
          <div className="text-xs text-gray-400">
            <p className="mb-1">Built with Next.js, TailwindCSS, and Supabase</p>
            <p>© 2025 Unfortunate Quotes. Made for entertainment and educational purposes.</p>
          </div>
        </div>
      </div>
    </footer>
  )
}