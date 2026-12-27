import "server-only";
import {
  Client,
  StreamableHTTPClientTransport,
  type FetchLike,
} from "@modelcontextprotocol/client";
import type { Database } from "../../db/client";
import { MCP_TOOL_NAMES } from "./mcp-tools";
import {
  createShortLivedMcpToken,
  revokeMcpToken,
} from "../../services/auth";

export const MCP_REQUEST_TIMEOUT_MS = 8_000;

export class McpBridgeConfigurationError extends Error {
  constructor() {
    super("The MCP endpoint configuration is invalid.");
    this.name = "McpBridgeConfigurationError";
  }
}

export class McpToolSetMismatchError extends Error {
  constructor() {
    super("The MCP endpoint does not expose the expected tool set.");
    this.name = "McpToolSetMismatchError";
  }
}

export interface AuthenticatedMcpClient {
  client: Client;
  close: () => Promise<void>;
}

interface McpConnectionConfig {
  endpoint: URL;
  websiteOrigin: string;
}

function parseWebsiteOrigin(appUrl: string | undefined): string {
  if (!appUrl) throw new McpBridgeConfigurationError();

  try {
    const origin = new URL(appUrl);
    if (
      appUrl.trim() !== appUrl ||
      !["http:", "https:"].includes(origin.protocol) ||
      origin.username ||
      origin.password ||
      origin.pathname !== "/" ||
      origin.search ||
      origin.hash
    ) {
      throw new McpBridgeConfigurationError();
    }
    return origin.origin;
  } catch {
    throw new McpBridgeConfigurationError();
  }
}

function parseMcpServerUrl(value: string, production: boolean): URL {
  if (value.trim() !== value) {
    throw new McpBridgeConfigurationError();
  }

  try {
    const endpoint = new URL(value);
    if (
      (production
        ? endpoint.protocol !== "https:"
        : !["http:", "https:"].includes(endpoint.protocol)) ||
      endpoint.username ||
      endpoint.password ||
      endpoint.pathname !== "/mcp" ||
      value.includes("?") ||
      value.includes("#")
    ) {
      throw new McpBridgeConfigurationError();
    }
    return endpoint;
  } catch {
    throw new McpBridgeConfigurationError();
  }
}

function getMcpConnectionConfig(): McpConnectionConfig {
  const appUrl = process.env.APP_URL;
  const websiteOrigin = parseWebsiteOrigin(appUrl);
  const configuredEndpoint = process.env.MCP_SERVER_URL;
  const production = process.env.NODE_ENV === "production";

  if (configuredEndpoint) {
    return {
      endpoint: parseMcpServerUrl(configuredEndpoint, production),
      websiteOrigin,
    };
  }

  if (production) throw new McpBridgeConfigurationError();
  return {
    endpoint: new URL("/mcp", websiteOrigin),
    websiteOrigin,
  };
}

export function createTimedMcpFetch(
  fetcher: FetchLike = fetch,
  timeoutMs = MCP_REQUEST_TIMEOUT_MS,
): FetchLike {
  return (input, init) => {
    const signals = [AbortSignal.timeout(timeoutMs)];
    if (init?.signal) signals.push(init.signal);
    return fetcher(input, {
      ...init,
      redirect: "error",
      signal: AbortSignal.any(signals),
    });
  };
}

export async function createAuthenticatedMcpClient(
  userId: string,
  database: Database,
  requestSignal?: AbortSignal,
): Promise<AuthenticatedMcpClient> {
  const { endpoint, websiteOrigin } = getMcpConnectionConfig();
  const token = await createShortLivedMcpToken(userId, database);
  let client: Client | undefined;
  let closePromise: Promise<void> | undefined;

  const close = (): Promise<void> => {
    if (!closePromise) {
      closePromise = (async () => {
        let cleanupError: unknown;
        if (client) {
          try {
            await client.close();
          } catch (error) {
            cleanupError = error;
          }
        }
        try {
          await revokeMcpToken(userId, token, database);
        } catch (error) {
          cleanupError ??= error;
        }
        if (cleanupError) throw cleanupError;
      })();
    }
    return closePromise;
  };

  try {
    const transport = new StreamableHTTPClientTransport(endpoint, {
      authProvider: { token: async () => token },
      requestInit: {
        headers: { Origin: websiteOrigin },
        redirect: "error",
        ...(requestSignal ? { signal: requestSignal } : {}),
      },
      fetch: createTimedMcpFetch(),
    });
    client = new Client(
      { name: "twiggy-genie-gemini-bridge", version: "1.0.0" },
      { versionNegotiation: { mode: "auto" } },
    );
    await client.connect(transport);

    const listedTools = await client.listTools();
    const expectedNames = [...MCP_TOOL_NAMES].sort();
    const actualNames = listedTools.tools.map(({ name }) => name).sort();
    if (
      actualNames.length !== expectedNames.length ||
      new Set(actualNames).size !== expectedNames.length ||
      expectedNames.some((name, index) => actualNames[index] !== name)
    ) {
      throw new McpToolSetMismatchError();
    }

    return {
      client,
      close,
    };
  } catch (error) {
    try {
      await close();
    } catch {
      console.error("MCP client cleanup failed.");
    }
    throw error;
  }
}
