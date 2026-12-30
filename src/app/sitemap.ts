// src/app/sitemap.ts
import type { MetadataRoute } from "next";
import { VILLAS } from "@/data/villas";
import blogSitemap from "@/app/blog/sitemap";
import { absoluteUrl } from "@/lib/seo";

export const dynamic = "force-static";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: absoluteUrl("/"),
      changeFrequency: "weekly",
      priority: 1,
    },
    {
      url: absoluteUrl("/our-stay/"),
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: absoluteUrl("/about-us/"),
      changeFrequency: "monthly",
      priority: 0.6,
    },
    {
      url: absoluteUrl("/contact/"),
      changeFrequency: "monthly",
      priority: 0.5,
    },
  ];

  const villaRoutes: MetadataRoute.Sitemap = VILLAS.map((villa) => ({
    url: absoluteUrl(`/stays/${villa.slug}/`),
    changeFrequency: "weekly",
    priority: 0.9,
  }));

  const blogRoutes = await blogSitemap();
  return [...staticRoutes, ...villaRoutes, ...blogRoutes];
}
