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
  city: string;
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