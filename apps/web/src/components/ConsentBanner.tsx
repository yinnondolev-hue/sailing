'use client'
import { useState, useEffect } from 'react'
import { initAnalytics } from '@/lib/analytics'

export function ConsentBanner() {
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const consent = localStorage.getItem('consent')
    if (!consent) setVisible(true)
    if (consent === 'accepted') initAnalytics()
  }, [])

  function accept() {
    localStorage.setItem('consent', 'accepted')
    setVisible(false)
    initAnalytics()
  }

  function reject() {
    localStorage.setItem('consent', 'rejected')
    setVisible(false)
  }

  if (!visible) return null

  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 p-4 bg-navy-900 border-t border-navy-700 safe-bottom">
      <p className="text-sm text-slate-300 mb-3">
        We use cookies and analytics to improve the app and — with your consent — to share anonymised insights with maritime industry partners.{' '}
        <a href="/privacy" className="text-ocean-400 underline">
          Privacy policy
        </a>
      </p>
      <div className="flex gap-3">
        <button
          onClick={accept}
          className="flex-1 py-3 rounded-xl bg-gold-400 text-navy-950 font-semibold text-sm"
        >
          Accept all
        </button>
        <button
          onClick={reject}
          className="flex-1 py-3 rounded-xl border border-navy-600 text-slate-300 text-sm"
        >
          Reject non-essential
        </button>
      </div>
    </div>
  )
}
