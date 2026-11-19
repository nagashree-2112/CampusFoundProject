import { ArrowUpRight, CircleDot, PackageCheck, Plus } from 'lucide-react'

function Telemetry({ icon: Icon, label, value, tone }) {
  return (
    <div className="flex items-center gap-3 rounded-xl border border-[#1F242D] bg-[#14171D] px-3.5 py-2.5">
      <span className={`grid size-8 place-items-center rounded-lg ${tone}`}>
        <Icon size={16} strokeWidth={1.8} aria-hidden="true" />
      </span>
      <span className="flex flex-col">
        <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-500">{label}</span>
        <span className="flex items-center gap-1.5 text-sm font-semibold text-slate-100">
          {value}
          <span className="text-[9px] font-bold uppercase tracking-wider text-slate-500">
            {label === 'Active Items' ? 'Open' : 'Resolved'}
          </span>
        </span>
      </span>
    </div>
  )
}

export default function Navbar({ activeItems = 0, resolvedItems = 0, onReportClick = () => {} }) {
  return (
    <header className="sticky top-0 z-30 border-b border-[#1F242D] bg-[#0B0D10]/95 backdrop-blur-xl">
      <nav className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-3.5 sm:px-6 lg:px-8" aria-label="Main navigation">
        <a href="#top" className="group flex items-center gap-3 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400">
          <span className="grid size-10 place-items-center rounded-xl border border-emerald-400/20 bg-emerald-400/10 text-emerald-300">
            <CircleDot size={20} strokeWidth={2} aria-hidden="true" />
          </span>
          <span className="text-sm font-bold tracking-tight text-white sm:text-base">
            CampusFound <span className="text-slate-600">•</span> <span className="text-slate-300">AIET</span>
          </span>
        </a>

        <div className="order-3 flex w-full items-center gap-2 sm:order-none sm:w-auto">
          <Telemetry icon={CircleDot} label="Active Items" value={activeItems} tone="bg-amber-400/10 text-amber-300" />
          <Telemetry icon={PackageCheck} label="Items Recovered" value={resolvedItems} tone="bg-emerald-400/10 text-emerald-300" />
        </div>

        <button
          type="button"
          onClick={onReportClick}
          className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-emerald-400 px-4 py-2.5 text-sm font-bold text-[#07110C] shadow-[0_0_24px_rgba(52,211,153,0.12)] transition hover:bg-emerald-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-200 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0B0D10]"
        >
          <Plus size={17} strokeWidth={2.5} aria-hidden="true" />
          <span>Report Item</span>
          <ArrowUpRight size={14} className="opacity-70" aria-hidden="true" />
        </button>
      </nav>
    </header>
  )
}
