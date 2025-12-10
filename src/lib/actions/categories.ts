'use server';

import { prisma } from '@/lib/prisma';
import { createClient } from '@/lib/supabase/server';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { z } from 'zod';

const categorySchema = z.object({
  name: z.string().min(1, 'Name is required'),
  slug: z.string().min(1, 'Slug is required').regex(/^[a-z0-9-]+$/, 'Slug must be lowercase letters, numbers, and hyphens only'),
  description: z.string().optional(),
});

export type CategoryFormState = {
  errors?: {
    name?: string[];
    slug?: string[];
    description?: string[];
    _form?: string[];
  };
  message?: string;
  success?: boolean;
};

async function checkAuth() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error('Unauthorized');
  return user;
}

export async function getCategories() {
  await checkAuth();
  return prisma.eventCategory.findMany({
    orderBy: { name: 'asc' },
    include: {
      _count: { select: { events: true } },
    },
  });
}

export async function getCategoriesForSelect() {
  return prisma.eventCategory.findMany({
    orderBy: { name: 'asc' },
    select: { id: true, name: true },
  });
}

export async function getCategory(id: string) {
  await checkAuth();
  return prisma.eventCategory.findUnique({ where: { id } });
}

export async function createCategory(
  prevState: CategoryFormState,
  formData: FormData
): Promise<CategoryFormState> {
  try {
    await checkAuth();

    const rawData = {
      name: formData.get('name') as string,
      slug: formData.get('slug') as string,
      description: formData.get('description') as string || undefined,
    };

    const validatedFields = categorySchema.safeParse(rawData);

    if (!validatedFields.success) {
      return {
        errors: validatedFields.error.flatten().fieldErrors,
        message: 'Validation failed.',
      };
    }

    // Check if slug already exists
    const existing = await prisma.eventCategory.findUnique({
      where: { slug: validatedFields.data.slug },
    });

    if (existing) {
      return {
        errors: { slug: ['This slug is already in use'] },
        message: 'Validation failed.',
      };
    }

    await prisma.eventCategory.create({
      data: validatedFields.data,
    });

    revalidatePath('/admin/categories');
  } catch (error) {
    console.error('Create category error:', error);
    return { errors: { _form: ['Failed to create category.'] } };
  }

  redirect('/admin/categories');
}

export async function updateCategory(
  id: string,
  prevState: CategoryFormState,
  formData: FormData
): Promise<CategoryFormState> {
  try {
    await checkAuth();

    const rawData = {
      name: formData.get('name') as string,
      slug: formData.get('slug') as string,
      description: formData.get('description') as string || undefined,
    };

    const validatedFields = categorySchema.safeParse(rawData);

    if (!validatedFields.success) {
      return {
        errors: validatedFields.error.flatten().fieldErrors,
        message: 'Validation failed.',
      };
    }

    // Check if slug already exists for another category
    const existing = await prisma.eventCategory.findFirst({
      where: { slug: validatedFields.data.slug, NOT: { id } },
    });

    if (existing) {
      return {
        errors: { slug: ['This slug is already in use'] },
        message: 'Validation failed.',
      };
    }

    await prisma.eventCategory.update({
      where: { id },
      data: validatedFields.data,
    });

    revalidatePath('/admin/categories');
  } catch (error) {
    console.error('Update category error:', error);
    return { errors: { _form: ['Failed to update category.'] } };
  }

  redirect('/admin/categories');
}

export async function deleteCategory(id: string): Promise<{ success: boolean; error?: string }> {
  try {
    await checkAuth();

    await prisma.eventCategory.delete({ where: { id } });

    revalidatePath('/admin/categories');
    return { success: true };
  } catch (error) {
    console.error('Delete category error:', error);
    return { success: false, error: 'Failed to delete category' };
  }
}

