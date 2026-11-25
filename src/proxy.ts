import { NextResponse, type NextRequest } from "next/server";
import { getPost } from "@/content/news";

/**
 * Returns a real HTTP 404 for unknown news articles.
 * With Cache Components the page shell streams with a 200 before the slug is checked,
 * so the status code has to be decided here, before rendering starts.
 */
export function proxy(request: NextRequest) {
  const slug = request.nextUrl.pathname.split("/")[2];
  if (slug && !getPost(decodeURIComponent(slug))) {
    // Rewrite to a path with no route so the app's not-found page renders with status 404.
    return NextResponse.rewrite(new URL("/__not-found", request.url));
  }
  return NextResponse.next();
}

export const config = {
  matcher: "/news/:slug",
};
