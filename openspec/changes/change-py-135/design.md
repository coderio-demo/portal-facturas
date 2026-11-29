## Context

PY-135 corrige inconsistencias en los resultados paginados, sus metadatos, los límites del rango de emisión y la exportación CSV. El cambio se mantiene en la consulta de servidor existente: `README.md` describe módulos puros en `src/server/invoices/` y rutas HTTP separadas en `src/server/routes/`; `src/server/routes/invoices.ts` conserva los endpoints actuales. El repositorio no contiene `AGENTS.md`, `openspec/config.yaml` ni ADR. `package.json` define los comandos de build, lint y pruebas del proyecto.

## Goals / Non-Goals

**Goals**
- Aplicar estado, fechas y búsqueda de cliente al mismo conjunto antes de calcular `total` y paginarlo, manteniendo la emisión en orden descendente.
- Tratar `from` y `to` como días inclusivos.
- Hacer que el CSV contenga, sin duplicados, el mismo conjunto filtrado y ordenado que el listado, con igual número de filas de datos que su total.

**Non-Goals**
- Cambiar rutas, filtros admitidos, formatos de respuesta o columnas del CSV.
- Cambiar el detalle de factura, los totales agregados por estado, los tamaños de página admitidos o las fuentes de datos.

## Decisions

### 1. Calcular los metadatos y cada página desde el conjunto filtrado completo

El estado, el rango de fechas y la búsqueda por cliente se aplican antes de cortar una página. `total` se obtiene del mismo conjunto resultante y `totalPages` conserva un mínimo de una página, incluso cuando no hay resultados. Se mantiene el orden descendente por fecha de emisión. Para el escenario **PY-135 recorre páginas completas del mismo conjunto filtrado**, con `status=paid`, `from=2025-04-01`, `to=2025-04-30`, `q=Aurora` y tamaño 10, la primera página contiene F-012 a F-003 y la segunda F-002 y F-001; las doce aparecen una vez, las otras tres facturas quedan excluidas, y ambas respuestas indican `total=12` y `totalPages=2`. Para **El total de un filtro sin coincidencias conserva una página vacía**, `q=ClienteInexistente` devuelve `items=[]`, `total=0` y `totalPages=1`. Esto evita que el conteo omita fechas o que una página se corte antes de filtrar su estado. Se centraliza el comportamiento en la consulta de facturas existente, sin añadir capas. Convenciones y evidencia: `README.md` (módulos puros de consulta y rutas HTTP), `package.json` (comandos del proyecto), `src/server/invoices/query.ts` y `src/server/invoices/invoiceIndex.ts` (filtrado, orden y paginación existentes), `src/server/invoices/params.ts` (filtros y tamaños admitidos), `tests/query.test.ts` (orden, filtros y página vacía) y `tests/api.test.ts` (metadatos HTTP).

### 2. Interpretar ambos límites de fecha como días inclusivos en UTC

La fecha `from` sigue siendo inclusiva y `to` también incluye todo su día: el límite superior de comparación es el inicio del día UTC siguiente a `to`, manteniendo la comparación superior exclusiva. Para **PY-135 incluye ambos días del rango de emisión**, con `from=2025-04-01` y `to=2025-04-30`, se incluyen las facturas del 1, 15 y 30 de abril y se excluyen las del 31 de marzo y el 1 de mayo. No se cambia la validación del formato de fecha. Convenciones y evidencia: `README.md` (consulta en módulos de servidor existentes), `package.json` (comandos del proyecto), `src/server/invoices/dates.ts` (interpretación UTC y comparación de rango), `src/server/invoices/params.ts` (validación de días) y `tests/dates.test.ts` (límites e interpretación UTC).

### 3. Conservar una única selección filtrada para la exportación CSV

El endpoint existente de exportación usa el mismo filtrado y orden canónicos que el listado, sin aplicar paginación, y conserva encabezado, columnas, codificación y respuesta de descarga actuales. Para **PY-135 exporta todas las facturas del rango inclusivo con los filtros del listado**, con estado pagado, abril inclusivo y cliente Aurora, el CSV lleva F-2025-0166 y F-2025-0013 una vez cada una en el orden del listado, contiene dos filas de datos y excluye la factura de otro estado y la emitida fuera del rango. Convenciones y evidencia: `README.md` (consulta y rutas existentes), `package.json` (comandos del proyecto), `src/server/invoices/csv.ts` y `src/server/routes/invoices.ts` (generación y ruta del CSV), `src/server/invoices/query.ts` (filtros y orden compartidos), `tests/csv.test.ts` (filas y filtro de estado) y `tests/api.test.ts` (cabeceras de descarga).

## Risks / Trade-offs

- **Una selección distinta para el listado y el CSV volvería a desalinear resultados y totales.** La mitigación es que ambos consuman el mismo filtrado completo y ordenado, y que el CSV no replique la lógica de filtros.
- **La corrección puede hacer visibles más filas en el CSV que las que devolvía la exportación defectuosa.** Es el resultado requerido; se conserva la fuente JSON actual de unas 180 facturas indicada en `README.md` y no se añade una carga o almacén externo.
- **Los parámetros de consulta siguen siendo datos controlados por quien llama a la API.** La mitigación es conservar `parseFilters` como frontera de validación existente y la codificación CSV de `escapeCell`; el cambio no añade entrada, persistencia ni exposición de datos personales.

## Migration Plan

Sin migración de datos: el portal carga facturas desde el archivo JSON existente y el cambio no modifica su formato ni introduce persistencia nueva. Desplegar las correcciones de consulta conjuntamente; si fuera necesario revertirlas, revertir ese cambio de código restaura la lógica anterior. No hay esquema ni datos transformados que deshacer.
