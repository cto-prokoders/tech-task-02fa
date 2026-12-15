import type { Metadata } from 'next';
import { Plus_Jakarta_Sans, DM_Sans, JetBrains_Mono } from 'next/font/google';
import './globals.css';
import { getCmsContent, getSiteBaseUrl } from '@/lib/cms';
import { SiteHeader } from '@/components/SiteHeader';
import { SiteFooter } from '@/components/SiteFooter';

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['500', '600', '700'],
  variable: '--font-plus-jakarta',
  display: 'swap',
});

const dmSans = DM_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-dm-sans',
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '500'],
  variable: '--font-jetbrains-mono',
  display: 'swap',
});

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const cms = await getCmsContent();
  const baseUrl = getSiteBaseUrl();
  const { defaultSeo, legalName } = cms.siteSettings;

  return {
    metadataBase: new URL(baseUrl),
    title: defaultSeo.title,
    description: defaultSeo.description,
    openGraph: {
      type: 'website',
      siteName: legalName,
      title: defaultSeo.ogTitle,
      description: defaultSeo.ogDescription,
      url: baseUrl,
      ...(defaultSeo.ogImage ? { images: [{ url: defaultSeo.ogImage }] } : {}),
    },
    twitter: {
      card: 'summary_large_image',
      title: defaultSeo.ogTitle,
      description: defaultSeo.ogDescription,
      ...(defaultSeo.ogImage ? { images: [defaultSeo.ogImage] } : {}),
    },
  };
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const cms = await getCmsContent();
  const baseUrl = getSiteBaseUrl();
  const { siteSettings } = cms;

  const organizationLd = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: siteSettings.legalName,
    url: baseUrl,
    description: siteSettings.defaultSeo.description,
  };

  return (
    <html
      lang="en"
      className={`${plusJakarta.variable} ${dmSans.variable} ${jetbrainsMono.variable}`}
    >
      <body className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationLd) }}
        />
        <SiteHeader
          brandName={siteSettings.brandName}
          navItems={siteSettings.navItems}
          cta={siteSettings.headerCta}
        />
        <main className="flex-1">{children}</main>
        <SiteFooter
          brandName={siteSettings.brandName}
          navItems={siteSettings.navItems}
          cta={siteSettings.headerCta}
          copyright={siteSettings.footerCopyright}
        />
      </body>
    </html>
  );
}
