import type { Metadata } from "next";
import { ViewTransition } from "react";
import { BlogHeader } from "@/components/BlogHeader";
import { Contents } from "@/components/Contents";
import { CopyLink } from "@/components/CopyLink";
import { Page } from "@/components/Page";
import { PostList } from "@/components/PostList";
import { site } from "@/lib/content";
import { formatPostDate, getAllPosts, getPosts } from "@/lib/posts";
import styles from "../blog.module.css";

type Props = PageProps<"/blog/[slug]">;

export const dynamicParams = false;

export async function generateStaticParams() {
  return (await getAllPosts()).map(({ slug }) => ({ slug }));
}

async function find(params: Props["params"]) {
  const { slug } = await params;
  const [all, posts] = await Promise.all([getAllPosts(), getPosts()]);
  return { post: all.find((p) => p.slug === slug)!, others: posts.filter((p) => p.slug !== slug) };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { post } = await find(params);
  const url = `/blog/${post.slug}/`;
  return {
    title: `${post.title}, ${site.name}`,
    description: post.description,
    alternates: { canonical: url },
    robots: post.sample ? { index: false } : undefined,
    openGraph: {
      type: "article",
      url,
      title: post.title,
      description: post.description,
      publishedTime: post.date,
      images: "/opengraph-image.png",
    },
  };
}

export default async function PostPage({ params }: Props) {
  const { post, others } = await find(params);
  const { Content } = post;

  return (
    <Page header={<BlogHeader />} skipTo="#post">
      <main id="post">
        <Contents headings={post.headings} />
        <article className={styles.article}>
          <ViewTransition name={`post-${post.slug}`} share="morph" default="none">
            <h1>{post.title}</h1>
          </ViewTransition>
          <div className={styles.meta}>
            <p>
              <time dateTime={post.date}>{formatPostDate(post.date)}</time>, {post.minutes} min read
              {post.sample && ". Sample text"}
            </p>
            <CopyLink />
          </div>
          <div className={styles.prose}>
            <Content />
          </div>
          <p className={styles.reply}>
            <a className="link" href={`mailto:${site.email}?subject=${encodeURIComponent(`Re: ${post.title}`)}`}>
              Reply by email
            </a>
          </p>
        </article>
        {others.length > 0 && (
          <section className={styles.more} aria-labelledby="more-h">
            <h2 id="more-h">More posts</h2>
            <PostList posts={others.slice(0, 3)} level="h3" />
          </section>
        )}
      </main>
    </Page>
  );
}
