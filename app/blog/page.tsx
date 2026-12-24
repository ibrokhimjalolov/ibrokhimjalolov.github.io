import type { Metadata } from "next";
import { BlogHeader } from "@/components/BlogHeader";
import { Page } from "@/components/Page";
import { PostList } from "@/components/PostList";
import { site } from "@/lib/content";
import { getPosts } from "@/lib/posts";
import styles from "./blog.module.css";

const title = `Blog, ${site.name}`;
const description = "Notes on backends, AI infrastructure and algorithms.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/blog/" },
  openGraph: { type: "website", url: "/blog/", title, description, images: "/opengraph-image.png" },
};

export default async function Blog() {
  const posts = await getPosts();
  return (
    <Page header={<BlogHeader current />} skipTo="#posts">
      <main id="posts" className={styles.index}>
        <p className={styles.lead}>{description}</p>
        {posts.length > 0 ? <PostList posts={posts} /> : <p>Nothing here yet.</p>}
      </main>
    </Page>
  );
}
