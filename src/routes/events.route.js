import { Router } from "express";

import {
    listEvents,
    getEvent,
    createEventHandler,
    updateEventHandler,
    deleteEventHandler
} from "../controllers/event.controller.js";

import { authenticate } from "../middlewares/auth.js";
import { requireRole } from "../middlewares/role.js";

const router = Router();

router.get("/", listEvents);                                                          // public
router.get("/:id", getEvent);                                                         // public
router.post("/", authenticate, requireRole("ORGANIZER"), createEventHandler);         // organizer
router.put("/:id", authenticate, requireRole("ORGANIZER"), updateEventHandler);       // organizer
router.delete("/:id", authenticate, requireRole("ORGANIZER"), deleteEventHandler);    // organizer

export default router;