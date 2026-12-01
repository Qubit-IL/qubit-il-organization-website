import { NextResponse, type NextRequest } from "next/server";
import { getPost } from "@/content/news";
import { getEvent } from "@/content/events";

/**
 * Returns a real HTTP 404 for unknown news articles and events.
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
  const lookup = exists[section];
  if (lookup && slug && !lookup(decodeURIComponent(slug))) {
    // Rewrite to a path with no route so the app's not-found page renders with status 404.
    return NextResponse.rewrite(new URL("/__not-found", request.url));
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/news/:slug", "/events/:slug"],
};
