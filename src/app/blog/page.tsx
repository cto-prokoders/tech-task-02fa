import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';
import {
  formatPublishedDate,
  getBlogCategories,
  getCmsContent,
  getPublishedBlogPosts,
  getSiteBaseUrl,
} from '@/lib/cms';
import { ResilientImage } from '@/components/ResilientImage';

export const dynamic = 'force-dynamic';

interface BlogPageProps {
  searchParams: Promise<{ category?: string; page?: string }>;
}

export async function generateMetadata(): Promise<Metadata> {
  const cms = await getCmsContent();
  const baseUrl = getSiteBaseUrl();
  const { seo } = cms.pages.blog;

  return {
    title: seo.title,
    description: seo.description,
    alternates: {
      canonical: '/blog',
    },
    openGraph: {
      type: 'website',
      title: seo.ogTitle,
      description: seo.ogDescription,
      url: `${baseUrl}/blog`,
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

function buildBlogHref(category?: string, page?: number): string {
  const params = new URLSearchParams();
  if (category) params.set('category', category);
  if (page && page > 1) params.set('page', String(page));
  const qs = params.toString();
  return qs ? `/blog?${qs}` : '/blog';
}

export default async function BlogPage({ searchParams }: BlogPageProps) {
  const resolvedParams = await searchParams;
  const requestedCategory = resolvedParams.category?.trim() || '';
  const parsedPage = Number(resolvedParams.page ?? '1');
  const requestedPage =
    Number.isFinite(parsedPage) && parsedPage > 0 ? Math.floor(parsedPage) : 1;

  const [cms, categories] = await Promise.all([
    getCmsContent(),
    getBlogCategories(),
  ]);

  const activeCategory = categories.some((c) => c.slug === requestedCategory)
    ? requestedCategory
    : '';

  const blogData = await getPublishedBlogPosts({
    categorySlug: activeCategory || undefined,
    page: requestedPage,
    pageSize: 6,
  });

  const { header } = cms.pages.blog;

  return (
    <div className="bg-slate-50 min-h-full">
      {/* Header + Category Filter */}
      <section className="bg-white border-b border-slate-200 py-12 sm:py-16">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="space-y-4 max-w-3xl">
            <h1
              className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900"
              style={{ textWrap: 'balance' }}
            >
              {header.heading}
            </h1>
            <p className="text-base sm:text-lg text-slate-600 leading-relaxed">
              {header.subheading}
            </p>
          </div>

          {/* Interactive Category Filter Controls */}
          <nav
            aria-label="Filter articles by category"
            className="flex flex-wrap items-center gap-1.5 p-1.5 bg-slate-100 rounded-lg w-fit max-w-full"
          >
            <Link
              href={buildBlogHref(undefined, 1)}
              className={`px-3.5 py-2 text-xs sm:text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 min-h-[38px] inline-flex items-center ${
                activeCategory === ''
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {header.allCategoriesLabel}
            </Link>

            {categories.map((category) => {
              const selected = activeCategory === category.slug;
              return (
                <Link
                  key={category.id}
                  href={buildBlogHref(category.slug, 1)}
                  className={`px-3.5 py-2 text-xs sm:text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 min-h-[38px] inline-flex items-center ${
                    selected
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {category.name}
                </Link>
              );
            })}
          </nav>
        </div>
      </section>

      {/* Articles Grid + Pagination */}
      <section className="py-12 sm:py-16">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          {blogData.posts.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-xl p-10 text-center space-y-4">
              <p className="text-base text-slate-600">
                No published articles found in this category.
              </p>
              <Link
                href="/blog"
                className="inline-flex items-center justify-center px-4 py-2 text-sm font-medium text-blue-800 hover:text-blue-900"
              >
                {header.allCategoriesLabel}
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {blogData.posts.map((post) => (
                <article
                  key={post.id}
                  className="bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col justify-between transition-colors duration-150 hover:border-slate-300"
                >
                  <Link href={`/blog/${post.slug}`} className="block aspect-[4/3]">
                    <ResilientImage
                      src={post.coverImageUrl}
                      alt={post.coverImageAlt}
                      containerClassName="w-full h-full bg-slate-100"
                      className="w-full h-full object-cover"
                    />
                  </Link>

                  <div className="p-6 flex-1 flex flex-col justify-between gap-4">
                    <div className="space-y-2.5">
                      <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                        <span>{post.categoryName}</span>
                        <span aria-hidden="true">·</span>
                        <time dateTime={post.publishedAt} className="tabular-nums">
                          {formatPublishedDate(post.publishedAt)}
                        </time>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">
                          {post.readingTimeMinutes} min read
                        </span>
                      </div>

                      <h2 className="text-lg font-semibold tracking-tight text-slate-900 leading-snug">
                        <Link
                          href={`/blog/${post.slug}`}
                          className="hover:text-blue-800 transition-colors"
                        >
                          {post.title}
                        </Link>
                      </h2>

                      <p className="text-sm text-slate-600 leading-relaxed line-clamp-3">
                        {post.excerpt}
                      </p>
                    </div>

                    <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-4">
                      <span className="text-xs text-slate-500 truncate">
                        {post.author.name}
                      </span>
                      <Link
                        href={`/blog/${post.slug}`}
                        className="inline-flex items-center gap-1 text-sm font-medium text-blue-800 hover:text-blue-900 whitespace-nowrap shrink-0"
                      >
                        Read article
                        <ArrowRight className="w-4 h-4" />
                      </Link>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}

          {/* Pagination */}
          {blogData.totalPages > 1 && (
            <nav
              aria-label="Blog pagination"
              className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-6 border-t border-slate-200"
            >
              <p className="text-xs text-slate-500 tabular-nums">
                Page {blogData.page} of {blogData.totalPages} ({blogData.total} articles)
              </p>

              <div className="flex items-center gap-2">
                {blogData.page > 1 ? (
                  <Link
                    href={buildBlogHref(activeCategory || undefined, blogData.page - 1)}
                    className="inline-flex items-center gap-1 px-3.5 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 min-h-[40px] whitespace-nowrap"
                  >
                    <ChevronLeft className="w-4 h-4" />
                    Previous
                  </Link>
                ) : (
                  <span className="inline-flex items-center gap-1 px-3.5 py-2 text-sm font-medium text-slate-400 bg-slate-100 border border-slate-200 rounded-lg min-h-[40px] whitespace-nowrap cursor-not-allowed">
                    <ChevronLeft className="w-4 h-4" />
                    Previous
                  </span>
                )}

                <div className="flex items-center gap-1">
                  {Array.from({ length: blogData.totalPages }, (_, i) => i + 1).map(
                    (pageNum) => {
                      const isCurrent = pageNum === blogData.page;
                      return (
                        <Link
                          key={pageNum}
                          href={buildBlogHref(activeCategory || undefined, pageNum)}
                          aria-current={isCurrent ? 'page' : undefined}
                          className={`w-10 h-10 inline-flex items-center justify-center text-sm font-mono tabular-nums rounded-lg transition-colors ${
                            isCurrent
                              ? 'bg-blue-800 text-white font-semibold'
                              : 'bg-white border border-slate-300 text-slate-700 hover:bg-slate-50'
                          }`}
                        >
                          {pageNum}
                        </Link>
                      );
                    }
                  )}
                </div>

                {blogData.page < blogData.totalPages ? (
                  <Link
                    href={buildBlogHref(activeCategory || undefined, blogData.page + 1)}
                    className="inline-flex items-center gap-1 px-3.5 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 min-h-[40px] whitespace-nowrap"
                  >
                    Next
                    <ChevronRight className="w-4 h-4" />
                  </Link>
                ) : (
                  <span className="inline-flex items-center gap-1 px-3.5 py-2 text-sm font-medium text-slate-400 bg-slate-100 border border-slate-200 rounded-lg min-h-[40px] whitespace-nowrap cursor-not-allowed">
                    Next
                    <ChevronRight className="w-4 h-4" />
                  </span>
                )}
              </div>
            </nav>
          )}
        </div>
      </section>
    </div>
  );
}
