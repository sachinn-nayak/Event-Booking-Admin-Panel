import Link from 'next/link';
import { EventForm } from '@/components/admin/EventForm';
import { createEvent } from '@/lib/actions/events';
import { getCategoriesForSelect } from '@/lib/actions/categories';
import { getVenuesForSelect } from '@/lib/actions/venues';
import { getOrganizersForSelect } from '@/lib/actions/organizers';

export default async function NewEventPage() {
  const [categories, venues, organizers] = await Promise.all([
    getCategoriesForSelect(),
    getVenuesForSelect(),
    getOrganizersForSelect(),
  ]);

  return (
    <div className="max-w-4xl mx-auto animate-fade-in">
      <div className="mb-4 sm:mb-6">
        <div className="flex items-center gap-2 text-xs sm:text-sm text-slate-500 mb-2">
          <Link href="/admin/events" className="hover:text-slate-700">Events</Link>
          <svg className="w-3 h-3 sm:w-4 sm:h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
          <span className="text-slate-700">New Event</span>
        </div>
        <h1 className="text-xl sm:text-2xl font-display font-bold text-slate-900">Create New Event</h1>
        <p className="text-slate-500 mt-1 text-sm">Add a new event to your platform</p>
      </div>

      <div className="card p-4 sm:p-6">
        <EventForm 
          action={createEvent} 
          categories={categories}
          venues={venues}
          organizers={organizers}
        />
      </div>
    </div>
  );
}
