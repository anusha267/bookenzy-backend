import express from "express";
import dotenv from "dotenv";
import authRoutes from "./routes/authRoutes";
import bookRoutes from "./routes/bookRoutes";
import logRoutes from "./routes/logRoutes";
import shelfRoutes from "./routes/shelfRoutes";
import rateLimit from "express-rate-limit";
import { cors } from "./middleware/cors";
import { authenticateJWT } from "./middleware/authMiddleware";
import sql from "./config/database";
import { errorHandler, wrap } from "./middleware/errorHandler";

dotenv.config();

const app = express();
// Render (and most hosts) sit behind one proxy hop; needed for correct client IPs.
app.set("trust proxy", 1);
app.use(cors);

// Basic abuse protection: 300 requests / 15 min per IP overall, 20 / 15 min for register and login.
app.use(rateLimit({ windowMs: 15 * 60 * 1000, limit: 300, standardHeaders: true, legacyHeaders: false }));
const authLimiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: Number(process.env.AUTH_RATE_LIMIT) || 20, standardHeaders: true, legacyHeaders: false });
app.use(express.json());

// Lightweight health check (no database call), used by hosting platforms.
app.get("/v1/health", (req, res) => {
  res.status(200).json({ status: "ok" });
});

// Database connectivity check. Reports only ok/failed, not the server version.
app.get("/v1/version", wrap(async (req, res) => {
  await sql(`SELECT 1`);
  res.status(200).json({ database: "ok" });
}));

// Define your routes
app.use("/v1/auth", authLimiter, authRoutes);
app.use("/v1/shelf", shelfRoutes);
app.use("/v1/books", authenticateJWT, bookRoutes);
app.use("/v1/logs", authenticateJWT, logRoutes);

// Must come after the routes.
app.use(errorHandler);

export default app;
