"use client";

import Link from "next/link";
import type { BlogPost } from "@/lib/blog-types";
import { formatDate } from "@/lib/hackathon-types";
import { trackEngagement } from "@/lib/track";
import { BlogCardArt } from "./BlogCardArt";

const blogCoverImages: Record<string, string> = {
  "first-hackathon-survival-guide": "/blog/students-collaborate.jpg",
  "how-to-find-the-perfect-hackathon-team": "/blog/hackathon-coding.jpg",
  "anatomy-of-a-winning-hackathon-pitch": "/blog/pitch-presentation.jpg",
  "organizing-your-first-hackathon-in-sri-lanka": "/blog/conference-audience.jpg",
  "should-you-build-or-learn-at-a-hackathon": "/blog/students-collaborate.jpg",
  "avoiding-burnout-during-a-48-hour-hackathon": "/blog/hackathon-coding.jpg",
  "choosing-the-right-tech-stack-for-a-hackathon": "/blog/code-screen.jpg",
  "winning-ai-hackathons-without-a-phd": "/blog/ai-chip.jpg",
  "what-to-do-after-the-hackathon-ends": "/blog/pitch-presentation.jpg",
  "the-rise-of-the-sri-lankan-hackathon-scene": "/blog/conference-audience.jpg",
};

/** Select each cover at most once within a rendered group of cards. */
export function getUniqueBlogCovers(posts: BlogPost[]) {
  const seen = new Set<string>();
  const covers = new Map<string, string | null>();

  for (const post of posts) {
    const image = post.image || blogCoverImages[post.slug];
    const normalizedImage = image?.split(/[?#]/, 1)[0].toLowerCase();

    if (!image || !normalizedImage || seen.has(normalizedImage)) {
      covers.set(post.id, null);
      continue;
    }

    seen.add(normalizedImage);
    covers.set(post.id, image);
  }

  return covers;
}

/** A single blog post card, shared by the home section and the blog listing. */
export function BlogCard({
  post,
  coverImage,
}: {
  post: BlogPost;
  coverImage?: string | null;
}) {
  const selectedCover = coverImage === undefined
    ? post.image || blogCoverImages[post.slug]
    : coverImage;

  return (
    <Link
      href={`/blog/${post.slug}`}
      onClick={() => trackEngagement({ type: "blog", event: "click", id: post.id })}
      className="group flex flex-col overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--background)] shadow-sm transition-all duration-200 hover:-translate-y-1 hover:shadow-lg"
    >
      <div className="relative h-40 w-full overflow-hidden">
        {selectedCover ? (
          <>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={selectedCover}
              alt={post.title}
              className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
            <div className="absolute right-4 top-4 rounded-full border border-white/40 bg-black/25 p-2 text-white shadow-lg backdrop-blur-sm">
              <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                <polygon points="12 2 15 8 22 9 17 14 18 20 12 18 6 21 7 14 2 9 9 8"/>
              </svg>
            </div>
            <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-gradient-to-br from-[var(--accent)]/20 via-transparent to-fuchsia-500/25 mix-blend-screen" />
          </>
        ) : (
          <BlogCardArt post={post} />
        )}
        <div className="relative flex h-full items-end justify-between gap-2 p-4">
          <span className="rounded-full bg-white/95 px-2.5 py-0.5 text-xs font-medium text-black">
            {formatDate(post.date)}
          </span>
          {post.type && (
            <span className="rounded-full bg-black/55 px-2.5 py-0.5 text-xs font-medium text-white backdrop-blur-sm">
              {post.type}
            </span>
          )}
        </div>
      </div>
      <div className="flex flex-1 flex-col p-6">
        <h3 className="font-semibold leading-snug text-[var(--foreground)] transition-colors group-hover:text-[var(--accent)]">
          {post.title}
        </h3>
        {post.author && (
          <p className="mt-1 text-xs font-medium text-[var(--muted)]">
            By {post.author}
          </p>
        )}
        <p className="mt-2 flex-1 line-clamp-2 text-sm leading-relaxed text-[var(--muted)]">
          {post.excerpt}
        </p>
        <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-[var(--accent)] transition-all group-hover:translate-x-0.5">
          Read more →
        </span>
      </div>
    </Link>
  );
}
