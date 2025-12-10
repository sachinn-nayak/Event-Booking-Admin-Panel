import Link from 'next/link';
import { getCategories, deleteCategory } from '@/lib/actions/categories';
import { DeleteButton } from '@/components/admin/DeleteButton';

export default async function CategoriesPage() {
  const categories = await getCategories();

  return (
    <div className="max-w-4xl mx-auto animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <div>
          <h1 className="text-xl sm:text-2xl font-display font-bold text-slate-900">Categories</h1>
          <p className="text-slate-500 mt-1 text-sm">{categories.length} total categories</p>
        </div>
        <Link href="/admin/categories/new" className="btn btn-primary w-full sm:w-auto justify-center">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          Add Category
        </Link>
      </div>

      <div className="card overflow-hidden">
        {categories.length === 0 ? (
          <div className="px-6 py-16 text-center text-slate-500">
            <svg className="w-16 h-16 mx-auto mb-4 text-slate-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
            </svg>
            <p className="text-lg font-medium mb-2">No categories yet</p>
            <Link href="/admin/categories/new" className="btn btn-primary mt-4">
              Add Category
            </Link>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {categories.map((category) => (
              <div key={category.id} className="p-4 flex items-center justify-between hover:bg-slate-50 transition-colors">
                <div className="min-w-0 flex-1">
                  <h3 className="font-medium text-slate-900">{category.name}</h3>
                  <p className="text-sm text-slate-500">
                    /{category.slug}
                    {category.description && ` • ${category.description}`}
                  </p>
                  <p className="text-xs text-slate-400 mt-1">
                    {category._count.events} event{category._count.events !== 1 ? 's' : ''}
                  </p>
                </div>
                <div className="flex items-center gap-2 ml-4">
                  <Link
                    href={`/admin/categories/${category.id}/edit`}
                    className="btn btn-ghost text-xs px-3 py-1.5"
                  >
                    Edit
                  </Link>
                  <DeleteButton 
                    id={category.id} 
                    name={category.name} 
                    type="category"
                    deleteAction={deleteCategory} 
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

