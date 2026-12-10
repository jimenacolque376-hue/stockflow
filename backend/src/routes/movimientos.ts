import { Router } from "express";
import { z } from "zod";
import { pool } from "../db.js";
import { HttpError } from "../errors.js";

export const movimientosRouter = Router();

export const movimientoSchema = z.object({
  material_id: z.coerce.number().int().positive(),
  tipo: z.enum(["INGRESO", "EGRESO"]),
  cantidad: z.coerce.number().positive(),
  remito: z.string().trim().max(40).optional(),
  observacion: z.string().trim().optional(),
  usuario: z.string().trim().min(1).max(60).default("sistema"),
});

movimientosRouter.get("/", async (req, res, next) => {
  try {
    const materialId = req.query.material_id ? Number(req.query.material_id) : null;
    const { rows } = await pool.query(
      `SELECT mv.*, m.nombre AS material
       FROM movimientos mv JOIN materiales m ON m.id = mv.material_id
       WHERE ($1::int IS NULL OR mv.material_id = $1)
       ORDER BY mv.created_at DESC LIMIT 100`,
      [materialId]
    );
    res.json(rows);
  } catch (err) {
    next(err);
  }
});

// Registra un movimiento. Los egresos se validan dentro de una transacción
// con bloqueo del material para que el stock nunca quede negativo.
movimientosRouter.post("/", async (req, res, next) => {
  const client = await pool.connect();
  try {
    const data = movimientoSchema.parse(req.body);
    await client.query("BEGIN");

    const mat = await client.query("SELECT id FROM materiales WHERE id = $1 FOR UPDATE", [
      data.material_id,
    ]);
    if (mat.rowCount === 0) throw new HttpError(404, "Material inexistente");

    if (data.tipo === "EGRESO") {
      const { rows } = await client.query("SELECT stock_actual FROM v_stock WHERE id = $1", [
        data.material_id,
      ]);
      const stock = Number(rows[0].stock_actual);
      if (stock < data.cantidad) {
        throw new HttpError(409, `Stock insuficiente: disponible ${stock}`);
      }
    }

    const { rows } = await client.query(
      `INSERT INTO movimientos (material_id, tipo, cantidad, remito, observacion, usuario)
       VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`,
      [data.material_id, data.tipo, data.cantidad, data.remito ?? null, data.observacion ?? null, data.usuario]
    );
    await client.query("COMMIT");
    res.status(201).json(rows[0]);
  } catch (err) {
    await client.query("ROLLBACK").catch(() => {});
    next(err);
  } finally {
    client.release();
  }
});
