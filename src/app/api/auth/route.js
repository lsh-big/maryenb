import { NextResponse } from "next/server";
import { AuthInputError, authenticate, getUser, logout, normalizedAuthEmail } from "../../../lib/auth";
import { authRetryAfter } from "../../../lib/auth-rate-limit";
import { isVirtualDatabase } from "../../../lib/database-mode";
import { localDemoAdminAvailable } from "../../../lib/local-demo-admin";
import { hasSameOrigin, shopOrigin } from "../../../lib/request-origin";

const headers = { "Cache-Control": "no-store" };

export async function GET(request) {
  return NextResponse.json({
    user: await getUser(), guestEnabled: isVirtualDatabase(), demoAdminEnabled: localDemoAdminAvailable(request),
  }, { headers });
}

export async function POST(request) {
  if (!hasSameOrigin(request)) return NextResponse.json({ error: "잘못된 요청입니다." }, { status: 403, headers });
  try {
    const body = await request.json().catch(() => { throw new AuthInputError("잘못된 요청입니다."); });
    if (!body || typeof body !== "object" || !["login", "signup", "guest", "logout"].includes(body.action)) throw new AuthInputError("잘못된 요청입니다.");
    const { action, ...input } = body;
    const secure = new URL(shopOrigin(request)).protocol === "https:";
    const cookieOptions = { httpOnly: true, sameSite: "lax", secure, path: "/" };
    if (action === "logout") {
      await logout();
      const response = NextResponse.json({ user: null }, { headers });
      response.cookies.set("maryenb-session", "", { ...cookieOptions, maxAge: 0 });
      return response;
    }
    if (action === "guest" && !isVirtualDatabase()) throw new AuthInputError("게스트 모드는 시연 환경에서만 사용할 수 있습니다.");
    if (action === "guest") {
      const existing = await getUser();
      if (existing) return NextResponse.json({ user: existing }, { headers });
    } else {
      const retryAfter = await authRetryAfter(request, action, normalizedAuthEmail(input.email));
      if (retryAfter) return NextResponse.json({ error: "인증 요청이 많습니다. 잠시 후 다시 시도해 주세요." }, { status: 429, headers: { ...headers, "Retry-After": String(retryAfter) } });
    }
    const session = await authenticate(action, input, localDemoAdminAvailable(request));
    const response = NextResponse.json({ user: session.user }, { headers });
    response.cookies.set("maryenb-session", session.token, { ...cookieOptions, maxAge: session.maxAge });
    return response;
  } catch (error) {
    if (error instanceof AuthInputError) return NextResponse.json({ error: error.message }, { status: 400, headers });
    return NextResponse.json({ error: "인증 서비스를 이용할 수 없습니다. 잠시 후 다시 시도해 주세요." }, { status: 503, headers });
  }
}
