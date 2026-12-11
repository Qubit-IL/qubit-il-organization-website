import { NextResponse, type NextRequest } from "next/server";
import { getPost } from "@/content/news";
import { getEvent } from "@/content/events";

/**
 * Returns a real HTTP 404 for unknown news articles and events, and tells /admin which page is open.
 * With Cache Components the page shell streams with a 200 before the slug is checked,
 * so the status code has to be decided here, before rendering starts.
 * (Old /events/<uuid> links are redirected in next.config.ts, which runs before this.)
 */
const exists: Record<string, (slug: string) => unknown> = {
  news: getPost,
  events: getEvent,
};

export function proxy(request: NextRequest) {
  const [, section, slug] = request.nextUrl.pathname.split("/");
  if (section === "admin") {
    // After logging in, payload-totp's setup and code screens send the person "back" to the login page,
    // which then redirects to the dashboard. That second redirect happens inside Payload's layout and
    // flashes Next's "Missing <html> and <body>" dev error. Point "back" straight at the dashboard.
    const back = request.nextUrl.searchParams.get("back");
    if (/^\/admin\/(setup|verify)-totp\/?$/.test(request.nextUrl.pathname) && back?.startsWith("/admin/login")) {
      const url = request.nextUrl.clone();
      url.searchParams.set("back", "/admin");
      return NextResponse.redirect(url);
    }
    // /admin's authenticator-code redirects need the page's path, which server components can't see.
    // Set on the request (never trusting one the browser sent), so `headers()` reads it.
    const requestHeaders = new Headers(request.headers);
    requestHeaders.set("x-pathname", request.nextUrl.pathname);
    return NextResponse.next({ request: { headers: requestHeaders } });
  }
  const lookup = exists[section];
  if (lookup && slug && !lookup(decodeURIComponent(slug))) {
    // Rewrite to a path with no route so the app's not-found page renders with status 404.
    return NextResponse.rewrite(new URL("/__not-found", request.url));
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/news/:slug", "/events/:slug", "/admin", "/admin/:path*"],
};
