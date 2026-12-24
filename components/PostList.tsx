import Link from "next/link";
import { ViewTransition } from "react";
import { formatPostDate, type Post } from "@/lib/posts";
import { Glide } from "./Glide";
import styles from "./PostList.module.css";

export function PostList({ posts, level: Title = "h2" }: { posts: Post[]; level?: "h2" | "h3" }) {
  return (
    <Glide className={styles.list}>
      <ul>
        {posts.map((post) => (
          <li key={post.slug}>
            <Link href={`/blog/${post.slug}/`} data-glide data-swap>
              {/* The same name on the post page: the title travels there and grows. */}
              <ViewTransition name={`post-${post.slug}`} share="morph" default="none">
                <Title>{post.title}</Title>
              </ViewTransition>
              <span className={styles.text}>
                {post.sample && "Sample. "}
                {post.description}
              </span>
              <span className={`swap ${styles.date}`}>
                <time dateTime={post.date}>{formatPostDate(post.date)}</time>
                <span aria-hidden="true">{post.minutes} min read</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </Glide>
  );
}
