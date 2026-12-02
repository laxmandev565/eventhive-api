import express from "express";
import cors from "cors";

import authRoutes from "./modules/auth/auth.route.js";
import { notFoundHandler } from "./middleware/not-found.middleware.js";
import { globalErrorHandler } from "./middleware/error.middleware.js";
import eventRoutes from "./modules/event/event.route.js";
import bookingRoutes from "./modules/booking/booking.route.js";


const app = express();

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get("/", (_req, res) => {
  res.status(200).json({
    success: true,
    message: "EventHive API is running successfully",
  });
});

app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/events", eventRoutes);
app.use("/api/v1/bookings", bookingRoutes);

// 404 Middleware
app.use(notFoundHandler);

// Global Error Middleware
app.use(globalErrorHandler);



export default app;