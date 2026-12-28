"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { AppShell } from "../../../components/app/AppShell";
import { ChatComposer } from "../../../components/chat/ChatComposer";
import { ChatMessageList } from "../../../components/chat/ChatMessageList";
import { OrderApprovalPanel, type ChatApprovalPreview } from "../../../components/orders/OrderApprovalPanel";
import { CartSuccessNotification } from "../../../components/success/CartSuccessNotification";
import type { CartSuccessOrigin } from "../../../components/success/CartSuccessNotification";
import { useSession } from "../../../components/auth/SessionProvider";
import {
  CHAT_MAX_MESSAGES,
  ChatRequestError,
  createAssistantChatMessage,
  createChatTransport,
  createUserChatMessage,
  extractToolExecutions,
  getChatText,
  streamChatResponse,
  validateChatText,
  type ChatMessage,
  type MenuToolResult,
} from "../../../lib/client/chat";
import {
  addToCart,
  fetchCart,
  type CartView,
} from "../../../lib/client/commerce";
import { claimSuccessOnce } from "../../../lib/client/success";
import type { PlacedOrderConfirmation } from "../../../lib/client/order-approval";

const suggestedPrompts = [
  "Find vegetarian food under ₹300.",
  "Show me Jain-friendly restaurants.",
  "Find open restaurants in Hyderabad.",
  "Help me choose dinner.",
];

export default function ChatPage() {
  const { profile, refreshSession } = useSession();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [streaming, setStreaming] = useState(false);
  const [error, setError] = useState("");
  const [cart, setCart] = useState<CartView | null>(null);
  const [cartSuccess, setCartSuccess] = useState<{
    toolCallId: string;
    dishName?: string;
    itemCount?: number;
    originRect?: CartSuccessOrigin;
  } | null>(null);
  const [orderConfirmations, setOrderConfirmations] = useState<
    Record<string, PlacedOrderConfirmation>
  >({});
  const [chatApproval, setChatApproval] = useState<{
    handle: string;
    preview: ChatApprovalPreview;
    requiresHighValueApproval: boolean;
  } | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);
  const syncedToolIdsRef = useRef(new Set<string>());
  const reportedOrderIdsRef = useRef(new Set<string>());
  const endRef = useRef<HTMLDivElement>(null);
  const transport = useMemo(() => createChatTransport(), []);

  useEffect(() => {
    let active = true;
    void fetchCart().then((result) => {
      if (active && result.ok) setCart(result.cart);
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    endRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "end",
    });
  }, [messages, streaming]);

  async function submitText(
    text: string,
    baseMessages: ChatMessage[] = messages,
  ) {
    const validationError = validateChatText(text);
    if (validationError) {
      setError(validationError);
      return;
    }
    if (streaming) return;

    setError("");
    const userMessage = createUserChatMessage(text);
    const assistantMessage = createAssistantChatMessage("");
    const nextMessages = [...baseMessages, userMessage, assistantMessage].slice(
      -CHAT_MAX_MESSAGES,
    );
    setMessages(nextMessages);
    setStreaming(true);

    const requestMessages = [...baseMessages, userMessage].slice(
      -CHAT_MAX_MESSAGES,
    );
    const controller = new AbortController();
    abortControllerRef.current = controller;

    try {
      await streamChatResponse({
        transport,
        messages: requestMessages,
        chatId: "twiggy-current-chat",
        abortSignal: controller.signal,
        onUpdate: (assistantUpdate) => {
          const approval = assistantUpdate.metadata?.orderApproval;
          if (approval) {
            setChatApproval({
              handle: approval.handle,
              preview: approval.preview as unknown as ChatApprovalPreview,
              requiresHighValueApproval:
                approval.requiresHighValueApproval ?? false,
            });
          }
          for (const execution of extractToolExecutions(assistantUpdate)) {
            if (
              execution.name === "add_to_cart" &&
              execution.status !== "completed"
            ) {
              setCartSuccess(null);
            }
            if (
              execution.status === "completed" &&
              (execution.name === "add_to_cart" ||
                execution.name === "view_cart") &&
              claimSuccessOnce(syncedToolIdsRef.current, execution.key)
            ) {
              const successfulAddition =
                execution.name === "add_to_cart" && execution.succeeded;
              if (
                execution.name === "add_to_cart" &&
                !execution.succeeded
              ) {
                setCartSuccess(null);
              }
              if (successfulAddition) {
                setCartSuccess({
                  toolCallId: execution.key,
                  ...(execution.addedDishName
                    ? { dishName: execution.addedDishName }
                    : {}),
                });
              }
              void fetchCart().then((result) => {
                if (!result.ok) return;
                setCart(result.cart);
                if (successfulAddition) {
                  const itemCount =
                    result.cart?.items.reduce(
                      (count, item) => count + item.quantity,
                      0,
                    ) ?? 0;
                  setCartSuccess((current) =>
                    current?.toolCallId === execution.key
                      ? { ...current, itemCount }
                      : current,
                  );
                }
              });
            }
          }
          setMessages((current) =>
            current.map((message) =>
              message.id === assistantMessage.id
                ? ({
                    ...assistantUpdate,
                    id: assistantMessage.id,
                    role: "assistant",
                  } as ChatMessage)
                : message,
            ),
          );
        },
      });
      setMessages((current) =>
        current.map((message) =>
          message.id === assistantMessage.id
            ? {
                ...message,
                parts: message.parts.map((part) =>
                  part.type === "text"
                    ? { ...part, state: "done" as const }
                    : part,
                ),
              }
            : message,
        ),
      );
    } catch (caught) {
      if (controller.signal.aborted) {
        setMessages((current) =>
          current.map((message) =>
            message.id === assistantMessage.id
              ? {
                  ...message,
                  parts: [
                    {
                      type: "text",
                      text: getChatText(message) || "Response stopped.",
                      state: "done",
                    },
                  ],
                }
              : message,
          ),
        );
      } else if (
        caught instanceof ChatRequestError &&
        caught.status === 401
      ) {
        await refreshSession();
        setError("Your session has expired. Sign in again to continue.");
        setMessages((current) => current.filter((message) =>
          message.id !== assistantMessage.id,
        ));
      } else if (
        caught instanceof ChatRequestError &&
        caught.status === 403
      ) {
        setError("This chat request could not be verified. Refresh and try again.");
      } else {
        setError(
          caught instanceof ChatRequestError
            ? caught.message
            : "The network request failed. Please try again.",
        );
      }
    } finally {
      abortControllerRef.current = null;
      setStreaming(false);
    }
  }

  function stopGeneration() {
    abortControllerRef.current?.abort();
  }

  function newChat() {
    abortControllerRef.current?.abort();
    abortControllerRef.current = null;
    syncedToolIdsRef.current.clear();
    setMessages([]);
    setCartSuccess(null);
    setOrderConfirmations({});
    setError("");
    setStreaming(false);
    setChatApproval(null);
  }

  function retry() {
    const lastUser = [...messages]
      .reverse()
      .find((message) => message.role === "user");
    if (!lastUser) return;
    const lastUserIndex = messages.lastIndexOf(lastUser);
    const baseMessages = messages.slice(0, lastUserIndex + 1);
    setMessages(baseMessages);
    void submitText(getChatText(lastUser), baseMessages);
  }

  async function handleAddDish(
    dish: MenuToolResult,
    originRect?: CartSuccessOrigin,
  ): Promise<boolean> {
    if (!dish.id || !dish.restaurantId) {
      setError("This dish cannot be added because its restaurant is unavailable.");
      return false;
    }
    setError("");
    const result = await addToCart(dish.restaurantId, dish.id, 1);
    if (!result.ok) {
      setError(result.error);
      return false;
    }
    setCart(result.cart);
    setCartSuccess({
      toolCallId: `direct-${dish.id}`,
      dishName: dish.name,
      itemCount: result.cart.items.reduce(
        (total, item) => total + item.quantity,
        0,
      ),
      originRect,
    });
    return true;
  }

  const cartItemCount =
    cart?.items.reduce((total, item) => total + item.quantity, 0) ?? 0;

  return (
    <AppShell title="AI Chat">
      <div
        data-chat-shell
        className="mx-auto flex h-[calc(100dvh-64px-96px-env(safe-area-inset-bottom))] min-h-[420px] max-w-[1280px] flex-col overflow-hidden md:h-[calc(100dvh-64px)] md:min-h-[560px] lg:h-[calc(100dvh-80px)]"
      >
        <div
          data-chat-header
          className="relative z-10 shrink-0 border-b border-[#e7d8c9] bg-[linear-gradient(145deg,#dcefc0,#fff1df,#ffe3d6)] px-4 py-3 sm:px-6"
        >
          <div className="mx-auto flex max-w-[1280px] items-center justify-between gap-3">
            <Link
              href="/cart"
              data-cart-target
              className="tg-button-secondary inline-flex items-center gap-2 px-4 text-sm text-[#c2410c]"
            >
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="h-5 w-5"
              >
                <path d="M5 8h14l-1 13H6L5 8Z" />
                <path d="M9 8V6a3 3 0 0 1 6 0v2" />
              </svg>
              <span key={cartItemCount} className="inline-block cart-count-pulse">
                Cart · {cartItemCount} · ₹{cart?.total ?? 0}
              </span>
            </Link>
            <button
              type="button"
              onClick={newChat}
              disabled={messages.length === 0}
              className="tg-button-secondary inline-flex items-center gap-2 px-4 text-sm disabled:cursor-not-allowed"
            >
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                className="h-5 w-5"
              >
                <path d="M12 5v14M5 12h14" />
              </svg>
              New chat
            </button>
          </div>
        </div>

        {cartSuccess && (
          <div className="mx-auto w-full max-w-[1050px] px-4 pt-3 sm:px-6">
            <CartSuccessNotification
              dishName={cartSuccess.dishName}
              itemCount={cartSuccess.itemCount}
              originRect={cartSuccess.originRect}
              onDismiss={() => setCartSuccess(null)}
            />
          </div>
        )}

        {messages.length === 0 ? (
          <div
            data-chat-welcome
            className="flex min-h-0 flex-1 items-start overflow-visible px-4 py-4 sm:items-center sm:px-6 sm:py-8"
          >
            <div
              data-chat-content
              className="mx-auto w-full max-w-[1050px] shrink-0"
            >
              <div className="flex items-center gap-3">
                <span className="grid h-14 w-14 place-items-center rounded-full bg-gradient-to-br from-[#ea580c] to-[#c2410c] text-sm font-black text-white shadow-[0_10px_26px_rgba(234,88,12,.24)]">
                  TG
                </span>
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#c2410c]">
                    Twiggy is ready
                  </p>
                  <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-[#1f1f1f] sm:text-3xl">
                    What are you craving?
                  </h1>
                </div>
              </div>
              {profile && (
                <p className="tg-chat-profile mt-4 max-w-2xl text-sm leading-6 text-[#6b6b6b] sm:mt-5">
                  Your saved preferences can guide this conversation
                  {profile.city ? ` in ${profile.city}` : ""}.
                </p>
              )}
              <div className="mt-5 grid grid-cols-1 gap-2 sm:mt-7 sm:grid-cols-2 sm:gap-3">
                {suggestedPrompts.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    onClick={() => void submitText(prompt)}
                    disabled={streaming}
                    className="min-h-[50px] rounded-full border border-[#e7d8c9] bg-white px-3 py-2 text-left text-xs font-bold leading-5 text-[#1f1f1f] shadow-[0_10px_30px_rgba(120,60,20,.08)] transition hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-50 sm:min-h-16 sm:px-5 sm:py-4 sm:text-sm"
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <ChatMessageList
            messages={messages}
            orderConfirmations={orderConfirmations}
            streaming={streaming}
            onRetry={retry}
            onAddDish={handleAddDish}
            endRef={endRef}
          />
        )}

        {chatApproval && (
          <div className="mx-auto w-[calc(100%-2rem)] max-w-[1050px]">
            <OrderApprovalPanel
              mode="chat"
              handle={chatApproval.handle}
              preview={chatApproval.preview}
              requiresHighValueApproval={
                chatApproval.requiresHighValueApproval
              }
              onPlaced={(order) => {
                setChatApproval(null);
                setError("");
                if (!claimSuccessOnce(reportedOrderIdsRef.current, order.id)) {
                  return;
                }
                const messageId = `order-confirmation-${order.id}`;
                setOrderConfirmations((current) => ({
                  ...current,
                  [messageId]: order,
                }));
                setMessages((current) =>
                  current.some((message) => message.id === messageId)
                    ? current
                    : [
                        ...current,
                        {
                          id: messageId,
                          role: "assistant",
                          parts: [
                            {
                              type: "text",
                              text: "Your order has been placed!",
                              state: "done",
                            },
                          ],
                        } as ChatMessage,
                    ],
                );
              }}
              onInvalidated={(message) => {
                setChatApproval(null);
                setError(`${message} Request a fresh preview.`);
              }}
            />
          </div>
        )}

        {error && (
          <div
            role="alert"
            className="mx-auto mb-2 w-[calc(100%-2rem)] max-w-[1050px] rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
          >
            {error}
          </div>
        )}

        <ChatComposer
          disabled={streaming}
          streaming={streaming}
          onSend={(text) => void submitText(text)}
          onStop={stopGeneration}
        />
      </div>
    </AppShell>
  );
}
