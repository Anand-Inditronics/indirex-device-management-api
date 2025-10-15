import express from "express";
import authRoutes from "./api/auth";
import meterRoutes from "./api/meters/meter.routes";
import { authMiddleware } from "./middleware";
import otaRouter from "./api/ota";

const app = express();

app.use(express.json());

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/meters", meterRoutes);
app.use("/api/ota", otaRouter);
// Example protected route
app.get("/api/protected", authMiddleware, (req, res) => {
  res.json({ message: "This is a protected route", user: req.user });
});

export default app;
