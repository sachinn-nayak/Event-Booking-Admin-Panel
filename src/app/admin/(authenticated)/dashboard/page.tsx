import Link from 'next/link';
import { getDashboardStats, getRecentEvents } from '@/lib/actions/events';
import { formatDistanceToNow } from '@/lib/utils';

export default async function DashboardPage() {
  const [stats, recentEvents] = await Promise.all([
    getDashboardStats(),
    getRecentEvents(5),
  ]);

  return (
    <div className="max-w-6xl mx-auto animate-fade-in">
      <div className="mb-6 sm:mb-8">
        <h1 className="text-xl sm:text-2xl font-display font-bold text-slate-900">Dashboard</h1>
        <p className="text-slate-500 mt-1 text-sm">Welcome to your event management dashboard</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mb-6 sm:mb-8">
        <StatsCard
          title="Total Events"
          value={stats.totalEvents}
          icon={
            <svg className="w-5 h-5 sm:w-6 sm:h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
            </svg>
          }
          className="stagger-1"
        />
        <StatsCard
          title="Upcoming"
          value={stats.upcomingEvents}
          icon={
            <svg className="w-5 h-5 sm:w-6 sm:h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
          }
          color="emerald"
          className="stagger-2"
        />
        <StatsCard
          title="Past"
          value={stats.pastEvents}
          icon={
            <svg className="w-5 h-5 sm:w-6 sm:h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          }
          color="slate"
          className="stagger-3"
        />
        <StatsCard
          title="Active"
          value={stats.activeEvents}
          icon={
            <svg className="w-5 h-5 sm:w-6 sm:h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          }
          color="primary"
          className="stagger-4"
        />
      </div>

      {/* Recent Activity */}
      <div className="card animate-fade-in stagger-5">
        <div className="px-4 sm:px-6 py-3 sm:py-4 border-b border-slate-200 flex items-center justify-between">
          <h2 className="font-semibold text-slate-900 text-sm sm:text-base">Recent Activity</h2>
          <Link href="/admin/events" className="text-xs sm:text-sm text-primary-600 hover:text-primary-700 font-medium">
            View all →
          </Link>
        </div>
        <div className="divide-y divide-slate-100">
          {recentEvents.length === 0 ? (
            <div className="px-4 sm:px-6 py-10 sm:py-12 text-center text-slate-500">
              <svg className="w-10 h-10 sm:w-12 sm:h-12 mx-auto mb-4 text-slate-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
              <p className="text-sm sm:text-base">No events yet. Create your first event!</p>
              <Link href="/admin/events/new" className="btn btn-primary mt-4 text-sm">
                Add Event
              </Link>
            </div>
          ) : (
            recentEvents.map((event) => (
              <div key={event.id} className="px-4 sm:px-6 py-3 sm:py-4 hover:bg-slate-50 transition-colors">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 sm:gap-4">
                  <div className="min-w-0 flex-1">
                    <h3 className="font-medium text-slate-900 text-sm sm:text-base truncate">{event.title}</h3>
                    <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
                      {new Date(event.date).toLocaleDateString('en-US', {
                        weekday: 'short',
                        month: 'short',
                        day: 'numeric',
                      })}
                      <span className="mx-1.5 sm:mx-2">•</span>
                      {formatDistanceToNow(new Date(event.updatedAt))}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 sm:gap-3">
                    <span className={`badge text-xs ${event.status === 'ACTIVE' ? 'badge-success' : 'badge-neutral'}`}>
                      {event.status}
                    </span>
                    <Link
                      href={`/admin/events/${event.id}/edit`}
                      className="text-xs sm:text-sm text-primary-600 hover:text-primary-700 font-medium"
                    >
                      Edit
                    </Link>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

function StatsCard({
  title,
  value,
  icon,
  color = 'primary',
  className = '',
}: {
  title: string;
  value: number;
  icon: React.ReactNode;
  color?: 'primary' | 'emerald' | 'slate' | 'amber';
  className?: string;
}) {
  const colors = {
    primary: 'bg-primary-50 text-primary-600',
    emerald: 'bg-emerald-50 text-emerald-600',
    slate: 'bg-slate-100 text-slate-600',
    amber: 'bg-amber-50 text-amber-600',
  };

  return (
    <div className={`card p-3 sm:p-6 animate-fade-in ${className}`}>
      <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4">
        <div className={`p-2 sm:p-3 rounded-lg sm:rounded-xl ${colors[color]} w-fit`}>{icon}</div>
        <div>
          <p className="text-xs sm:text-sm text-slate-500">{title}</p>
          <p className="text-xl sm:text-2xl font-bold text-slate-900">{value}</p>
        </div>
      </div>
    </div>
  );
}
