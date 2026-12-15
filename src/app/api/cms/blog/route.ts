import { NextRequest, NextResponse } from 'next/server';
import { getPublishedBlogPosts } from '@/lib/cms';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const categorySlug = searchParams.get('category') ?? undefined;
    const rawPage = Number(searchParams.get('page') ?? '1');
    const rawPageSize = Number(searchParams.get('pageSize') ?? '6');

    const page = Number.isFinite(rawPage) && rawPage > 0 ? Math.floor(rawPage) : 1;
    const pageSize =
      Number.isFinite(rawPageSize) && rawPageSize > 0 ? Math.floor(rawPageSize) : 6;

    const result = await getPublishedBlogPosts({
      categorySlug,
      page,
      pageSize,
    });

    return NextResponse.json(result);
  } catch (error) {
    console.error('Failed to fetch blog posts:', error);
    return NextResponse.json(
      { error: 'Unable to load blog articles.' },
      { status: 500 }
    );
  }
}
