'use server';

import { prisma } from '@/lib/prisma';
import { createClient } from '@/lib/supabase/server';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { z } from 'zod';

const venueSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  address: z.string().optional(),
  city: z.string().optional(),
  country: z.string().optional(),
  state: z.string().optional(),
  postalCode: z.string().optional(),
  phone: z.string().optional(),
  website: z.string().optional(),
  showMap: z.boolean().default(true),
});

export type VenueFormState = {
  errors?: {
    name?: string[];
    address?: string[];
    city?: string[];
    country?: string[];
    state?: string[];
    postalCode?: string[];
    phone?: string[];
    website?: string[];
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

export async function getVenues() {
  await checkAuth();
  return prisma.venue.findMany({
    orderBy: { name: 'asc' },
    include: {
      _count: { select: { events: true } },
    },
  });
}

export async function getVenuesForSelect() {
  return prisma.venue.findMany({
    orderBy: { name: 'asc' },
    select: { id: true, name: true, city: true },
  });
}

export async function getVenue(id: string) {
  await checkAuth();
  return prisma.venue.findUnique({ where: { id } });
}

export async function createVenue(
  prevState: VenueFormState,
  formData: FormData
): Promise<VenueFormState> {
  try {
    await checkAuth();

    const rawData = {
      name: formData.get('name') as string,
      address: formData.get('address') as string || undefined,
      city: formData.get('city') as string || undefined,
      country: formData.get('country') as string || undefined,
      state: formData.get('state') as string || undefined,
      postalCode: formData.get('postalCode') as string || undefined,
      phone: formData.get('phone') as string || undefined,
      website: formData.get('website') as string || undefined,
      showMap: formData.get('showMap') === 'on',
    };

    const validatedFields = venueSchema.safeParse(rawData);

    if (!validatedFields.success) {
      return {
        errors: validatedFields.error.flatten().fieldErrors,
        message: 'Validation failed.',
      };
    }

    await prisma.venue.create({
      data: validatedFields.data,
    });

    revalidatePath('/admin/venues');
  } catch (error) {
    console.error('Create venue error:', error);
    return { errors: { _form: ['Failed to create venue.'] } };
  }

  redirect('/admin/venues');
}

export async function updateVenue(
  id: string,
  prevState: VenueFormState,
  formData: FormData
): Promise<VenueFormState> {
  try {
    await checkAuth();

    const rawData = {
      name: formData.get('name') as string,
      address: formData.get('address') as string || undefined,
      city: formData.get('city') as string || undefined,
      country: formData.get('country') as string || undefined,
      state: formData.get('state') as string || undefined,
      postalCode: formData.get('postalCode') as string || undefined,
      phone: formData.get('phone') as string || undefined,
      website: formData.get('website') as string || undefined,
      showMap: formData.get('showMap') === 'on',
    };

    const validatedFields = venueSchema.safeParse(rawData);

    if (!validatedFields.success) {
      return {
        errors: validatedFields.error.flatten().fieldErrors,
        message: 'Validation failed.',
      };
    }

    await prisma.venue.update({
      where: { id },
      data: validatedFields.data,
    });

    revalidatePath('/admin/venues');
  } catch (error) {
    console.error('Update venue error:', error);
    return { errors: { _form: ['Failed to update venue.'] } };
  }

  redirect('/admin/venues');
}

export async function deleteVenue(id: string): Promise<{ success: boolean; error?: string }> {
  try {
    await checkAuth();

    await prisma.venue.delete({ where: { id } });

    revalidatePath('/admin/venues');
    return { success: true };
  } catch (error) {
    console.error('Delete venue error:', error);
    return { success: false, error: 'Failed to delete venue' };
  }
}

