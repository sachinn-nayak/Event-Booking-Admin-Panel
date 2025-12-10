'use client';

import { useState } from 'react';
import { useFormState, useFormStatus } from 'react-dom';
import Link from 'next/link';
import Image from 'next/image';
import { createClient } from '@/lib/supabase/client';
import { getDateInputValue } from '@/lib/utils';
import type { Event, EventCategory, Venue, Organizer } from '@prisma/client';
import type { EventFormState } from '@/lib/actions/events';
import { MultiSelect } from './MultiSelect';

type EventWithRelations = Event & {
  categories?: EventCategory[];
  venues?: Venue[];
  organizers?: Organizer[];
  categoryIds?: string[];
  venueIds?: string[];
  organizerIds?: string[];
};

interface EventFormProps {
  event?: EventWithRelations;
  action: (state: EventFormState, formData: FormData) => Promise<EventFormState>;
  categories: { id: string; name: string }[];
  venues: { id: string; name: string; city: string | null }[];
  organizers: { id: string; name: string }[];
}

function SubmitButton({ event }: { event?: EventWithRelations }) {
  const { pending } = useFormStatus();
  
  return (
    <button type="submit" disabled={pending} className="btn btn-primary w-full sm:w-auto">
      {pending ? (
        <span className="flex items-center gap-2">
          <svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
          </svg>
          Saving...
        </span>
      ) : (
        <>
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
          </svg>
          {event ? 'Save Changes' : 'Create Event'}
        </>
      )}
    </button>
  );
}

export function EventForm({ event, action, categories, venues, organizers }: EventFormProps) {
  const [state, formAction] = useFormState(action, {});
  const [posterUrl, setPosterUrl] = useState(event?.posterUrl || '');
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  
  // Multi-select states
  const [selectedCategories, setSelectedCategories] = useState<string[]>(event?.categoryIds || []);
  const [selectedVenues, setSelectedVenues] = useState<string[]>(event?.venueIds || []);
  const [selectedOrganizers, setSelectedOrganizers] = useState<string[]>(event?.organizerIds || []);

  const handlePosterUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setUploadError('Please upload an image file');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setUploadError('File size must be less than 5MB');
      return;
    }

    setUploading(true);
    setUploadError(null);

    try {
      const supabase = createClient();
      const fileExt = file.name.split('.').pop();
      const fileName = `${Date.now()}.${fileExt}`;
      const filePath = `posters/${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from('event-posters')
        .upload(filePath, file, { cacheControl: '3600', upsert: false });

      if (uploadError) throw uploadError;

      const { data: { publicUrl } } = supabase.storage
        .from('event-posters')
        .getPublicUrl(filePath);

      setPosterUrl(publicUrl);
    } catch (error) {
      console.error('Upload error:', error);
      setUploadError('Failed to upload image. Please try again.');
    } finally {
      setUploading(false);
    }
  };

  // Transform venues for display
  const venueOptions = venues.map((v) => ({
    id: v.id,
    name: v.city ? `${v.name} (${v.city})` : v.name,
  }));

  return (
    <form action={formAction} className="space-y-4 sm:space-y-6">
      {state.errors?._form && (
        <div className="p-3 sm:p-4 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm">
          {state.errors._form.join(', ')}
        </div>
      )}

      {/* Hidden inputs for multi-select values */}
      <input type="hidden" name="categoryIds" value={selectedCategories.join(',')} />
      <input type="hidden" name="venueIds" value={selectedVenues.join(',')} />
      <input type="hidden" name="organizerIds" value={selectedOrganizers.join(',')} />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6">
        {/* Main Form */}
        <div className="lg:col-span-2 space-y-4 sm:space-y-6 order-2 lg:order-1">
          {/* Title */}
          <div>
            <label htmlFor="title" className="label text-sm">
              Event Title <span className="text-red-500">*</span>
            </label>
            <input
              id="title"
              name="title"
              type="text"
              defaultValue={event?.title}
              className={`input text-sm ${state.errors?.title ? 'input-error' : ''}`}
              placeholder="Enter event title"
            />
            {state.errors?.title && <p className="mt-1 text-xs text-red-600">{state.errors.title.join(', ')}</p>}
          </div>

          {/* Short Description */}
          <div>
            <label htmlFor="shortDesc" className="label text-sm">
              Short Description <span className="text-red-500">*</span>
            </label>
            <input
              id="shortDesc"
              name="shortDesc"
              type="text"
              defaultValue={event?.shortDesc}
              className={`input text-sm ${state.errors?.shortDesc ? 'input-error' : ''}`}
              placeholder="Brief description for listings"
              maxLength={200}
            />
            {state.errors?.shortDesc && <p className="mt-1 text-xs text-red-600">{state.errors.shortDesc.join(', ')}</p>}
          </div>

          {/* Long Description */}
          <div>
            <label htmlFor="longDesc" className="label text-sm">Long Description</label>
            <textarea
              id="longDesc"
              name="longDesc"
              rows={4}
              defaultValue={event?.longDesc || ''}
              className="input resize-none text-sm"
              placeholder="Detailed description of the event..."
            />
          </div>

          {/* Category, Venue, Organizer Multi-Select */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
            <MultiSelect
              label="Categories"
              options={categories}
              selected={selectedCategories}
              onChange={setSelectedCategories}
              placeholder="Select categories..."
            />
            <MultiSelect
              label="Venues"
              options={venueOptions}
              selected={selectedVenues}
              onChange={setSelectedVenues}
              placeholder="Select venues..."
            />
            <MultiSelect
              label="Organizers"
              options={organizers}
              selected={selectedOrganizers}
              onChange={setSelectedOrganizers}
              placeholder="Select organizers..."
            />
          </div>

          {/* Date and Time Row */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
            <div>
              <label htmlFor="date" className="label text-sm">
                Event Date <span className="text-red-500">*</span>
              </label>
              <input
                id="date"
                name="date"
                type="date"
                defaultValue={event?.date ? getDateInputValue(event.date) : ''}
                className={`input text-sm ${state.errors?.date ? 'input-error' : ''}`}
              />
              {state.errors?.date && <p className="mt-1 text-xs text-red-600">{state.errors.date.join(', ')}</p>}
            </div>
            <div>
              <label htmlFor="startTime" className="label text-sm">
                Start Time <span className="text-red-500">*</span>
              </label>
              <input
                id="startTime"
                name="startTime"
                type="time"
                defaultValue={event?.startTime}
                className={`input text-sm ${state.errors?.startTime ? 'input-error' : ''}`}
              />
              {state.errors?.startTime && <p className="mt-1 text-xs text-red-600">{state.errors.startTime.join(', ')}</p>}
            </div>
            <div>
              <label htmlFor="endTime" className="label text-sm">
                End Time <span className="text-red-500">*</span>
              </label>
              <input
                id="endTime"
                name="endTime"
                type="time"
                defaultValue={event?.endTime}
                className={`input text-sm ${state.errors?.endTime ? 'input-error' : ''}`}
              />
              {state.errors?.endTime && <p className="mt-1 text-xs text-red-600">{state.errors.endTime.join(', ')}</p>}
            </div>
          </div>

          {/* Location */}
          <div>
            <label htmlFor="location" className="label text-sm">Location (Override)</label>
            <input
              id="location"
              name="location"
              type="text"
              defaultValue={event?.location || ''}
              className="input text-sm"
              placeholder="Leave empty to use venue address"
            />
          </div>

          {/* BookMyShow Link */}
          <div>
            <label htmlFor="bmsLink" className="label text-sm">
              BookMyShow Link <span className="text-red-500">*</span>
            </label>
            <input
              id="bmsLink"
              name="bmsLink"
              type="url"
              defaultValue={event?.bmsLink}
              className={`input text-sm ${state.errors?.bmsLink ? 'input-error' : ''}`}
              placeholder="https://in.bookmyshow.com/..."
            />
            {state.errors?.bmsLink && <p className="mt-1 text-xs text-red-600">{state.errors.bmsLink.join(', ')}</p>}
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-4 sm:space-y-6 order-1 lg:order-2">
          {/* Poster Upload */}
          <div className="card p-3 sm:p-4">
            <label className="label text-sm mb-2 sm:mb-3">Event Poster</label>
            {posterUrl ? (
              <div className="space-y-2 sm:space-y-3">
                <div className="relative aspect-[3/4] max-h-[200px] sm:max-h-none rounded-lg overflow-hidden bg-slate-100">
                  <Image src={posterUrl} alt="Event poster" fill className="object-cover" sizes="(max-width: 768px) 100vw, 300px" />
                </div>
                <button type="button" onClick={() => setPosterUrl('')} className="btn btn-secondary w-full text-xs sm:text-sm">
                  Remove Poster
                </button>
              </div>
            ) : (
              <div className="space-y-2 sm:space-y-3">
                <div className="border-2 border-dashed border-slate-200 rounded-lg p-4 sm:p-6 text-center">
                  <svg className="w-8 h-8 sm:w-10 sm:h-10 mx-auto text-slate-400 mb-2 sm:mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                  <p className="text-xs sm:text-sm text-slate-600 mb-1">Upload event poster</p>
                  <p className="text-xs text-slate-400">PNG, JPG up to 5MB</p>
                </div>
                <label className="btn btn-secondary w-full text-xs sm:text-sm cursor-pointer">
                  {uploading ? 'Uploading...' : 'Choose File'}
                  <input type="file" accept="image/*" onChange={handlePosterUpload} disabled={uploading} className="hidden" />
                </label>
              </div>
            )}
            {uploadError && <p className="mt-2 text-xs text-red-600">{uploadError}</p>}
            <input type="hidden" name="posterUrl" value={posterUrl} />
          </div>

          {/* Status */}
          <div className="card p-3 sm:p-4">
            <label className="label text-sm mb-2 sm:mb-3">Event Status</label>
            <div className="space-y-2">
              <label className="flex items-center gap-3 p-2.5 sm:p-3 rounded-lg border border-slate-200 cursor-pointer hover:bg-slate-50 transition-colors">
                <input type="radio" name="status" value="ACTIVE" defaultChecked={!event || event.status === 'ACTIVE'} className="w-4 h-4 text-primary-600" />
                <div>
                  <p className="font-medium text-slate-900 text-sm">Active</p>
                  <p className="text-xs text-slate-500">Visible to users</p>
                </div>
              </label>
              <label className="flex items-center gap-3 p-2.5 sm:p-3 rounded-lg border border-slate-200 cursor-pointer hover:bg-slate-50 transition-colors">
                <input type="radio" name="status" value="INACTIVE" defaultChecked={event?.status === 'INACTIVE'} className="w-4 h-4 text-primary-600" />
                <div>
                  <p className="font-medium text-slate-900 text-sm">Inactive</p>
                  <p className="text-xs text-slate-500">Hidden from users</p>
                </div>
              </label>
            </div>
          </div>
        </div>
      </div>

      {/* Form Actions */}
      <div className="flex flex-col-reverse sm:flex-row items-center justify-end gap-3 pt-4 sm:pt-6 border-t border-slate-200">
        <Link href="/admin/events" className="btn btn-secondary w-full sm:w-auto">Cancel</Link>
        <SubmitButton event={event} />
      </div>
    </form>
  );
}
