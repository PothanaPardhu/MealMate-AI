"use client";

import { useRef, useState } from "react";
import {
  approveHighValueOrder,
  approveOrdinaryOrder,
  parsePlacedOrder,
  placeApprovedOrder,
  requiresHighValueApproval,
  submitChatApproval,
  type DirectOrderPreview,
  type PlacedOrderConfirmation,
} from "../../lib/client/order-approval";
import { claimSuccessOnce } from "../../lib/client/success";

export interface ChatApprovalPreview {
  restaurant: { id: string; name: string };
  items: Array<{
    dish_id: string;
    name: string;
    quantity: number;
    unit_price: number;
    line_total: number;
  }>;
  subtotal: number;
  charges: Array<{ label: string; amount: number }>;
  total: number;
  estimated_delivery: {
    available: boolean;
    approximate: boolean;
    minutes: number | null;
    distance_km: number | null;
  };
  expires_at: string;
}

type ApprovalProps =
  | {
      mode: "direct";
      preview: DirectOrderPreview;
      deliveryAddress?: string | null;
      onPlaced: (order: PlacedOrderConfirmation) => void;
      onInvalidated: (message: string) => void;
    }
  | {
      mode: "chat";
      handle: string;
      preview: ChatApprovalPreview;
      requiresHighValueApproval: boolean;
      onPlaced: (order: PlacedOrderConfirmation) => void;
      onInvalidated: (message: string) => void;
    };

export function OrderApprovalPanel(props: ApprovalProps) {
  const [ordinaryApproved, setOrdinaryApproved] = useState(false);
  const [highValueApproved, setHighValueApproved] = useState(false);
  const [highValueHandle, setHighValueHandle] = useState<string | null>(null);
  const [busy, setBusy] = useState<"ordinary" | "high" | "place" | null>(null);
  const [error, setError] = useState("");
  const [placed, setPlaced] = useState(false);
  const requestInFlightRef = useRef(false);
  const placementInFlightRef = useRef(false);
  const reportedOrderIdsRef = useRef(new Set<string>());

  const total =
    props.mode === "direct" ? props.preview.total : props.preview.total;
  const needsHighValue =
    props.mode === "direct"
      ? requiresHighValueApproval(total)
      : props.requiresHighValueApproval || requiresHighValueApproval(total);

  function completePlacement(value: unknown): boolean {
    const order = parsePlacedOrder(
      value,
      props.preview.restaurant.name,
    );
    if (!order) {
      setError("The order response was incomplete. Refresh before continuing.");
      return false;
    }
    setPlaced(true);
    if (claimSuccessOnce(reportedOrderIdsRef.current, order.id)) {
      props.onPlaced(order);
    }
    return true;
  }

  async function approveDirectOrdinary() {
    if (
      props.mode !== "direct" ||
      busy ||
      placed ||
      requestInFlightRef.current
    ) return;
    requestInFlightRef.current = true;
    setBusy("ordinary");
    setError("");
    const result = await approveOrdinaryOrder(props.preview.confirmationId);
    setBusy(null);
    requestInFlightRef.current = false;
    if (!result.ok) {
      setError(result.error);
      if (
        /expired|invalid|stale|cart changed|preview/i.test(result.error)
      ) {
        props.onInvalidated(result.error);
      }
      return;
    }
    setOrdinaryApproved(true);
  }

  async function approveDirectHighValue() {
    if (
      props.mode !== "direct" ||
      !ordinaryApproved ||
      busy ||
      placed ||
      requestInFlightRef.current
    ) return;
    requestInFlightRef.current = true;
    setBusy("high");
    setError("");
    const result = await approveHighValueOrder(props.preview.confirmationId);
    setBusy(null);
    requestInFlightRef.current = false;
    if (!result.ok) {
      setError(result.error);
      if (
        /expired|invalid|stale|cart changed|preview/i.test(result.error)
      ) {
        props.onInvalidated(result.error);
      }
      return;
    }
    setHighValueApproved(true);
  }

  async function placeDirectOrder() {
    if (
      props.mode !== "direct" ||
      busy ||
      placed ||
      placementInFlightRef.current
    ) return;
    if (!ordinaryApproved) return;
    if (needsHighValue && !highValueApproved) return;
    placementInFlightRef.current = true;
    setBusy("place");
    setError("");
    const result = await placeApprovedOrder(props.preview.confirmationId);
    setBusy(null);
    if (!result.ok) {
      placementInFlightRef.current = false;
      setError(result.error);
      if (
        /expired|invalid|stale|cart changed|preview/i.test(result.error)
      ) {
        props.onInvalidated(result.error);
      }
      return;
    }
    if (!completePlacement(result.order)) {
      placementInFlightRef.current = false;
    }
  }

  async function approveChatOrdinary() {
    if (
      props.mode !== "chat" ||
      busy ||
      placed ||
      requestInFlightRef.current
    ) return;
    requestInFlightRef.current = true;
    setBusy("ordinary");
    setError("");
    const result = await submitChatApproval(props.handle);
    setBusy(null);
    requestInFlightRef.current = false;
    if (!result.ok) {
      setError(result.error);
      if (result.status === 401) {
        props.onInvalidated("Your session has expired. Sign in again.");
      } else if (
        /expired|invalid|stale|cart changed|preview/i.test(result.error)
      ) {
        props.onInvalidated(result.error);
      }
      return;
    }
    if (result.result.approvalRequired === "high_value") {
      if (!result.result.handle) {
        setError("The high-value approval could not be started.");
        return;
      }
      setOrdinaryApproved(true);
      setHighValueHandle(result.result.handle);
      return;
    }
    if (!result.result.order) {
      setError("The order response was incomplete.");
      return;
    }
    if (!completePlacement(result.result.order)) return;
    setOrdinaryApproved(true);
  }

  async function approveChatHighValue() {
    if (
      props.mode !== "chat" ||
      !ordinaryApproved ||
      !highValueHandle ||
      busy ||
      placed ||
      requestInFlightRef.current
    ) {
      return;
    }
    requestInFlightRef.current = true;
    setBusy("high");
    setError("");
    const result = await submitChatApproval(highValueHandle);
    setBusy(null);
    requestInFlightRef.current = false;
    if (!result.ok) {
      setError(result.error);
      if (result.status === 401) {
        props.onInvalidated("Your session has expired. Sign in again.");
      } else if (
        /expired|invalid|stale|cart changed|preview/i.test(result.error)
      ) {
        props.onInvalidated(result.error);
      }
      return;
    }
    if (!result.result.order) {
      setError("The order response was incomplete.");
      return;
    }
    if (!completePlacement(result.result.order)) return;
    setHighValueApproved(true);
  }

  const items =
    props.mode === "direct"
      ? props.preview.items
      : props.preview.items.map((item) => ({
          name: item.name,
          quantity: item.quantity,
          lineTotal: item.line_total,
          unitPrice: item.unit_price,
        }));
  const charges =
    props.preview.charges ?? [];

  return (
    <section
      className="tg-card mt-3 p-5"
      aria-label="Order approval"
    >
      <p className="text-xs font-black uppercase tracking-[0.16em] text-[#c2410c]">
        Order preview
      </p>
      <h3 className="mt-2 text-lg font-extrabold text-[#1f1f1f]">
        {props.preview.restaurant.name}
      </h3>
      <div className="mt-3 space-y-2">
        {items.map((item, index) => (
          <div
            key={`${item.name}-${index}`}
            className="flex items-start justify-between gap-3 text-sm"
          >
            <p className="text-[#6b6b6b]">
              {item.quantity} × {item.name}
            </p>
            <p className="shrink-0 font-bold text-[#1f1f1f]">
              ₹{item.lineTotal}
            </p>
          </div>
        ))}
      </div>

      {props.mode === "direct" &&
        props.deliveryAddress &&
        props.deliveryAddress.trim() && (
          <p className="mt-3 text-xs leading-5 text-[#6b6b6b]">
            Deliver to: {props.deliveryAddress}
          </p>
        )}

      {charges.map((charge) => (
        <div
          key={charge.label}
          className="mt-2 flex justify-between gap-3 text-xs text-[#6b6b6b]"
        >
          <span>{charge.label}</span>
          <span className="font-bold">₹{charge.amount}</span>
        </div>
      ))}
      <div className="mt-3 flex items-end justify-between gap-3 border-t border-[#e7d8c9] pt-3">
        <span className="text-sm font-bold text-[#6b6b6b]">Final total</span>
        <span className="text-xl font-extrabold text-[#c2410c]">₹{total}</span>
      </div>

      {props.mode === "chat" &&
        props.preview.estimated_delivery.available &&
        props.preview.estimated_delivery.minutes !== null && (
          <p className="mt-3 text-xs font-bold text-[#2f7d4a]">
            Estimated delivery: {props.preview.estimated_delivery.minutes} min
          </p>
        )}
      {props.mode === "direct" &&
        props.preview.estimatedDelivery.available &&
        props.preview.estimatedDelivery.minutes !== null && (
          <p className="mt-3 text-xs font-bold text-[#2f7d4a]">
            Estimated delivery: {props.preview.estimatedDelivery.minutes} min
          </p>
        )}

      {error && (
        <p
          role="alert"
          className="mt-3 rounded-2xl border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-800"
        >
          {error}
        </p>
      )}
      {placed ? (
        <div
          role="status"
          className="mt-4 rounded-2xl border border-[#c4ecfa] bg-[#f5f2ec] px-3 py-3 text-sm font-bold text-[#2f7d4a]"
        >
          Order placed successfully.
        </div>
      ) : (
        <div className="mt-4 space-y-3">
          <button
            type="button"
            onClick={
              props.mode === "direct"
                ? approveDirectOrdinary
                : approveChatOrdinary
            }
            disabled={
              busy !== null ||
              ordinaryApproved
            }
            className="tg-button-primary w-full px-4 text-sm"
          >
            {busy === "ordinary"
              ? "Approving..."
              : ordinaryApproved
                ? "Ordinary approval recorded"
                : "Approve order"}
          </button>

          {needsHighValue && ordinaryApproved && (
            <div className="rounded-[24px] border border-[#fcefa1] bg-[#fcefa1]/45 p-4">
              <p className="text-xs font-black uppercase tracking-[0.12em] text-[#c2410c]">
                Additional high-value approval
              </p>
              <p className="mt-2 text-xs leading-5 text-[#1f1f1f]">
                This exact server-calculated total is above ₹2,000:
                {" "}₹{total}
              </p>
              <button
                type="button"
                onClick={
                  props.mode === "direct"
                    ? approveDirectHighValue
                    : approveChatHighValue
                }
                disabled={busy !== null || highValueApproved}
                className="tg-button-secondary mt-3 w-full px-4 text-sm"
              >
                {busy === "high"
                  ? "Approving high value..."
                  : highValueApproved
                    ? "High-value approval recorded"
                    : "Approve high-value order"}
              </button>
            </div>
          )}

          {props.mode === "direct" &&
            ordinaryApproved &&
            (!needsHighValue || highValueApproved) && (
              <button
                type="button"
                onClick={placeDirectOrder}
                disabled={busy !== null}
                className="tg-button-primary w-full px-4 text-sm"
              >
                {busy === "place" ? "Placing order..." : "Place order"}
              </button>
            )}
        </div>
      )}
    </section>
  );
}
