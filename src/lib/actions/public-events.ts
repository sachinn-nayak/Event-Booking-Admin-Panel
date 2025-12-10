'use server';

import { prisma } from '@/lib/prisma';

// Get all active events for public page
export async function getPublicEvents({
  month,
  year,
}: {
  month?: number;
  year?: number;
} = {}) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  // Build date filter
  let dateFilter: { gte?: Date; lt?: Date } = { gte: today };

  if (month !== undefined && year !== undefined) {
    const startOfMonth = new Date(year, month, 1);
    const endOfMonth = new Date(year, month + 1, 0, 23, 59, 59);
    
    // Only show future events or events in selected month
    if (startOfMonth >= today) {
      dateFilter = {
        gte: startOfMonth,
        lt: new Date(year, month + 1, 1),
      };
    } else if (endOfMonth >= today) {
      // Current month - show from today
      dateFilter = {
        gte: today,
        lt: new Date(year, month + 1, 1),
      };
    } else {
      // Past month - return empty
      return { events: [], eventsByDate: {} };
    }
  }

  const events = await prisma.event.findMany({
    where: {
      status: 'ACTIVE',
      date: dateFilter,
    },
    orderBy: { date: 'asc' },
    select: {
      id: true,
      title: true,
      shortDesc: true,
      longDesc: true,
      date: true,
      startTime: true,
      endTime: true,
      location: true,
      bmsLink: true,
      posterUrl: true,
      categories: {
        include: { category: { select: { id: true, name: true, slug: true } } },
      },
      venues: {
        include: { venue: { select: { id: true, name: true, address: true, city: true } } },
      },
      organizers: {
        include: { organizer: { select: { id: true, name: true } } },
      },
    },
  });

  // Transform events to flatten relations
  const transformedEvents = events.map((event) => ({
    ...event,
    categories: event.categories.map((c) => c.category),
    venues: event.venues.map((v) => v.venue),
    organizers: event.organizers.map((o) => o.organizer),
    // Use first venue's address if no location override
    displayLocation: event.location || event.venues[0]?.venue?.address || null,
  }));

  // Group events by date for calendar view
  const eventsByDate: Record<string, typeof transformedEvents> = {};
  transformedEvents.forEach((event) => {
    const dateKey = event.date.toISOString().split('T')[0];
    if (!eventsByDate[dateKey]) {
      eventsByDate[dateKey] = [];
    }
    eventsByDate[dateKey].push(event);
  });

  return { events: transformedEvents, eventsByDate };
}

// Get single event for detail page
export async function getPublicEvent(id: string) {
  const event = await prisma.event.findFirst({
    where: {
      id,
      status: 'ACTIVE',
    },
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

  return {
    ...event,
    categories: event.categories.map((c) => c.category),
    venues: event.venues.map((v) => v.venue),
    organizers: event.organizers.map((o) => o.organizer),
    displayLocation: event.location || event.venues[0]?.venue?.address || null,
  };
}
