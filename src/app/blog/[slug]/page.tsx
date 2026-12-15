import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import {
  formatPublishedDate,
  getBlogPostBySlug,
  getCmsContent,
  getSiteBaseUrl,
} from '@/lib/cms';
import { ResilientImage } from '@/components/ResilientImage';

export const dynamic = 'force-dynamic';

interface BlogArticlePageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: BlogArticlePageProps): Promise<Metadata> {
  const { slug } = await params;
  const post = await getBlogPostBySlug(slug);
  if (!post) {
    return {
      title: 'Article Not Found — Kestrel',
    };
  }

  const baseUrl = getSiteBaseUrl();
  const { seo } = post;

  return {
    title: seo.title,
    description: seo.description,
    alternates: {
      canonical: `/blog/${post.slug}`,
    },
    openGraph: {
      type: 'article',
      title: seo.ogTitle,
      description: seo.ogDescription,
      url: `${baseUrl}/blog/${post.slug}`,
      publishedTime: post.publishedAt,
      authors: [post.author.name],
      ...(seo.ogImage ? { images: [{ url: seo.ogImage }] } : {}),
    },
    twitter: {
      card: 'summary_large_image',
      title: seo.ogTitle,
      description: seo.ogDescription,
      ...(seo.ogImage ? { images: [seo.ogImage] } : {}),
    },
  };
}

export default async function BlogArticlePage({
  params,
}: BlogArticlePageProps) {
  const { slug } = await params;
  const [cms, post] = await Promise.all([
    getCmsContent(),
    getBlogPostBySlug(slug),
  ]);

  if (!post) {
    notFound();
  }

  const baseUrl = getSiteBaseUrl();

  const articleJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: post.title,
    description: post.excerpt,
    datePublished: post.publishedAt,
    author: {
      '@type': 'Person',
      name: post.author.name,
      jobTitle: post.author.role,
    },
    publisher: {
      '@type': 'Organization',
      name: cms.siteSettings.legalName,
      url: baseUrl,
    },
    mainEntityOfPage: `${baseUrl}/blog/${post.slug}`,
  };

  return (
    <div className="bg-white min-h-full">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleJsonLd) }}
      />

      <article className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-16 space-y-10">
        <nav aria-label="Breadcrumb">
          <Link
            href="/blog"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            All Articles
          </Link>
        </nav>

        <header className="space-y-5">
          <div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm text-slate-500">
            <Link
              href={`/blog?category=${encodeURIComponent(post.categorySlug)}`}
              className="font-medium text-blue-800 hover:text-blue-900"
            >
              {post.categoryName}
            </Link>
            <span aria-hidden="true">·</span>
            <time dateTime={post.publishedAt} className="tabular-nums">
              {formatPublishedDate(post.publishedAt)}
            </time>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">{post.readingTimeMinutes} min read</span>
          </div>

          <h1
            className="text-3xl sm:text-4xl lg:text-[2.6rem] font-bold tracking-tight text-slate-900 leading-[1.15]"
            style={{ textWrap: 'balance' }}
          >
            {post.title}
          </h1>

          <p className="text-lg text-slate-600 leading-relaxed max-w-3xl">
            {post.excerpt}
          </p>

          <div className="pt-2 text-sm text-slate-700">
            <span className="font-semibold text-slate-900">{post.author.name}</span>
            <span className="text-slate-400 mx-2" aria-hidden="true">
              —
            </span>
            <span className="text-slate-600">{post.author.role}</span>
          </div>
        </header>

        <ResilientImage
          src={post.coverImageUrl}
          alt={post.coverImageAlt}
          priority
          containerClassName="w-full aspect-[16/9] rounded-xl overflow-hidden border border-slate-200 bg-slate-100"
          className="w-full h-full object-cover"
        />

        <div className="max-w-3xl space-y-10 pt-2">
          {post.sections.map((section) => (
            <section key={section.heading} className="space-y-4">
              <h2 className="text-2xl font-semibold tracking-tight text-slate-900">
                {section.heading}
              </h2>
              <div className="space-y-4">
                {section.paragraphs.map((paragraph, idx) => (
                  <p
                    key={idx}
                    className="text-base sm:text-[17px] text-slate-700 leading-[1.75]"
                  >
                    {paragraph}
                  </p>
                ))}
              </div>
            </section>
          ))}
        </div>

        <footer className="pt-8 border-t border-slate-200 flex flex-wrap items-center justify-between gap-4">
          <Link
            href="/blog"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-700 hover:text-slate-900 min-h-[40px]"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to all articles
          </Link>
        </footer>
      </article>
    </div>
  );
}
