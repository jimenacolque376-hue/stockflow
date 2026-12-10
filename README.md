# StockFlow · Gestión de pañol e inventario

![CI](https://github.com/jimenacolque376-hue/stockflow/actions/workflows/ci.yml/badge.svg)

> 🇬🇧 *Inventory and tool-room management app: materials, stock movements, delivery notes and low-stock alerts. Built with Node.js, TypeScript, React, PostgreSQL and Docker.*

<!-- Reemplazar por un GIF de la app funcionando -->
![Demo](docs/demo.gif)

## El problema

En un pañol, el stock se suele controlar con planillas que se desactualizan: los egresos no quedan registrados, no se sabe quién retiró qué y los faltantes se descubren cuando ya es tarde. StockFlow nace de mi experiencia administrando el pañol en una empresa con Odoo: registra cada movimiento con su responsable y su remito, y avisa cuando un material queda por debajo del mínimo.

## Funcionalidades

- ✅ Alta de materiales con unidad de medida y stock mínimo
- ✅ Registro de ingresos (con número de remito) y egresos
- ✅ Validación: un egreso nunca puede dejar el stock negativo
- ✅ Alerta visual de materiales bajo el mínimo
- 🔜 Roles (encargado de pañol / administración) con autenticación JWT
- 🔜 Generación del remito en PDF y exportación a Excel
- 🔜 Dashboard de consumo por material y por período

## Arquitectura

```
┌──────────────┐     /api      ┌──────────────────┐      SQL      ┌──────────────┐
│  React + TS  │ ────────────▶ │ Express + TS API │ ────────────▶ │ PostgreSQL 16│
│ (Nginx :8080)│               │     (:3000)      │               │    (:5432)   │
└──────────────┘               └──────────────────┘               └──────────────┘
```

## Decisiones técnicas

- **El stock se calcula a partir de los movimientos** (vista `v_stock`), en lugar de guardar un número que se edita a mano. Así el historial es la fuente de verdad y cualquier saldo se puede auditar.
- **Los egresos se procesan dentro de una transacción con `SELECT … FOR UPDATE`**: si dos personas retiran el mismo material al mismo tiempo, no puede quedar stock negativo.
- **Validación con Zod** en la entrada de la API y manejo centralizado de errores (400, 404, 409).
- **Nginx sirve el frontend y redirige `/api` al backend**: un solo dominio y sin problemas de CORS en producción.
- **Dockerfiles multi-stage**: la imagen final solo lleva el código compilado y las dependencias de producción, y corre con un usuario sin privilegios.

## Cómo correrlo

Requisito: [Docker](https://docs.docker.com/get-docker/).

```bash
git clone https://github.com/jimenacolque376-hue/stockflow.git
cd stockflow
cp .env.example .env
docker compose up --build
```

- App: http://localhost:8080
- API: http://localhost:3000/api/health

### Desarrollo local sin Docker para la app

```bash
docker compose up db              # solo la base de datos
cd backend && npm install && npm run dev
cd frontend && npm install && npm run dev   # http://localhost:5173
```

### Tests

```bash
cd backend && npm test
```

## API

| Método | Ruta                | Descripción                                    |
|--------|---------------------|------------------------------------------------|
| GET    | `/api/health`       | Estado del servicio                            |
| GET    | `/api/materiales`   | Materiales con stock actual y alerta           |
| POST   | `/api/materiales`   | Alta de material                               |
| GET    | `/api/movimientos`  | Últimos movimientos (`?material_id=` opcional) |
| POST   | `/api/movimientos`  | Registrar ingreso o egreso                     |

## Stack

Node.js · TypeScript · Express · Zod · PostgreSQL · React · Vite · Tailwind CSS · Docker · Nginx · GitHub Actions · Vitest

## Autora

**Jimena Colque**: Técnica en Análisis de Sistemas y Desarrollo de Software · Full Stack (ITBA)
📧 jimenacolque376@gmail.com
