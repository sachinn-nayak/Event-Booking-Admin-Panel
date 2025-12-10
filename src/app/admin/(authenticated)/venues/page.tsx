import Link from 'next/link';
import { getVenues, deleteVenue } from '@/lib/actions/venues';
import { DeleteButton } from '@/components/admin/DeleteButton';

export default async function VenuesPage() {
  const venues = await getVenues();

  return (
    <div className="max-w-4xl mx-auto animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <div>
          <h1 className="text-xl sm:text-2xl font-display font-bold text-slate-900">Venues</h1>
          <p className="text-slate-500 mt-1 text-sm">{venues.length} total venues</p>
        </div>
        <Link href="/admin/venues/new" className="btn btn-primary w-full sm:w-auto justify-center">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          Add Venue
        </Link>
      </div>

      <div className="card overflow-hidden">
        {venues.length === 0 ? (
          <div className="px-6 py-16 text-center text-slate-500">
            <svg className="w-16 h-16 mx-auto mb-4 text-slate-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
            <p className="text-lg font-medium mb-2">No venues yet</p>
            <Link href="/admin/venues/new" className="btn btn-primary mt-4">
              Add Venue
            </Link>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {venues.map((venue) => (
              <div key={venue.id} className="p-4 flex items-center justify-between hover:bg-slate-50 transition-colors">
                <div className="min-w-0 flex-1">
                  <h3 className="font-medium text-slate-900">{venue.name}</h3>
                  <p className="text-sm text-slate-500">
                    {[venue.city, venue.state, venue.country].filter(Boolean).join(', ') || 'No location set'}
                  </p>
                  <p className="text-xs text-slate-400 mt-1">
                    {venue._count.events} event{venue._count.events !== 1 ? 's' : ''}
                  </p>
                </div>
                <div className="flex items-center gap-2 ml-4">
                  <Link
                    href={`/admin/venues/${venue.id}/edit`}
                    className="btn btn-ghost text-xs px-3 py-1.5"
                  >
                    Edit
                  </Link>
                  <DeleteButton 
                    id={venue.id} 
                    name={venue.name} 
                    type="venue"
                    deleteAction={deleteVenue} 
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

