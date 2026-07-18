import type { Metadata } from 'next'
import Link from 'next/link'

export const metadata: Metadata = { title: "Terms of Service — Skipper's Quiz" }

export default function TermsPage() {
  return (
    <div className="min-h-screen bg-navy-950 px-4 py-8 max-w-2xl mx-auto">
      <Link href="/" className="text-slate-400 text-sm mb-6 block">
        ← Back
      </Link>
      <h1 className="font-display text-3xl text-white mb-6">Terms of Service</h1>
      <div className="prose prose-invert prose-sm text-slate-300 space-y-4">
        <p>By using Skipper's Quiz you agree to these terms.</p>
        <h2 className="text-white font-semibold text-lg">Use of the app</h2>
        <p>
          Skipper's Quiz is provided for educational and entertainment purposes. Question content is
          for knowledge testing only — it does not replace professional maritime training or
          certification.
        </p>
        <h2 className="text-white font-semibold text-lg">Account</h2>
        <p>
          You are responsible for keeping your login email secure. We may suspend accounts that abuse
          the platform.
        </p>
        <h2 className="text-white font-semibold text-lg">Content accuracy</h2>
        <p>
          We strive for accuracy in all questions but make no warranty that content is error-free. If
          you spot an error, please report it.
        </p>
        <h2 className="text-white font-semibold text-lg">Limitation of liability</h2>
        <p>
          We are not liable for any navigational decisions made based on content in this app. Always
          follow official maritime regulations and training.
        </p>
      </div>
    </div>
  )
}
