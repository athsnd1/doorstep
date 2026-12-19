import { useState } from 'react'
import ListingCard from '../../components/ListingCard'
import { listings } from '../../data/listings'
import HouseDetails from '../../components/HouseDetails'
import { useSearchParams } from 'react-router'



export default function StudentListingsPage() {
  const [search, setSearch] = useState('')
  const categories = ['All', '1 Bedroom', '2 Bedroom', '3+ Bedroom']
  const [selected, setSelected] = useState('All')
  const [searchParams, setSearchParams] = useSearchParams()
  const openId = Number(searchParams.get('house'))
  const openHouse = listings.find((listing) => listing.id === openId) ?? null

      const [savedIds, setSavedIds] = useState<number[]>([])
      const [showSaved, setShowSaved] = useState(false)

      const toggleSave = (id: number) =>
    setSavedIds(savedIds.includes(id) ? savedIds.filter((x) => x !== id) : [...savedIds, id])
      const clearFilters = () => {
        setSelected('All')
        setSearch('')
        setShowSaved(false)
      }
  const shown = listings.filter((listing) => {
    const inCategory = selected === 'All' || listing.category === selected
    const text = `${listing.title} ${listing.location}`.toLowerCase()
    return inCategory && text.includes(search.trim().toLowerCase()) && (!showSaved || savedIds.includes(listing.id))
  })
  return (
    <section className="min-h-screen bg-[#faf2e8] p-6">
      <input
        type="text"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        placeholder="Search for properties (e.g. hostel, 2 bedroom...)"
       className="mb-6 w-full max-w-2xl rounded-lg border-2 border-black bg-white px-4 py-3 shadow-[3px_3px_0_#000]"
      />
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold md:text-5xl">Listings</h1>
          <p className="mt-1 text-lg">Find your perfect home at the University of Uyo</p>
        </div>
        <button
          onClick={() => setShowSaved(!showSaved)}
          className="flex items-center gap-2 rounded-lg border-2 border-black bg-white px-4 py-2 font-bold shadow-[3px_3px_0_#000] transition hover:-translate-y-0.5"
        >
          <svg
            viewBox="0 0 24 24"
            className="h-5 w-5"
            fill={showSaved ? 'currentColor' : 'none'}
            stroke="currentColor"
            strokeWidth="2"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M6 3h12a1 1 0 0 1 1 1v17l-7-4-7 4V4a1 1 0 0 1 1-1z" />
          </svg>
          {showSaved ? 'Show all listings' : 'Saved Listings'}
        </button>
      </div>
{/*
      <button onClick={() => setShowSaved(!showSaved)} className="mt-3 rounded-lg border-2 border-black bg-white px-4 py-2 font-bold shadow-[3px_3px_0_#000] transition hover:-translate-y-0.5">
        {showSaved ? 'Show all listings' : 'Saved Listings'}
      </button>*/}

      <div className="mt-4 flex flex-wrap gap-3">
        {categories.map((category) => (
          <button
            key={category}
            onClick={() => setSelected(category)}
            className={`rounded-lg border-2 border-black px-5 py-2 font-medium transition ${
              selected === category
                ? 'bg-red-600 text-white shadow-[3px_3px_0_#000]'
                : 'bg-white hover:bg-red-50'
            }`}
          >
            {category}
          </button>
        ))}
      </div>
      {openHouse && <HouseDetails house={openHouse} onClose={() => setSearchParams({})} />}

      {shown.length === 0 && (
        <div className="mt-6">
          <p className="font-bold">No houses match your search.</p>
          <button
            onClick={clearFilters}
            className="mt-3 rounded-lg border-2 border-black bg-red-600 px-5 py-2 font-bold text-white shadow-[3px_3px_0_#000]"
          >
            Clear filters
          </button>
        </div>
      )}

      <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {shown.map((listing) => (
          <ListingCard
            key={listing.id}
            listing={listing}
            onClick={() => setSearchParams({ house: String(listing.id) })}
            saved={savedIds.includes(listing.id)} onToggleSave={() => toggleSave(listing.id)} />
        ))}
      </div>
      <p className="mt-6">
        Showing {shown.length} of {listings.length} listings
      </p>
    </section>
  )
}
