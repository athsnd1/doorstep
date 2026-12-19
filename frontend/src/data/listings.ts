export type Listing = {
  id: number
  title: string
  location: string
  price: number
  category?: '1 Bedroom' | '2 Bedroom' | '3+ Bedroom'
  description?: string
  amenities?: string[]
  images?: string[]
  verified?: boolean
}

export const listings: Listing[] = [
  { id: 1, title: 'Students Hostel Block A', location: 'UNIUYO Campus, Uyo', price: 350000, verified: true },
  { id: 2, title: '2 Bedroom Apartment', location: 'Mbak Town, Uyo', price: 800000, verified: true, category: '2 Bedroom' },
  { id: 3, title: 'Self Contain', location: 'Uyo, Akwa Ibom', price: 500000 },
  { id: 4, title: '1 Bedroom Flat', location: 'Ewet Housing, Uyo', price: 450000, category: '1 Bedroom' },
  { id: 5, title: '3 Bedroom Apartment', location: 'Mbak Town, Uyo', price: 1200000, category: '3+ Bedroom' },
  { id: 6, title: 'Students Hostel Block B', location: 'UNIUYO Campus, Uyo', price: 400000 },
]

listings[0].description = 'A hostel block on campus.'
listings[0].amenities = ['Water Supply', 'Wi-Fi']
