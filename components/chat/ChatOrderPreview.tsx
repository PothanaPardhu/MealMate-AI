import type { ChatOrderPreview as ChatOrderPreviewData } from "../../lib/client/chat";

export function ChatOrderPreview({
  preview,
}: {
  preview: ChatOrderPreviewData;
}) {
  return (
    <section className="tg-card p-5" aria-label="Order preview">
      <p className="text-xs font-black uppercase tracking-[0.16em] text-[#c2410c]">
        Order preview
      </p>
      <h3 className="mt-2 text-lg font-extrabold text-[#1f1f1f]">
        {preview.restaurant.name}
      </h3>
      <div className="mt-4 space-y-3">
        {preview.items.map((item, index) => (
          <div
            key={`${item.dishId}-${index}`}
            className="flex items-start justify-between gap-4"
          >
            <p className="text-sm text-[#6b6b6b]">
              {item.quantity} × {item.name}
            </p>
            <p className="shrink-0 text-sm font-bold text-[#1f1f1f]">
              ₹{item.lineTotal}
            </p>
          </div>
        ))}
      </div>
      {preview.charges.length > 0 && (
        <div className="mt-4 space-y-2 border-t border-[#e7d8c9] pt-4">
          {preview.charges.map((charge) => (
            <div
              key={charge.label}
              className="flex justify-between gap-4 text-xs text-[#6b6b6b]"
            >
              <span>{charge.label}</span>
              <span className="font-bold text-[#1f1f1f]">₹{charge.amount}</span>
            </div>
          ))}
        </div>
      )}
      <div className="mt-4 flex items-end justify-between gap-4 border-t border-[#e7d8c9] pt-4">
        <span className="text-sm font-bold text-[#6b6b6b]">Total</span>
        <span className="text-xl font-extrabold text-[#c2410c]">
          ₹{preview.total}
        </span>
      </div>
      {preview.estimatedDelivery.available &&
        preview.estimatedDelivery.minutes !== null && (
          <p className="mt-3 text-xs font-bold text-[#2f7d4a]">
            Estimated delivery: {preview.estimatedDelivery.minutes} min
          </p>
        )}
    </section>
  );
}
