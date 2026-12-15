import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="bg-slate-50 min-h-[60vh] flex items-center justify-center px-4 py-16">
      <div className="max-w-md w-full bg-white border border-slate-200 rounded-xl p-8 text-center space-y-5">
        <p className="text-xs font-mono text-slate-500">404</p>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          Page not found
        </h1>
        <p className="text-sm text-slate-600 leading-relaxed">
          The requested service or briefing could not be found or is no longer published.
        </p>
        <div className="pt-2 flex flex-wrap items-center justify-center gap-4">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-medium text-white bg-blue-800 hover:bg-blue-900 rounded-lg transition-colors min-h-[40px]"
          >
            <ArrowLeft className="w-4 h-4" />
            Return home
          </Link>
          <Link
            href="/services"
            className="inline-flex items-center px-4 py-2.5 text-sm font-medium text-slate-700 hover:text-slate-900 min-h-[40px]"
          >
            View services
          </Link>
        </div>
      </div>
    </div>
  );
}
