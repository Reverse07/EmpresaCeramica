# Ludier · EmpresaCeramica

[![CI - Pruebas (Integrante 1)](https://github.com/Reverse07/EmpresaCeramica/actions/workflows/ci-integrante-1.yml/badge.svg)](https://github.com/Reverse07/EmpresaCeramica/actions/workflows/ci-integrante-1.yml)
[![Calidad - Lint y auditoría (Integrante 2)](https://github.com/Reverse07/EmpresaCeramica/actions/workflows/calidad-integrante-2.yml/badge.svg)](https://github.com/Reverse07/EmpresaCeramica/actions/workflows/calidad-integrante-2.yml)
[![Docker - Imagen y Compose (Integrante 3)](https://github.com/Reverse07/EmpresaCeramica/actions/workflows/docker-integrante-3.yml/badge.svg)](https://github.com/Reverse07/EmpresaCeramica/actions/workflows/docker-integrante-3.yml)
![Node.js](https://img.shields.io/badge/Node.js-20%20%7C%2022-339933?logo=node.js&logoColor=white)
![Express](https://img.shields.io/badge/Express-4.x-000000?logo=express&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16-4169E1?logo=postgresql&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-Compose-2496ED?logo=docker&logoColor=white)
![Kubernetes](https://img.shields.io/badge/Kubernetes-Ready-326CE5?logo=kubernetes&logoColor=white)
[![Licencia: MIT](https://img.shields.io/badge/Licencia-MIT-c46d4e.svg)](LICENSE)
![Código de Conducta](https://img.shields.io/badge/Contributor%20Covenant-2.1-4baaaa.svg)
[![PRs Welcome](https://img.shields.io/badge/PRs-welcome-brightgreen.svg)](CONTRIBUTING.md)
![Mantenimiento](https://img.shields.io/badge/Maintained%3F-yes-green.svg)
![Estado](https://img.shields.io/badge/Status-Active-success)

Proyecto final grupal del curso **Herramientas de Desarrollo** de la Universidad Tecnológica del Perú. Ludier es una tienda ficticia de cerámica artesanal de Barranco, Lima. La aplicación ofrece catálogo, filtros, búsqueda sin tildes, orden por precio, ficha de producto y carrito. La instalación con Docker Compose también permite registrar pedidos y consultar o actualizar su estado desde el panel de administración.

| Integrante | Aporte principal |
| --- | --- |
| [Reverse07](https://github.com/Reverse07) | Tienda, carrito, administración y pruebas HTTP |
| [JhonEscriba3](https://github.com/JhonEscriba3) | Validación, cobertura, calidad de código y QA |
| [RibauAlexander](https://github.com/RibauAlexander) | Docker, Compose, PostgreSQL e infraestructura |

## ✨ Características Destacadas

| Característica | Descripción |
| --- | --- |
| 🛒 **Carrito inteligente** | Persiste entre sesiones con `localStorage`, contador animado y cajón slide-over |
| 🔍 **Búsqueda avanzada** | Normalización de tildes, búsqueda en tiempo real por nombre, acabado y descripción |
| 🎨 **SVGs generativos** | 9 formas cerámicas únicas renderizadas en SVG con colores de esmalte dinámicos |
| 📦 **Panel admin completo** | CRUD de productos con vista previa en tiempo real + gestión de pedidos con métricas |
| 🗄️ **Dual storage** | Adaptador intercambiable: memoria (dev/test) y PostgreSQL (producción) |
| 🛡️ **Seguridad** | Token con `crypto.timingSafeEqual`, validaciones estrictas y sanitización de inputs |
| 🧪 **Tests sólidos** | 5 suites de pruebas: HTTP, productos, categorías, validaciones e integración Postgres |
| 🐳 **Infra completa** | Docker multi-stage, Compose con volúmenes, Kubernetes, Render y 3 pipelines CI/CD |
| 📱 **Responsive** | Diseño adaptable con menú hamburguesa, grilla fluida y modal adaptativo |
| ♿ **Accesible** | ARIA labels, roles semánticos, navegación por teclado y skip-link |

## Vista previa de la aplicación

| Tienda pública | Ficha y carrito | Panel de administración |
| :---: | :---: | :---: |
| ![Tienda Ludier](docs/capturas/tienda-final.png) | ![Detalle y carrito](docs/capturas/detalle-carrito.png) | ![Panel administrativo](docs/capturas/panel-admin.png) |

## Arquitectura por capas

```mermaid
flowchart LR
    Cliente["Navegador<br/>Tienda + Panel /admin"] --> Express["API REST Express<br/>Rutas + Middlewares"]
    Express --> Memoria["Almacén en Memoria<br/>(Demo / Render / Pruebas)"]
    Express --> Postgres["Adaptador PostgreSQL<br/>(src/data/postgres.js)"]
    Postgres --> DB[("PostgreSQL 16<br/>Volumen db_data")]
```

Consulta el detalle completo (diagramas de secuencia, modelo ER y capas de despliegue) en [docs/arquitectura.md](docs/arquitectura.md).

<details>
<summary><strong>Estructura del repositorio</strong> (clic para desplegar)</summary>

```text
EmpresaCeramica/
├── .github/
│   ├── ISSUE_TEMPLATE/          # Plantillas de tareas, bugs y mejoras
│   ├── workflows/               # 3 pipelines CI/CD (Node 20/22, ESLint/Audit, Docker)
│   ├── CODEOWNERS
│   └── pull_request_template.md
├── docker/init-db/              # Script SQL inicial de categorías y productos
├── docs/                        # API, arquitectura, calidad, despliegue y capturas
├── k8s/                         # Deployment y Service ClusterIP para Kubernetes
├── src/
│   ├── data/                    # Catálogo base + adaptadores memoria y PostgreSQL
│   ├── middleware/              # logger, conErrores y errorHandler
│   ├── public/                  # Tienda Ludier, panel admin, CSS, JS y SVG
│   ├── routes/                  # Routers de productos y categorías
│   ├── app.js                   # Configuración Express, validación y rutas
│   └── server.js                # Punto de entrada HTTP y conexión DB
├── test/                        # Pruebas unitarias, HTTP e integración PostgreSQL
├── CHANGELOG.md
├── CONTRIBUTING.md
├── Dockerfile
├── LICENSE
├── Makefile
├── SECURITY.md
├── docker-compose.yml
├── docker-compose.dev.yml
└── render.yaml
```

</details>

## Probar la tienda

En Windows con Node.js 20 o 22, desde la raíz del repositorio:

```powershell
npm.cmd ci
npm.cmd test
npm.cmd run lint
$env:ADMIN_TOKEN = [guid]::NewGuid().ToString('N')
npm.cmd start
```

Abre [la tienda local](http://localhost:3000/) o el [panel local](http://localhost:3000/admin). Para iniciar sesión, usa el valor de `ADMIN_TOKEN` de la sesión. En este modo, la API usa datos en memoria y el carrito se guarda en el navegador.

**Demo completa con persistencia.** Usa [Docker Compose](docs/despliegue-docker.md#docker-y-docker-compose-en-windows). PostgreSQL conserva el catálogo y los pedidos al reiniciar la aplicación. Para comprobarlo, registra un pedido ficticio, actualiza su estado desde el panel, reinicia solo el servicio `app` y vuelve a abrir el pedido.

**Demo pública.** [Tienda en Render](https://empresa-ceramica-ludier.onrender.com/) · [Estado](https://empresa-ceramica-ludier.onrender.com/health) · [API de productos](https://empresa-ceramica-ludier.onrender.com/api/productos). El servicio público funciona en modo catálogo con carrito. Los pedidos se demuestran en la instalación local. El panel de Render se puede habilitar por separado con un token. [Guía de despliegue](docs/despliegue-docker.md#render)

## Evidencias del curso

| Unidad | Evidencia verificable |
| --- | --- |
| Control de versiones | [Flujo Git](CONTRIBUTING.md), [PR de interfaz #1](https://github.com/Reverse07/EmpresaCeramica/pull/1) y [PR de despliegue #10](https://github.com/Reverse07/EmpresaCeramica/pull/10). La integración local de la candidata registró cinco conflictos y su resolución en el merge `228b675`. |
| Colaboración, tareas e incidentes | [GitHub Issues](https://github.com/Reverse07/EmpresaCeramica/issues), [tablero del equipo](https://github.com/users/Reverse07/projects/1) y el incidente de la API descrito abajo. Las tareas cerradas deben enlazar el PR, la prueba o la captura que las acredita. |
| Integración continua | [GitHub Actions](https://github.com/Reverse07/EmpresaCeramica/actions) y [plan de calidad](docs/calidad.md). Hay pruebas Node 20 y 22, ESLint, auditoría y una prueba de humo de Compose. |
| Entrega continua y nube | [Blueprint de Render](render.yaml) y [guía de despliegue](docs/despliegue-docker.md#render). El Blueprint configura `main` y espera los checks antes del despliegue. |
| Contenedores y orquestación | [Dockerfile](Dockerfile), [Compose](docker-compose.yml) y [Deployment y Service de Kubernetes](k8s/app.yaml). La [guía](docs/despliegue-docker.md) reproduce los arranques y las comprobaciones. |

**Incidente corregido.** La rama principal publicada en `e5ac37a` documentaba `GET /api/categorias`, pero la petición devolvía 404. La aplicación ahora monta el router y deriva categorías únicas del catálogo activo. Las pruebas HTTP verifican que responde 200 y que devuelve nombres únicos y ordenados. [API](docs/api.md) · [Pruebas](test/categorias.test.js)

**Validación local de la candidata.** Consulta la [captura de la tienda](docs/capturas/tienda-final.png) y las [salidas reales de Compose y Kubernetes](docs/evidencia-local.txt). En Compose, el pedido ficticio conservó su estado tras reiniciar Express. En Kubernetes, el Service devolvió salud, doce piezas y la portada WebP.

**Evidencias para publicar con la entrega.** Enlazar el PR aprobado, los checks del mismo commit, el release `v1.0.0`, el despliegue de Render y las capturas de Compose y Kubernetes. Las comprobaciones del avance anterior se conservan en el [informe del Avance 3](docs/informe-avance-3.md).

## Guion breve de demostración

1. Buscar una pieza sin tildes, ordenar por precio, abrir la ficha y añadirla al carrito.
2. Registrar un pedido ficticio en Compose y mostrar su estado en administración. Reiniciar la aplicación y comprobar su persistencia.
3. Mostrar el issue, los PR, la resolución del conflicto y los checks. Terminar con el release y el despliegue del mismo commit.

## 📚 Documentación adicional

| Documento | Descripción |
| --- | --- |
| 🏗️ [Arquitectura](docs/arquitectura.md) | Diagramas Mermaid de capas, secuencia y modelo ER |
| 📡 [API Reference](docs/api.md) | Endpoints, parámetros, respuestas y ejemplos |
| ✅ [Plan de Calidad](docs/calidad.md) | Estrategia de testing, cobertura y métricas |
| 🐳 [Despliegue](docs/despliegue-docker.md) | Docker, Compose, Kubernetes y Render |
| 📝 [Changelog](CHANGELOG.md) | Historial completo de cambios versionados |
| 🛡️ [Security](SECURITY.md) | Política de seguridad y reporte de vulnerabilidades |
| 🤝 [Contributing](CONTRIBUTING.md) | Guía de contribución y flujo de trabajo |
| 👥 [Contributors](CONTRIBUTORS.md) | Información detallada del equipo de desarrollo |
| 📜 [Code of Conduct](CODE_OF_CONDUCT.md) | Estándares de comportamiento y ética |
| 🗺️ [Roadmap](ROADMAP.md) | Funcionalidades planificadas y visión futura |
| ⚖️ [License](LICENSE) | Licencia MIT del proyecto |

## 🛠️ Stack Tecnológico

<div align="center">

| Categoría | Tecnología |
|-----------|-----------|
| **Backend** | Node.js 20/22 · Express 4.x · JavaScript ES6+ |
| **Base de Datos** | PostgreSQL 16 · pg driver · Adaptador dual (memoria/SQL) |
| **Frontend** | HTML5 · CSS3 (Custom Properties) · Vanilla JavaScript |
| **Testing** | Node Test Runner · Supertest · Cobertura HTTP |
| **Calidad** | ESLint 9 · npm audit · EditorConfig |
| **DevOps** | Docker Multi-stage · Docker Compose · Kubernetes |
| **CI/CD** | GitHub Actions (3 workflows) · Render Blueprint |
| **Monitoreo** | Healthcheck endpoint · Logging middleware |

</div>

## 🎯 Casos de Uso Principales

1. **Cliente busca y compra:** Busca "taza terracota" → Filtra por precio → Añade al carrito → Completa pedido
2. **Admin gestiona catálogo:** Crea producto con vista previa SVG → Edita precio → Elimina producto obsoleto
3. **Admin procesa pedidos:** Consulta pedidos pendientes → Actualiza estado a "en preparación" → Marca como entregado
4. **Desarrollo local:** Clona repo → `npm ci && npm test` → `docker compose up` → Accede a http://localhost:3000
5. **Despliegue producción:** Push a main → GitHub Actions valida → Render despliega automáticamente
