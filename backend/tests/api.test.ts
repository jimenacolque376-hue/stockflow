import { describe, expect, it } from "vitest";
import request from "supertest";
import { createApp } from "../src/app.js";
import { movimientoSchema } from "../src/routes/movimientos.js";

describe("API", () => {
  it("GET /api/health responde ok", async () => {
    const res = await request(createApp()).get("/api/health");
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ status: "ok" });
  });
});

describe("validación de movimientos", () => {
  it("rechaza cantidades negativas", () => {
    const r = movimientoSchema.safeParse({ material_id: 1, tipo: "EGRESO", cantidad: -5 });
    expect(r.success).toBe(false);
  });

  it("rechaza tipos desconocidos", () => {
    const r = movimientoSchema.safeParse({ material_id: 1, tipo: "AJUSTE", cantidad: 5 });
    expect(r.success).toBe(false);
  });

  it("acepta un ingreso válido", () => {
    const r = movimientoSchema.safeParse({ material_id: 1, tipo: "INGRESO", cantidad: 10 });
    expect(r.success).toBe(true);
  });
});
