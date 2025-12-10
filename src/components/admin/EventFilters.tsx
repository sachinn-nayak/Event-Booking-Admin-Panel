'use client';

import { useRouter, usePathname } from 'next/navigation';
import { clsx } from 'clsx';

interface EventFiltersProps {
  currentStatus: 'ALL' | 'ACTIVE' | 'INACTIVE';
  currentDateFilter: 'ALL' | 'UPCOMING' | 'PAST';
}

export function EventFilters({ currentStatus, currentDateFilter }: EventFiltersProps) {
  const router = useRouter();
  const pathname = usePathname();

  const updateFilters = (status: string, dateFilter: string) => {
    const params = new URLSearchParams();
    if (status !== 'ALL') params.set('status', status);
    if (dateFilter !== 'ALL') params.set('dateFilter', dateFilter);
    router.push(`${pathname}?${params.toString()}`);
  };

  return (
    <div className="card p-4 mb-6">
      <div className="flex flex-wrap items-center gap-3 sm:gap-4">
        {/* Status Filter */}
        <div className="flex items-center gap-2">
          <span className="text-sm font-medium text-slate-500">Status:</span>
          <div className="flex gap-1.5">
            {(['ALL', 'ACTIVE', 'INACTIVE'] as const).map((status) => (
              <button
                key={status}
                onClick={() => updateFilters(status, currentDateFilter)}
                className={clsx(
                  'px-3 py-1.5 rounded-full text-xs sm:text-sm font-medium transition-all duration-200',
                  currentStatus === status
                    ? status === 'ACTIVE' 
                      ? 'bg-emerald-500 text-white shadow-sm'
                      : status === 'INACTIVE'
                        ? 'bg-slate-500 text-white shadow-sm'
                        : 'bg-primary-600 text-white shadow-sm'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                )}
              >
                {status === 'ALL' ? 'All' : status === 'ACTIVE' ? '● Active' : '○ Inactive'}
              </button>
            ))}
          </div>
        </div>

        {/* Divider */}
        <div className="hidden sm:block w-px h-6 bg-slate-200" />

        {/* Date Filter */}
        <div className="flex items-center gap-2">
          <span className="text-sm font-medium text-slate-500">Date:</span>
          <div className="flex gap-1.5">
            {(['ALL', 'UPCOMING', 'PAST'] as const).map((filter) => (
              <button
                key={filter}
                onClick={() => updateFilters(currentStatus, filter)}
                className={clsx(
                  'px-3 py-1.5 rounded-full text-xs sm:text-sm font-medium transition-all duration-200',
                  currentDateFilter === filter
                    ? filter === 'UPCOMING'
                      ? 'bg-blue-500 text-white shadow-sm'
                      : filter === 'PAST'
                        ? 'bg-amber-500 text-white shadow-sm'
                        : 'bg-primary-600 text-white shadow-sm'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                )}
              >
                {filter === 'ALL' ? 'All' : filter.charAt(0) + filter.slice(1).toLowerCase()}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
