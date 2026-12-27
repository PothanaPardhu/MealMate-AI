import { NextRequest } from "next/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { config, proxy } from "../../proxy";

const proxySecret = "test-only-trusted-proxy-secret-32-bytes";

function request(
  pathname: string,
  headers: Record<string, string> = {},
): NextRequest {
  return new NextRequest(`https://twiggy.example${pathname}`, { headers });
}

function requestHeader(response: Response, name: string): string | null {
  return response.headers.get(`x-middleware-request-${name}`);
}

describe("Vercel trusted-proxy adapter", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it.each([
    ["198.51.100.7", "198.51.100.7"],
    ["2001:db8::7", "2001:db8::7"],
  ])("injects valid Vercel client IP %s", (input, expected) => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("TRUSTED_PROXY_SECRET", proxySecret);

    const response = proxy(
      request("/api/auth/login", {
        "x-vercel-forwarded-for": input,
        "x-forwarded-for": "203.0.113.9",
        "x-twiggy-proxy-secret": "caller-supplied-secret",
      }),
    );

    expect(requestHeader(response, "x-forwarded-for")).toBe(expected);
    expect(requestHeader(response, "x-twiggy-proxy-secret")).toBe(
      proxySecret,
    );
    expect(response.headers.get("x-twiggy-proxy-secret")).toBeNull();
    expect(response.headers.get("set-cookie")).toBeNull();
  });

  it.each([
    ["missing", {}],
    ["invalid", { "x-vercel-forwarded-for": "not-an-ip" }],
    [
      "comma-separated",
      {
        "x-vercel-forwarded-for": "198.51.100.7, 203.0.113.4",
      },
    ],
  ])("removes trust headers for %s IP input", (_name, headers) => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("TRUSTED_PROXY_SECRET", proxySecret);

    const response = proxy(
      request("/api/auth/login", {
        ...headers,
        "x-forwarded-for": "203.0.113.9",
        "x-twiggy-proxy-secret": "caller-supplied-secret",
      }),
    );

    expect(requestHeader(response, "x-forwarded-for")).toBeNull();
    expect(requestHeader(response, "x-twiggy-proxy-secret")).toBeNull();
  });

  it("removes trust headers when the proxy secret is missing", () => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("TRUSTED_PROXY_SECRET", "");

    const response = proxy(
      request("/api/auth/login", {
        "x-vercel-forwarded-for": "198.51.100.7",
        "x-forwarded-for": "203.0.113.9",
        "x-twiggy-proxy-secret": "caller-supplied-secret",
      }),
    );

    expect(requestHeader(response, "x-forwarded-for")).toBeNull();
    expect(requestHeader(response, "x-twiggy-proxy-secret")).toBeNull();
  });

  it("removes trust headers when the proxy secret is shorter than 32 bytes", () => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("TRUSTED_PROXY_SECRET", "x".repeat(31));

    const response = proxy(
      request("/api/auth/login", {
        "x-vercel-forwarded-for": "198.51.100.7",
      }),
    );

    expect(requestHeader(response, "x-forwarded-for")).toBeNull();
    expect(requestHeader(response, "x-twiggy-proxy-secret")).toBeNull();
  });

  it("passes through unchanged outside production", () => {
    vi.stubEnv("NODE_ENV", "test");
    vi.stubEnv("TRUSTED_PROXY_SECRET", proxySecret);

    const response = proxy(
      request("/api/auth/login", {
        "x-vercel-forwarded-for": "198.51.100.7",
        "x-forwarded-for": "203.0.113.9",
        "x-twiggy-proxy-secret": "caller-supplied-secret",
      }),
    );

    expect(response.headers.get("x-middleware-override-headers")).toBeNull();
    expect(requestHeader(response, "x-forwarded-for")).toBeNull();
    expect(requestHeader(response, "x-twiggy-proxy-secret")).toBeNull();
  });

  it("matches all three protected routes with the exact static matcher", () => {
    expect(config.matcher).toEqual([
      "/api/auth/login",
      "/api/auth/register",
      "/api/eval/token",
    ]);

    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("TRUSTED_PROXY_SECRET", proxySecret);

    for (const pathname of config.matcher) {
      const response = proxy(
        request(pathname, {
          "x-vercel-forwarded-for": "198.51.100.7",
        }),
      );
      expect(requestHeader(response, "x-forwarded-for")).toBe(
        "198.51.100.7",
      );
    }
  });
});
