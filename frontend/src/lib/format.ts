export function formatNaira(value: string | number) {
  return `₦${Number(value).toLocaleString("en-NG", {
    maximumFractionDigits: 0,
  })}`;
}

export function formatDate(value: string) {
  return new Date(value).toLocaleDateString("en-NG", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}