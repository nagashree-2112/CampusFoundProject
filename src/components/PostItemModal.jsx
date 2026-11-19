import { useEffect, useState } from 'react'
import { ImagePlus, LoaderCircle, X } from 'lucide-react'
import { createItem, uploadItemImage } from '../services/itemService'

const INITIAL_FORM = {
  type: 'FOUND',
  title: '',
  location_zone: '',
  category: '',
  description: '',
  verification_question: '',
  verification_answer: '',
  resolve_pin: '',
  finder_name: '',
  finder_usn: '',
  contact_info: '',
}

const USN_PATTERN = '^[1-9][A-Za-z]{2}[0-9]{2}[A-Za-z]{2}[0-9]{3}$'
const ZONES = ['Main Canteen', 'Food Court', 'Library', 'CSE Block', 'Auditorium', 'Bus Bay', 'Hostels', 'Other']
const CATEGORIES = ['Accessories', 'Books & Notes', 'Electronics', 'ID & Cards', 'Keys', 'Clothing', 'Other']

const inputClass = 'mt-1.5 w-full rounded-xl border border-[#1F242D] bg-[#0B0D10] px-3.5 py-3 text-sm text-slate-100 outline-none placeholder:text-slate-600 focus:border-emerald-400/60 focus:ring-2 focus:ring-emerald-400/10'
const labelClass = 'block text-xs font-semibold text-slate-300'

export default function PostItemModal({ open = true, onClose = () => {}, onCreated = () => {} }) {
  const [form, setForm] = useState(INITIAL_FORM)
  const [imageFile, setImageFile] = useState(null)
  const [previewUrl, setPreviewUrl] = useState('')
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (!imageFile) {
      setPreviewUrl('')
      return undefined
    }
    const url = URL.createObjectURL(imageFile)
    setPreviewUrl(url)
    return () => URL.revokeObjectURL(url)
  }, [imageFile])

  useEffect(() => {
    if (!open) return undefined
    const handleKeyDown = (event) => {
      if (event.key === 'Escape' && !saving) onClose()
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [open, onClose, saving])

  if (!open) return null

  function update(field, value) {
    setForm((current) => ({ ...current, [field]: value }))
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')

    if (!new RegExp(USN_PATTERN, 'i').test(form.finder_usn.trim())) {
      setError('Enter a valid USN (for example, 4AI21CS001).')
      return
    }
    if (!/^\d{10}$/.test(form.contact_info)) {
      setError('Enter a 10-digit phone number.')
      return
    }
    if (!/^\d{4}$/.test(form.resolve_pin)) {
      setError('Choose a 4-digit PIN to close this post later.')
      return
    }

    setSaving(true)
    try {
      const image_url = imageFile ? await uploadItemImage(imageFile) : null
      const createdItem = await createItem({
        ...form,
        title: form.title.trim(),
        location_zone: form.location_zone,
        finder_name: form.finder_name.trim(),
        finder_usn: form.finder_usn.trim().toUpperCase(),
        contact_info: form.contact_info,
        verification_answer: form.verification_answer.trim(),
        resolve_pin: form.resolve_pin,
        image_url,
        status: 'OPEN',
      })
      onCreated(createdItem)
      onClose()
      setForm(INITIAL_FORM)
      setImageFile(null)
    } catch (submitError) {
      setError(submitError.message || 'Unable to post this item. Please try again.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/75 p-0 backdrop-blur-sm sm:items-center sm:p-5" onMouseDown={(event) => { if (event.target === event.currentTarget && !saving) onClose() }}>
      <section role="dialog" aria-modal="true" aria-labelledby="post-item-title" className="max-h-[95vh] w-full max-w-2xl overflow-y-auto rounded-t-2xl border border-[#1F242D] bg-[#14171D] p-5 shadow-2xl sm:rounded-2xl sm:p-7">
        <div className="mb-6 flex items-start justify-between gap-4">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-emerald-400">CampusFound • AIET</p>
            <h2 id="post-item-title" className="mt-1 text-xl font-bold text-white">Report an item</h2>
            <p className="mt-1 text-sm text-slate-500">Add a few details to help it find its way home.</p>
          </div>
          <button type="button" onClick={onClose} disabled={saving} aria-label="Close dialog" className="grid size-9 shrink-0 place-items-center rounded-lg text-slate-400 hover:bg-[#242A33] hover:text-white disabled:opacity-50">
            <X size={18} aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="flex rounded-xl border border-[#1F242D] bg-[#0B0D10] p-1">
            {['FOUND', 'LOST'].map((type) => (
              <button key={type} type="button" aria-pressed={form.type === type} onClick={() => update('type', type)} className={`flex-1 rounded-lg py-2.5 text-xs font-bold tracking-wider transition ${form.type === type ? (type === 'FOUND' ? 'bg-emerald-400/15 text-emerald-300' : 'bg-amber-400/15 text-amber-300') : 'text-slate-500 hover:text-slate-200'}`}>
                {type === 'FOUND' ? 'I FOUND SOMETHING' : 'I LOST SOMETHING'}
              </button>
            ))}
          </div>

          <label className={`${labelClass} cursor-pointer`}>
            <span>Item photo <span className="font-normal text-slate-600">(optional)</span></span>
            <input className="sr-only" type="file" accept="image/*" capture="environment" onChange={(event) => setImageFile(event.target.files?.[0] || null)} />
            <span className="mt-1.5 flex min-h-36 items-center justify-center overflow-hidden rounded-xl border border-dashed border-[#343B47] bg-[#0B0D10] text-slate-500 hover:border-emerald-400/40">
              {previewUrl ? <img src={previewUrl} alt="Selected item preview" className="max-h-64 w-full object-contain" /> : <span className="flex flex-col items-center gap-2"><ImagePlus size={24} className="text-slate-600" aria-hidden="true" /><span className="text-xs">Choose a photo or take one now</span></span>}
            </span>
          </label>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className={`${labelClass} sm:col-span-2`}>Title<input className={inputClass} required maxLength={100} value={form.title} onChange={(event) => update('title', event.target.value)} placeholder="e.g. Black water bottle" /></label>
            <label className={labelClass}>Campus zone<select className={inputClass} required value={form.location_zone} onChange={(event) => update('location_zone', event.target.value)}><option value="" disabled>Select a zone</option>{ZONES.map((zone) => <option key={zone}>{zone}</option>)}</select></label>
            <label className={labelClass}>Category<select className={inputClass} required value={form.category} onChange={(event) => update('category', event.target.value)}><option value="" disabled>Select a category</option>{CATEGORIES.map((category) => <option key={category}>{category}</option>)}</select></label>
            <label className={`${labelClass} sm:col-span-2`}>Description<textarea className={`${inputClass} min-h-24 resize-y`} required maxLength={1000} value={form.description} onChange={(event) => update('description', event.target.value)} placeholder="Describe the item and where it was last seen..." /></label>
            <label className={`${labelClass} sm:col-span-2`}>Verification question<input className={inputClass} required maxLength={160} value={form.verification_question} onChange={(event) => update('verification_question', event.target.value)} placeholder="What color is the keychain?" /></label>
            <label className={labelClass}>Secret answer<input className={inputClass} required maxLength={160} value={form.verification_answer} onChange={(event) => update('verification_answer', event.target.value)} placeholder="Only the owner should know" /></label>
            <label className={labelClass}>Resolve PIN<input className={inputClass} required inputMode="numeric" autoComplete="new-password" maxLength={4} pattern="[0-9]{4}" value={form.resolve_pin} onChange={(event) => update('resolve_pin', event.target.value.replace(/\D/g, '').slice(0, 4))} placeholder="4 digits" /></label>
            <label className={labelClass}>Your name<input className={inputClass} required maxLength={100} value={form.finder_name} onChange={(event) => update('finder_name', event.target.value)} placeholder="Name" /></label>
            <label className={labelClass}>USN<input className={inputClass} required pattern={USN_PATTERN} title="Use a valid USN, for example 4AI21CS001" value={form.finder_usn} onChange={(event) => update('finder_usn', event.target.value.toUpperCase())} placeholder="4AI21CS001" /></label>
            <label className={`${labelClass} sm:col-span-2`}>10-digit phone number<input className={inputClass} required type="tel" inputMode="numeric" autoComplete="tel-national" maxLength={10} pattern="[0-9]{10}" value={form.contact_info} onChange={(event) => update('contact_info', event.target.value.replace(/\D/g, '').slice(0, 10))} placeholder="9876543210" /></label>
          </div>

          {error && <p role="alert" className="rounded-xl border border-rose-400/20 bg-rose-400/10 px-3.5 py-3 text-sm text-rose-300">{error}</p>}

          <div className="flex flex-col-reverse gap-2 border-t border-[#1F242D] pt-4 sm:flex-row sm:justify-end">
            <button type="button" onClick={onClose} disabled={saving} className="rounded-xl border border-[#29313B] px-4 py-2.5 text-sm font-semibold text-slate-300 hover:bg-[#20252D] disabled:opacity-50">Cancel</button>
            <button type="submit" disabled={saving} className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-400 px-5 py-2.5 text-sm font-bold text-[#07110C] hover:bg-emerald-300 disabled:cursor-wait disabled:opacity-70">
              {saving && <LoaderCircle size={16} className="animate-spin" aria-hidden="true" />}
              {saving ? 'Posting…' : 'Post Item'}
            </button>
          </div>
        </form>
      </section>
    </div>
  )
}
