# Política de Seguridad · Ludier (`EmpresaCeramica`)

## Prácticas de seguridad implementadas

- **Autenticación administrativa en tiempo constante:** Los endpoints protegidos (`/api/productos` escritura y `/api/pedidos` lectura/actualización) validan `ADMIN_TOKEN` usando `crypto.timingSafeEqual` y rechazan tokens vacíos o no configurados con HTTP `401`.
- **Modo catálogo público (`PUBLIC_CATALOG_ONLY=true`):** En despliegues públicos como Render, las rutas administrativas (`/admin`, `/api/pedidos` y escrituras en `/api/productos`) quedan bloqueadas con HTTP `404`.
- **Consultas SQL parametrizadas:** El adaptador `src/data/postgres.js` utiliza consultas parametrizadas (`$1, $2...`) para evitar inyección SQL.
- **Límite de carga JSON:** `express.json({ limit: '100kb' })` limita el tamaño de las peticiones entrantes.
- **Contenedor sin privilegios:** El `Dockerfile` ejecuta el servidor con el usuario `node` sin privilegios de administrador (`USER node`).
- **Auditoría automatizada:** El workflow `.github/workflows/calidad-integrante-2.yml` ejecuta `npm audit --omit=dev --audit-level=high` en cada cambio hacia `main` y `develop`.

## Reporte de vulnerabilidades

Si detectas una vulnerabilidad o exposición accidental de credenciales (`ADMIN_TOKEN`, cadenas de conexión), abre un issue privado o contacta al equipo mantenedor indicando los pasos para reproducir el problema antes de divulgarlo públicamente.
