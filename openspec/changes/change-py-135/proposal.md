## Why
PY-135 reporta facturas repetidas u omitidas al paginar y diferencias entre el contador del listado y el CSV de facturas. Esto impide que cobranzas y contabilidad consulten de forma confiable las facturas de un periodo, especialmente las emitidas el último día del rango.

## What Changes
- Alinear la paginación y sus metadatos con el conjunto de facturas que coincide con todos los filtros.
- Hacer inclusivos los límites de fecha de emisión, incluido el día indicado en `Hasta`.
- Exportar en CSV el mismo conjunto filtrado que representa el listado y su contador.

## Capabilities
### New Capabilities
- `invoice-listing`: resultados paginados consistentes y exportación CSV con los filtros aplicados.

### Modified Capabilities
- Ninguna; el repositorio no contiene especificaciones vigentes de OpenSpec.

## Impact
El cambio afecta la consulta de facturas del servidor y las respuestas de `GET /api/invoices` y `GET /api/invoices/export.csv`; conserva las rutas, los filtros, el formato de respuesta y las columnas CSV actuales. Quedan fuera de alcance el detalle de factura y los totales agregados por estado. Supuesto: se conserva el orden existente por fecha de emisión descendente y los tamaños de página admitidos actualmente (10, 25 y 50).
