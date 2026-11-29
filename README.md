# Portal de facturas

Portal para que los clientes de una empresa de servicios consulten sus facturas. Incluye un listado paginado
con filtros (estado, rango de fechas y busqueda por cliente), el detalle de cada factura, la exportacion a CSV
y un indicador de totales por estado. Los datos salen de un archivo JSON con unas 180 facturas de ejemplo.

## Requisitos

- Node 22 y npm.

## Puesta en marcha

```bash
npm ci
npm run dev
```

La API escucha en `http://localhost:3001` y la interfaz en `http://localhost:5173` (Vite reenvia `/api` a la API).

## Scripts

| Script | Descripcion |
|---|---|
| `npm run dev` | API y interfaz en modo desarrollo |
| `npm run build` | Comprueba tipos y construye la interfaz en `dist/` |
| `npm run lint` | ESLint |
| `npm test` | Pruebas con Vitest |
| `npm start` | Solo la API |

## API

- `GET /api/invoices?status=&from=&to=&q=&page=&pageSize=` listado paginado (`pageSize`: 10, 25 o 50).
- `GET /api/invoices/totals?from=&to=&q=` conteo y monto por estado.
- `GET /api/invoices/export.csv?status=&from=&to=&q=` descarga en CSV.
- `GET /api/invoices/:id` detalle de una factura.

El listado aplica todos los filtros antes de calcular el total y paginar, en orden de emisión descendente. Los límites `from` y `to` incluyen ambos días en UTC; un filtro sin coincidencias devuelve `items=[]`, `total=0` y `totalPages=1`. La exportación CSV aplica los mismos filtros y orden que el listado, sin limitarse a una página, y sus filas de datos corresponden al total del listado.

## Estructura

- `src/shared/` tipos compartidos.
- `src/server/invoices/` logica de consulta en modulos puros (indice, filtros, paginacion, totales, CSV).
- `src/server/routes/` y `src/server/app.ts` capa HTTP con Express.
- `src/server/data/` facturas de ejemplo.
- `src/client/` interfaz React.
- `tests/` pruebas.
