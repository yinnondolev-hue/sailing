import type { Metadata } from 'next'
import Link from 'next/link'

export const metadata: Metadata = { title: "Privacy Policy — Skipper's Quiz" }

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-navy-950 px-4 py-8 max-w-2xl mx-auto">
      <Link href="/" className="text-slate-400 text-sm mb-6 block">
        ← Back
      </Link>
      <h1 className="font-display text-3xl text-white mb-6">Privacy Policy</h1>
      <div className="prose prose-invert prose-sm text-slate-300 space-y-4">
        <p>
          Last updated:{' '}
          {new Date().toLocaleDateString('en-GB', { year: 'numeric', month: 'long', day: 'numeric' })}
        </p>
        <h2 className="text-white font-semibold text-lg">What we collect</h2>
        <p>
          We collect your email address (for login), your chosen username, game performance data
          (questions answered, scores, accuracy), and optional device/session analytics with your
          consent.
        </p>
        <h2 className="text-white font-semibold text-lg">How we use it</h2>
        <p>
          We use performance data to improve question quality and difficulty balance. With your
          explicit consent, anonymised and aggregated insights (never individual data) may be shared
          with maritime industry partners such as sailing schools and equipment manufacturers.
        </p>
        <h2 className="text-white font-semibold text-lg">Advertising</h2>
        <p>
          With your consent, we display advertisements via Google AdSense. Google may use cookies to
          show relevant ads. You can opt out at any time by selecting &ldquo;Reject non-essential&rdquo; in
          the consent banner.
        </p>
        <h2 className="text-white font-semibold text-lg">Your rights</h2>
        <p>
          Under GDPR you have the right to access, correct, or delete your data. Contact us at
          privacy@skippersquiz.app to exercise these rights.
        </p>
        <h2 className="text-white font-semibold text-lg">Data retention</h2>
        <p>
          Game data is retained while your account is active. Email addresses are deleted within 30
          days of account deletion.
        </p>
      </div>
    </div>
  )
}
