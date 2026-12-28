export function OrderSummary({
  subtotal,
  charges,
  total,
}: {
  subtotal: number;
  charges: Array<{ label: string; amount: number }>;
  total: number;
}) {
  return (
    <dl className="space-y-3 text-sm">
      <div className="flex justify-between gap-4">
        <dt className="text-[#6b6b6b]">Subtotal</dt>
        <dd className="font-bold text-[#1f1f1f]">₹{subtotal}</dd>
      </div>
      {charges.map((charge) => (
        <div key={charge.label} className="flex justify-between gap-4">
          <dt className="text-[#6b6b6b]">{charge.label}</dt>
          <dd className="font-bold text-[#1f1f1f]">₹{charge.amount}</dd>
        </div>
      ))}
      <div className="flex justify-between gap-4 border-t border-[#e7d8c9] pt-4 text-base">
        <dt className="font-extrabold text-[#1f1f1f]">Total</dt>
        <dd className="font-extrabold text-[#c2410c]">₹{total}</dd>
      </div>
    </dl>
  );
}
