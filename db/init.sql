-- StockFlow: esquema inicial
CREATE TABLE IF NOT EXISTS materiales (
  id            SERIAL PRIMARY KEY,
  codigo        VARCHAR(30)  NOT NULL UNIQUE,
  nombre        VARCHAR(120) NOT NULL,
  unidad        VARCHAR(20)  NOT NULL DEFAULT 'unidad',
  stock_minimo  NUMERIC(12,2) NOT NULL DEFAULT 0 CHECK (stock_minimo >= 0),
  created_at    TIMESTAMPTZ  NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS movimientos (
  id           SERIAL PRIMARY KEY,
  material_id  INTEGER NOT NULL REFERENCES materiales(id),
  tipo         VARCHAR(10) NOT NULL CHECK (tipo IN ('INGRESO', 'EGRESO')),
  cantidad     NUMERIC(12,2) NOT NULL CHECK (cantidad > 0),
  remito       VARCHAR(40),
  observacion  TEXT,
  usuario      VARCHAR(60) NOT NULL DEFAULT 'sistema',
  created_at   TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_mov_material ON movimientos(material_id, created_at DESC);

-- Stock calculado a partir de los movimientos (fuente única de verdad)
CREATE OR REPLACE VIEW v_stock AS
SELECT m.id, m.codigo, m.nombre, m.unidad, m.stock_minimo,
       COALESCE(SUM(CASE WHEN mv.tipo = 'INGRESO' THEN mv.cantidad ELSE -mv.cantidad END), 0) AS stock_actual
FROM materiales m
LEFT JOIN movimientos mv ON mv.material_id = m.id
GROUP BY m.id;

-- Datos de ejemplo
INSERT INTO materiales (codigo, nombre, unidad, stock_minimo) VALUES
  ('TOR-M8',  'Tornillo hexagonal M8',   'unidad', 200),
  ('GUA-NIT', 'Guantes de nitrilo',      'par',     30),
  ('CAB-25',  'Cable unipolar 2,5 mm',   'metro',  100)
ON CONFLICT (codigo) DO NOTHING;

INSERT INTO movimientos (material_id, tipo, cantidad, remito, usuario) VALUES
  (1, 'INGRESO', 500, 'R-0001-00001234', 'admin'),
  (1, 'EGRESO',  350, NULL,              'panol'),
  (2, 'INGRESO',  50, 'R-0001-00001235', 'admin'),
  (3, 'INGRESO', 300, 'R-0001-00001236', 'admin');
