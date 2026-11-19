import { useEffect, useState } from 'react'
import { LoaderCircle, Trash2, X } from 'lucide-react'
import { deleteItemWithPin } from '../services/itemService'

const inputClass = 'mt-1.5 w-full rounded-xl border border-[#1F242D] bg-[#0B0D10] px-3.5 py-3 text-sm text-slate-100 outline-none placeholder:text-slate-600 focus:border-rose-400/60 focus:ring-2 focus:ring-rose-400/10'

export default function DeleteConfirmModal({ item, onClose = () => {}, onDeleted = () => {} }) {
  const [pin, setPin] = useState('')
  const [error, setError] = useState('')
  const [deleting, setDeleting] = useState(false)

  useEffect(() => {
    setPin('')
    setError('')
    setDeleting(false)
  }, [item?.id])

  useEffect(() => {
    if (!item) return undefined
    const handleKeyDown = (event) => {
      if (event.key === 'Escape' && !deleting) onClose()
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [item, onClose, deleting])

  if (!item) return null

  async function handleSubmit(event) {
    event.preventDefault()
    setDeleting(true)
    setError('')
    try {
      const deleted = await deleteItemWithPin(item.id, pin)
      if (!deleted) {
        setError('That PIN is incorrect. The post has not been deleted.')
        return
      }
      onDeleted(item.id)
      onClose()
    } catch (deleteError) {
      setError(deleteError.message || 'Unable to delete this post. Please try again.')
    } finally {
      setDeleting(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/75 p-0 backdrop-blur-sm sm:items-center sm:p-5" onMouseDown={(event) => { if (event.target === event.currentTarget && !deleting) onClose() }}>
      <section role="dialog" aria-modal="true" aria-labelledby="delete-title" className="w-full max-w-md rounded-t-2xl border border-[#1F242D] bg-[#14171D] p-5 shadow-2xl sm:rounded-2xl sm:p-6">
        <div className="mb-5 flex items-start justify-between gap-4">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-rose-400">Delete post</p>
            <h2 id="delete-title" className="mt-1 text-xl font-bold text-white">{item.title}</h2>
          </div>
          <button type="button" onClick={onClose} disabled={deleting} aria-label="Close dialog" className="grid size-9 shrink-0 place-items-center rounded-lg text-slate-400 hover:bg-[#242A33] hover:text-white disabled:opacity-50"><X size={18} aria-hidden="true" /></button>
        </div>

        <form onSubmit={handleSubmit}>
          <p className="text-sm text-slate-400">Enter the 4-digit PIN you set when posting this item.</p>
          <label className="mt-4 block text-xs font-semibold text-slate-300">4-digit PIN
            <input autoFocus className={inputClass} required type="password" inputMode="numeric" autoComplete="new-password" maxLength={4} pattern="[0-9]{4}" value={pin} onChange={(event) => setPin(event.target.value.replace(/\D/g, '').slice(0, 4))} placeholder="Enter your PIN" />
          </label>
          {error && <p role="alert" className="mt-3 rounded-xl border border-rose-400/20 bg-rose-400/10 px-3.5 py-3 text-sm text-rose-300">{error}</p>}
          <div className="mt-5 flex flex-col-reverse gap-2 border-t border-[#1F242D] pt-4 sm:flex-row sm:justify-end">
            <button type="button" onClick={onClose} disabled={deleting} className="rounded-xl border border-[#29313B] px-4 py-2.5 text-sm font-semibold text-slate-300 hover:bg-[#20252D] disabled:opacity-50">Cancel</button>
            <button type="submit" disabled={deleting} className="inline-flex items-center justify-center gap-2 rounded-xl bg-rose-600 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-rose-500 disabled:cursor-wait disabled:opacity-70">
              {deleting ? <LoaderCircle size={16} className="animate-spin" aria-hidden="true" /> : <Trash2 size={16} aria-hidden="true" />}
              {deleting ? 'Deleting…' : 'Confirm Delete'}
            </button>
          </div>
        </form>
      </section>
    </div>
  )
}
