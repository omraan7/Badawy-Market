import { NextResponse, type NextRequest } from "next/server";
import { AUTH_COOKIE } from "@/features/auth/constants";
import { defaultLocale, isLocale, localeCookie } from "@/i18n/config";

// Admin pages that do not need the login cookie.
const PUBLIC_ADMIN_PAGES = ["login", "forgot-password", "reset-password"];

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const [, first, section, page] = pathname.split("/");

  // 1) No language in the URL: add it (saved choice, otherwise the default language).
  if (!first || !isLocale(first)) {
    const saved = request.cookies.get(localeCookie)?.value;
    const locale = saved && isLocale(saved) ? saved : defaultLocale;
    const url = request.nextUrl.clone();
    url.pathname = `/${locale}${pathname === "/" ? "" : pathname}`;
    return NextResponse.redirect(url);
  }

  // 2) Admin pages need the login cookie (real validation happens in the admin layout).
  if (section === "admin" && page && !PUBLIC_ADMIN_PAGES.includes(page) && !request.cookies.get(AUTH_COOKIE)) {
    const url = request.nextUrl.clone();
    url.pathname = `/${first}/admin/login`;
    url.search = "";
    return NextResponse.redirect(url);
  }
  return NextResponse.next();
}

export const config = { matcher: ["/((?!api|_next|.*\\..*).*)"] };
