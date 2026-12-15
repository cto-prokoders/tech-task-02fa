import type { Metadata } from 'next';
import { getCmsContent, getPublishedServices, getSiteBaseUrl } from '@/lib/cms';
import { ServiceRequestForm } from '@/components/ServiceRequestForm';

export const dynamic = 'force-dynamic';

interface RequestPageProps {
  searchParams: Promise<{ service?: string }>;
}

export async function generateMetadata(): Promise<Metadata> {
  const cms = await getCmsContent();
  const baseUrl = getSiteBaseUrl();
  const { seo } = cms.pages.request;

  return {
    title: seo.title,
    description: seo.description,
    alternates: {
      canonical: '/request',
    },
    openGraph: {
      type: 'website',
      title: seo.ogTitle,
      description: seo.ogDescription,
      url: `${baseUrl}/request`,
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

export default async function RequestPage({ searchParams }: RequestPageProps) {
  const resolvedParams = await searchParams;
  const preselectedServiceSlug = resolvedParams.service?.trim() || undefined;

  const [cms, publishedServices] = await Promise.all([
    getCmsContent(),
    getPublishedServices(),
  ]);

  const { header, formConfig } = cms.pages.request;

  return (
    <div className="bg-slate-50 min-h-full">
      <section className="bg-white border-b border-slate-200 py-12 sm:py-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
          <h1
            className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900"
            style={{ textWrap: 'balance' }}
          >
            {header.heading}
          </h1>
          <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-2xl">
            {header.subheading}
          </p>
        </div>
      </section>

      <section className="py-12 sm:py-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <ServiceRequestForm
            services={publishedServices}
            preselectedServiceSlug={preselectedServiceSlug}
            formConfig={formConfig}
          />
        </div>
      </section>
    </div>
  );
}
