import { HomeContent } from "@/components/home-content";
import { getPublishedPosts } from "@/lib/blog";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const posts = await getPublishedPosts();
  return <HomeContent posts={posts} />;
}
