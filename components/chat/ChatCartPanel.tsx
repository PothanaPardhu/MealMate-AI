import type { ChatCartView } from "../../lib/client/chat";

export function ChatCartPanel({ cart }: { cart: ChatCartView }) {
  return (
    <section className="tg-card p-5" aria-label="Cart response">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs font-black uppercase tracking-[0.16em] text-[#c2410c]">
            Your cart
          </p>
          <h3 className="mt-2 text-lg font-extrabold text-[#1f1f1f]">
            {cart.restaurant?.name ?? "Current cart"}
          </h3>
        </div>
        <p className="text-lg font-extrabold text-[#c2410c]">
          ₹{cart.total}
        </p>
      </div>
      <div className="mt-4 space-y-3">
        {cart.items.map((item, index) => (
          <div
            key={`${item.dishId ?? item.name}-${index}`}
            className="flex items-start justify-between gap-4 border-b border-[#e7d8c9] pb-3 last:border-0 last:pb-0"
          >
            <div>
              <p className="text-sm font-bold text-[#1f1f1f]">
                {item.quantity} × {item.name}
              </p>
              <p className="mt-1 text-xs text-[#6b6b6b]">
                ₹{item.unitPrice} each
              </p>
            </div>
            <p className="shrink-0 text-sm font-extrabold text-[#1f1f1f]">
              ₹{item.lineTotal}
            </p>
          </div>
        ))}
      </div>
      <div className="mt-4 flex justify-between gap-4 border-t border-[#e7d8c9] pt-4">
        <span className="text-sm font-bold text-[#6b6b6b]">Subtotal</span>
        <span className="font-extrabold text-[#1f1f1f]">₹{cart.subtotal}</span>
      </div>
    </section>
  );
}
