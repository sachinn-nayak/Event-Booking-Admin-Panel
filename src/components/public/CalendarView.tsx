'use client';

import { useRouter, usePathname } from 'next/navigation';
import Image from 'next/image';
import { formatTime } from '@/lib/utils';

interface Event {
  id: string;
  title: string;
  shortDesc: string;
  date: Date;
  startTime: string;
  endTime: string;
  location: string | null;
  bmsLink: string;
  posterUrl: string | null;
}

interface CalendarViewProps {
  eventsByDate: Record<string, Event[]>;
  month: number;
  year: number;
}

export function CalendarView({ eventsByDate, month, year }: CalendarViewProps) {
  const router = useRouter();
  const pathname = usePathname();

  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  const daysOfWeek = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  // Get first day of month and total days
  const firstDayOfMonth = new Date(year, month, 1);
  const lastDayOfMonth = new Date(year, month + 1, 0);
  const daysInMonth = lastDayOfMonth.getDate();
  const startingDay = firstDayOfMonth.getDay();

  // Get today's date
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  // Navigate months
  const navigateMonth = (direction: 'prev' | 'next') => {
    let newMonth = month + (direction === 'next' ? 1 : -1);
    let newYear = year;

    if (newMonth > 11) {
      newMonth = 0;
      newYear++;
    } else if (newMonth < 0) {
      newMonth = 11;
      newYear--;
    }

    // Don't navigate to past months
    const currentMonth = new Date().getMonth();
    const currentYear = new Date().getFullYear();
    if (newYear < currentYear || (newYear === currentYear && newMonth < currentMonth)) {
      return;
    }

    const params = new URLSearchParams();
    params.set('view', 'calendar');
    params.set('month', newMonth.toString());
    params.set('year', newYear.toString());
    router.push(`${pathname}?${params.toString()}`);
  };

  // Check if prev month is allowed
  const currentMonth = new Date().getMonth();
  const currentYear = new Date().getFullYear();
  const canGoPrev = year > currentYear || (year === currentYear && month > currentMonth);

  // Generate calendar days
  const calendarDays = [];
  
  // Empty cells before first day
  for (let i = 0; i < startingDay; i++) {
    calendarDays.push(null);
  }
  
  // Days of month
  for (let day = 1; day <= daysInMonth; day++) {
    calendarDays.push(day);
  }

  return (
    <div className="space-y-6">
      {/* Month Navigation */}
      <div className="flex items-center justify-between">
        <button
          onClick={() => navigateMonth('prev')}
          disabled={!canGoPrev}
          className="p-2 rounded-lg bg-slate-800 text-slate-400 hover:text-white hover:bg-slate-700 transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </button>
        <h2 className="text-xl sm:text-2xl font-display font-bold text-white">
          {monthNames[month]} {year}
        </h2>
        <button
          onClick={() => navigateMonth('next')}
          className="p-2 rounded-lg bg-slate-800 text-slate-400 hover:text-white hover:bg-slate-700 transition-colors"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
        </button>
      </div>

      {/* Calendar Grid */}
      <div className="bg-slate-800/50 rounded-2xl border border-slate-700/50 overflow-hidden">
        {/* Days of Week Header */}
        <div className="grid grid-cols-7 border-b border-slate-700/50">
          {daysOfWeek.map((day) => (
            <div
              key={day}
              className="py-3 text-center text-sm font-medium text-slate-400"
            >
              <span className="hidden sm:inline">{day}</span>
              <span className="sm:hidden">{day.charAt(0)}</span>
            </div>
          ))}
        </div>

        {/* Calendar Days */}
        <div className="grid grid-cols-7">
          {calendarDays.map((day, index) => {
            if (day === null) {
              return <div key={`empty-${index}`} className="min-h-[80px] sm:min-h-[120px] bg-slate-900/30" />;
            }

            const dateKey = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
            const dayEvents = eventsByDate[dateKey] || [];
            const dateObj = new Date(year, month, day);
            const isToday = dateObj.getTime() === today.getTime();
            const isPast = dateObj < today;

            return (
              <div
                key={day}
                className={`min-h-[80px] sm:min-h-[120px] p-1 sm:p-2 border-t border-r border-slate-700/30 ${
                  isPast ? 'bg-slate-900/50' : 'bg-slate-800/30'
                } ${isToday ? 'ring-2 ring-primary-500 ring-inset' : ''}`}
              >
                <div className={`text-sm font-medium mb-1 ${
                  isToday 
                    ? 'text-primary-400' 
                    : isPast 
                      ? 'text-slate-600' 
                      : 'text-slate-400'
                }`}>
                  {day}
                </div>
                <div className="space-y-1">
                  {dayEvents.slice(0, 2).map((event) => (
                    <a
                      key={event.id}
                      href={event.bmsLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="block p-1 sm:p-1.5 rounded bg-primary-600/20 hover:bg-primary-600/30 border border-primary-500/30 transition-colors group"
                    >
                      <p className="text-xs font-medium text-primary-300 truncate group-hover:text-primary-200">
                        {event.title}
                      </p>
                      <p className="text-xs text-slate-500 hidden sm:block">
                        {formatTime(event.startTime)}
                      </p>
                    </a>
                  ))}
                  {dayEvents.length > 2 && (
                    <p className="text-xs text-slate-500 pl-1">
                      +{dayEvents.length - 2} more
                    </p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Events List for Selected Month */}
      <div className="space-y-4">
        <h3 className="text-lg font-semibold text-white">
          Events in {monthNames[month]}
        </h3>
        <div className="grid gap-4">
          {Object.entries(eventsByDate)
            .sort(([a], [b]) => a.localeCompare(b))
            .map(([dateKey, events]) => (
              <div key={dateKey} className="space-y-3">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-xl bg-primary-600/20 border border-primary-500/30 flex flex-col items-center justify-center">
                    <span className="text-lg font-bold text-primary-400">
                      {new Date(dateKey).getDate()}
                    </span>
                    <span className="text-xs text-primary-500/70 uppercase">
                      {new Date(dateKey).toLocaleDateString('en-US', { weekday: 'short' })}
                    </span>
                  </div>
                  <div className="flex-1 space-y-2">
                    {events.map((event) => (
                      <div
                        key={event.id}
                        className="flex items-center gap-3 p-3 rounded-xl bg-slate-800/50 border border-slate-700/50 hover:border-primary-500/50 transition-colors"
                      >
                        {event.posterUrl && (
                          <div className="relative w-12 h-12 rounded-lg overflow-hidden flex-shrink-0 hidden sm:block">
                            <Image
                              src={event.posterUrl}
                              alt={event.title}
                              fill
                              className="object-cover"
                              sizes="48px"
                            />
                          </div>
                        )}
                        <div className="flex-1 min-w-0">
                          <h4 className="font-medium text-white truncate">{event.title}</h4>
                          <p className="text-sm text-slate-400">
                            {formatTime(event.startTime)} - {formatTime(event.endTime)}
                            {event.location && ` • ${event.location}`}
                          </p>
                        </div>
                        <a
                          href={event.bmsLink}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex-shrink-0 px-4 py-2 bg-primary-600 hover:bg-primary-500 text-white text-sm font-medium rounded-lg transition-colors"
                        >
                          Book
                        </a>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ))}
        </div>
      </div>
    </div>
  );
}

