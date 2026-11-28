import { NextRequest, NextResponse } from "next/server";
import { jwtDecode } from "jwt-decode";

export const authRoutes = [
  "/login",
  "/signup",
  "/verify-email",
  "/forget-password",
  "/reset-password",
];

const roleBasedPrivateRoutes: Record<string, RegExp[]> = {
  SUPER_ADMIN: [/^\/admin/],
  ADMIN: [/^\/admin/],
  TENANT: [/^\/tenant/],
  USER: [/^\/user/],
  super_admin: [/^\/admin/],
  admin: [/^\/admin/],
  tenant: [/^\/tenant/],
  user: [/^\/user/],
};

export const middleware = async (request: NextRequest) => {
  const { pathname } = request.nextUrl;
  const token = request.cookies.get("accessToken")?.value;

  let userInfo: { role?: string } | null = null;
  if (token) {
    try {
      userInfo = jwtDecode<{ role?: string }>(token);
    } catch {
      userInfo = null;
    }
  }

  const isAuthRoute = authRoutes.some((route) => pathname.startsWith(route));

  // 1. Not logged in
  if (!userInfo) {
    if (isAuthRoute) {
      return NextResponse.next();
    }
    return NextResponse.redirect(new URL("/login", request.url));
  }

  const role = userInfo.role?.toLowerCase();

  // 2. Already logged in, accessing auth route or root "/"
  if (isAuthRoute || pathname === "/") {
    if (role === "super_admin" || role === "admin") {
      return NextResponse.redirect(new URL("/admin", request.url));
    } else if (role === "tenant") {
      return NextResponse.redirect(new URL("/tenant", request.url));
    } else {
      return NextResponse.redirect(new URL("/user", request.url));
    }
  }

  // 3. Role-based protection for dashboard routes
  if (role && roleBasedPrivateRoutes[role]) {
    const allowed = roleBasedPrivateRoutes[role].some((pattern) => pattern.test(pathname));
    if (allowed) {
      return NextResponse.next();
    }

    if (role === "super_admin" || role === "admin") {
      return NextResponse.redirect(new URL("/admin", request.url));
    } else if (role === "tenant") {
      return NextResponse.redirect(new URL("/tenant", request.url));
    } else {
      return NextResponse.redirect(new URL("/user", request.url));
    }
  }

  return NextResponse.next();
};

export const config = {
  matcher: [
    "/admin/:path*",
    "/tenant/:path*",
    "/user/:path*",
    "/login",
    "/signup",
    "/verify-email",
    "/forget-password",
    "/reset-password",
    "/",
  ],
};
