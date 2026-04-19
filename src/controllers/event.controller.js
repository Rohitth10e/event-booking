import asyncHandler from "../middlewares/asyncHandler.js";
import * as eventService from "../services/event.service.js";

export const listEvents = asyncHandler(async(req, res)=>{
    const events = await eventService.getAllEvents();
    res.status(200).json({ success: true, events });
});

export const getEvent = asyncHandler(async(req, res)=>{
    const event = await eventService.getEventById(Number(req.params.id));

    res.status(200).json({ success: true, event });
});

export const createEventHandler = asyncHandler(async(req, res)=>{
    const {title, description, date, totalTickets} = req.body;

    if (!title || !date || !totalTickets) {
        return res.status(400).json({ message: "Title, date and totalTickets are required" });
    }

    const event = await eventService.createEvent(req.user.id, { title, description, date, totalTickets });
    
    res.status(201).json({ success: true, event });
});

export const updateEventHandler = asyncHandler(async(req, res)=>{
    const event = await eventService.updateEvent(req.user.id, Number(req.params.id), req.body);

    res.status(200).json({ success: true, event });
});

export const deleteEventHandler = asyncHandler(async(req, res)=>{
    await eventService.deleteEvent(req.user.id, Number(req.params.id));

    res.status(204).send();
});