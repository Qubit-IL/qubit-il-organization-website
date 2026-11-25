import type { NextConfig } from "next";
import createMDX from "@next/mdx";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  pageExtensions: ["js", "jsx", "md", "mdx", "ts", "tsx"],
  // Paths from the previous qubit-il.com site, so existing links and bookmarks keep working.
  // Temporary (307) on purpose: some of these sections may return as their own pages.
  async redirects() {
    const map: [string, string][] = [
      ["/launchpad", "/programs#launchpad"],
      ["/leap", "/programs#launchpad"],
      ["/fellows", "/programs#fellows"],
      ["/fellows/zurich", "/news/quantum-fellows-zurich"],
      ["/workshops", "/programs#education"],
      ["/workshops-he", "/programs#education"],
      ["/workshops-v2", "/programs#education"],
      ["/education", "/programs#education"],
      ["/education-he", "/programs#education"],
      ["/courses", "/programs#education"],
      ["/team", "/about#team"],
      ["/join", "/contact"],
      ["/jobs/:path*", "/ecosystem#companies"],
      ["/blog/:path*", "/news"],
      ["/insights", "/news"],
      ["/knowledge/:path*", "/news"],
      ["/newsletter/:path*", "/news"],
      ["/gallery/:path*", "/events"],
      ["/hackathon", "/events"],
      ["/events/:slug", "/events"],
    ];
    return map.map(([source, destination]) => ({ source, destination, permanent: false }));
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

const withMDX = createMDX({});

export default withMDX(nextConfig);
