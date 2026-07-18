'use client'

export function LoadingScreen() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-sand-100 gap-6">
      <svg className="animate-spin-slow" width="64" height="64" viewBox="0 0 64 64" fill="none">
        <circle cx="32" cy="32" r="28" stroke="#1a3a6e" strokeWidth="2" strokeDasharray="44 132" strokeLinecap="round" opacity="0.2" />
        <circle cx="32" cy="32" r="28" stroke="#F5C842" strokeWidth="2" strokeDasharray="44 132" strokeLinecap="round" />
        <circle cx="32" cy="8" r="4" fill="#F5C842" />
      </svg>
      <p className="text-navy-500 italic text-sm font-medium">Charting your course…</p>
    </div>
  )
}
