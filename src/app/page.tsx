import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import {
  formatPublishedDate,
  getCmsContent,
  getFeaturedServices,
  getLatestBlogPosts,
  getSiteBaseUrl,
} from '@/lib/cms';
import { ResilientImage } from '@/components/ResilientImage';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const cms = await getCmsContent();
  const baseUrl = getSiteBaseUrl();
  const { seo } = cms.pages.home;

  return {
    title: seo.title,
    description: seo.description,
    alternates: {
      canonical: '/',
    },
    openGraph: {
      type: 'website',
      title: seo.ogTitle,
      description: seo.ogDescription,
      url: `${baseUrl}/`,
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

export default async function HomePage() {
  const [cms, featuredServices, latestPosts] = await Promise.all([
    getCmsContent(),
    getFeaturedServices(),
    getLatestBlogPosts(3),
  ]);

  const { hero, featuredServicesSection, latestBlogSection, ctaSection } =
    cms.pages.home;

  return (
    <div>
      {/* 1. Hero Section (CMS-managed) */}
      <section className="bg-white border-b border-slate-200">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-center space-y-6">
              <p className="text-sm font-medium text-blue-800 tracking-normal">
                {hero.eyebrow}
              </p>
              <h1
                className="font-bold tracking-tight text-slate-900 leading-[1.1]"
                style={{
                  fontSize: 'clamp(2.25rem, 4vw, 3.35rem)',
                  textWrap: 'balance',
                }}
              >
                {hero.headline}
              </h1>
              <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-xl">
                {hero.subheadline}
              </p>
              <div className="pt-2">
                <Link
                  href={hero.ctaHref}
                  className="inline-flex items-center justify-center gap-2 px-6 py-3.5 text-sm font-medium text-white bg-blue-800 hover:bg-blue-900 rounded-lg transition-colors duration-150 min-h-[44px] whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-800"
                >
                  {hero.ctaLabel}
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>

            <div className="lg:col-span-6 flex">
              <ResilientImage
                src={hero.imageUrl}
                alt={hero.imageAlt}
                priority
                containerClassName="w-full aspect-video lg:aspect-auto lg:h-full min-h-[260px] rounded-xl overflow-hidden border border-slate-200 bg-slate-100"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* 2. Featured Services Section (CMS-managed) */}
      <section className="py-16 sm:py-20 bg-slate-50 border-b border-slate-200">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="space-y-2 max-w-2xl">
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
                {featuredServicesSection.heading}
              </h2>
              <p className="text-base text-slate-600 leading-relaxed">
                {featuredServicesSection.subheading}
              </p>
            </div>
            <Link
              href="/services"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-blue-800 hover:text-blue-900 whitespace-nowrap shrink-0 min-h-[40px]"
            >
              {featuredServicesSection.viewAllLabel}
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {featuredServices.map((service, index) => {
              const isLead = index === 0;
              const editorialNumber = String(index + 1).padStart(2, '0');
              const primaryOutcome = service.outcomes[0];

              return (
                <article
                  key={service.id}
                  className={`bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col justify-between transition-colors duration-150 hover:border-slate-300 ${
                    isLead ? 'lg:col-span-2 lg:grid lg:grid-cols-12' : ''
                  }`}
                >
                  <div
                    className={
                      isLead
                        ? 'lg:col-span-5 relative min-h-[220px]'
                        : 'aspect-[16/9] w-full'
                    }
                  >
                    <ResilientImage
                      src={service.imageUrl}
                      alt={service.imageAlt}
                      containerClassName="w-full h-full bg-slate-100"
                      className="w-full h-full object-cover"
                    />
                  </div>

                  <div
                    className={`p-6 sm:p-8 flex flex-col justify-between gap-6 ${
                      isLead ? 'lg:col-span-7' : 'flex-1'
                    }`}
                  >
                    <div className="space-y-3">
                      <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                        <span>{service.category}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono tabular-nums">
                          {service.responseSla}
                        </span>
                      </div>
                      <h3 className="text-xl font-semibold tracking-tight text-slate-900">
                        {editorialNumber}. {service.title}
                      </h3>
                      <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                        {service.shortDescription}
                      </p>
                    </div>

                    <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-4">
                      {primaryOutcome ? (
                        <div className="text-xs text-slate-600">
                          <span className="font-mono font-semibold text-slate-900 tabular-nums mr-1.5">
                            {primaryOutcome.metric}
                          </span>
                          <span>{primaryOutcome.label}</span>
                        </div>
                      ) : (
                        <span />
                      )}

                      <Link
                        href={`/services/${service.slug}`}
                        className="inline-flex items-center gap-1.5 text-sm font-medium text-blue-800 hover:text-blue-900 whitespace-nowrap shrink-0"
                      >
                        Explore service
                        <ArrowRight className="w-4 h-4" />
                      </Link>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* 3. Latest Blog Articles Section (CMS-managed) */}
      <section className="py-16 sm:py-20 bg-white border-b border-slate-200">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="space-y-2 max-w-2xl">
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
                {latestBlogSection.heading}
              </h2>
              <p className="text-base text-slate-600 leading-relaxed">
                {latestBlogSection.subheading}
              </p>
            </div>
            <Link
              href="/blog"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-blue-800 hover:text-blue-900 whitespace-nowrap shrink-0 min-h-[40px]"
            >
              {latestBlogSection.viewAllLabel}
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {latestPosts.map((post) => (
              <article
                key={post.id}
                className="bg-slate-50 border border-slate-200 rounded-xl overflow-hidden flex flex-col justify-between transition-colors duration-150 hover:border-slate-300"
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

                    <h3 className="text-lg font-semibold tracking-tight text-slate-900 leading-snug">
                      <Link
                        href={`/blog/${post.slug}`}
                        className="hover:text-blue-800 transition-colors"
                      >
                        {post.title}
                      </Link>
                    </h3>

                    <p className="text-sm text-slate-600 leading-relaxed line-clamp-3">
                      {post.excerpt}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-slate-200/80">
                    <Link
                      href={`/blog/${post.slug}`}
                      className="inline-flex items-center gap-1.5 text-sm font-medium text-blue-800 hover:text-blue-900 whitespace-nowrap"
                    >
                      Read briefing
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 4. Call to Action Section leading to Service Request Form (CMS-managed) */}
      <section className="py-16 sm:py-20 bg-slate-900 text-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-8">
            <div className="space-y-3 max-w-2xl">
              <h2
                className="text-2xl sm:text-3xl font-bold tracking-tight text-white"
                style={{ textWrap: 'balance' }}
              >
                {ctaSection.heading}
              </h2>
              <p className="text-base text-slate-300 leading-relaxed">
                {ctaSection.description}
              </p>
            </div>

            <div className="shrink-0">
              <Link
                href={ctaSection.buttonHref}
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 text-sm font-medium text-slate-900 bg-white hover:bg-slate-100 rounded-lg transition-colors duration-150 min-h-[44px] whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                {ctaSection.buttonLabel}
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
