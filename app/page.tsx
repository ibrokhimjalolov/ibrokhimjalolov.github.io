import Link from "next/link";
import { CopyEmail } from "@/components/CopyEmail";
import { LeetCode } from "@/components/LeetCode";
import { LocalTime } from "@/components/LocalTime";
import { Page } from "@/components/Page";
import { PostList } from "@/components/PostList";
import { Shell } from "@/components/Shell";
import { Work } from "@/components/Work";
import { areas, profiles, results, site, stack } from "@/lib/content";
import { getPosts } from "@/lib/posts";
import styles from "./page.module.css";

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: site.name,
  url: site.url,
  jobTitle: "Software Engineer",
  address: { "@type": "PostalAddress", addressLocality: "Tashkent", addressCountry: "UZ" },
  sameAs: profiles.map((p) => p.href),
};

export default async function Home() {
  const posts = await getPosts();
  return (
    <Page
      skipTo="#about"
      header={
        <>
          <h1>{site.name}</h1>
          <p data-swap>
            <span className="swap">
              <span>Software engineer, Tashkent</span>
              <span aria-hidden="true">
                <LocalTime />
              </span>
            </span>
          </p>
        </>
      }
    >
      <main>
        <div className={styles.intro}>
          <p>
            I design <a href="#llm">LLM infrastructure</a>, <a href="#identity">identity verification</a> and{" "}
            <a href="#high-load">high-load services</a> in Python and Go. Now at <a href="#work">DOMO</a>, and{" "}
            <a href="#awards">ICPC Champion of Uzbekistan</a> in 2022.
          </p>
          <ul>
            <li>
              <a className="link" href={site.resume}>
                Resume
              </a>
            </li>
            <li>
              <a className="link" href={`mailto:${site.email}`}>
                Email
              </a>
            </li>
            {profiles.filter((p) => p.label === "GitHub" || p.label === "LinkedIn").map((p) => (
              <li key={p.label}>
                <a className="link out" href={p.href}>
                  {p.label}
                </a>
              </li>
            ))}
          </ul>
        </div>

        <section id="about" className={styles.section} aria-labelledby="about-h">
          <h2 id="about-h">About</h2>
          <div className={styles.prose}>
            <p>
              My background is algorithms, and I bring that rigour to system design, performance and correctness.
              Since 2022 I have built backends for client projects, a microservices platform, a KYC provider and a
              utility payments company with 2M+ users.
            </p>
          </div>
          <ul className={styles.areas}>
            {areas.map((area) => (
              <li key={area.id} id={area.id}>
                <h3>{area.title}</h3>
                <p>{area.text}</p>
              </li>
            ))}
          </ul>
        </section>

        <section id="work" className={styles.section} aria-labelledby="work-h">
          <h2 id="work-h">Work</h2>
          <Work />
        </section>

        {posts.length > 0 && (
          <section id="blog" className={styles.section} aria-labelledby="blog-h">
            <h2 id="blog-h">Blog</h2>
            <PostList posts={posts.slice(0, 3)} level="h3" />
            <p className={styles.all}>
              <Link className="link" href="/blog/">
                All posts
              </Link>
            </p>
          </section>
        )}

        <section id="awards" className={styles.section} aria-labelledby="awards-h">
          <h2 id="awards-h">Awards</h2>
          <ul className={styles.awards}>
            <li>
              <h3>Champion of Uzbekistan</h3>
              <p>ICPC Northern Eurasia Finals</p>
              <span>2022</span>
            </li>
            {results.map((r) => (
              <li key={r.contest}>
                <h3>{r.result}</h3>
                <p>{r.contest}</p>
                <span>{r.year}</span>
              </li>
            ))}
          </ul>
        </section>

        <section id="leetcode" className={styles.section} aria-labelledby="leetcode-h">
          <h2 id="leetcode-h">LeetCode</h2>
          <LeetCode />
        </section>

        <section id="stack" className={styles.section} aria-labelledby="stack-h">
          <h2 id="stack-h">Stack</h2>
          <dl className={styles.stack}>
            {stack.map((s) => (
              <div key={s.group}>
                <dt>{s.group}</dt>
                <dd>{s.items}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section id="shell" className={styles.section} aria-labelledby="shell-h">
          <h2 id="shell-h">Shell</h2>
          <Shell />
        </section>
      </main>

      <footer id="contact" className={styles.section}>
        <h2>Contact</h2>
        <CopyEmail />
        <ul className={styles.contact}>
          {profiles.map((p) => (
            <li key={p.label}>
              <a className="link out" href={p.href}>
                {p.label}
              </a>
            </li>
          ))}
        </ul>
      </footer>

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
    </Page>
  );
}
