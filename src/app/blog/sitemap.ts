import type { MetadataRoute } from "next";
import { getPublishedPosts } from "@/lib/blog";
import { getBlogCanonicalUrl } from "@/lib/blog-seo";
import { absoluteUrl } from "@/lib/seo";

export const dynamic = "force-static";

export default async function blogSitemap(): Promise<MetadataRoute.Sitemap> {
  const posts = await getPublishedPosts();
  const latestPostUpdate = posts
    .map((post) => post.updatedAt || post.publishedAt)
    .filter((date): date is string => Boolean(date))
    .sort()
    .at(-1);

  const urls: MetadataRoute.Sitemap = [{
    url: absoluteUrl("/blog/"),
    lastModified: latestPostUpdate,
    changeFrequency: "daily",
    priority: 0.8,
  }];
  for (const post of posts) {
    const url = absoluteUrl(`/blog/${post.slug}/`);
    if (getBlogCanonicalUrl(post) !== url) continue;
    urls.push({
      url,
      lastModified: post.updatedAt || post.publishedAt || undefined,
      changeFrequency: "monthly",
      priority: 0.7,
    });
  }
  return urls;
}
