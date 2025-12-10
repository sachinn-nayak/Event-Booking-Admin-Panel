'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

interface DeleteButtonProps {
  id: string;
  name: string;
  type: string;
  deleteAction: (id: string) => Promise<{ success: boolean; error?: string }>;
}

export function DeleteButton({ id, name, type, deleteAction }: DeleteButtonProps) {
  const [showModal, setShowModal] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  const handleDelete = async () => {
    setDeleting(true);
    setError(null);

    const result = await deleteAction(id);

    if (result.success) {
      setShowModal(false);
      router.refresh();
    } else {
      setError(result.error || `Failed to delete ${type}`);
    }

    setDeleting(false);
  };

  return (
    <>
      <button
        onClick={() => setShowModal(true)}
        className="btn btn-ghost text-xs px-3 py-1.5 text-red-600 hover:text-red-700 hover:bg-red-50"
      >
        Delete
      </button>

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div
            className="absolute inset-0 bg-black/50 backdrop-blur-sm"
            onClick={() => !deleting && setShowModal(false)}
          />
          <div className="relative bg-white rounded-xl shadow-xl max-w-md w-full mx-4 p-6 animate-fade-in">
            <div className="text-center">
              <div className="mx-auto w-12 h-12 rounded-full bg-red-100 flex items-center justify-center mb-4">
                <svg className="w-6 h-6 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                </svg>
              </div>
              <h3 className="text-lg font-semibold text-slate-900 mb-2">Delete {type}</h3>
              <p className="text-slate-500 mb-4">
                Are you sure you want to delete <strong className="text-slate-700">{name}</strong>?
                This action cannot be undone.
              </p>
              {error && (
                <div className="mb-4 p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm">
                  {error}
                </div>
              )}
              <div className="flex gap-3 justify-center">
                <button onClick={() => setShowModal(false)} disabled={deleting} className="btn btn-secondary">
                  Cancel
                </button>
                <button onClick={handleDelete} disabled={deleting} className="btn btn-danger">
                  {deleting ? 'Deleting...' : 'Delete'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

