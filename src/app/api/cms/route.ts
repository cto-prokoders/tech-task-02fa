import { NextResponse } from 'next/server';
import { getCmsContent, getPublishedServices } from '@/lib/cms';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const cms = await getCmsContent();
    const publishedServices = await getPublishedServices();
    const publishedPosts = cms.blogPosts
      .filter((post) => post.status === 'published')
      .sort((a, b) => (a.publishedAt < b.publishedAt ? 1 : -1));

    return NextResponse.json({
      siteSettings: cms.siteSettings,
      pages: cms.pages,
      services: publishedServices,
      blogCategories: cms.blogCategories,
      blogPosts: publishedPosts,
    });
  } catch (error) {
    console.error('Failed to read CMS content:', error);
    return NextResponse.json(
      { error: 'Unable to load CMS content.' },
      { status: 500 }
    );
  }
}
