"use client";

import type { RefObject } from "react";
import {
  extractToolExecutions,
  getChatText,
  type ChatMessage,
  type MenuToolResult,
} from "../../lib/client/chat";
import { ChatResponseRenderer } from "./ChatResponseRenderer";
import type { PlacedOrderConfirmation } from "../../lib/client/order-approval";
import type { CartSuccessOrigin } from "../success/CartSuccessNotification";

export function ChatMessageList({
  messages,
  orderConfirmations,
  streaming,
  onRetry,
  onAddDish,
  endRef,
}: {
  messages: ChatMessage[];
  orderConfirmations: Record<string, PlacedOrderConfirmation>;
  streaming: boolean;
  onRetry: () => void;
  onAddDish: (
    dish: MenuToolResult,
    originRect?: CartSuccessOrigin,
  ) => Promise<boolean>;
  endRef: RefObject<HTMLDivElement | null>;
}) {
  const copyText = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // Clipboard permissions are optional; the message remains readable.
    }
  };

  return (
    <div
      data-chat-conversation
      className="tg-chat-scrollbar-hidden min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 py-5 sm:px-6"
    >
      <div
        data-chat-content
        className="mx-auto max-w-[1050px] space-y-5"
      >
        {messages.map((message) => {
          const text = getChatText(message);
          const isUser = message.role === "user";
          const placedOrder = orderConfirmations[message.id];
          const isAssistantError = !isUser && text.includes("temporarily unavailable");
          const toolExecutions = isUser
            ? []
            : extractToolExecutions(message);

          return (
            <article
              key={message.id}
              className={`flex ${isUser ? "justify-end" : "justify-start"}`}
            >
              <div
                className={`max-w-[92%] rounded-[24px] px-4 py-3 text-sm leading-7 sm:max-w-[78%] ${
                  isUser
                    ? "rounded-br-md bg-gradient-to-br from-[#ea580c] to-[#c2410c] text-white"
                    : "rounded-bl-md border border-[#e7d8c9] bg-white text-[#1f1f1f] shadow-[0_10px_30px_rgba(120,60,20,.08)]"
                }`}
              >
                {!isUser && (
                  <p className="mb-1 text-xs font-black text-[#c2410c]">
                    Twiggy
                  </p>
                )}
                {!isUser ? (
                  <ChatResponseRenderer
                    text={text}
                    toolExecutions={toolExecutions}
                    placedOrder={placedOrder}
                    canRetry={!streaming && isAssistantError}
                    showActions={!streaming}
                    onRetry={onRetry}
                    onCopy={() => void copyText(text)}
                    onAddDish={onAddDish}
                  />
                ) : (
                  <p className="whitespace-pre-wrap">{text}</p>
                )}
              </div>
            </article>
          );
        })}
        {streaming && (
          <div className="flex justify-start" aria-live="polite">
            <div className="rounded-[24px] rounded-bl-md border border-[#e7d8c9] bg-white px-4 py-3 shadow-[0_10px_30px_rgba(120,60,20,.08)]">
              <div className="flex gap-1.5" aria-label="Twiggy is responding">
                <span className="h-2 w-2 animate-pulse rounded-full bg-[#ea580c]" />
                <span className="h-2 w-2 animate-pulse rounded-full bg-[#ff9f1c] [animation-delay:150ms]" />
                <span className="h-2 w-2 animate-pulse rounded-full bg-[#ffa36c] [animation-delay:300ms]" />
              </div>
            </div>
          </div>
        )}
        <div ref={endRef} />
      </div>
    </div>
  );
}
