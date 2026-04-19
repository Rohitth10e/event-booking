import prisma from '../lib/prisma.js';
import { dispatchJob } from '../jobs/queue.js';

export const bookTickets = async (user, eventId, ticketCount) => {
    const result = await prisma.$transaction(async (tx) => {
        const event = await tx.event.findUnique({
            where: { id: eventId },
        });

        if (!event) throw new Error("Event not found");

        if (event.availableTickets < ticketCount) {
            throw new Error("Not enough tickets");
        }

        const existing = await tx.booking.findUnique({
            where: {
                customerId_eventId: {
                    customerId: user.id,
                    eventId,
                },
            },
        });

        if (existing) {
            throw new Error("Already booked this event");
        }

        const booking = await tx.booking.create({
            data: {
                customerId: user.id,
                eventId,
                ticketsBooked: ticketCount,
            },
        });

        await tx.event.update({
            where: { id: eventId },
            data: {
                availableTickets: { decrement: ticketCount },
            },
        });

        return { booking, event };
    });

    dispatchJob("booking:confirmed", {
        bookingId: result.booking.id,
        customerEmail: user.email,
        eventTitle: result.event.title,
        tickets: ticketCount,
    });

    return result.booking;
};

export const getCustomerBookings = async (customerId) => {
  return await prisma.booking.findMany({
    where: { customerId },
    include: {
      event: {
        select: { id: true, title: true, date: true, description: true, availableTickets: true }
      },
    },
    orderBy: { createdAt: "desc" },
  });
};

export const getEventBookings = async (eventId, organizerId) => {
    const event = await prisma.event.findUnique({
        where: { id: eventId },
    });

    if (!event) throw new Error("Event not found");
    if (event.organizerId !== organizerId) throw new Error("Unauthorized");

    const bookings = await prisma.booking.findMany({
        where: { eventId },
        include: {
            customer: true,
        },
    });
    return bookings;
};