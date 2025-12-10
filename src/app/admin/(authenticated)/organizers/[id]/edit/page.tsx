import Link from 'next/link';
import { notFound } from 'next/navigation';
import { OrganizerForm } from '@/components/admin/OrganizerForm';
import { getOrganizer, updateOrganizer } from '@/lib/actions/organizers';

interface EditOrganizerPageProps {
  params: Promise<{ id: string }>;
}

export default async function EditOrganizerPage({ params }: EditOrganizerPageProps) {
  const { id } = await params;
  const organizer = await getOrganizer(id);

  if (!organizer) notFound();

  const updateOrganizerWithId = updateOrganizer.bind(null, id);

  return (
    <div className="max-w-2xl mx-auto animate-fade-in">
      <div className="mb-4 sm:mb-6">
        <div className="flex items-center gap-2 text-xs sm:text-sm text-slate-500 mb-2">
          <Link href="/admin/organizers" className="hover:text-slate-700">Organizers</Link>
          <svg className="w-3 h-3 sm:w-4 sm:h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
          <span className="text-slate-700">Edit</span>
        </div>
        <h1 className="text-xl sm:text-2xl font-display font-bold text-slate-900">Edit Organizer</h1>
      </div>
      <div className="card p-4 sm:p-6">
        <OrganizerForm organizer={organizer} action={updateOrganizerWithId} />
      </div>
    </div>
  );
}

