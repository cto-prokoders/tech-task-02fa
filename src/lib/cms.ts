import fs from 'fs/promises';
import path from 'path';
import crypto from 'crypto';
import {
  BlogCategory,
  BlogPostItem,
  CmsContent,
  ServiceItem,
  ServiceRequestPayload,
  ServiceRequestRecord,
} from '@/types/cms';

const DATA_DIR = path.resolve(process.cwd(), 'data');
const CMS_FILE_PATH = path.resolve(DATA_DIR, 'cms.json');
const REQUESTS_FILE_PATH = path.resolve(DATA_DIR, 'service-requests.json');

function assertConfinedPath(targetPath: string): void {
  const resolved = path.resolve(targetPath);
  if (!resolved.startsWith(DATA_DIR + path.sep)) {
    throw new Error('Invalid data storage path outside data directory.');
  }
}

export async function getCmsContent(): Promise<CmsContent> {
  assertConfinedPath(CMS_FILE_PATH);
  const raw = await fs.readFile(CMS_FILE_PATH, 'utf-8');
  return JSON.parse(raw) as CmsContent;
}

export async function getPublishedServices(): Promise<ServiceItem[]> {
  const cms = await getCmsContent();
  return cms.services
    .filter((service) => service.status === 'published')
    .sort((a, b) => a.order - b.order);
}

export async function getFeaturedServices(): Promise<ServiceItem[]> {
  const services = await getPublishedServices();
  return services.filter((service) => service.featured);
}

export async function getServiceBySlug(slug: string): Promise<ServiceItem | null> {
  const services = await getPublishedServices();
  return services.find((service) => service.slug === slug) ?? null;
}

export async function getBlogCategories(): Promise<BlogCategory[]> {
  const cms = await getCmsContent();
  return cms.blogCategories;
}

export async function getPublishedBlogPosts(options?: {
  categorySlug?: string;
  page?: number;
  pageSize?: number;
}): Promise<{
  posts: BlogPostItem[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}> {
  const cms = await getCmsContent();
  const pageSize = Math.max(1, Math.min(options?.pageSize ?? 6, 24));
  const categorySlug = options?.categorySlug?.trim() || '';

  const filtered = cms.blogPosts
    .filter((post) => post.status === 'published')
    .filter((post) => (categorySlug ? post.categorySlug === categorySlug : true))
    .sort((a, b) => (a.publishedAt < b.publishedAt ? 1 : -1));

  const total = filtered.length;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const requestedPage = options?.page ?? 1;
  const page = Math.max(1, Math.min(requestedPage, totalPages));
  const start = (page - 1) * pageSize;

  return {
    posts: filtered.slice(start, start + pageSize),
    total,
    page,
    pageSize,
    totalPages,
  };
}

export async function getLatestBlogPosts(limit = 3): Promise<BlogPostItem[]> {
  const { posts } = await getPublishedBlogPosts({ page: 1, pageSize: limit });
  return posts;
}

export async function getBlogPostBySlug(slug: string): Promise<BlogPostItem | null> {
  const cms = await getCmsContent();
  const post = cms.blogPosts.find(
    (item) => item.status === 'published' && item.slug === slug
  );
  return post ?? null;
}

export async function saveServiceRequest(
  payload: ServiceRequestPayload,
  serviceTitle: string
): Promise<ServiceRequestRecord> {
  assertConfinedPath(REQUESTS_FILE_PATH);
  await fs.mkdir(DATA_DIR, { recursive: true });

  let existing: ServiceRequestRecord[] = [];
  try {
    const raw = await fs.readFile(REQUESTS_FILE_PATH, 'utf-8');
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      existing = parsed as ServiceRequestRecord[];
    }
  } catch (err) {
    const code = (err as NodeJS.ErrnoException).code;
    if (code !== 'ENOENT') {
      throw err;
    }
  }

  const record: ServiceRequestRecord = {
    ...payload,
    id: `REQ-${crypto.randomBytes(4).toString('hex').toUpperCase()}`,
    serviceTitle,
    submittedAt: new Date().toISOString(),
    status: 'received',
  };

  existing.push(record);
  await fs.writeFile(REQUESTS_FILE_PATH, JSON.stringify(existing, null, 2), 'utf-8');

  return record;
}

export function getSiteBaseUrl(): string {
  const appUrl = process.env.APP_URL?.trim();
  if (appUrl && /^https?:\/\//i.test(appUrl)) {
    return appUrl.replace(/\/+$/, '');
  }
  return 'http://localhost:3000';
}

export function formatPublishedDate(isoDate: string): string {
  const date = new Date(`${isoDate}T00:00:00Z`);
  if (Number.isNaN(date.getTime())) return isoDate;
  return new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  }).format(date);
}
