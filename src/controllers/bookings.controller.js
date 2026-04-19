import asyncHandler from "../middlewares/asyncHandler.js";
import { bookTickets, getCustomerBookings, getEventBookings as getEventBookingsList } from "../services/bookings.service.js";

export const createBookings = asyncHandler(async (req, res) => {
  const { eventId, tickets } = req.body;

  const booking = await bookTickets(req.user, eventId, tickets);

  res.status(201).json({
    success: true,
    data: booking,
  });
});

export const getMyBookings = asyncHandler(async (req, res) => {
  const bookings = await getCustomerBookings(req.user.id);

  res.status(200).json({
    success: true,
    data: bookings,
  });
});

export const getEventBookings = asyncHandler(async (req, res) => {
  const { eventId } = req.params;
  const bookings = await getEventBookingsList(Number(eventId), req.user.id);

  res.status(200).json({
    success: true,
    data: bookings,
  });
});