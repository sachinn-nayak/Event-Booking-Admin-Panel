import Link from 'next/link';
import { notFound } from 'next/navigation';
import { EventForm } from '@/components/admin/EventForm';
import { getEvent, updateEvent } from '@/lib/actions/events';
import { getCategoriesForSelect } from '@/lib/actions/categories';
import { getVenuesForSelect } from '@/lib/actions/venues';
import { getOrganizersForSelect } from '@/lib/actions/organizers';

interface EditEventPageProps {
  params: Promise<{ id: string }>;
}

export default async function EditEventPage({ params }: EditEventPageProps) {
  const { id } = await params;
  
  const [event, categories, venues, organizers] = await Promise.all([
    getEvent(id),
    getCategoriesForSelect(),
    getVenuesForSelect(),
    getOrganizersForSelect(),
  ]);

  if (!event) {
    notFound();
  }

  const updateEventWithId = updateEvent.bind(null, id);

  return (
    <div className="max-w-4xl mx-auto animate-fade-in">
      <div className="mb-4 sm:mb-6">
        <div className="flex items-center gap-2 text-xs sm:text-sm text-slate-500 mb-2">
          <Link href="/admin/events" className="hover:text-slate-700">Events</Link>
          <svg className="w-3 h-3 sm:w-4 sm:h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
          <span className="text-slate-700">Edit</span>
        </div>
        <h1 className="text-xl sm:text-2xl font-display font-bold text-slate-900">Edit Event</h1>
        <p className="text-slate-500 mt-1 text-sm">Update event details</p>
      </div>

      <div className="card p-4 sm:p-6">
        <EventForm 
          event={event} 
          action={updateEventWithId}
          categories={categories}
          venues={venues}
          organizers={organizers}
        />
      </div>
    </div>
  );
}
