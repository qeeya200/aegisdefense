import { NextResponse, type NextRequest } from "next/server";

const SESSION_COOKIE = "vetrum_session";

/**
 * Fast edge gate for private pages. It only checks whether a session cookie is
 * present; the pages themselves re-validate the session against the database.
 */
export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const privateRoute =
    pathname === "/admin" ||
    pathname.startsWith("/admin/") ||
    pathname === "/library" ||
    pathname.startsWith("/library/");

  if (!privateRoute) return NextResponse.next();
  if (request.cookies.get(SESSION_COOKIE)?.value) return NextResponse.next();

  const url = request.nextUrl.clone();
  url.pathname = "/login";
  url.search = `?next=${encodeURIComponent(pathname)}`;
  return NextResponse.redirect(url);
}

export const config = {
  matcher: ["/admin/:path*", "/library/:path*"],
};
