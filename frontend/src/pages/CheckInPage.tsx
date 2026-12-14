import { Camera, CameraOff, Loader2, ScanLine } from 'lucide-react'
import QrScanner from 'qr-scanner'
import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react'
import { api, ApiError } from '../api/client'
import { CheckInResult, type CheckInOutcome } from '../components/checkin/CheckInResult'
import { bookingReference } from '../lib/format'
import { cn } from '../lib/utils'

/** The same code read again within this window is the camera seeing it twice, not a second person. */
const REPEAT_SCAN_MS = 4000

/** Door check-in for staff: scan a ticket's QR with the camera, or type its code. */
export function CheckInPage() {
  const videoRef = useRef<HTMLVideoElement>(null)
  const scannerRef = useRef<QrScanner | null>(null)
  const lastScan = useRef<{ code: string; at: number } | null>(null)
  const busy = useRef(false)
  const [scanning, setScanning] = useState(false)
  const [cameraError, setCameraError] = useState<string | null>(null)
  const [manualCode, setManualCode] = useState('')
  const [checking, setChecking] = useState(false)
  const [outcome, setOutcome] = useState<CheckInOutcome | null>(null)
  const [recent, setRecent] = useState<{ id: number; label: string; ok: boolean }[]>([])

  const submit = useCallback(async (raw: string) => {
    const code = raw.trim()
    const at = Date.now()
    if (!code || busy.current) return
    if (lastScan.current?.code === code && at - lastScan.current.at < REPEAT_SCAN_MS) return
    lastScan.current = { code, at }
    busy.current = true
    setChecking(true)
    let next: CheckInOutcome
    try {
      next = { kind: 'admitted', booking: await api.checkIn(code) }
    } catch (err) {
      const details = err instanceof ApiError ? (err.details as { checkedInAt?: string } | undefined) : undefined
      next = err instanceof ApiError
        ? { kind: 'rejected', code: err.code, message: err.message, checkedInAt: details?.checkedInAt }
        : { kind: 'rejected', code: 'NETWORK', message: 'Could not reach the server. Try again.' }
    } finally {
      busy.current = false
      setChecking(false)
    }
    setOutcome(next)
    setRecent((list) => [
      next.kind === 'admitted'
        ? { id: at, label: `${bookingReference(next.booking.id)} · Admit ${next.booking.tickets} · ${next.booking.event.name}`, ok: true }
        : { id: at, label: next.message, ok: false },
      ...list,
    ].slice(0, 5))
  }, [])

  const stopCamera = useCallback(() => {
    scannerRef.current?.destroy()
    scannerRef.current = null
    setScanning(false)
  }, [])

  async function startCamera() {
    if (!videoRef.current) return
    setCameraError(null)
    const scanner = new QrScanner(videoRef.current, (result) => void submit(result.data), {
      preferredCamera: 'environment',
      highlightScanRegion: true,
      returnDetailedScanResult: true,
    })
    scannerRef.current = scanner
    try {
      await scanner.start()
      setScanning(true)
    } catch {
      stopCamera()
      setCameraError('No camera available here (it needs camera permission and HTTPS or localhost). Type the code below instead.')
    }
  }

  useEffect(() => stopCamera, [stopCamera])

  function submitManual(event: FormEvent) {
    event.preventDefault()
    lastScan.current = null // typing the same code again is deliberate
    void submit(manualCode)
    setManualCode('')
  }

  return (
    <main className="mx-auto max-w-6xl px-5 pt-32 sm:px-8">
      <p className="font-mono text-xs tracking-[0.3em] text-lime uppercase">Door staff</p>
      <h1 className="mt-4 font-display text-6xl font-semibold tracking-tight text-white">Check-in</h1>
      <p className="mt-3 max-w-xl text-white/55">Scan a ticket&apos;s QR code. Each ticket gets in once; copies, cancelled tickets and forged codes are refused.</p>

      <div className="mt-10 grid gap-8 lg:grid-cols-2">
        <section className="space-y-5">
          <div className="relative aspect-square overflow-hidden rounded-3xl border border-white/10 bg-black sm:aspect-video">
            <video ref={videoRef} className={cn('size-full object-cover', !scanning && 'hidden')} muted playsInline />
            {!scanning && (
              <div className="absolute inset-0 grid place-items-center text-center text-white/40">
                <div><ScanLine className="mx-auto size-12" /><p className="mt-3 text-sm">Camera is off</p></div>
              </div>
            )}
          </div>
          <button
            type="button"
            onClick={scanning ? stopCamera : startCamera}
            className={cn('inline-flex items-center gap-2 rounded-full px-6 py-3 font-semibold transition', scanning ? 'border border-white/15 text-white' : 'bg-lime text-black')}
          >
            {scanning ? <><CameraOff className="size-4" /> Stop camera</> : <><Camera className="size-4" /> Start camera</>}
          </button>
          {cameraError && <p role="alert" className="text-sm text-amber-300">{cameraError}</p>}

          <form onSubmit={submitManual} className="flex gap-3">
            <label className="sr-only" htmlFor="ticket-code">Ticket code</label>
            <input
              id="ticket-code"
              value={manualCode}
              onChange={(e) => setManualCode(e.target.value)}
              placeholder="TT1.42.…"
              autoComplete="off"
              className="min-w-0 flex-1 rounded-full border border-white/10 bg-white/[0.04] px-5 py-3 font-mono text-sm text-white placeholder:text-white/30 focus:border-lime focus:outline-none"
            />
            <button type="submit" disabled={!manualCode.trim() || checking} className="rounded-full border border-lime/50 px-5 py-3 text-sm font-semibold text-lime hover:bg-lime hover:text-black disabled:opacity-40">
              Check in
            </button>
          </form>
        </section>

        <section className="space-y-6" aria-live="polite">
          {checking && <p className="flex items-center gap-2 font-mono text-sm text-white/60"><Loader2 className="size-4 animate-spin" /> Checking ticket…</p>}
          {outcome ? <CheckInResult outcome={outcome} /> : <div className="grid h-48 place-items-center rounded-3xl border border-dashed border-white/10 text-white/35">Waiting for the first scan</div>}
          {recent.length > 0 && (
            <div>
              <h2 className="font-mono text-xs tracking-[0.3em] text-white/45 uppercase">Recent scans</h2>
              <ul className="mt-3 space-y-2">
                {recent.map((scan) => (
                  <li key={scan.id} className="flex items-center gap-3 font-mono text-xs text-white/70">
                    <span className={cn('size-2 shrink-0 rounded-full', scan.ok ? 'bg-lime' : 'bg-red-400')} /> {scan.label}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </section>
      </div>
    </main>
  )
}
