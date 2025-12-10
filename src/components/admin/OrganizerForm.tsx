'use client';

import { useFormState, useFormStatus } from 'react-dom';
import Link from 'next/link';
import type { Organizer } from '@prisma/client';
import type { OrganizerFormState } from '@/lib/actions/organizers';

interface OrganizerFormProps {
  organizer?: Organizer;
  action: (state: OrganizerFormState, formData: FormData) => Promise<OrganizerFormState>;
}

function SubmitButton({ isEdit }: { isEdit: boolean }) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending} className="btn btn-primary w-full sm:w-auto">
      {pending ? 'Saving...' : isEdit ? 'Save Changes' : 'Create Organizer'}
    </button>
  );
}

export function OrganizerForm({ organizer, action }: OrganizerFormProps) {
  const [state, formAction] = useFormState(action, {});

  return (
    <form action={formAction} className="space-y-4">
      {state.errors?._form && (
        <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm">
          {state.errors._form.join(', ')}
        </div>
      )}

      <div>
        <label htmlFor="name" className="label text-sm">Organizer Name <span className="text-red-500">*</span></label>
        <input
          id="name"
          name="name"
          type="text"
          defaultValue={organizer?.name}
          className={`input text-sm ${state.errors?.name ? 'input-error' : ''}`}
          placeholder="e.g. Live Nation Entertainment"
        />
        {state.errors?.name && <p className="mt-1 text-xs text-red-600">{state.errors.name.join(', ')}</p>}
      </div>

      <div>
        <label htmlFor="email" className="label text-sm">Email</label>
        <input
          id="email"
          name="email"
          type="email"
          defaultValue={organizer?.email || ''}
          className={`input text-sm ${state.errors?.email ? 'input-error' : ''}`}
          placeholder="contact@example.com"
        />
        {state.errors?.email && <p className="mt-1 text-xs text-red-600">{state.errors.email.join(', ')}</p>}
      </div>

      <div>
        <label htmlFor="phone" className="label text-sm">Phone</label>
        <input
          id="phone"
          name="phone"
          type="tel"
          defaultValue={organizer?.phone || ''}
          className="input text-sm"
          placeholder="+91 98765 43210"
        />
      </div>

      <div>
        <label htmlFor="website" className="label text-sm">Website</label>
        <input
          id="website"
          name="website"
          type="url"
          defaultValue={organizer?.website || ''}
          className="input text-sm"
          placeholder="https://..."
        />
      </div>

      <div className="flex flex-col-reverse sm:flex-row items-center justify-end gap-3 pt-4 border-t border-slate-200">
        <Link href="/admin/organizers" className="btn btn-secondary w-full sm:w-auto">Cancel</Link>
        <SubmitButton isEdit={!!organizer} />
      </div>
    </form>
  );
}

