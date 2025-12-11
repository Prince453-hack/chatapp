import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

// Simple JWT verification for Edge Runtime
function isValidJWT(token: string): boolean {
  try {
    // Basic JWT format check (has 3 parts separated by dots)
    const parts = token.split(".");
    if (parts.length !== 3) {
      return false;
    }

    // Decode the payload (basic check)
    const payload = JSON.parse(atob(parts[1]));

    // Check if token has required fields and is not expired
    if (!payload.id || !payload.username || !payload.exp) {
      return false;
    }

    // Check expiration
    const now = Math.floor(Date.now() / 1000);
    return payload.exp > now;
  } catch (error) {
    console.error("JWT validation error:", error);
    return false;
  }
}

export function middleware(request: NextRequest) {
  const token = request.cookies.get("auth-token")?.value;
  const isValid = token ? isValidJWT(token) : false;

  // Check if the request is for the login page (root)
  if (request.nextUrl.pathname === "/") {
    if (token && isValid) {
      return NextResponse.redirect(new URL("/dashboard", request.url));
    }

    // Clear invalid token if exists
    if (token && !isValid) {
      const response = NextResponse.next();
      response.cookies.set("auth-token", "", {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "strict",
        maxAge: 0,
      });
      return response;
    }
  }

  // Check if the request is for the dashboard
  if (request.nextUrl.pathname.startsWith("/dashboard")) {
    if (!token) {
      return NextResponse.redirect(new URL("/", request.url));
    }

    if (!isValid) {
      // Clear invalid token and redirect to login
      const response = NextResponse.redirect(new URL("/", request.url));
      response.cookies.set("auth-token", "", {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "strict",
        maxAge: 0,
      });
      return response;
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/", "/dashboard/:path*"],
};
