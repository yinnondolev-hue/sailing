'use client'
import { useEffect, useState, useCallback, Suspense } from 'react'
import { useSearchParams } from 'next/navigation'
import Image from 'next/image'
import { getCategoryMeta } from '@/lib/categoryMeta'

type Option = { id: number; text: string }
type Question = {
  id: string
  text: string
  options: Option[]
  correctIndex: number
  explanation: string
  difficulty: string
  category: string
  validatedBy: string | null
  validatorNotes: string | null
  createdAt: string
}

const DIFFICULTY_LABELS: Record<string, string> = {
  deckhand: 'Deckhand',
  day_skipper: 'Day Skipper',
  coastal_skipper: 'Coastal Skipper',
  ocean_master: 'Ocean Master',
}

const CATEGORY_LABELS: Record<string, string> = {
  rules_of_road: 'Rules of Road',
  basic_navigation: 'Basic Navigation',
  safety_basics: 'Safety Basics',
  weather_basics: 'Weather Basics',
  coastal_navigation: 'Coastal Navigation',
  engine_maintenance: 'Engine Maintenance',
  advanced_weather: 'Advanced Weather',
  passage_planning: 'Passage Planning',
  emergency_procedures: 'Emergency Procedures',
  celestial_navigation: 'Celestial Navigation',
  heavy_weather_tactics: 'Heavy Weather',
  ocean_racing: 'Ocean Racing',
}

export default function AdminQuestionsPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-bg-primary flex items-center justify-center text-text-dim">Loading…</div>}>
      <AdminQuestionsContent />
    </Suspense>
  )
}

function AdminQuestionsContent() {
  const searchParams = useSearchParams()
  const adminKey = searchParams.get('key') ?? ''

  const [questions, setQuestions] = useState<Question[]>([])
  const [status, setStatus] = useState<'ai_draft' | 'validated' | 'all'>('ai_draft')
  const [loading, setLoading] = useState(true)
  const [authorized, setAuthorized] = useState<boolean | null>(null)

  const authHeaders = { 'x-admin-key': adminKey }

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const res = await fetch(`/api/admin/questions?status=${status}&key=${encodeURIComponent(adminKey)}`)
      if (res.status === 403) { setAuthorized(false); setLoading(false); return }
      setAuthorized(true)
      const data = await res.json()
      setQuestions(data.questions ?? [])
    } finally {
      setLoading(false)
    }
  }, [status, adminKey])

  useEffect(() => { void load() }, [load])

  async function approve(id: string) {
    await fetch(`/api/admin/questions/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', ...authHeaders },
      body: JSON.stringify({ validatedBy: 'validated' }),
    })
    setQuestions((qs) => qs.filter((q) => q.id !== id))
  }

  async function reject(id: string) {
    if (!confirm('Delete this question permanently?')) return
    await fetch(`/api/admin/questions/${id}`, { method: 'DELETE', headers: authHeaders })
    setQuestions((qs) => qs.filter((q) => q.id !== id))
  }

  if (authorized === false) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-bg-primary">
        <div className="text-center">
          <p className="text-text-primary font-semibold">Access denied</p>
          <p className="text-text-dim text-sm mt-1">Add <code className="bg-bg-raised px-1 rounded">?key=YOUR_ADMIN_SECRET</code> to the URL</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-bg-primary pb-16">
      {/* Header */}
      <div className="bg-bg-elevated border-b border-border-hairline text-text-primary px-6 py-4 flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold font-display">Question Review</h1>
          <p className="text-text-dim text-xs mt-0.5 font-mono uppercase tracking-wider">Nautiq Admin</p>
        </div>
        <span className="text-xs bg-bg-raised px-3 py-1.5 rounded-full text-text-dim">
          {questions.length} shown
        </span>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-border-hairline bg-bg-elevated px-4">
        {(['ai_draft', 'validated', 'all'] as const).map((s) => (
          <button
            key={s}
            onClick={() => setStatus(s)}
            className={`px-4 py-3 text-sm font-medium border-b-2 transition-colors ${
              status === s
                ? 'border-accent text-accent'
                : 'border-transparent text-text-dim hover:text-text-primary'
            }`}
          >
            {s === 'ai_draft' ? 'Pending review' : s === 'validated' ? 'Approved' : 'All'}
          </button>
        ))}
      </div>

      {/* Content */}
      {loading ? (
        <div className="flex items-center justify-center py-24 text-text-dim">Loading…</div>
      ) : questions.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-24 text-text-dim">
          <p className="font-medium text-text-primary">Nothing to review</p>
          <p className="text-sm mt-1">Run the generator to add questions</p>
          <pre className="mt-4 text-xs bg-bg-raised text-text-dim px-4 py-3 rounded-lg">
            pnpm --filter @sailors-trivia/db generate:questions
          </pre>
        </div>
      ) : (
        <div className="max-w-3xl mx-auto px-4 py-6 flex flex-col gap-6">
          {questions.map((q) => (
            <QuestionCard key={q.id} question={q} onApprove={approve} onReject={reject} />
          ))}
        </div>
      )}
    </div>
  )
}

function QuestionCard({
  question: q,
  onApprove,
  onReject,
}: {
  question: Question
  onApprove: (id: string) => Promise<void>
  onReject: (id: string) => Promise<void>
}) {
  const [busy, setBusy] = useState(false)
  const meta = getCategoryMeta(q.category)

  async function handle(action: () => Promise<void>) {
    setBusy(true)
    try { await action() } finally { setBusy(false) }
  }

  return (
    <div className="relative bg-bg-elevated rounded-2xl border border-border-hairline overflow-hidden">
      <Image
        src={meta.image}
        alt=""
        fill
        sizes="(max-width: 768px) 100vw, 768px"
        style={{ objectFit: 'cover', opacity: 0.3 }}
        className="pointer-events-none"
      />
      <div className="absolute inset-0 bg-scrim-vertical-strong" />

      <div className="relative">
      {/* Meta row */}
      <div className="flex items-center gap-2 px-5 pt-4 pb-2">
        <span className="text-xs font-medium bg-bg-raised text-text-dim px-2.5 py-1 rounded-full">
          {CATEGORY_LABELS[q.category] ?? q.category}
        </span>
        <span className="text-xs font-medium bg-bg-raised text-text-primary px-2.5 py-1 rounded-full">
          {DIFFICULTY_LABELS[q.difficulty] ?? q.difficulty}
        </span>
        {q.validatedBy === 'ai_draft' && (
          <span className="text-xs font-medium bg-accent/15 text-accent px-2.5 py-1 rounded-full ml-auto">
            AI draft
          </span>
        )}
        {q.validatedBy === 'validated' && (
          <span className="text-xs font-medium bg-correct/15 text-correct px-2.5 py-1 rounded-full ml-auto">
            Live
          </span>
        )}
      </div>

      {/* Question */}
      <div className="px-5 py-2">
        <p className="text-text-primary font-medium leading-snug">{q.text}</p>
      </div>

      {/* Options */}
      <div className="px-5 py-2 flex flex-col gap-1.5">
        {(q.options as Option[]).map((opt, idx) => (
          <div
            key={opt.id}
            className={`flex items-start gap-2.5 px-3 py-2 rounded-lg text-sm ${
              idx === q.correctIndex
                ? 'bg-correct/10 text-correct font-medium'
                : 'bg-bg-raised text-text-dim'
            }`}
          >
            <span className="shrink-0 w-5 h-5 rounded-full bg-bg-primary border border-border-strong flex items-center justify-center text-xs font-mono font-bold text-text-dim">
              {['A', 'B', 'C', 'D'][idx]}
            </span>
            <span>{opt.text}</span>
            {idx === q.correctIndex && <span className="ml-auto shrink-0">✓</span>}
          </div>
        ))}
      </div>

      {/* Explanation */}
      <div className="mx-5 my-3 bg-bg-raised rounded-lg px-4 py-3">
        <p className="text-xs font-semibold text-text-dim mb-1 font-mono uppercase tracking-wider">Explanation</p>
        <p className="text-sm text-text-primary leading-relaxed">{q.explanation}</p>
      </div>

      {/* Why it's pending (auto-validator's note) */}
      {q.validatorNotes && (
        <div className="mx-5 mb-3 bg-accent/10 border border-accent/20 rounded-lg px-4 py-3">
          <p className="text-xs font-semibold text-accent mb-1 font-mono uppercase tracking-wider">Why it's pending</p>
          <p className="text-sm text-text-primary leading-relaxed">{q.validatorNotes}</p>
        </div>
      )}

      {/* Actions */}
      <div className="flex gap-3 px-5 pb-4">
        <button
          disabled={busy || q.validatedBy === 'validated'}
          onClick={() => void handle(() => onApprove(q.id))}
          className="flex-1 py-2.5 rounded-xl bg-correct text-text-inverse text-sm font-semibold disabled:opacity-40 active:scale-95 transition-all"
        >
          {q.validatedBy === 'validated' ? 'Already live' : 'Approve'}
        </button>
        <button
          disabled={busy}
          onClick={() => void handle(() => onReject(q.id))}
          className="flex-1 py-2.5 rounded-xl bg-wrong/10 text-wrong border border-wrong/30 text-sm font-semibold disabled:opacity-40 active:scale-95 transition-all"
        >
          Delete
        </button>
      </div>
      </div>
    </div>
  )
}
