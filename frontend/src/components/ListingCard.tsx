import type { Listing } from '../data/listings'


function ListingCard({ listing, onClick, saved, onToggleSave }: { listing: Listing; onClick: () => void; saved: boolean; onToggleSave: () => void }) {
  return (
    <article
      onClick={onClick}
      className="cursor-pointer overflow-hidden rounded-lg border-2 border-black bg-white shadow-[3px_3px_0_#000] transition hover:-translate-y-1"
    >
      <div className="relative h-48 bg-gray-200">
        {listing.verified && (
          <span className="absolute bottom-3 left-3 rounded-full bg-red-600 px-3 py-1 text-sm font-bold text-white">
            ✓ Verified
          </span>
        )}

        <button
          onClick={(e) => {
            e.stopPropagation()
            onToggleSave()
          }}
          className="absolute right-3 top-3 h-9 w-9 rounded-full border border-black bg-white text-xl text-red-600"
        >
          {saved ? '♥' : '♡'}
        </button>
      </div>

      <div className="p-4">
        <h3 className="text-lg font-bold">{listing.title}</h3>
        <p className="text-sm">{listing.location}</p>
        <p className="mt-2 text-xl font-bold text-red-600">
          ₦{listing.price.toLocaleString()}
          <span className="text-sm"> /year</span>
        </p>
      </div>
    </article>
  )
}

export default ListingCard
