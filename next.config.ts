import type { NextConfig } from "next";
import createMDX from "@next/mdx";
import { withPayload } from "@payloadcms/next/withPayload";
import { events } from "./src/content/events";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  pageExtensions: ["js", "jsx", "md", "mdx", "ts", "tsx"],
  experimental: {
    // Two root layouts (the site and Payload's /admin), so unmatched URLs need one 404 outside both.
    globalNotFound: true,
  },
  images: {
    // Images uploaded through Payload live in the public Blob store.
    remotePatterns: [{ protocol: "https", hostname: "*.public.blob.vercel-storage.com" }],
  },
  // Paths from the previous qubit-il.com site, so existing links and bookmarks keep working.
  // Temporary (307) on purpose: some of these sections may return as their own pages.
  async redirects() {
    const map: [string, string][] = [
      ["/launchpad", "/programs#launchpad"],
      ["/leap", "/programs#launchpad"],
      ["/fellows", "/programs#fellows"],
      ["/fellows/zurich", "/news/quantum-fellows-zurich"],
      ["/workshops", "/programs#workshops"],
      ["/workshops-he", "/programs#workshops"],
      ["/workshops-v2", "/programs#workshops"],
      ["/education", "/programs#schools"],
      ["/education-he", "/programs#schools"],
      ["/courses", "/programs#education"],
      ["/team", "/about#team"],
      ["/join", "/contact"],
      // Each Company's own board on the old site.
      ["/jobs/:company", "/jobs"],
      ["/blog/:path*", "/news"],
      ["/insights", "/news"],
      ["/knowledge/:path*", "/news"],
      ["/newsletter/:path*", "/news"],
      ["/gallery/:path*", "/events"],
      ["/hackathon", "/events"],
      ["/quantumnow", "/events/quantumnow-2027"],
    ];
    // Old event pages were addressed by id (/events/<uuid>); send each to its new page. The ids are fixed
    // history, so they're read from the Events seed source (src/content), not Payload.
    for (const e of events) if (e.legacyId) map.push([`/events/${e.legacyId}`, `/events/${e.slug}`]);
    return map.map(([source, destination]) => ({ source, destination, permanent: false }));
  },
  turbopack: {
    rules: {
      "*.css": {
        // Our own stylesheets only. Re-labelling a package's `*.module.css` as plain CSS strips its
        // scoped class names (payload-totp's setup and code screens rendered unstyled).
        condition: { not: "foreign" },
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

const withMDX = createMDX({});

export default withPayload(withMDX(nextConfig), { devBundleServerPackages: false });
