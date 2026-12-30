"use client";

import { useState } from "react";
import { BlogListing } from "@/components/blog/BlogListing";
import { BlogRetry } from "@/components/blog/BlogRetry";
import { useLiveBlog } from "@/components/blog/useLiveBlog";
import { getPublishedPosts, type BlogCard } from "@/lib/blog";

export function BlogIndexClient({ initialPosts }: { initialPosts: BlogCard[] }) {
  // On a PHP response, keep its current cards through hydration and network errors.
  const [serverRendered] = useState(() =>
    typeof document !== "undefined" && !!document.getElementById("live-blog-listing")
  );
  const { data, error, retry } = useLiveBlog<BlogCard[]>(
    getPublishedPosts,
    serverRendered ? undefined : initialPosts,
  );
  return (
    <>
      {error && <BlogRetry onRetry={retry} />}
      {serverRendered && data === undefined ? (
        <div id="live-blog-listing" suppressHydrationWarning dangerouslySetInnerHTML={{ __html: "" }} />
      ) : (
        <div id="blog-listing">
          <BlogListing posts={data ?? initialPosts} />
        </div>
      )}
      <template id="blog-listing-end" />
    </>
  );
}
