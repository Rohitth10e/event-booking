import { Router } from "express";
import { createBookings, getMyBookings, getEventBookings } from "../controllers/bookings.controller.js";
import { authenticate } from "../middlewares/auth.js";
import { requireRole } from "../middlewares/role.js";

const router = Router();

router.post("/", authenticate, requireRole("CUSTOMER"), createBookings);                          // customer books
router.get("/my", authenticate, requireRole("CUSTOMER"), getMyBookings);                         // customer views own
router.get("/event/:eventId", authenticate, requireRole("ORGANIZER"), getEventBookings);         // organizer views bookings

export default router;