'use client'

export function Footer() {
  return (
    <footer className="border-t border-slate-800 bg-slate-950/50 backdrop-blur-sm mt-auto">
      <div className="container mx-auto px-4 py-6">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="text-gray-400 text-sm">
            <p>© {new Date().getFullYear()} LavaFlow.xyz - Advanced Blockchain Analytics for Lava Network</p>
          </div>
          <div className="text-gray-400 text-sm text-center md:text-right">
            <p>If you find this useful, tips are always graciously accepted:</p>
            <p className="font-mono text-orange-400 hover:text-orange-300 transition-colors mt-1 break-all">
              0x2D1BA7c02E45D19dff43726a813307BE48BB3886
            </p>
          </div>
        </div>
      </div>
    </footer>
  )
}


