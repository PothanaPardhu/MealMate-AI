export function RestaurantAvailabilityBadge({
  openNow,
}: {
  openNow: boolean | null | undefined;
}) {
  const label =
    openNow === true
      ? "Open"
      : openNow === false
        ? "Closed"
        : "Status unavailable";
  const colorClass =
    openNow === true
      ? "bg-[#dcefc0] text-[#2f7d4a]"
      : openNow === false
        ? "bg-[#fbc4da] text-[#1f1f1f]"
        : "bg-[#f5f2ec] text-[#6b6b6b]";

  return (
    <span
      className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-bold ${colorClass}`}
    >
      {label}
    </span>
  );
}
