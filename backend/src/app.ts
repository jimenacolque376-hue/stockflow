import express, { type NextFunction, type Request, type Response } from "express";
import cors from "cors";
import { ZodError } from "zod";
import { materialesRouter } from "./routes/materiales.js";
import { movimientosRouter } from "./routes/movimientos.js";
import { HttpError } from "./errors.js";

export function createApp() {
  const app = express();
  app.use(cors());
  app.use(express.json());

  app.get("/api/health", (_req, res) => {
    res.json({ status: "ok" });
  });

  app.use("/api/materiales", materialesRouter);
  app.use("/api/movimientos", movimientosRouter);

  // Manejo centralizado de errores
  app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
    if (err instanceof ZodError) {
      return res.status(400).json({ error: "Datos inválidos", detalles: err.flatten().fieldErrors });
    }
    if (err instanceof HttpError) {
      return res.status(err.status).json({ error: err.message });
    }
    console.error(err);
    res.status(500).json({ error: "Error interno" });
  });

  return app;
}
