import type { UserRole } from "./profile";

export type PropertyType =
  | "hostel"
  | "self_contain"
  | "one_bedroom"
  | "two_bedroom"
  | "three_bedroom"
  | "shared_room";

export type Amenity = "wifi" | "ac" | "water_supply" | "power_backup";

export type ImageDraft = {
  id: string;
  file: File;
  previewUrl: string;
};

export type CreateListingInput = {
  title: string;
  type: PropertyType;
  price: string;
  bedrooms: string;
  bathrooms: string;
  address: string;
  neighbourhood: string;
  description: string;
  contactPhone: string;
  amenities: Amenity[];
  images: ImageDraft[];
};

export type CreateListingResponse = {
  id: string;
  verificationStatus: "not_required" | "pending" | "approved" | "rejected";
};

export type PendingListingImage = {
  id: string;
  propertyId: string;
  imageUrl: string;
  isPrimary: boolean;
  sortOrder: number;
};

export type PendingListing = {
  id: string;
  title: string;
  description: string | null;
  type: PropertyType;
  price: string; // comes from the database as a string, e.g. "350000.00"
  bedrooms: number | null;
  bathrooms: number | null;
  address: string;
  city: string;
  neighbourhood: string | null;
  contactPhone: string;
  amenities: string[];
  createdAt: string;
  owner: {
    id: string;
    firstName: string | null;
    lastName: string | null;
    email: string | null;
    phone: string | null;
    role: UserRole | null;
  };
  images: PendingListingImage[];
};

export type ReviewListingInput = {
  listingId: string;
  decision: "approved" | "rejected";
  rejectionReason?: string;
};

export type ApprovalStatus =
  | "not_required"
  | "pending"
  | "approved"
  | "rejected";

export type MyListing = {
  id: string;
  title: string;
  type: PropertyType;
  price: string;
  neighbourhood: string | null;
  city: string;
  verificationStatus: ApprovalStatus;
  rejectionReason: string | null;
  reviewedAt: string | null;
  createdAt: string;
  coverImageUrl: string | null;
  availability: Availability;
  averageRating: number | null;
  reviewCount: number;
};

export type Availability = "available" | "rented" | "sold" | "unavailable";

export type ListingChanges = Partial<{
  title: string;
  description: string | null;
  type: PropertyType;
  price: string | number;
  bedrooms: number | null;
  bathrooms: number | null;
  address: string;
  city: string;
  neighbourhood: string;
  contactPhone: string;
  amenities: Amenity[];
  availability: Availability;
}>;

export type UpdateListingInput = {
  listingId: string;
  changes: ListingChanges;
};

export type ListingDetail = {
  id: string;
  title: string;
  description: string | null;
  type: PropertyType;
  purpose: "rent" | "sale";
  price: string; // a string from the database, e.g. "350000.00"
  bedrooms: number | null;
  bathrooms: number | null;
  address: string;
  city: string;
  neighbourhood: string | null;
  contactPhone: string;
  amenities: string[];
  availability: Availability;
  verificationStatus: ApprovalStatus;
  rejectionReason: string | null; // only filled in for the owner
  createdAt: string;
  isOwner: boolean;
  owner: {
    firstName: string | null;
    lastName: string | null;
    role: UserRole | null;
  };
  images: {
    id: string;
    imageUrl: string;
    isPrimary: boolean;
    sortOrder: number;
  }[];
  isSaved: boolean;
  averageRating: number | null;
  reviewCount: number;
};

export type BrowseListing = {
  id: string;
  title: string;
  type: PropertyType;
  price: string;
  neighbourhood: string | null;
  city: string;
  verificationStatus: ApprovalStatus;
  coverImageUrl: string | null;
  availability: Availability;
  isSaved: boolean;
  bedrooms: number | null;
  bathrooms: number | null;
  createdAt: string;
  averageRating: number | null;
  reviewCount: number;
};

export type BrowseResponse = {
  items: BrowseListing[];
  total: number;
  page: number;
  pageSize: number;
};

export type BrowseFilters = {
  q: string;
  type: PropertyType | "";
  minPrice: string;
  maxPrice: string;
  amenities: Amenity[];
  page: number;
  campus: "" | "town" | "permanent";
};

export type AdminListing = {
  id: string;
  title: string;
  type: string;
  price: string;
  neighbourhood: string | null;
  city: string;
  verificationStatus: "pending" | "approved" | "rejected";
  availability: string;
  createdAt: string;
  ownerFirstName: string | null;
  ownerLastName: string | null;
  coverImageUrl: string | null;
};