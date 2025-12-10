'use client';

import { useFormState, useFormStatus } from 'react-dom';
import Link from 'next/link';
import type { Venue } from '@prisma/client';
import type { VenueFormState } from '@/lib/actions/venues';

interface VenueFormProps {
  venue?: Venue;
  action: (state: VenueFormState, formData: FormData) => Promise<VenueFormState>;
}

function SubmitButton({ isEdit }: { isEdit: boolean }) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending} className="btn btn-primary w-full sm:w-auto">
      {pending ? 'Saving...' : isEdit ? 'Save Changes' : 'Create Venue'}
    </button>
  );
}

export function VenueForm({ venue, action }: VenueFormProps) {
  const [state, formAction] = useFormState(action, {});

  return (
    <form action={formAction} className="space-y-4">
      {state.errors?._form && (
        <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm">
          {state.errors._form.join(', ')}
        </div>
      )}

      <div>
        <label htmlFor="name" className="label text-sm">Venue Name <span className="text-red-500">*</span></label>
        <input
          id="name"
          name="name"
          type="text"
          defaultValue={venue?.name}
          className={`input text-sm ${state.errors?.name ? 'input-error' : ''}`}
          placeholder="e.g. Madison Square Garden"
        />
        {state.errors?.name && <p className="mt-1 text-xs text-red-600">{state.errors.name.join(', ')}</p>}
      </div>

      <div>
        <label htmlFor="address" className="label text-sm">Address</label>
        <input
          id="address"
          name="address"
          type="text"
          defaultValue={venue?.address || ''}
          className="input text-sm"
          placeholder="Street address"
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="city" className="label text-sm">City</label>
          <input
            id="city"
            name="city"
            type="text"
            defaultValue={venue?.city || ''}
            className="input text-sm"
            placeholder="City"
          />
        </div>
        <div>
          <label htmlFor="state" className="label text-sm">State / Province</label>
          <input
            id="state"
            name="state"
            type="text"
            defaultValue={venue?.state || ''}
            className="input text-sm"
            placeholder="State or Province"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="country" className="label text-sm">Country</label>
          <input
            id="country"
            name="country"
            type="text"
            defaultValue={venue?.country || ''}
            className="input text-sm"
            placeholder="Country"
          />
        </div>
        <div>
          <label htmlFor="postalCode" className="label text-sm">Postal Code</label>
          <input
            id="postalCode"
            name="postalCode"
            type="text"
            defaultValue={venue?.postalCode || ''}
            className="input text-sm"
            placeholder="Postal code"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="phone" className="label text-sm">Phone</label>
          <input
            id="phone"
            name="phone"
            type="tel"
            defaultValue={venue?.phone || ''}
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
            defaultValue={venue?.website || ''}
            className="input text-sm"
            placeholder="https://..."
          />
        </div>
      </div>

      <div className="flex items-center gap-3">
        <input
          id="showMap"
          name="showMap"
          type="checkbox"
          defaultChecked={venue?.showMap ?? true}
          className="w-4 h-4 text-primary-600 rounded focus:ring-primary-500"
        />
        <label htmlFor="showMap" className="text-sm text-slate-700">Show map on event page</label>
      </div>

      <div className="flex flex-col-reverse sm:flex-row items-center justify-end gap-3 pt-4 border-t border-slate-200">
        <Link href="/admin/venues" className="btn btn-secondary w-full sm:w-auto">Cancel</Link>
        <SubmitButton isEdit={!!venue} />
      </div>
    </form>
  );
}

