"use client";

import { useEffect, useRef } from "react";

export function CancelOrderDialog({
  open,
  orderNumber,
  busy,
  onConfirm,
  onClose,
}: {
  open: boolean;
  orderNumber: string;
  busy: boolean;
  onConfirm: () => void;
  onClose: () => void;
}) {
  const keepButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const previousFocus =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;
    keepButtonRef.current?.focus();
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !busy) onClose();
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      previousFocus?.focus();
    };
  }, [open, busy, onClose]);

  if (!open) return null;
  return (
    <div
      className="fixed inset-0 z-50 grid place-items-center overflow-y-auto bg-[#262626]/45 px-4 py-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="cancel-order-title"
    >
      <div className="tg-card w-full max-w-md p-6">
        <p className="text-xs font-black uppercase tracking-[0.14em] text-[#c2410c]">
          Cancel order
        </p>
        <h2
          id="cancel-order-title"
          className="mt-3 text-xl font-extrabold text-[#1f1f1f]"
        >
          Cancel {orderNumber}?
        </h2>
        <p className="mt-3 text-sm leading-6 text-[#6b6b6b]">
          This action cannot be undone. Cancellation is available only while
          the order is placed or accepted.
        </p>
        <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <button
            ref={keepButtonRef}
            type="button"
            onClick={onClose}
            disabled={busy}
            className="tg-button-secondary px-4 text-sm"
          >
            Keep order
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={busy}
            className="tg-button-primary px-4 text-sm"
          >
            {busy ? "Cancelling..." : "Cancel order"}
          </button>
        </div>
      </div>
    </div>
  );
}
