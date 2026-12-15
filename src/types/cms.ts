export interface SeoMetadata {
  title: string;
  description: string;
  ogTitle: string;
  ogDescription: string;
  ogImage?: string;
}

export interface NavItem {
  label: string;
  href: string;
}

export interface SiteSettings {
  brandName: string;
  legalName: string;
  navItems: NavItem[];
  headerCta: NavItem;
  footerCopyright: string;
  defaultSeo: SeoMetadata;
}

export interface HomePageCms {
  seo: SeoMetadata;
  hero: {
    eyebrow: string;
    headline: string;
    subheadline: string;
    ctaLabel: string;
    ctaHref: string;
    imageUrl: string;
    imageAlt: string;
  };
  featuredServicesSection: {
    heading: string;
    subheading: string;
    viewAllLabel: string;
  };
  latestBlogSection: {
    heading: string;
    subheading: string;
    viewAllLabel: string;
  };
  ctaSection: {
    heading: string;
    description: string;
    buttonLabel: string;
    buttonHref: string;
  };
}

export interface ServicesPageCms {
  seo: SeoMetadata;
  header: {
    heading: string;
    subheading: string;
  };
}

export interface BlogPageCms {
  seo: SeoMetadata;
  header: {
    heading: string;
    subheading: string;
    allCategoriesLabel: string;
  };
}

export interface RequestPageCms {
  seo: SeoMetadata;
  header: {
    heading: string;
    subheading: string;
  };
  formConfig: {
    timelines: string[];
    budgetRanges: string[];
    privacyConsentText: string;
    submitLabel: string;
    successHeading: string;
    successMessage: string;
  };
}

export interface ServiceOutcome {
  metric: string;
  label: string;
}

export interface ServiceItem {
  id: string;
  slug: string;
  status: 'published' | 'draft';
  featured: boolean;
  order: number;
  title: string;
  category: string;
  shortDescription: string;
  fullDescription: string;
  deliveryModel: string;
  responseSla: string;
  typicalDuration: string;
  deliverables: string[];
  outcomes: ServiceOutcome[];
  imageUrl: string;
  imageAlt: string;
  seo: SeoMetadata;
}

export interface BlogCategory {
  id: string;
  slug: string;
  name: string;
}

export interface BlogArticleSection {
  heading: string;
  paragraphs: string[];
}

export interface BlogPostItem {
  id: string;
  slug: string;
  status: 'published' | 'draft';
  publishedAt: string;
  readingTimeMinutes: number;
  title: string;
  excerpt: string;
  categorySlug: string;
  categoryName: string;
  author: {
    name: string;
    role: string;
  };
  coverImageUrl: string;
  coverImageAlt: string;
  sections: BlogArticleSection[];
  seo: SeoMetadata;
}

export interface CmsContent {
  siteSettings: SiteSettings;
  pages: {
    home: HomePageCms;
    services: ServicesPageCms;
    blog: BlogPageCms;
    request: RequestPageCms;
  };
  services: ServiceItem[];
  blogCategories: BlogCategory[];
  blogPosts: BlogPostItem[];
}

export interface ServiceRequestPayload {
  fullName: string;
  companyName: string;
  businessEmail: string;
  serviceSlug: string;
  projectDetails: string;
  privacyConsent: boolean;
  phoneNumber?: string;
  preferredTimeline?: string;
  estimatedBudget?: string;
}

export interface ServiceRequestRecord extends ServiceRequestPayload {
  id: string;
  serviceTitle: string;
  submittedAt: string;
  status: 'received';
}
