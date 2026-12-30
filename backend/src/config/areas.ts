export const CITY = "Uyo";

export const CAMPUS_AREAS: Record<"town" | "permanent", string[]> = {
  town: ["Ikpa Road", "Urua Ekpa", "Itu Road", "Udoette Street"],
  permanent: [
    "Nwaniba Road",
    "Ekpri Nsukara",
    "Use Offot",
    "Nsukara Offot",
    "Shelter Afrique",
  ],
};

export const AREA_NAMES = [
  ...CAMPUS_AREAS.town,
  ...CAMPUS_AREAS.permanent,
  "Ikot Ekpene Road",
  "Ewet Housing",
  "Osongama Estate",
  "Oron Road",
  "Abak Road",
  "Edet Akpan Avenue",
];