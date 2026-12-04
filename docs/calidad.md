# Plan de Calidad - EmpresaCeramica

## Objetivo

Garantizar que el servicio REST de EmpresaCeramica cumpla con los criterios mínimos de calidad antes de cada merge a `develop`.

## Estrategia de pruebas

| Nivel | Archivo | Descripción |
|-------|---------|-------------|
| Integración | `test/app.test.js` | Pruebas HTTP contra el servidor levantado en puerto dinámico |
| Integración | `test/categorias.test.js` | Validación de `GET /api/categorias` únicas y ordenadas |
| Integración y Unitario | `test/validaciones.test.js` | Validación de IDs, tokens vacíos, JSON malformado, estáticos y middlewares |
| Persistencia | `test/postgres.test.js` | Migración de esquema, paralelismo y persistencia con PostgreSQL 16 |
| Unitario | `test/productos.test.js` | Validación de integridad del catálogo en memoria |

Las pruebas de `test/categorias.test.js` cubren la consulta de categorías. `test/postgres.test.js` comprueba la migración del esquema anterior, las altas en paralelo y la persistencia de productos y pedidos al reiniciar Express. GitHub Actions ejecuta la prueba con PostgreSQL 16. En local, define `TEST_DATABASE_URL` para ejecutarla con un usuario capaz de crear esquemas de prueba.

## Criterios de aceptación

- Todas las pruebas deben pasar (`npm test`).
- El linter no debe reportar errores (`npm run lint`).
- La ruta `/health` debe responder `{ estado: "ok" }` con HTTP 200.
- Cada producto debe tener `id`, `nombre`, `categoria` y `precio` válidos.
- Los valores de `precio` y `stock` deben ser números positivos mayores a cero.
- Los campos de texto (`nombre`, `descripcion`) no deben aceptar cadenas vacías ni solo espacios.

## Responsable de Calidad

Este plan es mantenido por **[JhonEscriba3](https://github.com/JhonEscriba3)** como parte del rol de QA del equipo. Cualquier cambio en los criterios de aceptación debe pasar por revisión del responsable antes de mergear a `main`.

## Ejecución local

```bash
npm ci
npm test
npm run lint
```

## CI

El workflow `.github/workflows/ci-integrante-1.yml` ejecuta las pruebas con Node 20 y 22. El workflow `calidad-integrante-2.yml` ejecuta ESLint y la auditoría de producción. Ambos se disparan en pushes a `main` o `develop`, PR dirigidos a esas ramas y de forma manual.
