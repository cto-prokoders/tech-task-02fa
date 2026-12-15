import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { getCmsContent, getPublishedServices, getSiteBaseUrl } from '@/lib/cms';
import { ResilientImage } from '@/components/ResilientImage';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const cms = await getCmsContent();
  const baseUrl = getSiteBaseUrl();
  const { seo } = cms.pages.services;

  return {
    title: seo.title,
    description: seo.description,
    alternates: {
      canonical: '/services',
    },
    openGraph: {
      type: 'website',
      title: seo.ogTitle,
      description: seo.ogDescription,
      url: `${baseUrl}/services`,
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

export default async function ServicesPage() {
  const [cms, services] = await Promise.all([
    getCmsContent(),
    getPublishedServices(),
  ]);

  const { header } = cms.pages.services;

  return (
    <div className="bg-slate-50 min-h-full">
      <section className="bg-white border-b border-slate-200 py-12 sm:py-16">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
          <h1
            className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 max-w-3xl"
            style={{ textWrap: 'balance' }}
          >
            {header.heading}
          </h1>
          <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-3xl">
            {header.subheading}
          </p>
        </div>
      </section>

      <section className="py-12 sm:py-16">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          {services.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-xl p-10 text-center">
              <p className="text-base text-slate-600">
                No published services are currently available.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {services.map((service, index) => {
                const editorialNumber = String(index + 1).padStart(2, '0');
                return (
                  <article
                    key={service.id}
                    className="bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col justify-between transition-colors duration-150 hover:border-slate-300"
                  >
                    <Link
                      href={`/services/${service.slug}`}
                      className="block aspect-[16/9]"
                    >
                      <ResilientImage
                        src={service.imageUrl}
                        alt={service.imageAlt}
                        containerClassName="w-full h-full bg-slate-100"
                        className="w-full h-full object-cover"
                      />
                    </Link>

                    <div className="p-6 sm:p-8 flex-1 flex flex-col justify-between gap-6">
                      <div className="space-y-3">
                        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                          <span>{service.category}</span>
                          <span aria-hidden="true">·</span>
                          <span className="tabular-nums">
                            {service.typicalDuration}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span className="font-mono tabular-nums">
                            {service.responseSla}
                          </span>
                        </div>

                        <h2 className="text-xl font-semibold tracking-tight text-slate-900">
                          <Link
                            href={`/services/${service.slug}`}
                            className="hover:text-blue-800 transition-colors"
                          >
                            {editorialNumber}. {service.title}
                          </Link>
                        </h2>

                        <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                          {service.shortDescription}
                        </p>
                      </div>

                      <div className="pt-4 border-t border-slate-100 flex items-center justify-between gap-4">
                        <Link
                          href={`/services/${service.slug}`}
                          className="inline-flex items-center gap-1.5 text-sm font-medium text-blue-800 hover:text-blue-900 whitespace-nowrap min-h-[40px]"
                        >
                          View service details
                          <ArrowRight className="w-4 h-4" />
                        </Link>

                        <Link
                          href={`/request?service=${encodeURIComponent(service.slug)}`}
                          className="text-sm font-medium text-slate-700 hover:text-slate-900 whitespace-nowrap min-h-[40px] inline-flex items-center"
                        >
                          Request service
                        </Link>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
