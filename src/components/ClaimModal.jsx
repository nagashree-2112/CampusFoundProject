import { useEffect, useState } from 'react'
import { CheckCircle2, ChevronDown, LoaderCircle, MessageCircle, X } from 'lucide-react'
import { resolveItemWithPin, verifyItemClaim } from '../services/itemService'

const fieldClass = 'mt-1.5 w-full rounded-xl border border-[#1F242D] bg-[#0B0D10] px-3.5 py-3 text-sm text-slate-100 outline-none placeholder:text-slate-600 focus:border-emerald-400/60 focus:ring-2 focus:ring-emerald-400/10'

function normalizeClaimResponse(response, item) {
  if (Array.isArray(response)) return normalizeClaimResponse(response[0], item)
  const finder = response?.finder || response?.contact || response || {}
  return {
    success: Boolean(response?.success),
    finder_name: finder.finder_name ?? finder.name ?? item.finder_name,
    finder_usn: finder.finder_usn ?? finder.usn ?? item.finder_usn,
    contact_info: finder.contact_info ?? finder.phone_number ?? finder.phone ?? '',
  }
}

export default function ClaimModal({ item, open = true, onClose = () => {}, onResolved = () => {} }) {
  const [answer, setAnswer] = useState('')
  const [claimResult, setClaimResult] = useState(null)
  const [claimError, setClaimError] = useState('')
  const [pin, setPin] = useState('')
  const [resolveMessage, setResolveMessage] = useState('')
  const [resolveError, setResolveError] = useState('')
  const [claiming, setClaiming] = useState(false)
  const [resolving, setResolving] = useState(false)
  const [resolveOpen, setResolveOpen] = useState(false)

  useEffect(() => {
    setAnswer('')
    setClaimResult(null)
    setClaimError('')
    setPin('')
    setResolveMessage('')
    setResolveError('')
    setResolveOpen(false)
  }, [item?.id])

  useEffect(() => {
    if (!open) return undefined
    const handleKeyDown = (event) => {
      if (event.key === 'Escape' && !claiming && !resolving) onClose()
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [open, onClose, claiming, resolving])

  if (!open || !item) return null

  async function handleClaim(event) {
    event.preventDefault()
    setClaiming(true)
    setClaimError('')
    try {
      const response = await verifyItemClaim(item.id, answer.trim())
      const result = normalizeClaimResponse(response, item)
      if (!result.success) {
        setClaimResult(null)
        setClaimError(response?.message || 'That answer did not match. Check with the finder and try again.')
        return
      }
      setClaimResult(result)
    } catch (error) {
      setClaimError(error.message || 'Unable to verify your answer. Please try again.')
    } finally {
      setClaiming(false)
    }
  }

  async function handleResolve(event) {
    event.preventDefault()
    setResolving(true)
    setResolveError('')
    setResolveMessage('')
    try {
      const resolved = await resolveItemWithPin(item.id, pin)
      if (resolved) {
        setResolveMessage('This post has been marked as returned.')
        onResolved(item.id)
      } else {
        setResolveError('That PIN is incorrect. The post is still open.')
      }
    } catch (error) {
      setResolveError(error.message || 'Unable to mark this post as returned.')
    } finally {
      setResolving(false)
    }
  }

  const phone = claimResult?.contact_info
  const whatsappHref = phone
    ? `https://wa.me/${phone.replace(/\D/g, '')}?text=${encodeURIComponent(`Hi ${claimResult.finder_name || ''}, I'm contacting you about: ${item.title}`)}`
    : ''

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/75 p-0 backdrop-blur-sm sm:items-center sm:p-5" onMouseDown={(event) => { if (event.target === event.currentTarget && !claiming && !resolving) onClose() }}>
      <section role="dialog" aria-modal="true" aria-labelledby="claim-title" className="max-h-[92vh] w-full max-w-md overflow-y-auto rounded-t-2xl border border-[#1F242D] bg-[#14171D] p-5 shadow-2xl sm:rounded-2xl sm:p-6">
        <div className="mb-5 flex items-start justify-between gap-4">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-emerald-400">Claim item</p>
            <h2 id="claim-title" className="mt-1 text-xl font-bold text-white">{item.title}</h2>
          </div>
          <button type="button" onClick={onClose} aria-label="Close dialog" className="grid size-9 shrink-0 place-items-center rounded-lg text-slate-400 hover:bg-[#242A33] hover:text-white"><X size={18} aria-hidden="true" /></button>
        </div>

        {!claimResult ? (
          <form onSubmit={handleClaim}>
            <p className="text-sm text-slate-400">Answer the finder’s verification question to unlock their contact details.</p>
            <div className="mt-4 rounded-xl border border-[#29313B] bg-[#0B0D10] p-4">
              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Verification question</p>
              <p className="mt-1.5 text-sm font-semibold text-slate-100">{item.verification_question}</p>
            </div>
            <label className="mt-4 block text-xs font-semibold text-slate-300">Your answer<input autoFocus className={fieldClass} required maxLength={160} value={answer} onChange={(event) => setAnswer(event.target.value)} placeholder="Enter your answer" /></label>
            {claimError && <p role="alert" className="mt-3 rounded-xl border border-rose-400/20 bg-rose-400/10 px-3.5 py-3 text-sm text-rose-300">{claimError}</p>}
            <button type="submit" disabled={claiming} className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-400 px-4 py-3 text-sm font-bold text-[#07110C] hover:bg-emerald-300 disabled:opacity-70">
              {claiming && <LoaderCircle size={16} className="animate-spin" aria-hidden="true" />}
              {claiming ? 'Checking…' : 'Verify Answer'}
            </button>
          </form>
        ) : (
          <div className="rounded-xl border border-emerald-400/20 bg-emerald-400/[0.06] p-4">
            <div className="flex items-center gap-2 text-emerald-300"><CheckCircle2 size={18} aria-hidden="true" /><h3 className="text-sm font-bold">Answer verified</h3></div>
            <dl className="mt-4 space-y-3 text-sm">
              <div><dt className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Finder</dt><dd className="mt-0.5 text-slate-100">{claimResult.finder_name || 'Campus member'}</dd></div>
              {claimResult.finder_usn && <div><dt className="text-[10px] font-bold uppercase tracking-wider text-slate-500">USN</dt><dd className="mt-0.5 text-slate-100">{claimResult.finder_usn}</dd></div>}
              <div><dt className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Phone</dt><dd className="mt-0.5 text-slate-100">{phone || 'Not available'}</dd></div>
            </dl>
            {whatsappHref && <a href={whatsappHref} target="_blank" rel="noreferrer" className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-400 px-4 py-3 text-sm font-bold text-[#07110C] hover:bg-emerald-300"><MessageCircle size={17} aria-hidden="true" />Chat on WhatsApp</a>}
          </div>
        )}

        <div className="mt-5 border-t border-[#1F242D] pt-4">
          <button type="button" aria-expanded={resolveOpen} onClick={() => setResolveOpen((value) => !value)} className="flex w-full items-center justify-between gap-3 rounded-lg py-1 text-left text-xs font-semibold text-slate-400 hover:text-slate-200">
            <span>Finder: Mark as Returned</span><ChevronDown size={16} className={`transition ${resolveOpen ? 'rotate-180' : ''}`} aria-hidden="true" />
          </button>
          {resolveOpen && (
            <form onSubmit={handleResolve} className="mt-3">
              <p className="text-xs leading-5 text-slate-500">Enter the 4-digit PIN set when this item was posted.</p>
              <div className="mt-3 flex gap-2">
                <input className={`${fieldClass} mt-0`} aria-label="4-digit resolve PIN" required inputMode="numeric" autoComplete="new-password" maxLength={4} pattern="[0-9]{4}" value={pin} onChange={(event) => setPin(event.target.value.replace(/\D/g, '').slice(0, 4))} placeholder="4-digit PIN" />
                <button type="submit" disabled={resolving || Boolean(resolveMessage)} className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl border border-[#343B47] bg-[#20252D] px-3.5 text-xs font-bold text-slate-200 hover:bg-[#2B323D] disabled:opacity-60">
                  {resolving && <LoaderCircle size={14} className="animate-spin" aria-hidden="true" />}
                  {resolving ? 'Checking' : 'Mark Returned'}
                </button>
              </div>
              {resolveError && <p role="alert" className="mt-3 text-xs text-rose-300">{resolveError}</p>}
              {resolveMessage && <p role="status" className="mt-3 text-xs text-emerald-300">{resolveMessage}</p>}
            </form>
          )}
        </div>
      </section>
    </div>
  )
}
