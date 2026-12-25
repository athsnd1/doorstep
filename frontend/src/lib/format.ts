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

export function timeAgo(value: string) {
  const days = Math.floor(
    (Date.now() - new Date(value).getTime()) / 86_400_000
  );
  if (days < 1) return "Today";
  if (days === 1) return "Yesterday";
  if (days < 7) return `${days}d ago`;
  if (days < 30) return `${Math.floor(days / 7)}w ago`;
  return formatDate(value);
}