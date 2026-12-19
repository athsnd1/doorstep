import type { Listing } from '../data/listings'
import { useEffect } from 'react'
import toast from 'react-hot-toast'

function HouseDetails({ house, onClose }: { house: Listing; onClose: () => void }) {
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }

    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [onClose])
  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="max-h-[90vh] w-full max-w-md overflow-y-auto rounded-lg border-2 border-black bg-white p-4 shadow-[5px_5px_0_#000]">

        <div className="h-56 rounded-lg bg-gray-200"></div>
        <h2 className="mt-4 text-2xl font-bold">{house.title}</h2>
        {house.verified && (
          <p className="mt-1 text-sm font-bold text-red-600">✓ Verified listing</p>
        )}
        <p>{house.location}</p>
        <p className="text-xl font-bold text-red-600">₦{house.price.toLocaleString()} /year</p>
          <p className="mt-3">{house.description ?? 'No description yet.'}</p>

          <ul className="mt-2 list-inside list-disc">
            {house.amenities?.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
          <div className="mt-4 flex gap-3">
            <button
              onClick={() => toast('Messaging is coming soon')}
              className="rounded-lg border-2 border-black bg-red-600 px-5 py-2 font-bold text-white shadow-[3px_3px_0_#000]"
            >
              Message
            </button>

            <button
              onClick={onClose}
              className="rounded-lg border-2 border-black bg-white px-5 py-2 font-bold shadow-[3px_3px_0_#000]"
            >
              Close
            </button>
          </div>
      </div>
    </div>
  )
}

export default HouseDetails
