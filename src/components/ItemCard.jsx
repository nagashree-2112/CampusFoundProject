import { useState } from 'react'
import { MapPin, Package, Share2, Trash2 } from 'lucide-react'

function relativeTime(value) {
  if (!value) return ''

  const timestamp = new Date(value).getTime()
  if (!Number.isFinite(timestamp)) return ''

  const elapsedSeconds = Math.max(0, Math.floor((Date.now() - timestamp) / 1000))
  if (elapsedSeconds < 60) return 'Just now'

  const minutes = Math.floor(elapsedSeconds / 60)
  if (minutes < 60) return `${minutes}m ago`

  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `${hours}h ago`

  const days = Math.floor(hours / 24)
  if (days < 7) return `${days}d ago`

  return new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric' }).format(new Date(value))
}

export default function ItemCard({ item, onClaim = () => {}, onSelectDelete = () => {} }) {
  const [imageFailed, setImageFailed] = useState(false)
  const isFound = item.type === 'FOUND'
  const isResolved = item.status === 'RESOLVED'

  function shareItem() {
    const itemUrl = `${window.location.origin}?item=${encodeURIComponent(item.id)}`
    const message = `Campus ${isFound ? 'found' : 'lost'} item: ${item.title} — ${item.location_zone}. View details: ${itemUrl}`
    window.open(`https://wa.me/?text=${encodeURIComponent(message)}`, '_blank', 'noopener,noreferrer')
  }

  return (
    <article className="group overflow-hidden rounded-2xl border border-[#1F242D] bg-[#14171D] transition hover:border-[#343B47]">
      <div className="relative aspect-[16/10] overflow-hidden bg-[#0B0D10]">
        {item.image_url && !imageFailed ? (
          <img
            src={item.image_url}
            alt={item.title ? `Photo of ${item.title}` : 'Lost or found item'}
            className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]"
            loading="lazy"
            onError={() => setImageFailed(true)}
          />
        ) : (
          <div className="grid h-full w-full place-items-center text-slate-700">
            <Package size={42} strokeWidth={1.25} aria-hidden="true" />
            <span className="sr-only">No item photo available</span>
          </div>
        )}

        <div className="absolute left-3 top-3 flex flex-wrap gap-2">
          <span className={`rounded-full border px-2.5 py-1 text-[10px] font-bold tracking-[0.12em] backdrop-blur-md ${
            isFound
              ? 'border-emerald-300/20 bg-emerald-400/15 text-emerald-200'
              : 'border-amber-300/20 bg-amber-400/15 text-amber-200'
          }`}>
            {isFound ? 'FOUND' : 'LOST'}
          </span>
          {isResolved && (
            <span className="rounded-full border border-white/15 bg-black/55 px-2.5 py-1 text-[10px] font-bold tracking-wide text-white backdrop-blur-md">
              Returned
            </span>
          )}
        </div>

        <time dateTime={item.created_at} className="absolute bottom-3 right-3 rounded-full border border-white/10 bg-black/55 px-2.5 py-1 text-[10px] font-medium text-slate-200 backdrop-blur-md">
          {relativeTime(item.created_at)}
        </time>
      </div>

      <div className="p-4">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#29313B] bg-[#0B0D10] px-2.5 py-1 text-[11px] font-medium text-slate-300">
            <MapPin size={12} className="text-emerald-400" aria-hidden="true" />
            {item.location_zone}
          </span>
          {item.category && <span className="text-[11px] font-medium text-slate-500">{item.category}</span>}
        </div>

        <h2 className="line-clamp-1 text-base font-bold text-white">{item.title}</h2>
        <p className="mt-1.5 line-clamp-2 min-h-10 text-sm leading-5 text-slate-400">{item.description}</p>

        <div className="mt-4 flex min-w-0 items-center gap-2 border-t border-[#1F242D] pt-3">
          <span className="grid size-8 shrink-0 place-items-center rounded-full bg-[#242A33] text-xs font-bold text-slate-300">
            {(item.finder_name || '?').trim().charAt(0).toUpperCase()}
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-xs font-semibold text-slate-200">{item.finder_name || 'Campus member'}</p>
            {item.finder_usn && <p className="truncate text-[10px] tracking-wide text-slate-500">{item.finder_usn}</p>}
          </div>
        </div>

        <div className="mt-4 flex gap-2">
          {item.status === 'OPEN' && (
            <>
            <button
              type="button"
              onClick={shareItem}
              aria-label={`Share ${item.title} on WhatsApp`}
              title="Share on WhatsApp"
              className="grid size-10 shrink-0 place-items-center rounded-xl border border-[#29313B] bg-[#0B0D10] text-slate-300 transition hover:border-emerald-400/40 hover:text-emerald-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
            >
              <Share2 size={16} aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => onClaim(item)}
              className="flex-1 rounded-xl bg-[#242A33] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#303844] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
            >
              {isFound ? 'This is Mine' : 'I Found This'}
            </button>
            </>
          )}
          <button
            type="button"
            onClick={() => onSelectDelete(item)}
            aria-label={`Delete ${item.title}`}
            title="Delete post"
            className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl border border-rose-400/20 bg-rose-500/10 px-3 text-xs font-semibold text-rose-300 transition hover:border-rose-400/50 hover:bg-rose-500/20 hover:text-rose-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-400"
          >
            <Trash2 size={15} aria-hidden="true" />
            Delete
          </button>
        </div>
      </div>
    </article>
  )
}
