import Link from 'next/link';
import { getOrganizers, deleteOrganizer } from '@/lib/actions/organizers';
import { DeleteButton } from '@/components/admin/DeleteButton';

export default async function OrganizersPage() {
  const organizers = await getOrganizers();

  return (
    <div className="max-w-4xl mx-auto animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <div>
          <h1 className="text-xl sm:text-2xl font-display font-bold text-slate-900">Organizers</h1>
          <p className="text-slate-500 mt-1 text-sm">{organizers.length} total organizers</p>
        </div>
        <Link href="/admin/organizers/new" className="btn btn-primary w-full sm:w-auto justify-center">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          Add Organizer
        </Link>
      </div>

      <div className="card overflow-hidden">
        {organizers.length === 0 ? (
          <div className="px-6 py-16 text-center text-slate-500">
            <svg className="w-16 h-16 mx-auto mb-4 text-slate-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
            </svg>
            <p className="text-lg font-medium mb-2">No organizers yet</p>
            <Link href="/admin/organizers/new" className="btn btn-primary mt-4">
              Add Organizer
            </Link>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {organizers.map((organizer) => (
              <div key={organizer.id} className="p-4 flex items-center justify-between hover:bg-slate-50 transition-colors">
                <div className="min-w-0 flex-1">
                  <h3 className="font-medium text-slate-900">{organizer.name}</h3>
                  <p className="text-sm text-slate-500">
                    {[organizer.email, organizer.phone].filter(Boolean).join(' • ') || 'No contact info'}
                  </p>
                  <p className="text-xs text-slate-400 mt-1">
                    {organizer._count.events} event{organizer._count.events !== 1 ? 's' : ''}
                  </p>
                </div>
                <div className="flex items-center gap-2 ml-4">
                  <Link
                    href={`/admin/organizers/${organizer.id}/edit`}
                    className="btn btn-ghost text-xs px-3 py-1.5"
                  >
                    Edit
                  </Link>
                  <DeleteButton 
                    id={organizer.id} 
                    name={organizer.name} 
                    type="organizer"
                    deleteAction={deleteOrganizer} 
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

