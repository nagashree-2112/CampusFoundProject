import { Search, SlidersHorizontal } from 'lucide-react'

const TYPES = ['ALL', 'FOUND', 'LOST']
const ZONES = [
  'All Zones',
  'Main Canteen',
  'Food Court',
  'Library',
  'CSE Block',
  'Auditorium',
  'Bus Bay',
  'Hostels',
  'Other',
]

const noop = () => {}

function ToggleButton({ active, children, onClick, className = '' }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={`whitespace-nowrap rounded-lg px-3 py-2 text-xs font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 ${
        active ? 'bg-[#2A303A] text-white shadow-sm' : 'text-slate-500 hover:text-slate-200'
      } ${className}`}
    >
      {children}
    </button>
  )
}

export default function FilterBar({
  query = '',
  onQueryChange = noop,
  type = 'ALL',
  onTypeChange = noop,
  activeOnly = true,
  onActiveOnlyChange = noop,
  zone = 'All Zones',
  onZoneChange = noop,
}) {
  return (
    <section className="rounded-2xl border border-[#1F242D] bg-[#14171D] p-4 sm:p-5" aria-label="Filter items">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center">
        <label className="relative block min-w-0 flex-1">
          <Search size={17} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" aria-hidden="true" />
          <span className="sr-only">Search title, description, or campus zone</span>
          <input
            type="search"
            value={query}
            onChange={(event) => onQueryChange(event.target.value)}
            placeholder="Search items, descriptions, or zones..."
            className="h-11 w-full rounded-xl border border-[#1F242D] bg-[#0B0D10] pl-10 pr-4 text-sm text-slate-100 outline-none placeholder:text-slate-600 transition focus:border-emerald-400/60 focus:ring-2 focus:ring-emerald-400/10"
          />
        </label>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex rounded-xl border border-[#1F242D] bg-[#0B0D10] p-1" aria-label="Item type">
            {TYPES.map((itemType) => (
              <ToggleButton key={itemType} active={type === itemType} onClick={() => onTypeChange(itemType)}>
                {itemType}
              </ToggleButton>
            ))}
          </div>

          <button
            type="button"
            aria-pressed={!activeOnly}
            onClick={() => onActiveOnlyChange(!activeOnly)}
            className="inline-flex h-11 items-center gap-2 rounded-xl border border-[#1F242D] bg-[#0B0D10] px-3.5 text-xs font-semibold text-slate-300 transition hover:border-[#343B47] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
          >
            <SlidersHorizontal size={14} className="text-slate-500" aria-hidden="true" />
            <span>{activeOnly ? 'Active Only' : 'Show Returned'}</span>
            <span className={`relative h-[18px] w-8 rounded-full transition ${activeOnly ? 'bg-emerald-400/70' : 'bg-[#343B47]'}`} aria-hidden="true">
              <span className={`absolute top-[3px] size-3 rounded-full bg-white transition ${activeOnly ? 'left-[17px]' : 'left-[3px]'}`} />
            </span>
          </button>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-[#1F242D] pt-4">
        <span className="mr-1 text-[10px] font-bold uppercase tracking-[0.15em] text-slate-600">Campus Zone</span>
        {ZONES.map((itemZone) => (
          <ToggleButton
            key={itemZone}
            active={zone === itemZone}
            onClick={() => onZoneChange(itemZone)}
            className="rounded-full border border-transparent px-3 py-1.5"
          >
            {itemZone}
          </ToggleButton>
        ))}
      </div>
    </section>
  )
}
