"use client";

import type { ReactNode } from "react";
import type { PlacedOrderConfirmation } from "../../lib/client/order-approval";
import type { MenuToolResult, ToolExecution } from "../../lib/client/chat";
import type { CartSuccessOrigin } from "../success/CartSuccessNotification";
import { OrderSuccessConfirmation } from "../success/OrderSuccessConfirmation";
import { ChatRestaurantGrid } from "./ChatRestaurantGrid";
import { ChatCartPanel } from "./ChatCartPanel";
import { ChatOrderPreview } from "./ChatOrderPreview";
import { ChatOrderStatus } from "./ChatOrderStatus";
import { MenuResultList } from "./MenuResultList";
import { ToolExecutionTimeline } from "./ToolExecutionTimeline";

function uniqueByName<T extends { id?: string; name: string }>(
  values: T[],
): T[] {
  const seen = new Set<string>();
  return values.filter((value) => {
    const key = value.id ?? value.name.toLowerCase();
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

function removeStructuredResultLines(
  text: string,
  names: string[],
): string {
  if (!text.trim() || names.length === 0) return text;
  const normalizedNames = names.map((name) => name.toLowerCase());
  return text
    .split(/\r?\n/)
    .filter(
      (line) =>
        !normalizedNames.some((name) =>
          line.toLowerCase().includes(name),
        ),
    )
    .join("\n")
    .trim();
}

function inlineMarkdown(text: string): ReactNode[] {
  const segments = text.split(/(\*\*[^*]+\*\*)/g);
  return segments.map((segment, index) =>
    segment.startsWith("**") && segment.endsWith("**") ? (
      <strong key={index}>{segment.slice(2, -2)}</strong>
    ) : (
      segment
    ),
  );
}

function ChatText({ text }: { text: string }) {
  const lines = text.split(/\r?\n/);
  return (
    <div className="space-y-2">
      {lines.map((line, index) => {
        const trimmed = line.trim();
        if (!trimmed) {
          return <div key={index} aria-hidden="true" className="h-1" />;
        }
        if (trimmed.startsWith("### ")) {
          return (
            <h4 key={index} className="mt-3 text-base font-extrabold">
              {inlineMarkdown(trimmed.slice(4))}
            </h4>
          );
        }
        if (trimmed.startsWith("## ")) {
          return (
            <h3 key={index} className="mt-3 text-lg font-extrabold">
              {inlineMarkdown(trimmed.slice(3))}
            </h3>
          );
        }
        if (trimmed.startsWith("# ")) {
          return (
            <h2 key={index} className="mt-3 text-xl font-extrabold">
              {inlineMarkdown(trimmed.slice(2))}
            </h2>
          );
        }
        if (/^[-*]\s/.test(trimmed)) {
          return (
            <div key={index} className="flex gap-2">
              <span aria-hidden="true" className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#ea580c]" />
              <p>{inlineMarkdown(trimmed.slice(2))}</p>
            </div>
          );
        }
        const numbered = trimmed.match(/^(\d+)\.\s(.+)$/);
        if (numbered) {
          return (
            <div key={index} className="flex gap-2">
              <span className="font-extrabold text-[#c2410c]">{numbered[1]}.</span>
              <p>{inlineMarkdown(numbered[2])}</p>
            </div>
          );
        }
        return <p key={index}>{inlineMarkdown(trimmed)}</p>;
      })}
    </div>
  );
}

export function ChatResponseRenderer({
  text,
  toolExecutions,
  placedOrder,
  canRetry,
  showActions,
  onRetry,
  onCopy,
  onAddDish,
}: {
  text: string;
  toolExecutions: ToolExecution[];
  placedOrder?: PlacedOrderConfirmation;
  canRetry: boolean;
  showActions: boolean;
  onRetry: () => void;
  onCopy: () => void;
  onAddDish?: (
    dish: MenuToolResult,
    originRect?: CartSuccessOrigin,
  ) => Promise<boolean>;
}) {
  const restaurants = uniqueByName(
    toolExecutions.flatMap((execution) => execution.restaurants),
  );
  const dishes = uniqueByName(
    toolExecutions.flatMap((execution) => execution.dishes),
  );
  const cart = toolExecutions
    .map((execution) => execution.cart)
    .filter((value): value is NonNullable<typeof value> => Boolean(value))
    .at(-1);
  const orderPreview = toolExecutions
    .map((execution) => execution.orderPreview)
    .filter((value): value is NonNullable<typeof value> => Boolean(value))
    .at(-1);
  const orderStatus = toolExecutions
    .map((execution) => execution.orderStatus)
    .filter((value): value is NonNullable<typeof value> => Boolean(value))
    .at(-1);
  const structuredNames = [
    ...restaurants.map((restaurant) => restaurant.name),
    ...dishes.map((dish) => dish.name),
  ];
  const cleanedText = removeStructuredResultLines(text, structuredNames);
  const hasStructuredResults =
    restaurants.length > 0 ||
    dishes.length > 0 ||
    Boolean(cart || orderPreview || orderStatus);
  const visibleExecutions = toolExecutions.filter(
    (execution) =>
      execution.status !== "completed" ||
      !hasStructuredResults,
  );

  if (placedOrder) {
    return (
      <OrderSuccessConfirmation
        key={placedOrder.id}
        order={placedOrder}
        compact
      />
    );
  }

  return (
    <div className="space-y-4">
      {visibleExecutions.length > 0 && (
        <ToolExecutionTimeline executions={visibleExecutions} />
      )}

      {restaurants.length > 0 && (
        <ChatRestaurantGrid restaurants={restaurants} />
      )}

      {dishes.length > 0 && (
        <MenuResultList dishes={dishes} onAddDish={onAddDish} />
      )}

      {cart && <ChatCartPanel cart={cart} />}
      {orderPreview && <ChatOrderPreview preview={orderPreview} />}
      {orderStatus && <ChatOrderStatus order={orderStatus} />}

      {!cart && !orderPreview && !orderStatus && cleanedText && (
        <ChatText text={cleanedText} />
      )}

      {text && showActions && (
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onCopy}
            className="text-xs font-bold text-[#6b6b6b] hover:text-[#1f1f1f]"
          >
            Copy
          </button>
          {canRetry && (
            <button
              type="button"
              onClick={onRetry}
              className="text-xs font-bold text-[#c2410c]"
            >
              Retry
            </button>
          )}
        </div>
      )}
    </div>
  );
}
