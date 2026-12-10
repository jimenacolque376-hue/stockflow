import { useEffect, useState, type FormEvent } from "react";

type Material = {
  id: number;
  codigo: string;
  nombre: string;
  unidad: string;
  stock_minimo: string;
  stock_actual: string;
  bajo_minimo: boolean;
};

export default function App() {
  const [materiales, setMateriales] = useState<Material[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState({ material_id: "", tipo: "EGRESO", cantidad: "", remito: "" });

  async function cargar() {
    const res = await fetch("/api/materiales");
    setMateriales(await res.json());
  }

  useEffect(() => {
    cargar().catch(() => setError("No se pudo conectar con la API"));
  }, []);

  async function registrar(e: FormEvent) {
    e.preventDefault();
    setError(null);
    const res = await fetch("/api/movimientos", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...form, remito: form.remito || undefined }),
    });
    if (!res.ok) {
      const body = await res.json();
      setError(body.error ?? "Error al registrar");
      return;
    }
    setForm({ ...form, cantidad: "", remito: "" });
    await cargar();
  }

  const alertas = materiales.filter((m) => m.bajo_minimo).length;

  return (
    <main className="mx-auto max-w-5xl p-6 space-y-6">
      <header className="flex items-end justify-between">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">StockFlow</h1>
          <p className="text-slate-500">Gestión de pañol e inventario</p>
        </div>
        {alertas > 0 && (
          <span className="rounded-full bg-red-100 px-3 py-1 text-sm font-medium text-red-700">
            {alertas} material(es) bajo el mínimo
          </span>
        )}
      </header>

      <form onSubmit={registrar} className="grid gap-3 rounded-xl bg-white p-4 shadow-sm sm:grid-cols-5">
        <select
          required
          className="rounded border p-2 sm:col-span-2"
          value={form.material_id}
          onChange={(e) => setForm({ ...form, material_id: e.target.value })}
        >
          <option value="">Material…</option>
          {materiales.map((m) => (
            <option key={m.id} value={m.id}>
              {m.codigo} · {m.nombre}
            </option>
          ))}
        </select>
        <select
          className="rounded border p-2"
          value={form.tipo}
          onChange={(e) => setForm({ ...form, tipo: e.target.value })}
        >
          <option value="INGRESO">Ingreso</option>
          <option value="EGRESO">Egreso</option>
        </select>
        <input
          required
          type="number"
          min="0.01"
          step="0.01"
          placeholder="Cantidad"
          className="rounded border p-2"
          value={form.cantidad}
          onChange={(e) => setForm({ ...form, cantidad: e.target.value })}
        />
        <button className="rounded bg-slate-900 p-2 font-medium text-white hover:bg-slate-700">
          Registrar
        </button>
        {form.tipo === "INGRESO" && (
          <input
            placeholder="N.º de remito (opcional)"
            className="rounded border p-2 sm:col-span-2"
            value={form.remito}
            onChange={(e) => setForm({ ...form, remito: e.target.value })}
          />
        )}
      </form>

      {error && <p className="rounded bg-red-50 p-3 text-red-700">{error}</p>}

      <table className="w-full overflow-hidden rounded-xl bg-white text-left shadow-sm">
        <thead className="bg-slate-100 text-sm text-slate-600">
          <tr>
            <th className="p-3">Código</th>
            <th className="p-3">Material</th>
            <th className="p-3 text-right">Stock</th>
            <th className="p-3 text-right">Mínimo</th>
          </tr>
        </thead>
        <tbody>
          {materiales.map((m) => (
            <tr key={m.id} className="border-t">
              <td className="p-3 font-mono text-sm">{m.codigo}</td>
              <td className="p-3">{m.nombre}</td>
              <td className={`p-3 text-right font-medium ${m.bajo_minimo ? "text-red-600" : ""}`}>
                {Number(m.stock_actual)} {m.unidad}
              </td>
              <td className="p-3 text-right text-slate-500">{Number(m.stock_minimo)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </main>
  );
}
