import { Loader2, Sparkles, X } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { api, ApiError, type AiSearchResult } from '../../api/client'
import { describeFilters } from '../../lib/aiSearch'

const EXAMPLES = ['comedy this weekend under ₹1000', 'concerts in Mumbai next month', 'free workshops']

interface AiSearchBoxProps {
  /** Called with the filters the request was understood as; the page applies them like any other filters. */
  onFilters: (result: AiSearchResult) => void
}

/**
 * "Ask in your own words". The AI only fills in the normal filters, which stay
 * visible and editable in the filter bar, so nothing about the results is hidden.
 */
export function AiSearchBox({ onFilters }: AiSearchBoxProps) {
  const [query, setQuery] = useState('')
  const [busy, setBusy] = useState(false)
  const [result, setResult] = useState<AiSearchResult | null>(null)
  const [error, setError] = useState<string | null>(null)

  async function ask(text: string) {
    const q = text.trim()
    if (!q) return
    setBusy(true)
    setError(null)
    try {
      const found = await api.aiSearch(q)
      setResult(found)
      onFilters(found)
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Search failed. Please try again.')
    } finally {
      setBusy(false)
    }
  }

  function submit(event: FormEvent) {
    event.preventDefault()
    void ask(query)
  }

  const chips = result ? describeFilters(result.filters) : []

  return (
    <div className="mb-6 space-y-3">
      <form onSubmit={submit} className="flex items-center gap-3 rounded-full border border-lime/30 bg-lime/[0.04] py-2 pr-2 pl-5 focus-within:border-lime">
        <Sparkles className="size-5 shrink-0 text-lime" aria-hidden />
        <label htmlFor="ai-search" className="sr-only">Describe what you want to do</label>
        <input
          id="ai-search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          maxLength={200}
          placeholder="Ask in your own words: “comedy this weekend under ₹1000”"
          className="min-w-0 flex-1 bg-transparent text-white placeholder:text-white/35 focus:outline-none"
        />
        <button type="submit" disabled={busy || !query.trim()} className="inline-flex items-center gap-2 rounded-full bg-lime px-5 py-2.5 text-sm font-semibold text-black disabled:opacity-40">
          {busy && <Loader2 className="size-4 animate-spin" />} Search
        </button>
      </form>

      {!result && !error && (
        <div className="flex flex-wrap gap-2 pl-2 text-sm">
          <span className="text-white/40">Try:</span>
          {EXAMPLES.map((example) => (
            <button key={example} type="button" onClick={() => { setQuery(example); void ask(example) }} className="text-white/60 underline decoration-white/20 underline-offset-4 hover:text-lime">
              {example}
            </button>
          ))}
        </div>
      )}

      {error && <p role="alert" className="pl-2 text-sm text-red-300">{error}</p>}

      {result && (
        <div role="status" className="flex flex-wrap items-center gap-2 pl-2 text-sm">
          <span className="text-white/50">{result.source === 'ai' ? 'Understood as' : result.notice}</span>
          {result.source === 'ai' && chips.length === 0 && <span className="text-white/70">all upcoming events</span>}
          {result.source === 'ai' && chips.map((chip) => (
            <span key={chip} className="rounded-full border border-lime/30 bg-lime/10 px-3 py-1 font-mono text-xs text-lime">{chip}</span>
          ))}
          <button type="button" aria-label="Clear AI search" onClick={() => { setResult(null); setQuery(''); onFilters({ ...result, filters: {} }) }} className="ml-1 rounded-full p-1 text-white/40 hover:text-white">
            <X className="size-4" />
          </button>
        </div>
      )}
    </div>
  )
}
