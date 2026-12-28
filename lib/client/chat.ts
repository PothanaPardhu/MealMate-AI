import {
  DefaultChatTransport,
  readUIMessageStream,
  type UIMessage,
  type UITools,
} from "ai";
import type { OrderStatus } from "./orders";

export const CHAT_MAX_MESSAGE_LENGTH = 4_000;
export const CHAT_MAX_MESSAGES = 24;

export interface ChatMetadata {
  orderApproval?: {
    handle: string;
    preview: Record<string, unknown>;
    requiresHighValueApproval?: boolean;
  };
}

export type ChatMessage = UIMessage<ChatMetadata, never, UITools>;

export class ChatRequestError extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message);
    this.name = "ChatRequestError";
  }
}

export function validateChatText(text: string): string | null {
  if (!text.trim()) return "Enter a message before sending.";
  if (text.length > CHAT_MAX_MESSAGE_LENGTH) {
    return `Messages must be ${CHAT_MAX_MESSAGE_LENGTH.toLocaleString()} characters or fewer.`;
  }
  return null;
}

export function createChatMessageId(): string {
  if (
    typeof crypto !== "undefined" &&
    typeof crypto.randomUUID === "function"
  ) {
    return crypto.randomUUID();
  }
  return `message-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

export function getChatText(message: ChatMessage): string {
  return message.parts
    .filter((part): part is Extract<typeof part, { type: "text" }> =>
      part.type === "text",
    )
    .map((part) => part.text)
    .join("");
}

export function createUserChatMessage(text: string): ChatMessage {
  return {
    id: createChatMessageId(),
    role: "user",
    parts: [{ type: "text", text }],
  } as ChatMessage;
}

export function createAssistantChatMessage(
  text = "",
): ChatMessage {
  return {
    id: createChatMessageId(),
    role: "assistant",
    parts: [{ type: "text", text, state: "streaming" }],
  } as ChatMessage;
}

export function buildChatRequestMessages(
  messages: ChatMessage[],
): ChatMessage[] {
  const serialized: ChatMessage[] = [];

  for (const message of messages.slice(-CHAT_MAX_MESSAGES)) {
    const textParts = message.parts
      .filter((part) => part.type === "text")
      .map((part) => ({
        type: "text" as const,
        text: getChatText({ ...message, parts: [part] } as ChatMessage),
        ...(part.type === "text" && part.state
          ? { state: part.state }
          : {}),
      }))
      .filter((part) => part.text.trim().length > 0);

    if (textParts.length === 0) {
      continue;
    }

    const serializedMessage = {
      id: message.id,
      role: message.role,
      parts: textParts,
      ...(message.role === "assistant" && message.metadata
        ? { metadata: message.metadata }
        : {}),
    } as ChatMessage;

    const previous = serialized.at(-1);
    if (previous?.role === serializedMessage.role) {
      if (serializedMessage.role === "user") {
        serialized[serialized.length - 1] = serializedMessage;
      } else {
        serialized[serialized.length - 1] = serializedMessage;
      }
      continue;
    }

    serialized.push(serializedMessage);
  }

  while (
    serialized.length > 0 &&
    serialized[0]?.role !== "user"
  ) {
    serialized.shift();
  }

  while (
    serialized.length > 0 &&
    serialized.at(-1)?.role !== "user"
  ) {
    serialized.pop();
  }

  const alternating = serialized.every(
    (message, index) =>
      message.role === (index % 2 === 0 ? "user" : "assistant"),
  );

  if (serialized.length === 0 || !alternating) {
    const latestUser = [...messages]
      .reverse()
      .find(
        (message) =>
          message.role === "user" &&
          getChatText(message).trim().length > 0,
      );
    if (!latestUser) return [];
    return [
      {
        id: latestUser.id,
        role: "user",
        parts: [
          {
            type: "text",
            text: getChatText(latestUser),
          },
        ],
      } as ChatMessage,
    ];
  }

  return serialized;
}

export function buildChatRequestBody(
  messages: ChatMessage[],
): { messages: ChatMessage[] } {
  return { messages: buildChatRequestMessages(messages) };
}

export function createChatTransport() {
  return new DefaultChatTransport<ChatMessage>({
    api: "/api/chat",
    credentials: "same-origin",
    prepareSendMessagesRequest: ({ messages }) => ({
      body: buildChatRequestBody(messages),
      credentials: "same-origin",
    }),
    fetch: async (input, init) => {
      const response = await fetch(input, {
        ...init,
        credentials: "same-origin",
      });
      if (response.ok) return response;

      let message = "Chat is temporarily unavailable.";
      try {
        const payload = (await response.json()) as {
          error?: { message?: string };
        };
        if (payload.error?.message) message = payload.error.message;
      } catch {
        // Keep a safe generic message.
      }
      throw new ChatRequestError(response.status, message);
    },
  });
}

export async function streamChatResponse({
  transport,
  messages,
  chatId,
  abortSignal,
  onUpdate,
}: {
  transport: DefaultChatTransport<ChatMessage>;
  messages: ChatMessage[];
  chatId: string;
  abortSignal: AbortSignal;
  onUpdate: (message: ChatMessage) => void;
}): Promise<void> {
  const stream = await transport.sendMessages({
    trigger: "submit-message",
    chatId,
    messageId: undefined,
    messages: buildChatRequestMessages(messages),
    abortSignal,
  });

  for await (const message of readUIMessageStream<ChatMessage>({
    stream,
    terminateOnError: false,
  })) {
    onUpdate(message);
  }
}

export function isSensitiveChatText(text: string): boolean {
  return (
    /(?:api[_ -]?key|database[_ -]?url|bearer|confirmation[_ -]?id|token)/i.test(
      text,
    ) &&
    /(?:secret|credential|value|prefix|handle)/i.test(text)
  );
}

export type ToolExecutionStatus = "running" | "completed" | "failed";

export interface RestaurantToolResult {
  id?: string;
  name: string;
  cuisine?: string;
  city?: string;
  rating?: number;
  priceBand?: number;
  openNow?: boolean | null;
  estimatedMinutes?: number | null;
  lowestMatchingDishPrice?: number;
}

export interface MenuToolResult {
  id?: string;
  name: string;
  price?: number;
  vegType?: string;
  jainFriendly?: boolean;
  spiceLevel?: number;
  prepMinutes?: number;
  allergens?: string[];
  rating?: number;
  restaurantId?: string;
}

export interface ChatCartItem {
  dishId?: string;
  name: string;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
}

export interface ChatCartView {
  restaurant?: { id: string; name: string };
  items: ChatCartItem[];
  subtotal: number;
  total: number;
}

export interface ChatOrderPreview {
  restaurant: { id: string; name: string };
  items: Array<{
    dishId: string;
    name: string;
    quantity: number;
    unitPrice: number;
    lineTotal: number;
  }>;
  subtotal: number;
  charges: Array<{ label: string; amount: number }>;
  total: number;
  estimatedDelivery: {
    available: boolean;
    approximate: boolean;
    minutes: number | null;
    distanceKm: number | null;
  };
}

export interface ChatOrderStatus {
  id: string;
  orderNumber: string;
  restaurantName?: string;
  status: OrderStatus;
  subtotal: number;
  total: number;
  placedAt?: string;
  statusChangedAt?: string;
  estimatedDeliveryAt?: string;
  items: Array<{
    dishName: string;
    quantity: number;
    unitPrice: number;
    lineTotal: number;
  }>;
  statusHistory: Array<{
    fromStatus: OrderStatus | null;
    toStatus: OrderStatus;
    createdAt: string;
  }>;
}

export interface ToolExecution {
  key: string;
  toolCallId?: string;
  name: string;
  status: ToolExecutionStatus;
  succeeded: boolean;
  summary: string;
  addedDishName?: string;
  restaurants: RestaurantToolResult[];
  dishes: MenuToolResult[];
  cart?: ChatCartView;
  orderPreview?: ChatOrderPreview;
  orderStatus?: ChatOrderStatus;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function toolNameFromPart(part: Record<string, unknown>): string | null {
  if (typeof part.toolName === "string") return part.toolName;
  if (
    typeof part.type === "string" &&
    part.type.startsWith("tool-")
  ) {
    return part.type.slice("tool-".length);
  }
  return null;
}

function redactSensitiveText(value: string): string {
  return value
    .replace(/(?:bearer\s+[^\s]+)/gi, "[redacted]")
    .replace(/(?:confirmation[_-]?id|approval[_-]?handle)[=:]?\s*[A-Za-z0-9_-]+/gi, "[redacted]");
}

function toolDescription(name: string): string {
  const descriptions: Record<string, string> = {
    search_restaurants: "Searching restaurants",
    get_menu: "Checking restaurant menu",
    add_to_cart: "Adding dishes to cart",
    view_cart: "Reviewing your cart",
    preview_order: "Preparing your order preview",
    place_order: "Placing order",
    track_order: "Checking order status",
    cancel_order: "Cancelling order",
  };
  return descriptions[name] ?? `Running ${name}`;
}

function summarizeOutput(name: string, output: unknown): string {
  if (!isRecord(output)) return "Tool completed.";
  if (output.ok === false) {
    const error = isRecord(output.error) ? output.error : null;
    const message =
      error && typeof error.message === "string"
        ? redactSensitiveText(error.message)
        : null;
    return message ?? "Tool request failed.";
  }
  if (name === "search_restaurants") {
    const data = isRecord(output.data) ? output.data : null;
    const restaurants = Array.isArray(data?.restaurants)
      ? data.restaurants
      : [];
    return restaurants.length === 1
      ? "1 restaurant found."
      : `${restaurants.length} restaurants found.`;
  }
  if (name === "get_menu") {
    const data = isRecord(output.data) ? output.data : null;
    const dishes = Array.isArray(data?.dishes) ? data.dishes : [];
    return dishes.length === 1
      ? "1 menu item loaded."
      : `${dishes.length} menu items loaded.`;
  }
  if (name === "add_to_cart") return "Cart updated.";
  if (name === "view_cart") return "Cart reviewed.";
  if (name === "preview_order") return "Order preview prepared.";
  if (name === "place_order") return "Order placement response received.";
  if (name === "track_order") return "Order status retrieved.";
  if (name === "cancel_order") return "Cancellation response received.";
  return "Tool completed.";
}

function mapRestaurantResults(output: unknown): RestaurantToolResult[] {
  if (!isRecord(output) || output.ok !== true) return [];
  const data = isRecord(output.data) ? output.data : null;
  if (!data || !Array.isArray(data.restaurants)) return [];
  return data.restaurants
    .filter(isRecord)
    .map((restaurant) => {
      const estimated = isRecord(restaurant.estimatedDelivery)
        ? restaurant.estimatedDelivery
        : null;
      const restaurantId =
        typeof restaurant.id === "string"
          ? restaurant.id
          : typeof restaurant.restaurant_id === "string"
            ? restaurant.restaurant_id
            : undefined;
      const openNowValue =
        restaurant.openNow !== undefined
          ? restaurant.openNow
          : restaurant.open_now;
      return {
        ...(restaurantId
          ? { id: restaurantId }
          : {}),
        name:
          typeof restaurant.name === "string"
            ? restaurant.name
            : "Restaurant",
        ...(typeof restaurant.cuisine === "string"
          ? { cuisine: restaurant.cuisine }
          : {}),
        ...(typeof restaurant.city === "string"
          ? { city: restaurant.city }
          : {}),
        ...(typeof restaurant.rating === "number"
          ? { rating: restaurant.rating }
          : {}),
        ...(typeof restaurant.priceBand === "number"
          ? { priceBand: restaurant.priceBand }
          : {}),
        openNow:
          typeof openNowValue === "boolean" ? openNowValue : null,
        ...(estimated && typeof estimated.minutes === "number"
          ? { estimatedMinutes: estimated.minutes }
          : {}),
        ...(typeof restaurant.lowest_matching_dish_price === "number"
          ? {
              lowestMatchingDishPrice:
                restaurant.lowest_matching_dish_price,
            }
          : {}),
      };
    });
}

function mapMenuResults(output: unknown): MenuToolResult[] {
  if (!isRecord(output) || output.ok !== true) return [];
  const data = isRecord(output.data) ? output.data : null;
  if (!data || !Array.isArray(data.dishes)) return [];
  const restaurant = isRecord(data.restaurant) ? data.restaurant : null;
  const restaurantId =
    restaurant && typeof restaurant.restaurant_id === "string"
      ? restaurant.restaurant_id
      : undefined;
  return data.dishes
    .filter(isRecord)
    .map((dish) => ({
      ...(typeof dish.id === "string"
        ? { id: dish.id }
        : typeof dish.dish_id === "string"
          ? { id: dish.dish_id }
          : {}),
      name: typeof dish.name === "string" ? dish.name : "Menu item",
      ...(typeof dish.price === "number" ? { price: dish.price } : {}),
      ...(typeof dish.vegType === "string"
        ? { vegType: dish.vegType }
        : typeof dish.veg_type === "string"
          ? { vegType: dish.veg_type }
          : {}),
      ...(typeof dish.jainFriendly === "boolean"
        ? { jainFriendly: dish.jainFriendly }
        : typeof dish.jain_friendly === "boolean"
          ? { jainFriendly: dish.jain_friendly }
          : {}),
      ...(typeof dish.spiceLevel === "number"
        ? { spiceLevel: dish.spiceLevel }
        : typeof dish.spice_level === "number"
          ? { spiceLevel: dish.spice_level }
          : {}),
      ...(typeof dish.prepMinutes === "number"
        ? { prepMinutes: dish.prepMinutes }
        : typeof dish.prep_minutes === "number"
          ? { prepMinutes: dish.prep_minutes }
          : {}),
      ...(Array.isArray(dish.allergens)
        ? {
            allergens: dish.allergens.filter(
              (allergen): allergen is string =>
                typeof allergen === "string",
            ),
          }
        : {}),
      ...(typeof dish.rating === "number"
        ? { rating: dish.rating }
        : {}),
      ...(restaurantId ? { restaurantId } : {}),
    }));
}

function mapCartResults(output: unknown): ChatCartView | undefined {
  if (!isRecord(output) || output.ok !== true) return undefined;
  const data = isRecord(output.data) ? output.data : null;
  const cart = isRecord(data?.cart) ? data.cart : null;
  if (!cart || !Array.isArray(cart.items)) return undefined;
  const restaurant = isRecord(cart.restaurant) ? cart.restaurant : null;
  const items = cart.items.filter(isRecord).map((item) => ({
    ...(typeof item.dish_id === "string" ? { dishId: item.dish_id } : {}),
    name: typeof item.name === "string" ? item.name : "Menu item",
    quantity:
      typeof item.quantity === "number" ? item.quantity : 0,
    unitPrice:
      typeof item.unit_price === "number" ? item.unit_price : 0,
    lineTotal:
      typeof item.line_total === "number" ? item.line_total : 0,
  }));
  if (
    typeof cart.subtotal !== "number" ||
    typeof cart.total !== "number"
  ) {
    return undefined;
  }
  return {
    ...(restaurant &&
    typeof restaurant.restaurant_id === "string" &&
    typeof restaurant.name === "string"
      ? {
          restaurant: {
            id: restaurant.restaurant_id,
            name: restaurant.name,
          },
        }
      : {}),
    items,
    subtotal: cart.subtotal,
    total: cart.total,
  };
}

function mapOrderPreview(output: unknown): ChatOrderPreview | undefined {
  if (!isRecord(output) || output.ok !== true) return undefined;
  const data = isRecord(output.data) ? output.data : null;
  const restaurant = isRecord(data?.restaurant) ? data.restaurant : null;
  if (
    !data ||
    !restaurant ||
    typeof restaurant.restaurant_id !== "string" ||
    typeof restaurant.name !== "string" ||
    !Array.isArray(data.items) ||
    typeof data.subtotal !== "number" ||
    typeof data.total !== "number"
  ) {
    return undefined;
  }
  const estimated = isRecord(data.estimated_delivery)
    ? data.estimated_delivery
    : null;
  return {
    restaurant: {
      id: restaurant.restaurant_id,
      name: restaurant.name,
    },
    items: data.items.filter(isRecord).map((item) => ({
      dishId:
        typeof item.dish_id === "string" ? item.dish_id : "",
      name: typeof item.name === "string" ? item.name : "Menu item",
      quantity:
        typeof item.quantity === "number" ? item.quantity : 0,
      unitPrice:
        typeof item.unit_price === "number" ? item.unit_price : 0,
      lineTotal:
        typeof item.line_total === "number" ? item.line_total : 0,
    })),
    subtotal: data.subtotal,
    charges: Array.isArray(data.charges)
      ? data.charges.filter(isRecord).map((charge) => ({
          label:
            typeof charge.label === "string"
              ? charge.label
              : "Charge",
          amount:
            typeof charge.amount === "number" ? charge.amount : 0,
        }))
      : [],
    total: data.total,
    estimatedDelivery: {
      available:
        typeof estimated?.available === "boolean"
          ? estimated.available
          : false,
      approximate:
        typeof estimated?.approximate === "boolean"
          ? estimated.approximate
          : false,
      minutes:
        typeof estimated?.minutes === "number"
          ? estimated.minutes
          : null,
      distanceKm:
        typeof estimated?.distance_km === "number"
          ? estimated.distance_km
          : null,
    },
  };
}

function mapOrderStatus(output: unknown): ChatOrderStatus | undefined {
  if (!isRecord(output) || output.ok !== true) return undefined;
  const data = isRecord(output.data) ? output.data : null;
  const order = isRecord(data?.order) ? data.order : null;
  if (
    !order ||
    typeof order.order_id !== "string" ||
    typeof order.order_number !== "string" ||
    typeof order.status !== "string" ||
    typeof order.subtotal !== "number" ||
    typeof order.total !== "number"
  ) {
    return undefined;
  }
  const status = order.status as OrderStatus;
  const items = Array.isArray(data?.items) ? data.items : [];
  const statusHistory = Array.isArray(data?.status_history)
    ? data.status_history
    : [];
  return {
    id: order.order_id,
    orderNumber: order.order_number,
    ...(typeof order.restaurant_name === "string"
      ? { restaurantName: order.restaurant_name }
      : {}),
    status,
    subtotal: order.subtotal,
    total: order.total,
    ...(typeof order.placed_at === "string"
      ? { placedAt: order.placed_at }
      : {}),
    ...(typeof order.status_changed_at === "string"
      ? { statusChangedAt: order.status_changed_at }
      : {}),
    ...(typeof order.estimated_delivery_at === "string"
      ? { estimatedDeliveryAt: order.estimated_delivery_at }
      : {}),
    items: items.filter(isRecord).map((item) => ({
      dishName:
        typeof item.dish_name === "string"
          ? item.dish_name
          : "Menu item",
      quantity:
        typeof item.quantity === "number" ? item.quantity : 0,
      unitPrice:
        typeof item.unit_price === "number" ? item.unit_price : 0,
      lineTotal:
        typeof item.line_total === "number" ? item.line_total : 0,
    })),
    statusHistory: statusHistory.filter(isRecord).map((event) => ({
      fromStatus:
        typeof event.from_status === "string"
          ? (event.from_status as OrderStatus)
          : null,
      toStatus: event.to_status as OrderStatus,
      createdAt:
        typeof event.created_at === "string"
          ? event.created_at
          : "",
    })),
  };
}

function mapPlacedOrCancelledOrder(
  output: unknown,
): ChatOrderStatus | undefined {
  if (!isRecord(output) || output.ok !== true) return undefined;
  const data = isRecord(output.data) ? output.data : null;
  if (
    !data ||
    typeof data.order_id !== "string" ||
    typeof data.order_number !== "string" ||
    typeof data.status !== "string" ||
    typeof data.subtotal !== "number" ||
    typeof data.total !== "number"
  ) {
    return undefined;
  }
  return {
    id: data.order_id,
    orderNumber: data.order_number,
    status: data.status as OrderStatus,
    subtotal: data.subtotal,
    total: data.total,
    ...(typeof data.status_changed_at === "string"
      ? { statusChangedAt: data.status_changed_at }
      : {}),
    items: [],
    statusHistory: [],
  };
}

function addedDishNameFromOutput(
  name: string,
  input: unknown,
  output: unknown,
): string | undefined {
  if (name !== "add_to_cart" || !isRecord(input) || !isRecord(output)) {
    return undefined;
  }
  if (output.ok !== true || typeof input.dish_id !== "string") {
    return undefined;
  }
  const data = isRecord(output.data) ? output.data : null;
  const cart = isRecord(data?.cart) ? data.cart : null;
  if (!cart || !Array.isArray(cart.items)) return undefined;
  const addedItem = cart.items.find(
    (item) => isRecord(item) && item.dish_id === input.dish_id,
  );
  return isRecord(addedItem) && typeof addedItem.name === "string"
    ? addedItem.name
    : undefined;
}

export function extractToolExecutions(
  message: ChatMessage,
): ToolExecution[] {
  const executions: ToolExecution[] = [];
  message.parts.forEach((part, index) => {
    const record = part as unknown as Record<string, unknown>;
    if (!isRecord(record)) return;
    if (
      record.type !== "dynamic-tool" &&
      (typeof record.type !== "string" ||
        !record.type.startsWith("tool-"))
    ) {
      return;
    }
    const name = toolNameFromPart(record);
    if (!name) return;
    const toolCallId =
      typeof record.toolCallId === "string"
        ? record.toolCallId
        : undefined;
    const state =
      typeof record.state === "string"
        ? record.state
        : "input-streaming";
    let status: ToolExecutionStatus = "running";
    if (state === "output-available") status = "completed";
    if (state === "output-error" || state === "output-denied") {
      status = "failed";
    }
    const summary =
      status === "failed"
        ? typeof record.errorText === "string"
          ? redactSensitiveText(record.errorText)
          : "Tool request failed."
        : status === "completed"
          ? summarizeOutput(name, record.output)
          : toolDescription(name);
    const addedDishName = addedDishNameFromOutput(
      name,
      record.input,
      record.output,
    );

    const execution: ToolExecution = {
      key: toolCallId ?? `${name}-${index}`,
      ...(toolCallId ? { toolCallId } : {}),
      name,
      status,
      succeeded:
        status === "completed" &&
        isRecord(record.output) &&
        record.output.ok === true,
      summary,
      ...(addedDishName ? { addedDishName } : {}),
      restaurants: mapRestaurantResults(record.output),
      dishes: mapMenuResults(record.output),
      ...(name === "view_cart"
        ? { cart: mapCartResults(record.output) }
        : {}),
      ...(name === "preview_order"
        ? { orderPreview: mapOrderPreview(record.output) }
        : {}),
      ...(name === "track_order"
        ? { orderStatus: mapOrderStatus(record.output) }
        : {}),
      ...(name === "place_order" || name === "cancel_order"
        ? {
            orderStatus: mapPlacedOrCancelledOrder(record.output),
          }
        : {}),
    };
    const existingIndex = executions.findIndex(
      (item) => item.key === execution.key,
    );
    if (existingIndex < 0) {
      executions.push(execution);
    } else {
      const existing = executions[existingIndex];
      const statusPriority: Record<ToolExecutionStatus, number> = {
        running: 1,
        completed: 2,
        failed: 3,
      };
      executions[existingIndex] = {
        ...existing,
        ...execution,
        status:
          statusPriority[execution.status] >= statusPriority[existing.status]
            ? execution.status
            : existing.status,
        summary:
          execution.status === "completed" ||
          execution.status === "failed"
            ? execution.summary
            : existing.summary,
        restaurants:
          execution.restaurants.length > 0
            ? execution.restaurants
            : existing.restaurants,
        dishes:
          execution.dishes.length > 0
            ? execution.dishes
            : existing.dishes,
        cart: execution.cart ?? existing.cart,
        orderPreview:
          execution.orderPreview ?? existing.orderPreview,
        orderStatus:
          execution.orderStatus ?? existing.orderStatus,
      };
    }
  });
  return executions;
}
