# Changelog · Ludier (`EmpresaCeramica`)

Todos los cambios notables del proyecto se documentan en este archivo siguiendo [Keep a Changelog](https://keepachangelog.com/es-ES/1.0.0/) y [Versionado Semántico](https://semver.org/lang/es/).

## [1.1.0] - 2026-12-04 (Pulido para Presentación Final)

### Agregado
- Vista previa SVG en tiempo real dentro del modal de creación/edición en `/admin`.
- Buscador y filtro por categoría en el catálogo administrativo, más buscador y tarjeta de ingresos totales (`S/`) en pedidos.
- Banda de atributos artesanales del taller y botón flotante "volver arriba" en la tienda pública.
- Menú de navegación responsive en pantallas móviles (`<= 600px`) y filtros dinámicos sincronizados con `GET /api/categorias`.
- Muestra de esmalte (`colorEsmalte` + `acabado`) en cada tarjeta de producto y contador/botón vaciar en el cajón del carrito.
- Documentación de arquitectura con diagramas Mermaid (`docs/arquitectura.md`), `LICENSE`, `SECURITY.md`, `CHANGELOG.md`, `CODEOWNERS` y plantillas de issues.
- Suite ampliada en `test/validaciones.test.js` (validación de IDs, tokens vacíos, JSON malformado, recursos estáticos y middlewares).

### Corregido
- Comparación en tiempo constante (`crypto.timingSafeEqual`) para `ADMIN_TOKEN` y validación estricta de `:id` en `PUT`/`DELETE /api/productos/:id`.
- Colisiones de IDs en gradientes SVG dentro de `src/public/js/svg-catalog.js`.
- Indicador visual del estado de autenticación y manejo de `aria-selected` en `/admin`.

## [1.0.0] - 2026-12-03

### Agregado
- Tienda pública **Ludier** con catálogo de 12 piezas artesanales, búsqueda sin tildes, ordenamiento por precio, ficha modal y carrito persistente en `localStorage`.
- Panel administrativo `/admin` con gestión CRUD de productos y seguimiento de pedidos (`pendiente`, `en preparación`, `entregado`).
- Adaptador de persistencia en PostgreSQL 16 (`src/data/postgres.js`) con migración automática.
- Endpoint `GET /api/categorias` y documentación en `docs/api.md`.
- Contenerización multi-stage (`Dockerfile`), `docker-compose.yml`, manifiestos de Kubernetes (`k8s/app.yaml`), Blueprint de Render (`render.yaml`) y 3 workflows de GitHub Actions.
