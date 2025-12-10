'use server';

import { prisma } from '@/lib/prisma';
import { createClient } from '@/lib/supabase/server';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { z } from 'zod';
import { EventStatus } from '@prisma/client';

// Validation schema for event
const eventSchema = z.object({
  title: z.string().min(1, 'Title is required'),
  shortDesc: z.string().min(1, 'Short description is required'),
  longDesc: z.string().optional(),
  date: z.string().min(1, 'Date is required'),
  startTime: z.string().min(1, 'Start time is required'),
  endTime: z.string().min(1, 'End time is required'),
  location: z.string().optional(),
  bmsLink: z.string().url('Please enter a valid URL'),
  posterUrl: z.string().optional(),
  status: z.enum(['ACTIVE', 'INACTIVE']).default('ACTIVE'),
  categoryIds: z.string().optional(), // Comma-separated IDs
  venueIds: z.string().optional(),
  organizerIds: z.string().optional(),
});

export type EventFormState = {
  errors?: {
    title?: string[];
    shortDesc?: string[];
    longDesc?: string[];
    date?: string[];
    startTime?: string[];
    endTime?: string[];
    location?: string[];
    bmsLink?: string[];
    posterUrl?: string[];
    status?: string[];
    categoryIds?: string[];
    venueIds?: string[];
    organizerIds?: string[];
    _form?: string[];
  };
  message?: string;
  success?: boolean;
};

// Helper to check auth
async function checkAuth() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    throw new Error('Unauthorized');
  }
  return user;
}

// Get dashboard stats
export async function getDashboardStats() {
  await checkAuth();

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const [totalEvents, upcomingEvents, pastEvents, activeEvents] = await Promise.all([
    prisma.event.count(),
    prisma.event.count({
      where: {
        date: { gte: today },
        status: 'ACTIVE',
      },
    }),
    prisma.event.count({
      where: {
        date: { lt: today },
      },
    }),
    prisma.event.count({
      where: {
        status: 'ACTIVE',
      },
    }),
  ]);

  return {
    totalEvents,
    upcomingEvents,
    pastEvents,
    activeEvents,
  };
}

// Get recent events
export async function getRecentEvents(limit: number = 5) {
  await checkAuth();

  return prisma.event.findMany({
    orderBy: { updatedAt: 'desc' },
    take: limit,
    select: {
      id: true,
      title: true,
      date: true,
      status: true,
      updatedAt: true,
    },
  });
}

// Get all events with filtering
export async function getEvents({
  status,
  dateFilter,
  page = 1,
  pageSize = 10,
}: {
  status?: 'ALL' | 'ACTIVE' | 'INACTIVE';
  dateFilter?: 'ALL' | 'UPCOMING' | 'PAST';
  page?: number;
  pageSize?: number;
} = {}) {
  await checkAuth();

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const where: {
    status?: EventStatus;
    date?: { gte?: Date; lt?: Date };
  } = {};

  if (status && status !== 'ALL') {
    where.status = status;
  }

  if (dateFilter === 'UPCOMING') {
    where.date = { gte: today };
  } else if (dateFilter === 'PAST') {
    where.date = { lt: today };
  }

  const [events, total] = await Promise.all([
    prisma.event.findMany({
      where,
      orderBy: { date: 'asc' },
      skip: (page - 1) * pageSize,
      take: pageSize,
      include: {
        categories: {
          include: { category: { select: { id: true, name: true } } },
        },
        venues: {
          include: { venue: { select: { id: true, name: true, address: true } } },
        },
        organizers: {
          include: { organizer: { select: { id: true, name: true } } },
        },
      },
    }),
    prisma.event.count({ where }),
  ]);

  // Transform the events to flatten the relations
  const transformedEvents = events.map((event) => ({
    ...event,
    categories: event.categories.map((c) => c.category),
    venues: event.venues.map((v) => v.venue),
    organizers: event.organizers.map((o) => o.organizer),
    // For backward compatibility - use first item if available
    location: event.location || event.venues[0]?.venue?.address || null,
  }));

  return {
    events: transformedEvents,
    total,
    totalPages: Math.ceil(total / pageSize),
    currentPage: page,
  };
}

// Get single event with relations
export async function getEvent(id: string) {
  await checkAuth();

  const event = await prisma.event.findUnique({
    where: { id },
    include: {
      categories: {
        include: { category: true },
      },
      venues: {
        include: { venue: true },
      },
      organizers: {
        include: { organizer: true },
      },
    },
  });

  if (!event) return null;

  // Transform to flatten relations
  return {
    ...event,
    categories: event.categories.map((c) => c.category),
    venues: event.venues.map((v) => v.venue),
    organizers: event.organizers.map((o) => o.organizer),
    categoryIds: event.categories.map((c) => c.categoryId),
    venueIds: event.venues.map((v) => v.venueId),
    organizerIds: event.organizers.map((o) => o.organizerId),
  };
}

// Helper to parse comma-separated IDs
function parseIds(str: string | undefined): string[] {
  if (!str) return [];
  return str.split(',').filter((id) => id.trim() !== '');
}

// Create event
export async function createEvent(
  prevState: EventFormState,
  formData: FormData
): Promise<EventFormState> {
  try {
    await checkAuth();

    const rawData = {
      title: formData.get('title') as string,
      shortDesc: formData.get('shortDesc') as string,
      longDesc: formData.get('longDesc') as string || undefined,
      date: formData.get('date') as string,
      startTime: formData.get('startTime') as string,
      endTime: formData.get('endTime') as string,
      location: formData.get('location') as string || undefined,
      bmsLink: formData.get('bmsLink') as string,
      posterUrl: formData.get('posterUrl') as string || undefined,
      status: formData.get('status') as 'ACTIVE' | 'INACTIVE',
      categoryIds: formData.get('categoryIds') as string || undefined,
      venueIds: formData.get('venueIds') as string || undefined,
      organizerIds: formData.get('organizerIds') as string || undefined,
    };

    const validatedFields = eventSchema.safeParse(rawData);

    if (!validatedFields.success) {
      return {
        errors: validatedFields.error.flatten().fieldErrors,
        message: 'Validation failed. Please check your inputs.',
      };
    }

    const { date, categoryIds, venueIds, organizerIds, ...rest } = validatedFields.data;

    // Validate end time is after start time
    if (rest.startTime >= rest.endTime) {
      return {
        errors: {
          endTime: ['End time must be after start time'],
        },
        message: 'Validation failed. Please check your inputs.',
      };
    }

    // Parse IDs
    const catIds = parseIds(categoryIds);
    const venIds = parseIds(venueIds);
    const orgIds = parseIds(organizerIds);

    // Create event with relations
    await prisma.event.create({
      data: {
        ...rest,
        date: new Date(date),
        categories: {
          create: catIds.map((categoryId) => ({ categoryId })),
        },
        venues: {
          create: venIds.map((venueId) => ({ venueId })),
        },
        organizers: {
          create: orgIds.map((organizerId) => ({ organizerId })),
        },
      },
    });

    revalidatePath('/admin/events');
    revalidatePath('/admin/dashboard');
    revalidatePath('/events');
  } catch (error) {
    console.error('Create event error:', error);
    return {
      errors: {
        _form: ['Failed to create event. Please try again.'],
      },
    };
  }

  redirect('/admin/events');
}

// Update event
export async function updateEvent(
  id: string,
  prevState: EventFormState,
  formData: FormData
): Promise<EventFormState> {
  try {
    await checkAuth();

    const rawData = {
      title: formData.get('title') as string,
      shortDesc: formData.get('shortDesc') as string,
      longDesc: formData.get('longDesc') as string || undefined,
      date: formData.get('date') as string,
      startTime: formData.get('startTime') as string,
      endTime: formData.get('endTime') as string,
      location: formData.get('location') as string || undefined,
      bmsLink: formData.get('bmsLink') as string,
      posterUrl: formData.get('posterUrl') as string || undefined,
      status: formData.get('status') as 'ACTIVE' | 'INACTIVE',
      categoryIds: formData.get('categoryIds') as string || undefined,
      venueIds: formData.get('venueIds') as string || undefined,
      organizerIds: formData.get('organizerIds') as string || undefined,
    };

    const validatedFields = eventSchema.safeParse(rawData);

    if (!validatedFields.success) {
      return {
        errors: validatedFields.error.flatten().fieldErrors,
        message: 'Validation failed. Please check your inputs.',
      };
    }

    const { date, categoryIds, venueIds, organizerIds, ...rest } = validatedFields.data;

    // Validate end time is after start time
    if (rest.startTime >= rest.endTime) {
      return {
        errors: {
          endTime: ['End time must be after start time'],
        },
        message: 'Validation failed. Please check your inputs.',
      };
    }

    // Parse IDs
    const catIds = parseIds(categoryIds);
    const venIds = parseIds(venueIds);
    const orgIds = parseIds(organizerIds);

    // Update event with new relations (delete old, create new)
    await prisma.$transaction([
      // Delete existing relations
      prisma.eventCategoryRelation.deleteMany({ where: { eventId: id } }),
      prisma.eventVenueRelation.deleteMany({ where: { eventId: id } }),
      prisma.eventOrganizerRelation.deleteMany({ where: { eventId: id } }),
      // Update event
      prisma.event.update({
        where: { id },
        data: {
          ...rest,
          date: new Date(date),
        },
      }),
      // Create new relations
      ...(catIds.length > 0 ? [
        prisma.eventCategoryRelation.createMany({
          data: catIds.map((categoryId) => ({ eventId: id, categoryId })),
        }),
      ] : []),
      ...(venIds.length > 0 ? [
        prisma.eventVenueRelation.createMany({
          data: venIds.map((venueId) => ({ eventId: id, venueId })),
        }),
      ] : []),
      ...(orgIds.length > 0 ? [
        prisma.eventOrganizerRelation.createMany({
          data: orgIds.map((organizerId) => ({ eventId: id, organizerId })),
        }),
      ] : []),
    ]);

    revalidatePath('/admin/events');
    revalidatePath('/admin/dashboard');
    revalidatePath('/events');
  } catch (error) {
    console.error('Update event error:', error);
    return {
      errors: {
        _form: ['Failed to update event. Please try again.'],
      },
    };
  }

  redirect('/admin/events');
}

// Delete event
export async function deleteEvent(id: string): Promise<{ success: boolean; error?: string }> {
  try {
    await checkAuth();

    // Get the event to check for poster
    const event = await prisma.event.findUnique({
      where: { id },
      select: { posterUrl: true },
    });

    // Delete from Supabase storage if poster exists
    if (event?.posterUrl) {
      try {
        const supabase = await createClient();
        const path = event.posterUrl.split('/event-posters/')[1];
        if (path) {
          await supabase.storage.from('event-posters').remove([path]);
        }
      } catch (storageError) {
        console.error('Failed to delete poster from storage:', storageError);
      }
    }

    // Delete event (relations will cascade delete)
    await prisma.event.delete({
      where: { id },
    });

    revalidatePath('/admin/events');
    revalidatePath('/admin/dashboard');
    revalidatePath('/events');

    return { success: true };
  } catch (error) {
    console.error('Delete event error:', error);
    return { success: false, error: 'Failed to delete event' };
  }
}
