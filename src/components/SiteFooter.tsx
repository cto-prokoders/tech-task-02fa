import Link from 'next/link';
import { NavItem } from '@/types/cms';

interface SiteFooterProps {
  brandName: string;
  navItems: NavItem[];
  cta: NavItem;
  copyright: string;
}

export function SiteFooter({
  brandName,
  navItems,
  cta,
  copyright,
}: SiteFooterProps) {
  return (
    <footer className="bg-white border-t border-slate-200">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
        <div className="space-y-1.5">
          <Link
            href="/"
            className="text-base font-bold tracking-tight text-slate-900"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            {brandName}
          </Link>
          <p className="text-xs text-slate-500">{copyright}</p>
        </div>

        <nav
          aria-label="Footer navigation"
          className="flex flex-wrap items-center gap-6"
        >
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="text-sm text-slate-600 hover:text-slate-900 transition-colors whitespace-nowrap"
            >
              {item.label}
            </Link>
          ))}
          <Link
            href={cta.href}
            className="text-sm font-medium text-blue-800 hover:text-blue-900 transition-colors whitespace-nowrap"
          >
            {cta.label}
          </Link>
        </nav>
      </div>
    </footer>
  );
}
