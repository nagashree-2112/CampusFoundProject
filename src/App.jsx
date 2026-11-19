import { useEffect, useMemo, useState } from 'react'
import { AlertCircle, PackageSearch } from 'lucide-react'
import ClaimModal from './components/ClaimModal'
import DeleteConfirmModal from './components/DeleteConfirmModal'
import FilterBar from './components/FilterBar'
import ItemCard from './components/ItemCard'
import Navbar from './components/Navbar'
import PostItemModal from './components/PostItemModal'
import { supabase } from './lib/supabaseClient'
import { fetchItems } from './services/itemService'

const PUBLIC_ITEM_FIELDS = [
  'id', 'created_at', 'type', 'title', 'category', 'location_zone', 'description',
  'image_url', 'verification_question', 'finder_name', 'finder_usn', 'status',
]

function toPublicItem(row) {
  return Object.fromEntries(PUBLIC_ITEM_FIELDS.map((field) => [field, row[field]]))
}

export default function App() {
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [query, setQuery] = useState('')
  const [type, setType] = useState('ALL')
  const [activeOnly, setActiveOnly] = useState(true)
  const [zone, setZone] = useState('All Zones')
  const [postOpen, setPostOpen] = useState(false)
  const [claimItem, setClaimItem] = useState(null)
  const [selectedDeleteItem, setSelectedDeleteItem] = useState(null)
  const [sharedItemId] = useState(() => new URLSearchParams(window.location.search).get('item'))

  useEffect(() => {
    let isMounted = true

    fetchItems()
      .then((data) => {
        if (isMounted) {
          setItems(data || [])
          setLoadError('')
        }
      })
      .catch((error) => {
        if (isMounted) setLoadError(error.message || 'Unable to load campus items.')
      })
      .finally(() => {
        if (isMounted) setLoading(false)
      })

    const channel = supabase
      .channel('public-items-feed')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'items' }, ({ new: newItem }) => {
        const publicItem = toPublicItem(newItem)
        setItems((current) => [publicItem, ...current.filter((item) => item.id !== publicItem.id)])
      })
      .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'items' }, ({ new: updatedItem }) => {
        const publicItem = toPublicItem(updatedItem)
        setItems((current) => current.map((item) => item.id === publicItem.id ? { ...item, ...publicItem } : item))
      })
      .on('postgres_changes', { event: 'DELETE', schema: 'public', table: 'items' }, ({ old: deletedItem }) => {
        setItems((current) => current.filter((item) => item.id !== deletedItem.id))
      })
      .subscribe()

    return () => {
      isMounted = false
      supabase.removeChannel(channel)
    }
  }, [])

  useEffect(() => {
    if (!sharedItemId || claimItem) return
    const match = items.find((item) => String(item.id) === sharedItemId)
    if (match) setClaimItem(match)
  }, [items, sharedItemId, claimItem])

  const filteredItems = useMemo(() => {
    const normalizedQuery = query.trim().toLocaleLowerCase()

    return items.filter((item) => {
      if (type !== 'ALL' && item.type !== type) return false
      if (activeOnly && item.status !== 'OPEN') return false
      if (zone !== 'All Zones' && item.location_zone !== zone) return false
      if (!normalizedQuery) return true

      return [item.title, item.description, item.location_zone]
        .some((value) => value?.toLocaleLowerCase().includes(normalizedQuery))
    })
  }, [items, query, type, activeOnly, zone])

  const activeCount = items.filter((item) => item.status === 'OPEN').length
  const resolvedCount = items.filter((item) => item.status === 'RESOLVED').length

  function closeClaim() {
    setClaimItem(null)
    const url = new URL(window.location.href)
    if (url.searchParams.has('item')) {
      url.searchParams.delete('item')
      window.history.replaceState({}, '', `${url.pathname}${url.search}${url.hash}`)
    }
  }

  function handleItemCreated(createdItem) {
    setItems((current) => [createdItem, ...current.filter((item) => item.id !== createdItem.id)])
  }

  function handleItemResolved(itemId) {
    setItems((current) => current.map((item) => item.id === itemId ? { ...item, status: 'RESOLVED' } : item))
  }

  function handleItemDeleted(itemId) {
    setItems((current) => current.filter((item) => item.id !== itemId))
  }

  return (
    <div id="top" className="min-h-screen bg-[#0B0D10] text-slate-100">
      <Navbar activeItems={activeCount} resolvedItems={resolvedCount} onReportClick={() => setPostOpen(true)} />

      <main className="mx-auto max-w-7xl px-4 pb-16 pt-8 sm:px-6 sm:pt-10 lg:px-8">
        <section className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-emerald-400">AIET campus network</p>
            <h1 className="mt-2 text-3xl font-bold tracking-tight text-white sm:text-4xl">Lost &amp; Found</h1>
            <p className="mt-2 max-w-xl text-sm leading-6 text-slate-500">A shared space to reconnect campus belongings with the people who are looking for them.</p>
          </div>
          <p className="text-xs font-medium text-slate-600">{activeCount} open <span className="px-1 text-slate-700">/</span> {resolvedCount} returned</p>
        </section>

        <FilterBar
          query={query}
          onQueryChange={setQuery}
          type={type}
          onTypeChange={setType}
          activeOnly={activeOnly}
          onActiveOnlyChange={setActiveOnly}
          zone={zone}
          onZoneChange={setZone}
        />

        {loadError && (
          <div role="alert" className="mt-6 flex items-start gap-3 rounded-xl border border-rose-400/20 bg-rose-400/[0.06] p-4 text-sm text-rose-200">
            <AlertCircle size={18} className="mt-0.5 shrink-0 text-rose-300" aria-hidden="true" />
            <div><p className="font-semibold">Could not load items</p><p className="mt-1 text-rose-200/70">{loadError}</p></div>
          </div>
        )}

        {loading ? (
          <div className="grid min-h-64 place-items-center text-sm text-slate-500" role="status">Loading campus items…</div>
        ) : filteredItems.length ? (
          <section aria-label="Campus items" className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {filteredItems.map((item) => <ItemCard key={item.id} item={item} onClaim={setClaimItem} onSelectDelete={setSelectedDeleteItem} />)}
          </section>
        ) : (
          <div className="mt-6 grid min-h-64 place-items-center rounded-2xl border border-dashed border-[#1F242D] bg-[#14171D]/50 px-6 text-center">
            <div className="flex flex-col items-center">
              <span className="grid size-12 place-items-center rounded-2xl bg-[#1D222A] text-slate-500"><PackageSearch size={23} aria-hidden="true" /></span>
              <h2 className="mt-4 text-sm font-semibold text-slate-200">No matching items</h2>
              <p className="mt-1 max-w-sm text-xs leading-5 text-slate-500">Try adjusting your filters, or report an item to help someone on campus.</p>
            </div>
          </div>
        )}
      </main>

      <PostItemModal open={postOpen} onClose={() => setPostOpen(false)} onCreated={handleItemCreated} />
      <ClaimModal item={claimItem} open={Boolean(claimItem)} onClose={closeClaim} onResolved={handleItemResolved} />
      <DeleteConfirmModal item={selectedDeleteItem} onClose={() => setSelectedDeleteItem(null)} onDeleted={handleItemDeleted} />
    </div>
  )
}
