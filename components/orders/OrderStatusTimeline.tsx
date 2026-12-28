import {
  statusLabel,
  type OrderStatus,
  type OrderStatusEvent,
} from "../../lib/client/orders";

const progressStatuses: OrderStatus[] = [
  "PLACED",
  "ACCEPTED",
  "PREPARING",
  "OUT_FOR_DELIVERY",
  "DELIVERED",
];

export function OrderStatusTimeline({
  status,
  statusHistory,
}: {
  status: OrderStatus;
  statusHistory: OrderStatusEvent[];
}) {
  if (status === "CANCELLED") {
    const latestCancel = statusHistory.find(
      (event) => event.toStatus === "CANCELLED",
    );
    return (
      <ol className="space-y-3" aria-label="Order status timeline">
        <li className="flex gap-3">
          <span className="mt-1 h-3 w-3 shrink-0 rounded-full bg-[#6b6b6b]" />
          <div>
            <p className="text-sm font-black text-[#1f1f1f]">Cancelled</p>
            {latestCancel && (
              <time className="mt-1 block break-words text-xs text-[#6b6b6b]" dateTime={latestCancel.createdAt}>
                {new Date(latestCancel.createdAt).toLocaleString()}
              </time>
            )}
          </div>
        </li>
      </ol>
    );
  }

  const completedStatuses = new Set(
    statusHistory.map((event) => event.toStatus),
  );
  const currentIndex = progressStatuses.indexOf(status);
  const progress =
    currentIndex < 0
      ? 0
      : (currentIndex / (progressStatuses.length - 1)) * 100;
  return (
    <ol className="relative space-y-3" aria-label="Order status timeline">
      <span
        aria-hidden="true"
        className="absolute bottom-4 left-[5px] top-4 w-0.5 bg-[#e7d8c9]"
      />
      <span
        aria-hidden="true"
        className="absolute left-[5px] top-4 w-0.5 bg-[#ea580c] transition-[height] duration-700"
        style={{
          height:
            progress === 0
              ? "0"
              : `calc(${progress}% - 2rem)`,
        }}
      />
      {progressStatuses.map((timelineStatus) => {
        const event = statusHistory.find(
          (item) => item.toStatus === timelineStatus,
        );
        const completed = completedStatuses.has(timelineStatus);
        const current = !completed && status === timelineStatus;
        return (
          <li key={timelineStatus} className="flex gap-3">
            <span
              className={`mt-1 h-3 w-3 shrink-0 rounded-full ${
                completed
                  ? "bg-[#2f7d4a]"
                  : current
                    ? "bg-[#ff9f1c]"
                    : "border-2 border-[#e7d8c9] bg-white"
              } ${current ? "tg-status-current" : ""}`}
            />
            <div>
              <p
                className={`text-sm ${
                  completed || current
                    ? "font-black text-[#1f1f1f]"
                    : "text-[#6b6b6b]"
                }`}
              >
                {statusLabel(timelineStatus)}
              </p>
              {event && (
                <time
                  className="mt-1 block text-xs text-[#6b6b6b]"
                  dateTime={event.createdAt}
                >
                  {new Date(event.createdAt).toLocaleString()}
                </time>
              )}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
