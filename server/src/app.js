import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import express from "express";
import cors from "cors";
import defaultPool from "./config/db.js";
import { createStudentRouter } from "./routes/studentRoutes.js";
import { errorHandler, notFoundHandler } from "./middleware/errorHandler.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const clientDistDir = path.resolve(__dirname, "../../client/dist");

export function createApp(dbPool = defaultPool) {
  const app = express();

  app.use(
    cors({
      origin: process.env.CLIENT_ORIGIN ? process.env.CLIENT_ORIGIN.split(",") : "*",
    })
  );
  app.use(express.json());

  app.get("/api/health", async (_req, res, next) => {
    try {
      await dbPool.query("SELECT 1 AS ok");
      return res.status(200).json({
        success: true,
        status: "healthy",
        database: "connected",
      });
    } catch (error) {
      return next(error);
    }
  });

  app.use("/api/students", createStudentRouter(dbPool));

  // Serve built React frontend when available (single-server production deployment)
  const indexHtmlPath = path.join(clientDistDir, "index.html");
  if (fs.existsSync(indexHtmlPath)) {
    app.use(express.static(clientDistDir));
    app.get(/^(?!\/api).*/, (_req, res) => {
      res.sendFile(indexHtmlPath);
    });
  } else {
    app.get("/", (_req, res) => {
      res.status(200).json({
        success: true,
        service: "Full Stack Student Management API",
        health: "/api/health",
        students: "/api/students",
      });
    });
  }

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
