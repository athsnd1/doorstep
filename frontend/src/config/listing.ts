import type { Amenity, PropertyType, Availability } from "../types/listings";

export const PROPERTY_TYPE_LABELS: Record<PropertyType, string> = {
  hostel: "Hostel",
  self_contain: "Self contain",
  one_bedroom: "1 bedroom",
  two_bedroom: "2 bedroom",
  three_bedroom: "3 bedroom",
  shared_room: "Shared room",
};

export const AMENITY_LABELS: Record<Amenity, string> = {
  wifi: "Wi-Fi",
  ac: "AC",
  water_supply: "Water supply",
  power_backup: "Power backup",
};

export const AVAILABILITY_LABELS: Record<Availability, string> = {
  available: "Available",
  rented: "Rented",
  sold: "Sold",
  unavailable: "Unavailable",
};

export const BROWSE_PAGE_SIZE = 12;

export const MAX_LISTING_PHOTOS = 8;
export const LISTING_PHOTO_MAX_SIZE = 5 * 1024 * 1024;
export const LISTING_PHOTO_TYPES = ["image/jpeg", "image/png", "image/webp"];