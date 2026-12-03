import type { BlogPost } from "@/lib/blog-types";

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

export function getBlogCoverImage(post: BlogPost) {
  return post.image || blogCoverImages[post.slug] || null;
}
