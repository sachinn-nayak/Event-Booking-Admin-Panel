'use client';

import { useFormState, useFormStatus } from 'react-dom';
import Link from 'next/link';
import type { EventCategory } from '@prisma/client';
import type { CategoryFormState } from '@/lib/actions/categories';

interface CategoryFormProps {
  category?: EventCategory;
  action: (state: CategoryFormState, formData: FormData) => Promise<CategoryFormState>;
}

function SubmitButton({ isEdit }: { isEdit: boolean }) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending} className="btn btn-primary w-full sm:w-auto">
      {pending ? 'Saving...' : isEdit ? 'Save Changes' : 'Create Category'}
    </button>
  );
}

export function CategoryForm({ category, action }: CategoryFormProps) {
  const [state, formAction] = useFormState(action, {});

  const generateSlug = (name: string) => {
    return name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
  };

  return (
    <form action={formAction} className="space-y-4">
      {state.errors?._form && (
        <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm">
          {state.errors._form.join(', ')}
        </div>
      )}

      <div>
        <label htmlFor="name" className="label text-sm">Name <span className="text-red-500">*</span></label>
        <input
          id="name"
          name="name"
          type="text"
          defaultValue={category?.name}
          className={`input text-sm ${state.errors?.name ? 'input-error' : ''}`}
          placeholder="e.g. Music Concert"
          onChange={(e) => {
            if (!category) {
              const slugInput = document.getElementById('slug') as HTMLInputElement;
              if (slugInput) slugInput.value = generateSlug(e.target.value);
            }
          }}
        />
        {state.errors?.name && <p className="mt-1 text-xs text-red-600">{state.errors.name.join(', ')}</p>}
      </div>

      <div>
        <label htmlFor="slug" className="label text-sm">Slug <span className="text-red-500">*</span></label>
        <input
          id="slug"
          name="slug"
          type="text"
          defaultValue={category?.slug}
          className={`input text-sm ${state.errors?.slug ? 'input-error' : ''}`}
          placeholder="e.g. music-concert"
        />
        <p className="mt-1 text-xs text-slate-500">URL-friendly identifier (lowercase, hyphens only)</p>
        {state.errors?.slug && <p className="mt-1 text-xs text-red-600">{state.errors.slug.join(', ')}</p>}
      </div>

      <div>
        <label htmlFor="description" className="label text-sm">Description</label>
        <textarea
          id="description"
          name="description"
          rows={3}
          defaultValue={category?.description || ''}
          className="input text-sm resize-none"
          placeholder="Optional description..."
        />
      </div>

      <div className="flex flex-col-reverse sm:flex-row items-center justify-end gap-3 pt-4 border-t border-slate-200">
        <Link href="/admin/categories" className="btn btn-secondary w-full sm:w-auto">Cancel</Link>
        <SubmitButton isEdit={!!category} />
      </div>
    </form>
  );
}

