import type { Request, Response, NextFunction } from "express";

import {
  createEventSchema,
  updateEventSchema,
} from "./event.validation.js";

import * as eventService from "./event.service.js";

import { AppError } from "../../utils/app-error.js";

export const createEventController = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const validation = createEventSchema.safeParse(req.body);

    if (!validation.success) {
      throw new AppError("Validation Error", 400);
    }

    const event = await eventService.createEvent(
      validation.data,
      req.user!.id
    );

    return res.status(201).json({
      success: true,
      message: "Event created successfully",
      data: event,
    });
  } catch (error) {
    next(error);
  }
};

export const getAllEventsController = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const search =
      typeof req.query.search === "string"
        ? req.query.search
        : undefined;

    const events = await eventService.getAllEvents(search);

    return res.status(200).json({
      success: true,
      message: "Events retrieved successfully",
      data: events,
    });
  } catch (error) {
    next(error);
  }
};

export const getSingleEventController = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const eventId = Number(req.params.id);

    if (!Number.isInteger(eventId) || eventId <= 0) {
      throw new AppError("Invalid event ID", 400);
    }

    const event = await eventService.getSingleEvent(eventId);

    return res.status(200).json({
      success: true,
      message: "Event retrieved successfully",
      data: event,
    });
  } catch (error) {
    next(error);
  }
};

export const updateEventController = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const eventId = Number(req.params.id);

    if (!Number.isInteger(eventId) || eventId <= 0) {
      throw new AppError("Invalid event ID", 400);
    }

    const validation = updateEventSchema.safeParse(req.body);

    if (!validation.success) {
      throw new AppError("Validation Error", 400);
    }

    const event = await eventService.updateEvent(
      eventId,
      req.user!.id,
      validation.data
    );

    return res.status(200).json({
      success: true,
      message: "Event updated successfully",
      data: event,
    });
  } catch (error) {
    next(error);
  }
};

export const deleteEventController = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const eventId = Number(req.params.id);

    if (!Number.isInteger(eventId) || eventId <= 0) {
      throw new AppError("Invalid event ID", 400);
    }

    await eventService.deleteEvent(eventId, req.user!.id);

    return res.status(200).json({
      success: true,
      message: "Event deleted successfully",
        data: null,
    });
  } catch (error) {
    next(error);
  }
};