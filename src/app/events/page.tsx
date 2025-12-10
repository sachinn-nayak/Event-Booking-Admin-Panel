import Link from 'next/link';
import Image from 'next/image';
import { getPublicEvents } from '@/lib/actions/public-events';
import { formatTime } from '@/lib/utils';
import { CalendarView } from '@/components/public/CalendarView';
import { ViewToggle } from '@/components/public/ViewToggle';

export const metadata = {
  title: 'Events | EventHub',
  description: 'Discover and book amazing events happening around you',
};

export default async function EventsPage({
  searchParams,
}: {
  searchParams: Promise<{ view?: string; month?: string; year?: string }>;
}) {
  const params = await searchParams;
  const view = params.view || 'grid';
  const currentDate = new Date();
  const month = params.month ? parseInt(params.month) : currentDate.getMonth();
  const year = params.year ? parseInt(params.year) : currentDate.getFullYear();

  const { events, eventsByDate } = await getPublicEvents({ month, year });

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-900 via-slate-900 to-slate-800">
      {/* Header */}
      <header className="border-b border-slate-800 sticky top-0 z-50 bg-slate-900/80 backdrop-blur-lg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <Link href="/" className="font-display text-xl font-bold text-white">
              Event<span className="text-primary-500">Hub</span>
            </Link>
            <Link
              href="/admin/login"
              className="text-sm text-slate-400 hover:text-white transition-colors"
            >
              Admin
            </Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="pt-12 pb-8 sm:pt-16 sm:pb-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold text-white mb-4">
            Upcoming Events
          </h1>
          <p className="text-slate-400 text-lg max-w-2xl mx-auto">
            Discover amazing experiences and book your tickets on BookMyShow
          </p>
        </div>
      </section>

      {/* View Toggle & Filters */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-8">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <p className="text-slate-400">
            <span className="text-white font-semibold">{events.length}</span> events found
          </p>
          <ViewToggle currentView={view} month={month} year={year} />
        </div>
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
        {events.length === 0 ? (
          <div className="text-center py-16">
            <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-slate-800 flex items-center justify-center">
              <svg className="w-10 h-10 text-slate-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
            </div>
            <h3 className="text-xl font-semibold text-white mb-2">No upcoming events</h3>
            <p className="text-slate-400">Check back soon for new events!</p>
          </div>
        ) : view === 'calendar' ? (
          <CalendarView 
            eventsByDate={eventsByDate} 
            month={month} 
            year={year} 
          />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {events.map((event, index) => (
              <EventCard key={event.id} event={event} index={index} showDetails />
            ))}
          </div>
        )}
      </div>

      {/* Footer */}
      <footer className="border-t border-slate-800 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center text-slate-500 text-sm">
          <p>© {new Date().getFullYear()} EventHub. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}

function EventCard({ 
  event, 
  index,
  showDetails = false,
}: { 
  event: {
    id: string;
    title: string;
    shortDesc: string;
    date: Date;
    startTime: string;
    endTime: string;
    location: string | null;
    bmsLink: string;
    posterUrl: string | null;
  };
  index: number;
  showDetails?: boolean;
}) {
  const eventDate = new Date(event.date);
  const day = eventDate.getDate();
  const month = eventDate.toLocaleDateString('en-US', { month: 'short' });
  const weekday = eventDate.toLocaleDateString('en-US', { weekday: 'short' });

  return (
    <div 
      className="group bg-slate-800/50 rounded-2xl overflow-hidden border border-slate-700/50 hover:border-primary-500/50 transition-all duration-300 hover:shadow-xl hover:shadow-primary-500/10"
      style={{ animationDelay: `${index * 0.05}s` }}
    >
      {/* Poster */}
      <div className="relative aspect-[4/3] bg-slate-800 overflow-hidden">
        {event.posterUrl ? (
          <Image
            src={event.posterUrl}
            alt={event.title}
            fill
            className="object-cover group-hover:scale-105 transition-transform duration-500"
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-primary-600/20 to-primary-900/20">
            <svg className="w-16 h-16 text-slate-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
          </div>
        )}
        {/* Date Badge */}
        <div className="absolute top-3 left-3 bg-white rounded-xl px-3 py-2 text-center shadow-lg">
          <p className="text-xs font-medium text-slate-500 uppercase">{month}</p>
          <p className="text-2xl font-bold text-slate-900 leading-none">{day}</p>
          <p className="text-xs text-slate-500">{weekday}</p>
        </div>
      </div>

      {/* Content */}
      <div className="p-5">
        <h3 className="font-display text-lg font-semibold text-white mb-2 line-clamp-2 group-hover:text-primary-400 transition-colors">
          {event.title}
        </h3>
        <p className="text-slate-400 text-sm mb-4 line-clamp-2">
          {event.shortDesc}
        </p>

        {/* Meta */}
        <div className="space-y-2 mb-5">
          <div className="flex items-center gap-2 text-sm text-slate-400">
            <svg className="w-4 h-4 text-primary-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            {formatTime(event.startTime)} - {formatTime(event.endTime)}
          </div>
          {event.location && (
            <div className="flex items-center gap-2 text-sm text-slate-400">
              <svg className="w-4 h-4 text-primary-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
              <span className="truncate">{event.location}</span>
            </div>
          )}
        </div>

        {/* CTA */}
        <div className="flex gap-2">
          {showDetails && (
            <Link
              href={`/events/${event.id}`}
              className="flex-1 py-3 px-4 bg-slate-700 hover:bg-slate-600 text-white text-center font-semibold rounded-xl transition-all duration-200"
            >
              Details
            </Link>
          )}
          <a
            href={event.bmsLink}
            target="_blank"
            rel="noopener noreferrer"
            className={`${showDetails ? 'flex-1' : 'w-full'} py-3 px-4 bg-gradient-to-r from-primary-600 to-primary-500 hover:from-primary-500 hover:to-primary-400 text-white text-center font-semibold rounded-xl transition-all duration-200 shadow-lg shadow-primary-500/25 hover:shadow-primary-500/40`}
          >
            Book
            <svg className="inline-block w-4 h-4 ml-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
            </svg>
          </a>
        </div>
      </div>
    </div>
  );
}

