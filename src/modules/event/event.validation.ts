import { z } from "zod";

export const createEventSchema = z.object({
  title: z.string().min(3).max(255),
  description: z.string().min(1),
  category: z.string().min(1).max(100),
  date: z.string().datetime({ offset: true }),
  location: z.string().min(1).max(255),
  total_seats: z.number().int().positive(),
  price: z.number().nonnegative(),
});

export const updateEventSchema = z.object({
  title: z.string().min(3).max(255).optional(),
  description: z.string().min(1).optional(),
  category: z.string().min(1).max(100).optional(),
  date: z.string().datetime({ offset: true }).optional(),
  location: z.string().min(1).max(255).optional(),
  total_seats: z.number().int().positive().optional(),
  price: z.number().nonnegative().optional(),
}).refine(
  (data) => Object.keys(data).length > 0,
  { message: "At least one field is required" }
);