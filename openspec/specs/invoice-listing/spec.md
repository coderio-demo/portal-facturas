# invoice-listing Specification

## Purpose
Permite consultar y exportar facturas con filtros y límites de fecha coherentes, manteniendo resultados completos y sin duplicados entre páginas.

## Requirements

### Requirement: Resultados filtrados y paginados de forma consistente
El listado de facturas MUST aplicar estado, intervalo de fechas y búsqueda por cliente antes de calcular el total y dividir los resultados en páginas. Debe conservar el orden de emisión descendente y no repetir ni omitir facturas entre páginas.

#### Scenario: PY-135 recorre páginas completas del mismo conjunto filtrado
- **GIVEN** existen 12 facturas pagadas de Aurora emitidas dentro de abril de 2025, con identificadores F-012 a F-001 en orden de emisión descendente, además de una factura de otro estado, una pagada fuera del rango y una pagada de otro cliente
- **WHEN** se recorren las páginas 1 y 2 de `GET /api/invoices` con `status=paid`, `from=2025-04-01`, `to=2025-04-30`, `q=Aurora` y `pageSize=10`
- **THEN** la primera página contiene F-012 a F-003 y la segunda contiene F-002 y F-001
- **AND** cada una de las 12 facturas coincidentes aparece exactamente una vez y las otras tres no aparecen
- **AND** ambas respuestas indican `total=12` y `totalPages=2`

#### Scenario: PY-135 incluye ambos días del rango de emisión
- **GIVEN** existen facturas emitidas el 31 de marzo, el 1 de abril, el 15 de abril, el 30 de abril y el 1 de mayo de 2025
- **WHEN** se solicita `GET /api/invoices` con `from=2025-04-01` y `to=2025-04-30`
- **THEN** el listado incluye las facturas emitidas el 1, 15 y 30 de abril y excluye las emitidas el 31 de marzo y el 1 de mayo

#### Scenario: El total de un filtro sin coincidencias conserva una página vacía
- **GIVEN** ninguna factura coincide con `q=ClienteInexistente`
- **WHEN** se solicita la primera página de `GET /api/invoices` con `q=ClienteInexistente`
- **THEN** la respuesta contiene `items=[]`, `total=0` y `totalPages=1`

### Requirement: El CSV representa los mismos resultados que el listado
La exportación CSV MUST aplicar los mismos filtros de estado, fechas y cliente que el listado, incluir cada factura coincidente una sola vez y conservar el orden del listado. La cantidad de filas de datos debe ser igual al total informado por el listado con esos filtros.

#### Scenario: PY-135 exporta todas las facturas del rango inclusivo con los filtros del listado
- **GIVEN** el listado de abril de 2025 con `status=paid` y `q=Aurora` informa dos resultados, F-2025-0166 emitida el 1 de abril y F-2025-0013 emitida el 30 de abril, y existe además una factura de otro estado o fuera del rango
- **WHEN** se solicita `GET /api/invoices/export.csv` con `status=paid`, `from=2025-04-01`, `to=2025-04-30` y `q=Aurora`
- **THEN** el CSV contiene las filas de F-2025-0166 y F-2025-0013, una vez cada una y en el mismo orden que el listado
- **AND** el CSV contiene dos filas de datos, sin contar el encabezado, igual al `total=2` del listado
- **AND** el CSV no contiene la factura de otro estado ni la emitida fuera del rango
