import { NextResponse, type NextRequest } from "next/server";

// Basic auth for the admin area. Set ADMIN_USER and ADMIN_PASSWORD.
export function proxy(req: NextRequest) {
  const user = process.env.ADMIN_USER || "admin";
  const pass = process.env.ADMIN_PASSWORD;
  const header = req.headers.get("authorization");
  if (pass && header?.startsWith("Basic ")) {
    const [u, p] = atob(header.slice(6)).split(":");
    if (u === user && p === pass) return NextResponse.next();
  }
  return new NextResponse("Authentication required", {
    status: 401,
    headers: { "WWW-Authenticate": 'Basic realm="Quiverdrop admin"' },
  });
}

export const config = { matcher: ["/admin/:path*", "/api/admin/:path*"] };
