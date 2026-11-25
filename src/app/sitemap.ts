import type { MetadataRoute } from "next";
import { site } from "@/config/site";
import { getAllPosts } from "@/content/news";

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = ["", "/about", "/ecosystem", "/programs", "/events", "/news", "/contact", "/privacy"].map((path) => ({
    url: `${site.url}${path}`,
  }));
  const posts = getAllPosts().map((p) => ({ url: `${site.url}/news/${p.slug}`, lastModified: p.date }));
  return [...pages, ...posts];
}
