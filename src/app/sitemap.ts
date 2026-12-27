import type { MetadataRoute } from "next";
import { site } from "@/config/site";
import { getAllPosts } from "@/content/news";
import { getEvents } from "@/payload/queries/cached";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const pages = ["", "/about", "/ecosystem", "/jobs", "/programs", "/events", "/news", "/contact", "/privacy"].map((path) => ({
    url: `${site.url}${path}`,
  }));
  const posts = getAllPosts().map((p) => ({ url: `${site.url}/news/${p.slug}`, lastModified: p.date }));
  const eventPages = (await getEvents()).map((e) => ({ url: `${site.url}/events/${e.slug}` }));
  return [...pages, ...posts, ...eventPages];
}
