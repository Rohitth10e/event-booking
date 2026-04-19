import prisma from "../lib/prisma.js";
import { dispatchJob } from "../jobs/queue.js";

export const createEvent = async (organizerId, { title, description, date, totalTickets }) => {
  return await prisma.event.create({
    data: {
      title,
      description: description || "",
      date: new Date(date),
      totalTickets: Number(totalTickets),
      availableTickets: Number(totalTickets),
      organizerId,
    },
  });
};

export const getAllEvents = async () => {
  return await prisma.event.findMany({
    where: { date: { gte: new Date() } },
    include: { organizer: { select: { name: true, email: true } } },
    orderBy: { date: "asc" },
  });
};

export const getEventById = async (id) => {
  const event = await prisma.event.findUnique({
    where: { id },
    include: { organizer: { select: { name: true, email: true } } },
  });
  if (!event) throw new Error("EVENT_NOT_FOUND");
  return event;
};

export const updateEvent = async (organizerId, eventId, updates) => {
  const existing = await prisma.event.findUnique({ where: { id: eventId } });
  if (!existing) throw new Error("EVENT_NOT_FOUND");
  if (existing.organizerId !== organizerId) throw new Error("FORBIDDEN");

  const { title, description, date, totalTickets } = updates;

  const updated = await prisma.event.update({
    where: { id: eventId },
    data: {
      ...(title && { title }),
      ...(description && { description }),
      ...(date && { date: new Date(date) }),
      ...(totalTickets && {
        totalTickets: Number(totalTickets),
        availableTickets:
          Number(totalTickets) - (existing.totalTickets - existing.availableTickets),
      }),
    },
  });

  dispatchJob("event:updated", { eventId: updated.id, eventTitle: updated.title });

  return updated;
};

export const deleteEvent = async (organizerId, eventId) => {
  const existing = await prisma.event.findUnique({ where: { id: eventId } });
  if (!existing) throw new Error("EVENT_NOT_FOUND");
  if (existing.organizerId !== organizerId) throw new Error("FORBIDDEN");

  await prisma.booking.deleteMany({ where: { eventId } });
  await prisma.event.delete({ where: { id: eventId } });
};