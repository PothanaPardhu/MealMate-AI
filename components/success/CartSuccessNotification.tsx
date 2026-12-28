"use client";

import Link from "next/link";
import {
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type CSSProperties,
} from "react";
import { createPortal } from "react-dom";

export interface CartSuccessOrigin {
  left: number;
  top: number;
  width: number;
  height: number;
}

function snapshotRect(rect: DOMRect): CartSuccessOrigin {
  return {
    left: rect.left,
    top: rect.top,
    width: rect.width,
    height: rect.height,
  };
}

const subscribe = () => () => {};
const getClientSnapshot = () => true;
const getServerSnapshot = () => false;

export function CartSuccessContent({
  dishName,
  itemCount,
  exiting = false,
  onDismiss,
}: {
  dishName?: string;
  itemCount?: number;
  exiting?: boolean;
  onDismiss: () => void;
}) {
  return (
    <section
      role="status"
      aria-live="polite"
      aria-atomic="true"
      className={`tg-cart-toast pointer-events-auto rounded-[24px] border border-[#e7d8c9] bg-white p-4 shadow-[0_16px_45px_rgba(120,60,20,.16)] ${
        exiting ? "tg-cart-toast-exit" : ""
      }`}
    >
      <div className="flex items-start gap-3">
        <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-gradient-to-br from-[#ea580c] to-[#c2410c] text-lg font-black text-white">
          ✓
        </span>
        <div className="min-w-0 flex-1">
          <p className="font-extrabold text-[#1f1f1f]">
            Added to your cart
          </p>
          {dishName && (
            <p className="mt-1 truncate text-sm font-bold text-[#c2410c]">
              {dishName}
            </p>
          )}
          {itemCount !== undefined && (
            <p className="mt-1 text-xs text-[#6b6b6b]">
              Cart now has {itemCount}{" "}
              {itemCount === 1 ? "item" : "items"}.
            </p>
          )}
        </div>
        <button
          type="button"
          aria-label="Dismiss cart success"
          onClick={onDismiss}
          className="grid h-8 w-8 place-items-center rounded-full text-[#6b6b6b] hover:bg-[#f5f2ec] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ea580c]"
        >
          ×
        </button>
      </div>
      <Link
        href="/cart"
        className="tg-button-secondary mt-4 inline-flex w-full items-center justify-center px-4 text-sm text-[#c2410c] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ea580c]"
      >
        View cart
      </Link>
    </section>
  );
}

export function CartSuccessNotification({
  dishName,
  itemCount,
  originRect,
  onDismiss,
}: {
  dishName?: string;
  itemCount?: number;
  originRect?: CartSuccessOrigin;
  onDismiss: () => void;
}) {
  const [exiting, setExiting] = useState(false);
  const onDismissRef = useRef(onDismiss);
  const mounted = useSyncExternalStore(
    subscribe,
    getClientSnapshot,
    getServerSnapshot,
  );

  useEffect(() => {
    onDismissRef.current = onDismiss;
  }, [onDismiss]);

  useEffect(() => {
    if (!mounted) return;
    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const exitTimer = window.setTimeout(
      () => setExiting(true),
      reducedMotion ? 300 : 850,
    );
    const dismissTimer = window.setTimeout(
      () => onDismissRef.current(),
      reducedMotion ? 700 : 1_300,
    );
    return () => {
      window.clearTimeout(exitTimer);
      window.clearTimeout(dismissTimer);
    };
  }, [mounted]);

  if (!mounted) return null;

  const targetElement = document.querySelector<HTMLElement>(
    "[data-cart-target]",
  );
  const targetRect = targetElement
    ? snapshotRect(targetElement.getBoundingClientRect())
    : null;
  const source = originRect ?? {
    left: window.innerWidth / 2 - 22,
    top: window.innerHeight / 2 - 22,
    width: 44,
    height: 44,
  };
  const target = targetRect ?? {
    left: window.innerWidth - 72,
    top: 88,
    width: 48,
    height: 48,
  };
  const sourceCenterX = source.left + source.width / 2;
  const sourceCenterY = source.top + source.height / 2;
  const targetCenterX = target.left + target.width / 2;
  const targetCenterY = target.top + target.height / 2;
  const flightStyle = {
    left: sourceCenterX - 22,
    top: sourceCenterY - 22,
    "--flight-x": `${targetCenterX - sourceCenterX}px`,
    "--flight-y": `${targetCenterY - sourceCenterY}px`,
  } as CSSProperties;
  const rippleStyle = {
    left: targetCenterX,
    top: targetCenterY,
  } as CSSProperties;

  return createPortal(
    <div
      role="status"
      aria-live="polite"
      aria-atomic="true"
      className="pointer-events-none fixed inset-0 z-[100]"
    >
      <span
        aria-hidden="true"
        className="tg-food-flight"
        style={flightStyle}
      >
        {dishName?.charAt(0).toUpperCase() ?? "✓"}
      </span>
      <span
        aria-hidden="true"
        className="tg-cart-ripple"
        style={rippleStyle}
      />
      <CartSuccessContent
        dishName={dishName}
        itemCount={itemCount}
        exiting={exiting}
        onDismiss={onDismiss}
      />
    </div>,
    document.body,
  );
}
