import Link from 'next/link';
import Image from 'next/image';
import { getEvents, deleteEvent } from '@/lib/actions/events';
import { formatDate, formatTime, truncateUrl } from '@/lib/utils';
import { DeleteEventButton } from '@/components/admin/DeleteEventButton';
import { EventFilters } from '@/components/admin/EventFilters';

export default async function EventsPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; dateFilter?: string; page?: string }>;
}) {
  const params = await searchParams;
  const status = (params.status as 'ALL' | 'ACTIVE' | 'INACTIVE') || 'ALL';
  const dateFilter = (params.dateFilter as 'ALL' | 'UPCOMING' | 'PAST') || 'ALL';
  const page = parseInt(params.page || '1');

  const { events, total, totalPages, currentPage } = await getEvents({
    status,
    dateFilter,
    page,
    pageSize: 10,
  });

  return (
    <div className="max-w-6xl mx-auto animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <div>
          <h1 className="text-xl sm:text-2xl font-display font-bold text-slate-900">Events</h1>
          <p className="text-slate-500 mt-1 text-sm">{total} total events</p>
        </div>
        <Link href="/admin/events/new" className="btn btn-primary w-full sm:w-auto justify-center">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          Add Event
        </Link>
      </div>

      {/* Filters */}
      <EventFilters currentStatus={status} currentDateFilter={dateFilter} />

      {/* Events */}
      <div className="card overflow-hidden">
        {events.length === 0 ? (
          <div className="px-6 py-16 text-center text-slate-500">
            <svg className="w-16 h-16 mx-auto mb-4 text-slate-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
            <p className="text-lg font-medium mb-2">No events found</p>
            <p className="text-sm mb-4">
              {status !== 'ALL' || dateFilter !== 'ALL'
                ? 'Try adjusting your filters'
                : 'Create your first event to get started'}
            </p>
            <Link href="/admin/events/new" className="btn btn-primary">
              Add Event
            </Link>
          </div>
        ) : (
          <>
            {/* Mobile Card View */}
            <div className="block md:hidden divide-y divide-slate-100">
              {events.map((event) => (
                <div key={event.id} className="p-4">
                  <div className="flex gap-3">
                    {event.posterUrl ? (
                      <div className="relative w-16 h-16 rounded-lg overflow-hidden bg-slate-100 flex-shrink-0">
                        <Image
                          src={event.posterUrl}
                          alt={event.title}
                          fill
                          className="object-cover"
                          sizes="64px"
                        />
                      </div>
                    ) : (
                      <div className="w-16 h-16 rounded-lg bg-slate-100 flex items-center justify-center flex-shrink-0">
                        <svg className="w-8 h-8 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                        </svg>
                      </div>
                    )}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="font-medium text-slate-900 truncate">{event.title}</h3>
                        <span className={`badge flex-shrink-0 ${event.status === 'ACTIVE' ? 'badge-success' : 'badge-neutral'}`}>
                          {event.status}
                        </span>
                      </div>
                      <p className="text-sm text-slate-500 truncate mt-0.5">{event.shortDesc}</p>
                      <div className="flex items-center gap-2 mt-2 text-xs text-slate-500">
                        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                        </svg>
                        {formatDate(event.date)}
                      </div>
                      <div className="flex items-center gap-2 mt-1 text-xs text-slate-500">
                        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        {formatTime(event.startTime)} - {formatTime(event.endTime)}
                      </div>
                      {event.location && (
                        <div className="flex items-center gap-2 mt-1 text-xs text-slate-500">
                          <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                          </svg>
                          <span className="truncate">{event.location}</span>
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center justify-between mt-3 pt-3 border-t border-slate-100">
                    <a
                      href={event.bmsLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs text-primary-600 hover:text-primary-700 flex items-center gap-1"
                    >
                      BookMyShow
                      <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                      </svg>
                    </a>
                    <div className="flex items-center gap-2">
                      <Link
                        href={`/admin/events/${event.id}/edit`}
                        className="btn btn-ghost text-xs px-3 py-1.5"
                      >
                        Edit
                      </Link>
                      <DeleteEventButton eventId={event.id} eventTitle={event.title} deleteAction={deleteEvent} />
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Desktop Table View */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full">
                <thead className="bg-slate-50 border-b border-slate-200">
                  <tr>
                    <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                      Event
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                      Date & Time
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider hidden lg:table-cell">
                      Location
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                      BMS Link
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-4 py-3 text-right text-xs font-medium text-slate-500 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {events.map((event) => (
                    <tr key={event.id} className="hover:bg-slate-50 transition-colors">
                      <td className="px-4 py-4">
                        <div className="flex items-center gap-3">
                          {event.posterUrl ? (
                            <div className="relative w-12 h-12 rounded-lg overflow-hidden bg-slate-100 flex-shrink-0">
                              <Image
                                src={event.posterUrl}
                                alt={event.title}
                                fill
                                className="object-cover"
                                sizes="48px"
                              />
                            </div>
                          ) : (
                            <div className="w-12 h-12 rounded-lg bg-slate-100 flex items-center justify-center flex-shrink-0">
                              <svg className="w-6 h-6 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                              </svg>
                            </div>
                          )}
                          <div className="min-w-0">
                            <p className="font-medium text-slate-900 truncate max-w-[200px]">
                              {event.title}
                            </p>
                            <p className="text-sm text-slate-500 truncate max-w-[200px]">
                              {event.shortDesc}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-4">
                        <p className="text-sm font-medium text-slate-900">
                          {formatDate(event.date)}
                        </p>
                        <p className="text-sm text-slate-500">
                          {formatTime(event.startTime)} - {formatTime(event.endTime)}
                        </p>
                      </td>
                      <td className="px-4 py-4 hidden lg:table-cell">
                        <p className="text-sm text-slate-600 truncate max-w-[150px]">
                          {event.location || '-'}
                        </p>
                      </td>
                      <td className="px-4 py-4">
                        <a
                          href={event.bmsLink}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-sm text-primary-600 hover:text-primary-700 hover:underline flex items-center gap-1 truncate max-w-[150px]"
                        >
                          {truncateUrl(event.bmsLink)}
                          <svg className="w-3 h-3 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                          </svg>
                        </a>
                      </td>
                      <td className="px-4 py-4">
                        <span className={`badge ${event.status === 'ACTIVE' ? 'badge-success' : 'badge-neutral'}`}>
                          {event.status}
                        </span>
                      </td>
                      <td className="px-4 py-4">
                        <div className="flex items-center justify-end gap-2">
                          <Link
                            href={`/admin/events/${event.id}/edit`}
                            className="btn btn-ghost text-xs px-2 py-1"
                          >
                            Edit
                          </Link>
                          <DeleteEventButton eventId={event.id} eventTitle={event.title} deleteAction={deleteEvent} />
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="px-4 py-3 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-3">
                <p className="text-sm text-slate-500 text-center sm:text-left">
                  Showing {(currentPage - 1) * 10 + 1} to {Math.min(currentPage * 10, total)} of {total}
                </p>
                <div className="flex gap-2">
                  {currentPage > 1 && (
                    <Link
                      href={`/admin/events?status=${status}&dateFilter=${dateFilter}&page=${currentPage - 1}`}
                      className="btn btn-secondary text-sm px-3 py-1.5"
                    >
                      Previous
                    </Link>
                  )}
                  {currentPage < totalPages && (
                    <Link
                      href={`/admin/events?status=${status}&dateFilter=${dateFilter}&page=${currentPage + 1}`}
                      className="btn btn-secondary text-sm px-3 py-1.5"
                    >
                      Next
                    </Link>
                  )}
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
