export const CAMPUS_LABELS = {
  town: "Town / Annex",
  permanent: "Permanent Site",
} as const;

export type Campus = keyof typeof CAMPUS_LABELS;

export const AREAS: { name: string; campus: Campus | null }[] = [
  // Near Town / Annex
  { name: "Ikpa Road", campus: "town" },
  { name: "Urua Ekpa", campus: "town" },
  { name: "Itu Road", campus: "town" },
  { name: "Udoette Street", campus: "town" },
  // Near Permanent Site
  { name: "Nwaniba Road", campus: "permanent" },
  { name: "Ekpri Nsukara", campus: "permanent" },
  { name: "Use Offot", campus: "permanent" },
  { name: "Nsukara Offot", campus: "permanent" },
  { name: "Shelter Afrique", campus: "permanent" },
  // Wider Uyo
  { name: "Ikot Ekpene Road", campus: null },
  { name: "Ewet Housing", campus: null },
  { name: "Osongama Estate", campus: null },
  { name: "Oron Road", campus: null },
  { name: "Abak Road", campus: null },
  { name: "Edet Akpan Avenue", campus: null },
];

export function getCampusLabel(area: string | null) {
  const campus = AREAS.find((a) => a.name === area)?.campus;
  return campus ? CAMPUS_LABELS[campus] : null;
}

export const AREA_OPTIONS = AREAS.map(({ name, campus }) => ({
  value: name,
  label: campus ? `${name} (${CAMPUS_LABELS[campus]})` : name,
}));