import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  connect: vi.fn(),
  listTools: vi.fn(),
  close: vi.fn(),
  createToken: vi.fn(),
  revokeToken: vi.fn(),
  transportArguments: [] as unknown[],
}));

vi.mock("server-only", () => ({}));

vi.mock("@modelcontextprotocol/client", () => ({
  Client: class {
    connect = mocks.connect;
    listTools = mocks.listTools;
    close = mocks.close;
  },
  StreamableHTTPClientTransport: class {
    constructor(...arguments_: unknown[]) {
      mocks.transportArguments = arguments_;
    }
  },
}));

vi.mock("../../services/auth", () => ({
  createShortLivedMcpToken: mocks.createToken,
  revokeMcpToken: mocks.revokeToken,
}));

import {
  createAuthenticatedMcpClient,
  createTimedMcpFetch,
  MCP_REQUEST_TIMEOUT_MS,
  McpBridgeConfigurationError,
  McpToolSetMismatchError,
} from "../../lib/server/mcp-client";

const expectedToolNames = [
  "search_restaurants",
  "get_menu",
  "add_to_cart",
  "view_cart",
  "preview_order",
  "place_order",
  "track_order",
  "cancel_order",
];

describe("server-side authenticated MCP client", () => {
  const database = {};
  const userId = "d57064e3-8aee-4123-9b49-e349a5aa7a0b";
  const token = "short-lived-server-token";

  beforeEach(() => {
    vi.stubEnv("APP_URL", "http://localhost:3000");
    vi.stubEnv("MCP_SERVER_URL", "");
    vi.stubEnv("NODE_ENV", "test");
    mocks.connect.mockReset().mockResolvedValue(undefined);
    mocks.listTools.mockReset().mockResolvedValue({
      tools: expectedToolNames.map((name) => ({ name })),
    });
    mocks.close.mockReset().mockResolvedValue(undefined);
    mocks.createToken.mockReset().mockResolvedValue(token);
    mocks.revokeToken.mockReset().mockResolvedValue(true);
    mocks.transportArguments = [];
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("connects using the official Streamable HTTP transport and checks the exact tool set", async () => {
    const requestSignal = new AbortController().signal;
    const bridge = await createAuthenticatedMcpClient(
      userId,
      database as never,
      requestSignal,
    );

    expect(mocks.createToken).toHaveBeenCalledWith(userId, database);
    expect(mocks.connect).toHaveBeenCalledOnce();
    expect(mocks.listTools).toHaveBeenCalledOnce();
    const transportOptions = mocks.transportArguments[1] as {
      authProvider: { token: () => Promise<string> };
      requestInit: {
        headers: Record<string, string>;
        redirect: string;
        signal: AbortSignal;
      };
      fetch: typeof fetch;
    };
    expect(mocks.transportArguments[0]).toEqual(
      new URL("http://localhost:3000/mcp"),
    );
    expect(transportOptions.requestInit).toMatchObject({
      headers: { Origin: "http://localhost:3000" },
      redirect: "error",
      signal: requestSignal,
    });
    expect(await transportOptions.authProvider.token()).toBe(token);

    await bridge.close();
    await bridge.close();
    expect(mocks.close).toHaveBeenCalledOnce();
    expect(mocks.revokeToken).toHaveBeenCalledOnce();
    expect(mocks.revokeToken).toHaveBeenCalledWith(userId, token, database);
  });

  it("uses a configured remote MCP_SERVER_URL and sends the website APP_URL origin", async () => {
    vi.stubEnv(
      "MCP_SERVER_URL",
      "https://twiggy-genie-7xj6.onrender.com/mcp",
    );
    vi.stubEnv("APP_URL", "https://website.example.com");
    vi.stubEnv("NODE_ENV", "production");

    const bridge = await createAuthenticatedMcpClient(
      userId,
      database as never,
    );

    expect(mocks.transportArguments[0]).toEqual(
      new URL("https://twiggy-genie-7xj6.onrender.com/mcp"),
    );
    expect(mocks.transportArguments[1]).toMatchObject({
      requestInit: {
        headers: { Origin: "https://website.example.com" },
      },
    });
    await bridge.close();
  });

  it("uses APP_URL plus /mcp for local fallback", async () => {
    vi.stubEnv("APP_URL", "http://localhost:3000");
    vi.stubEnv("MCP_SERVER_URL", "");

    await createAuthenticatedMcpClient(userId, database as never);

    expect(mocks.transportArguments[0]).toEqual(
      new URL("http://localhost:3000/mcp"),
    );
    expect(mocks.transportArguments[1]).toMatchObject({
      requestInit: {
        headers: { Origin: "http://localhost:3000" },
      },
    });
  });

  it("fails closed in production when MCP_SERVER_URL is absent", async () => {
    vi.stubEnv("MCP_SERVER_URL", "");
    vi.stubEnv("NODE_ENV", "production");

    await expect(
      createAuthenticatedMcpClient(userId, database as never),
    ).rejects.toBeInstanceOf(McpBridgeConfigurationError);
    expect(mocks.createToken).not.toHaveBeenCalled();
  });

  it.each([
    "http://mcp.example.com/mcp",
    "https://user@mcp.example.com/mcp",
    "https://mcp.example.com/mcp?query=value",
    "https://mcp.example.com/mcp?",
    "https://mcp.example.com/mcp#fragment",
    "https://mcp.example.com/mcp#",
    "https://mcp.example.com/",
    "https://mcp.example.com/mcp/",
  ])("rejects invalid MCP_SERVER_URL %s", async (endpoint) => {
    vi.stubEnv("MCP_SERVER_URL", endpoint);
    vi.stubEnv("NODE_ENV", "production");

    await expect(
      createAuthenticatedMcpClient(userId, database as never),
    ).rejects.toBeInstanceOf(McpBridgeConfigurationError);
    expect(mocks.createToken).not.toHaveBeenCalled();
  });

  it("fails closed without an endpoint and does not issue a bearer token", async () => {
    vi.stubEnv("APP_URL", "");

    await expect(
      createAuthenticatedMcpClient(userId, database as never),
    ).rejects.toBeInstanceOf(McpBridgeConfigurationError);
    expect(mocks.createToken).not.toHaveBeenCalled();
  });

  it("closes the client and revokes only its token when the tool set differs", async () => {
    mocks.listTools.mockResolvedValue({
      tools: expectedToolNames.slice(0, 7).map((name) => ({ name })),
    });

    await expect(
      createAuthenticatedMcpClient(userId, database as never),
    ).rejects.toBeInstanceOf(McpToolSetMismatchError);
    expect(mocks.close).toHaveBeenCalledOnce();
    expect(mocks.revokeToken).toHaveBeenCalledWith(userId, token, database);
  });

  it("revokes its short-lived token after a connection failure", async () => {
    mocks.connect.mockRejectedValue(new Error("connection failed"));
    const consoleError = vi.spyOn(console, "error").mockImplementation(() => {});

    await expect(
      createAuthenticatedMcpClient(userId, database as never),
    ).rejects.toThrow("connection failed");
    expect(mocks.close).toHaveBeenCalledOnce();
    expect(mocks.revokeToken).toHaveBeenCalledWith(userId, token, database);
    expect(consoleError.mock.calls.flat().join(" ")).not.toContain(token);
  });

  it("adds a bounded timeout, combines cancellation, and rejects redirects", async () => {
    const controller = new AbortController();
    let capturedInit: RequestInit | undefined;
    const timedFetch = createTimedMcpFetch(
      async (_input, init) => {
        capturedInit = init;
        return new Response(null, { status: 200 });
      },
      MCP_REQUEST_TIMEOUT_MS,
    );

    await timedFetch("http://localhost:3000/mcp", {
      signal: controller.signal,
    });
    expect(capturedInit?.redirect).toBe("error");
    expect(capturedInit?.signal).toBeDefined();
    controller.abort();
    expect(capturedInit?.signal?.aborted).toBe(true);
  });
});
