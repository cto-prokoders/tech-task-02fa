import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, ArrowRight, Check } from 'lucide-react';
import { getCmsContent, getServiceBySlug, getSiteBaseUrl } from '@/lib/cms';
import { ResilientImage } from '@/components/ResilientImage';

export const dynamic = 'force-dynamic';

interface ServiceDetailPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: ServiceDetailPageProps): Promise<Metadata> {
  const { slug } = await params;
  const service = await getServiceBySlug(slug);
  if (!service) {
    return {
      title: 'Service Not Found — Kestrel',
    };
  }

  const baseUrl = getSiteBaseUrl();
  const { seo } = service;

  return {
    title: seo.title,
    description: seo.description,
    alternates: {
      canonical: `/services/${service.slug}`,
    },
    openGraph: {
      type: 'website',
      title: seo.ogTitle,
      description: seo.ogDescription,
      url: `${baseUrl}/services/${service.slug}`,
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

export default async function ServiceDetailPage({
  params,
}: ServiceDetailPageProps) {
  const { slug } = await params;
  const [cms, service] = await Promise.all([
    getCmsContent(),
    getServiceBySlug(slug),
  ]);

  if (!service) {
    notFound();
  }

  const baseUrl = getSiteBaseUrl();

  const serviceJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name: service.title,
    serviceType: service.category,
    description: service.fullDescription,
    provider: {
      '@type': 'Organization',
      name: cms.siteSettings.legalName,
      url: baseUrl,
    },
    url: `${baseUrl}/services/${service.slug}`,
  };

  return (
    <div className="bg-slate-50 min-h-full">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(serviceJsonLd) }}
      />

      {/* Service Header */}
      <section className="bg-white border-b border-slate-200 py-10 sm:py-16">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <nav aria-label="Breadcrumb">
            <Link
              href="/services"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900 transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              All Services
            </Link>
          </nav>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
            <div className="lg:col-span-7 flex flex-col justify-between space-y-6">
              <div className="space-y-4">
                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                  <span>{service.category}</span>
                  <span aria-hidden="true">·</span>
                  <span>{service.deliveryModel}</span>
                </div>

                <h1
                  className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900"
                  style={{ textWrap: 'balance' }}
                >
                  {service.title}
                </h1>

                <p className="text-base sm:text-lg text-slate-600 leading-relaxed">
                  {service.fullDescription}
                </p>
              </div>

              <div className="pt-2 flex flex-wrap items-center gap-4">
                <Link
                  href={`/request?service=${encodeURIComponent(service.slug)}`}
                  className="inline-flex items-center justify-center gap-2 px-6 py-3.5 text-sm font-medium text-white bg-blue-800 hover:bg-blue-900 rounded-lg transition-colors duration-150 min-h-[44px] whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-800"
                >
                  Request this service
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>

            <div className="lg:col-span-5 flex">
              <ResilientImage
                src={service.imageUrl}
                alt={service.imageAlt}
                priority
                containerClassName="w-full aspect-[4/3] lg:aspect-auto lg:h-full min-h-[240px] rounded-xl overflow-hidden border border-slate-200 bg-slate-100"
                className="w-full h-full object-cover"
              />
            </div>
          </div>

          {/* Operational Parameters & Measured Outcomes */}
          <dl className="grid grid-cols-1 sm:grid-cols-3 gap-6 pt-8 border-t border-slate-200">
            <div>
              <dt className="text-xs font-medium text-slate-500">Delivery Model</dt>
              <dd className="mt-1.5 text-sm font-semibold text-slate-900">
                {service.deliveryModel}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-slate-500">Response SLA</dt>
              <dd className="mt-1.5 text-sm font-semibold font-mono tabular-nums text-slate-900">
                {service.responseSla}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-slate-500">Typical Duration</dt>
              <dd className="mt-1.5 text-sm font-semibold tabular-nums text-slate-900">
                {service.typicalDuration}
              </dd>
            </div>
          </dl>
        </div>
      </section>

      {/* Deliverables & Outcomes */}
      <section className="py-12 sm:py-16">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-6">
            <h2 className="text-xl font-semibold tracking-tight text-slate-900">
              Engagement Deliverables
            </h2>
            <ul className="space-y-4">
              {service.deliverables.map((item) => (
                <li key={item} className="flex items-start gap-3">
                  <span className="mt-0.5 w-5 h-5 rounded-md bg-blue-50 border border-blue-200 text-blue-800 flex items-center justify-center shrink-0">
                    <Check className="w-3.5 h-3.5" strokeWidth={2.5} />
                  </span>
                  <span className="text-sm sm:text-base text-slate-700 leading-relaxed">
                    {item}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-5 space-y-6">
            <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-6">
              <h2 className="text-xl font-semibold tracking-tight text-slate-900">
                Verified Operational Outcomes
              </h2>
              <div className="space-y-5">
                {service.outcomes.map((outcome) => (
                  <div
                    key={outcome.label}
                    className="pb-4 border-b border-slate-100 last:border-b-0 last:pb-0"
                  >
                    <p className="text-2xl font-bold font-mono tabular-nums text-slate-900">
                      {outcome.metric}
                    </p>
                    <p className="mt-1 text-sm text-slate-600 leading-relaxed">
                      {outcome.label}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-slate-900 text-white rounded-xl p-6 sm:p-8 space-y-4">
              <h2 className="text-lg font-semibold tracking-tight text-white">
                Ready to scope {service.title}?
              </h2>
              <p className="text-sm text-slate-300 leading-relaxed">
                Open the service request form with {service.title} preselected and share your delivery timeline.
              </p>
              <Link
                href={`/request?service=${encodeURIComponent(service.slug)}`}
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-medium text-slate-900 bg-white hover:bg-slate-100 rounded-lg transition-colors duration-150 min-h-[44px] whitespace-nowrap"
              >
                Request this service
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
