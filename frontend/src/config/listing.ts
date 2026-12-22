import type { Amenity, PropertyType } from "../types/listings";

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