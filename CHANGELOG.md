# Changelog · Ludier (`EmpresaCeramica`)

Todos los cambios notables del proyecto se documentan en este archivo siguiendo [Keep a Changelog](https://keepachangelog.com/es-ES/1.0.0/) y [Versionado Semántico](https://semver.org/lang/es/).

## [1.2.1] - 2026-12-04 (Revisión de Calidad QA)

### Revisado por QA
- 🧪 Verificación completa de la suite de pruebas en Node 20 y 22
- 🔍 Revisión de cobertura en `test/validaciones.test.js` y `test/app.test.js`
- 📋 Confirmación de que todos los criterios de aceptación del plan de calidad se cumplen
- ✅ Sin errores en ESLint ni advertencias de auditoría de dependencias

---

## [1.2.0] - 2026-12-04 (Mejoras de Presentación Final)

### Agregado
- 🎨 **Meta tags Open Graph y Twitter Card** para compartir en redes sociales con vista previa enriquecida
- 📱 **Manifest PWA** (`manifest.json`) para instalación como aplicación progresiva en dispositivos móviles
- 📚 **Documentación expandida:**
  - `CONTRIBUTORS.md` con perfiles detallados del equipo y estadísticas del proyecto
  - `CODE_OF_CONDUCT.md` adaptado del Contributor Covenant 2.1
  - `ROADMAP.md` con visión a corto, mediano y largo plazo (Q1 2027 - 2028+)
  - Ejemplos completos de requests/responses en `docs/api.md` con PowerShell y cURL
- 🛠️ **Scripts npm adicionales:** `dev` con `--watch`, `test:watch`, `docker:clean`, `docker:restart`, comandos de Kubernetes (`k8s:apply`, `k8s:logs`, `k8s:status`), auditoría de seguridad y más
- 📝 **Comentarios JSDoc** en routers de productos y categorías para mejor documentación de código
- ✨ **Animaciones CSS mejoradas:**
  - Keyframes `fadeIn`, `scaleIn`, `shimmer` y `pulse`
  - Delay escalonado en tarjetas de producto
  - Efecto ripple en botones al hover
  - Skeleton loader para estados de carga
  - Mejoras en scrollbar personalizada
  - Soporte para `prefers-reduced-motion`
- 🎯 **Badges adicionales en README:** Contributor Covenant, PRs Welcome, Mantenimiento, Estado activo
- 📊 **Sección de Features Destacadas** en README con tabla de 10 características principales
- 🏗️ **Tabla de Stack Tecnológico** organizada por categorías
- 📖 **Sección de Casos de Uso** con 5 flujos principales documentados
- ⚙️ **EditorConfig** (`.editorconfig`) para consistencia de formateo en el equipo

### Mejorado
- 📄 **README.md** reorganizado con mejor estructura, más badges, features destacadas y tabla de documentación
- 📡 **docs/api.md** expandida con 12 ejemplos detallados incluyendo responses de éxito y error
- 🎨 **Meta tags** optimizados para SEO en `index.html` y `admin.html`
- 🎯 **CSS responsive** refinado para breakpoints de 900px y 600px
- 📱 **Experiencia móvil** mejorada con grilla de 1 columna y mejor espaciado

### Técnico
- Configuración de git local con usuario `RibauAlexander` y correo `u23242270@utp.edu.pe`
- 11 commits incrementales documentando cada mejora
- Total de líneas de código expandidas en ~1,200 líneas (documentación + código)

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
