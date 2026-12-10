import { Router } from "express";
import { z } from "zod";
import { pool } from "../db.js";

export const materialesRouter = Router();

const materialSchema = z.object({
  codigo: z.string().trim().min(1).max(30),
  nombre: z.string().trim().min(1).max(120),
  unidad: z.string().trim().min(1).max(20).default("unidad"),
  stock_minimo: z.coerce.number().min(0).default(0),
});

// Lista materiales con stock actual y alerta de stock bajo
materialesRouter.get("/", async (_req, res, next) => {
  try {
    const { rows } = await pool.query(
      `SELECT *, stock_actual < stock_minimo AS bajo_minimo
       FROM v_stock ORDER BY nombre`
    );
    res.json(rows);
  } catch (err) {
    next(err);
  }
});

materialesRouter.post("/", async (req, res, next) => {
  try {
    const data = materialSchema.parse(req.body);
    const { rows } = await pool.query(
      `INSERT INTO materiales (codigo, nombre, unidad, stock_minimo)
       VALUES ($1, $2, $3, $4) RETURNING *`,
      [data.codigo, data.nombre, data.unidad, data.stock_minimo]
    );
    res.status(201).json(rows[0]);
  } catch (err) {
    next(err);
  }
});
