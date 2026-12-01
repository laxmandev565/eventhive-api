import { Router } from "express";

import {
  createEventController,
  getAllEventsController,
  getSingleEventController,
  updateEventController,
  deleteEventController,
} from "./event.controller.js";

import { authenticate } from "../../middleware/auth.middleware.js";
import { authorize } from "../../middleware/role.middleware.js";

const router = Router();

router.post(
  "/",
  authenticate,
  authorize("organizer"),
  createEventController
);

router.get("/", getAllEventsController);

router.get("/:id", getSingleEventController);

router.patch(
  "/:id",
  authenticate,
  authorize("organizer"),
  updateEventController
);

router.delete(
  "/:id",
  authenticate,
  authorize("organizer"),
  deleteEventController
);

export default router;