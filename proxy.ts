import { isIP } from "node:net";
import { NextResponse, type NextRequest } from "next/server";

const FORWARDED_FOR_HEADER = "x-forwarded-for";
const TRUSTED_PROXY_SECRET_HEADER = "x-twiggy-proxy-secret";
const VERCEL_FORWARDED_FOR_HEADER = "x-vercel-forwarded-for";

function validClientIp(value: string | null): string | null {
  if (!value) return null;
  const trimmed = value.trim();
  return trimmed && isIP(trimmed) !== 0 ? trimmed : null;
}

function validProxySecret(value: string | undefined): value is string {
  return value !== undefined && Buffer.byteLength(value, "utf8") >= 32;
}

export function proxy(request: NextRequest): NextResponse {
  if (process.env.NODE_ENV !== "production") {
    return NextResponse.next();
  }

  const requestHeaders = new Headers(request.headers);
  requestHeaders.delete(FORWARDED_FOR_HEADER);
  requestHeaders.delete(TRUSTED_PROXY_SECRET_HEADER);

  const clientIp = validClientIp(
    request.headers.get(VERCEL_FORWARDED_FOR_HEADER),
  );
  const proxySecret = process.env.TRUSTED_PROXY_SECRET;

  if (clientIp && validProxySecret(proxySecret)) {
    requestHeaders.set(FORWARDED_FOR_HEADER, clientIp);
    requestHeaders.set(TRUSTED_PROXY_SECRET_HEADER, proxySecret);
  }

  return NextResponse.next({
    request: { headers: requestHeaders },
  });
}

export const config = {
  matcher: [
    "/api/auth/login",
    "/api/auth/register",
    "/api/eval/token",
  ],
};
