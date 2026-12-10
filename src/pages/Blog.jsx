import { Link, useParams } from "react-router-dom";
import Seo from "../seo/Seo";
import { BLOG_PAGE, BLOG_POSTS, BRAND_NAME, LOGO_URL, SITE_URL, blogPostPath } from "../seo/content";
import { breadcrumbLd } from "../seo/schema";
import NotFound from "./NotFound";
import "./Blog.css";

// /blog (list) and /blog/:slug (post). Posts live in src/seo/content.js.
// Drafts are shown with a DRAFT badge and are noindex; the list page is noindex
// until at least one post is published (draft: false).

const hasPublished = BLOG_POSTS.some((post) => !post.draft);

const formatDate = (value) => {
  const date = value ? new Date(`${value}T00:00:00`) : null;
  return date && !Number.isNaN(date.getTime())
    ? date.toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })
    : "";
};

function DraftBadge() {
  return <span className="blog-draft">Draft</span>;
}

export function BlogList() {
  return (
    <section className="blog site-container" aria-labelledby="blog-title">
      <Seo
        title={BLOG_PAGE.title}
        description={BLOG_PAGE.description}
        path="/blog"
        noindex={!hasPublished}
        jsonLd={[breadcrumbLd([{ name: "Home", path: "/" }, { name: "Blog", path: "/blog" }])]}
      />
      <nav className="blog-crumbs" aria-label="Breadcrumb">
        <Link to="/">Home</Link> <span aria-hidden="true">/</span> <span aria-current="page">Blog</span>
      </nav>
      <h1 id="blog-title" className="blog-title">{BLOG_PAGE.h1}</h1>
      <p className="blog-intro">{BLOG_PAGE.intro}</p>

      <ul className="blog-list">
        {BLOG_POSTS.map((post) => (
          <li key={post.slug} className="blog-card">
            {post.draft && <DraftBadge />}
            <h2 className="blog-card-title">
              <Link to={blogPostPath(post)}>{post.title}</Link>
            </h2>
            <p className="blog-card-desc">{post.description}</p>
            {formatDate(post.date) && <p className="blog-date">{formatDate(post.date)}</p>}
          </li>
        ))}
      </ul>
    </section>
  );
}

export function BlogPost() {
  const { slug } = useParams();
  const post = BLOG_POSTS.find((item) => item.slug === slug);
  if (!post) {
    return <NotFound title="Post not found" message="That blog post doesn't exist. Have a look at the latest drop instead." />;
  }

  const path = blogPostPath(post);
  const jsonLd = [
    breadcrumbLd([{ name: "Home", path: "/" }, { name: "Blog", path: "/blog" }, { name: post.title, path }]),
    ...(post.draft ? [] : [{
      "@context": "https://schema.org",
      "@type": "BlogPosting",
      headline: post.title,
      description: post.description,
      datePublished: post.date || undefined,
      mainEntityOfPage: `${SITE_URL}${path}`,
      author: { "@type": "Organization", name: BRAND_NAME },
      publisher: { "@type": "Organization", name: BRAND_NAME, logo: { "@type": "ImageObject", url: LOGO_URL } },
    }]),
  ];

  return (
    <article className="blog site-container blog-post" aria-labelledby="blog-post-title">
      <Seo title={`${post.title} | ${BRAND_NAME}`} description={post.description} path={path} type="article" noindex={post.draft} jsonLd={jsonLd} />
      <nav className="blog-crumbs" aria-label="Breadcrumb">
        <Link to="/">Home</Link> <span aria-hidden="true">/</span> <Link to="/blog">Blog</Link>
      </nav>
      {post.draft && <DraftBadge />}
      <h1 id="blog-post-title" className="blog-title">{post.title}</h1>
      {formatDate(post.date) && <p className="blog-date">{formatDate(post.date)}</p>}
      <p className="blog-intro">{post.description}</p>

      {post.sections.map((section) => (
        <section key={section.heading} className="blog-section">
          <h2>{section.heading}</h2>
          {section.paragraphs.map((paragraph) => <p key={paragraph.slice(0, 40)}>{paragraph}</p>)}
        </section>
      ))}

      <aside className="blog-shop">
        <h2>Shop the look</h2>
        <p>
          <Link to="/collections/oversized-t-shirts">Oversized t-shirts</Link>
          <Link to="/collections/sweatshirts">Sweatshirts</Link>
          <Link to="/collections/all">All products</Link>
        </p>
      </aside>
    </article>
  );
}

export default BlogList;
