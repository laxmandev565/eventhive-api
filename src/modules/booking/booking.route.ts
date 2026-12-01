import { Router } from "express";

import {
  createBookingController,
  getUserBookingsController,
  cancelBookingController,
} from "./booking.controller.js";

import { authenticate } from "../../middleware/auth.middleware.js";

const router = Router();

router.post("/", authenticate, createBookingController);

router.get("/", authenticate, getUserBookingsController);

router.patch("/:id/cancel", authenticate, cancelBookingController);

export default router;