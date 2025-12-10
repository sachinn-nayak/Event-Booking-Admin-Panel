'use server';

import { prisma } from '@/lib/prisma';
import { createClient } from '@/lib/supabase/server';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { z } from 'zod';

const organizerSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  phone: z.string().optional(),
  website: z.string().optional(),
  email: z.string().email('Invalid email').optional().or(z.literal('')),
});

export type OrganizerFormState = {
  errors?: {
    name?: string[];
    phone?: string[];
    website?: string[];
    email?: string[];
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

export async function getOrganizers() {
  await checkAuth();
  return prisma.organizer.findMany({
    orderBy: { name: 'asc' },
    include: {
      _count: { select: { events: true } },
    },
  });
}

export async function getOrganizersForSelect() {
  return prisma.organizer.findMany({
    orderBy: { name: 'asc' },
    select: { id: true, name: true },
  });
}

export async function getOrganizer(id: string) {
  await checkAuth();
  return prisma.organizer.findUnique({ where: { id } });
}

export async function createOrganizer(
  prevState: OrganizerFormState,
  formData: FormData
): Promise<OrganizerFormState> {
  try {
    await checkAuth();

    const rawData = {
      name: formData.get('name') as string,
      phone: formData.get('phone') as string || undefined,
      website: formData.get('website') as string || undefined,
      email: formData.get('email') as string || undefined,
    };

    const validatedFields = organizerSchema.safeParse(rawData);

    if (!validatedFields.success) {
      return {
        errors: validatedFields.error.flatten().fieldErrors,
        message: 'Validation failed.',
      };
    }

    await prisma.organizer.create({
      data: {
        ...validatedFields.data,
        email: validatedFields.data.email || null,
      },
    });

    revalidatePath('/admin/organizers');
  } catch (error) {
    console.error('Create organizer error:', error);
    return { errors: { _form: ['Failed to create organizer.'] } };
  }

  redirect('/admin/organizers');
}

export async function updateOrganizer(
  id: string,
  prevState: OrganizerFormState,
  formData: FormData
): Promise<OrganizerFormState> {
  try {
    await checkAuth();

    const rawData = {
      name: formData.get('name') as string,
      phone: formData.get('phone') as string || undefined,
      website: formData.get('website') as string || undefined,
      email: formData.get('email') as string || undefined,
    };

    const validatedFields = organizerSchema.safeParse(rawData);

    if (!validatedFields.success) {
      return {
        errors: validatedFields.error.flatten().fieldErrors,
        message: 'Validation failed.',
      };
    }

    await prisma.organizer.update({
      where: { id },
      data: {
        ...validatedFields.data,
        email: validatedFields.data.email || null,
      },
    });

    revalidatePath('/admin/organizers');
  } catch (error) {
    console.error('Update organizer error:', error);
    return { errors: { _form: ['Failed to update organizer.'] } };
  }

  redirect('/admin/organizers');
}

export async function deleteOrganizer(id: string): Promise<{ success: boolean; error?: string }> {
  try {
    await checkAuth();

    await prisma.organizer.delete({ where: { id } });

    revalidatePath('/admin/organizers');
    return { success: true };
  } catch (error) {
    console.error('Delete organizer error:', error);
    return { success: false, error: 'Failed to delete organizer' };
  }
}

