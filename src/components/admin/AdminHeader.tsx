'use client';

import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';

interface AdminHeaderProps {
  userEmail?: string;
}

export function AdminHeader({ userEmail }: AdminHeaderProps) {
  const router = useRouter();

  const handleLogout = async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push('/admin/login');
    router.refresh();
  };

  return (
    <header className="bg-white border-b border-slate-200 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-14 sm:h-16">
          {/* Logo */}
          <div className="flex items-center gap-2 sm:gap-4">
            <h1 className="font-display text-lg sm:text-xl font-bold text-slate-900">
              Event<span className="text-primary-500">Hub</span>
            </h1>
            <span className="badge badge-neutral text-xs hidden sm:inline-flex">Admin</span>
          </div>

          {/* User Menu */}
          <div className="flex items-center gap-2 sm:gap-4">
            {userEmail && (
              <span className="text-xs sm:text-sm text-slate-600 hidden sm:block truncate max-w-[150px] lg:max-w-none">
                {userEmail}
              </span>
            )}
            <button
              onClick={handleLogout}
              className="btn btn-ghost text-xs sm:text-sm px-2 sm:px-3"
            >
              <svg
                className="w-4 h-4"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"
                />
              </svg>
              <span className="hidden sm:inline">Logout</span>
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
