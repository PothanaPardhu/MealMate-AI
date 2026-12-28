"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { AppShell } from "../../../components/app/AppShell";
import { CartLineItem } from "../../../components/cart/CartLineItem";
import { OrderSummary } from "../../../components/cart/OrderSummary";
import { OrderApprovalPanel } from "../../../components/orders/OrderApprovalPanel";
import { OrderSuccessConfirmation } from "../../../components/success/OrderSuccessConfirmation";
import { useSession } from "../../../components/auth/SessionProvider";
import {
  clearCart,
  fetchCart,
  previewOrder,
  removeCartItem,
  updateCartItem,
  type CartView,
  type OrderPreviewView,
} from "../../../lib/client/commerce";
import type { PlacedOrderConfirmation } from "../../../lib/client/order-approval";

export default function CartPage() {
  const { profile } = useSession();
  const [cart, setCart] = useState<CartView | null>(null);
  const [preview, setPreview] = useState<OrderPreviewView | null>(null);
  const [placedOrder, setPlacedOrder] =
    useState<PlacedOrderConfirmation | null>(null);
  const [loading, setLoading] = useState(true);
  const [busyItemId, setBusyItemId] = useState<string | null>(null);
  const [clearing, setClearing] = useState(false);
  const [previewing, setPreviewing] = useState(false);
  const [error, setError] = useState("");
  const [feedback, setFeedback] = useState("");

  useEffect(() => {
    let active = true;
    void fetchCart().then((result) => {
      if (!active) return;
      if (result.ok) {
        setCart(result.cart);
      } else {
        setError(result.error);
      }
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, []);

  const itemCount = useMemo(
    () =>
      cart?.items.reduce((total, item) => total + item.quantity, 0) ?? 0,
    [cart],
  );

  async function refreshCart() {
    setError("");
    setFeedback("");
    const result = await fetchCart();
    if (result.ok) {
      setCart(result.cart);
      setPreview(null);
    } else {
      setError(result.error);
    }
  }

  async function changeQuantity(itemId: string, nextQuantity: number) {
    if (busyItemId) return;
    setBusyItemId(itemId);
    setError("");
    setFeedback("");
    const result =
      nextQuantity < 1
        ? await removeCartItem(itemId)
        : await updateCartItem(itemId, nextQuantity);
    setBusyItemId(null);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    setCart(result.cart);
    setPreview(null);
    setFeedback(nextQuantity < 1 ? "Item removed." : "Quantity updated.");
  }

  async function removeItem(itemId: string) {
    if (busyItemId) return;
    setBusyItemId(itemId);
    setError("");
    setFeedback("");
    const result = await removeCartItem(itemId);
    setBusyItemId(null);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    setCart(result.cart);
    setPreview(null);
    setFeedback("Item removed.");
  }

  async function handleClearCart() {
    setClearing(true);
    setError("");
    setFeedback("");
    const result = await clearCart();
    setClearing(false);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    setCart(result.cart);
    setPreview(null);
    setFeedback("Cart cleared.");
  }

  async function handlePreview() {
    setPreviewing(true);
    setError("");
    setFeedback("");
    setPlacedOrder(null);
    const result = await previewOrder();
    setPreviewing(false);
    if (!result.ok) {
      setPreview(null);
      setError(result.error);
      return;
    }
    setPreview(result.preview);
  }

  const missingAddress =
    !profile?.address || profile.address.trim().length === 0;

  return (
    <AppShell title="Cart">
      <div className="mx-auto max-w-[1280px] px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#c2410c]">
              Your order
            </p>
            <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-[#1f1f1f]">
              Cart
            </h1>
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={refreshCart}
              disabled={loading}
              className="tg-button-secondary px-4 text-sm disabled:cursor-not-allowed"
            >
              Refresh
            </button>
            {cart && cart.items.length > 0 && (
              <button
                type="button"
                onClick={handleClearCart}
                disabled={clearing || busyItemId !== null}
                className="min-h-11 rounded-full border border-red-200 bg-white px-4 text-sm font-bold text-red-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {clearing ? "Clearing..." : "Clear cart"}
              </button>
            )}
          </div>
        </div>

        {error && (
          <div
            role="alert"
            className="mt-5 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
          >
            {error}
          </div>
        )}
        {feedback && (
          <div
            role="status"
            className="mt-5 rounded-2xl border border-[#c4ecfa] bg-[#f5f2ec] px-4 py-3 text-sm text-[#2f7d4a]"
          >
            {feedback}
          </div>
        )}

        {loading ? (
          <div className="mt-6 grid gap-4 lg:grid-cols-[1fr_340px]">
            <div className="space-y-4">
              {Array.from({ length: 3 }).map((_, index) => (
                <div
                  key={index}
                  className="tg-skeleton h-36 rounded-[24px]"
                />
              ))}
            </div>
            <div className="tg-skeleton h-64 rounded-[24px]" />
          </div>
        ) : placedOrder ? (
          <div className="mt-6 max-w-3xl">
            <OrderSuccessConfirmation
              key={placedOrder.id}
              order={placedOrder}
            />
          </div>
        ) : !cart || cart.items.length === 0 ? (
          <div className="tg-card mt-6 border-dashed px-6 py-16 text-center">
            <p className="text-2xl font-extrabold text-[#1f1f1f]">Your cart is empty.</p>
            <p className="mt-2 text-sm text-[#6b6b6b]">
              Browse a menu and add a dish to begin.
            </p>
            <Link
              href="/restaurants"
              className="tg-button-primary mt-5 inline-flex items-center px-5 text-sm"
            >
              Browse restaurants
            </Link>
          </div>
        ) : (
          <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_360px]">
            <section className="space-y-4" aria-label="Cart items">
              {cart.restaurant && (
                <div className="rounded-[24px] border border-[#e7d8c9] bg-[#f5f2ec] px-5 py-4">
                  <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#c2410c]">
                    Restaurant
                  </p>
                  <p className="mt-1 font-extrabold text-[#1f1f1f]">
                    {cart.restaurant.name}
                  </p>
                </div>
              )}
              {cart.items.map((item) => (
                <CartLineItem
                  key={item.id}
                  item={item}
                  busy={busyItemId === item.id}
                  onIncrease={() =>
                    changeQuantity(item.id, item.quantity + 1)
                  }
                  onDecrease={() =>
                    changeQuantity(item.id, item.quantity - 1)
                  }
                  onRemove={() => removeItem(item.id)}
                />
              ))}
            </section>

            <aside className="tg-card sticky bottom-[calc(96px+env(safe-area-inset-bottom))] z-20 h-fit p-5 lg:sticky lg:top-24">
              <h2 className="text-lg font-extrabold text-[#1f1f1f]">
                Order summary
              </h2>
              <div className="mt-5">
                <OrderSummary
                  subtotal={cart.subtotal}
                  charges={[]}
                  total={cart.total}
                />
              </div>
              <p className="mt-4 text-xs leading-5 text-[#6b6b6b]">
                {itemCount} {itemCount === 1 ? "item" : "items"}
              </p>

              {missingAddress && (
                <div className="mt-5 rounded-2xl border border-amber-200 bg-amber-50 p-4">
                  <p className="text-sm font-bold text-amber-900">
                    Delivery address missing
                  </p>
                  <p className="mt-1 text-xs leading-5 text-amber-800">
                    Add a delivery address before previewing an order.
                  </p>
                  <Link
                    href="/profile"
                    className="mt-3 inline-flex min-h-11 items-center rounded-xl border border-amber-300 bg-white px-4 text-sm font-bold text-amber-900"
                  >
                    Add delivery address
                  </Link>
                </div>
              )}

              {preview ? (
                <OrderApprovalPanel
                  mode="direct"
                  preview={preview}
                  deliveryAddress={profile?.address}
                  onPlaced={(order) => {
                    setPreview(null);
                    setPlacedOrder(order);
                    void refreshCart();
                  }}
                  onInvalidated={(message) => {
                    setPreview(null);
                    setError(`${message} Request a fresh preview.`);
                  }}
                />
              ) : (
                <button
                  type="button"
                  onClick={handlePreview}
                  disabled={
                    previewing ||
                    clearing ||
                    busyItemId !== null ||
                    missingAddress
                  }
                  className="tg-button-primary mt-5 w-full px-5 text-sm disabled:cursor-not-allowed"
                >
                  {previewing ? "Creating preview..." : "Preview order"}
                </button>
              )}
            </aside>
          </div>
        )}
      </div>
    </AppShell>
  );
}
