# Arquitectura del Sistema · Ludier (`EmpresaCeramica`)

Este documento describe la arquitectura por capas de la aplicación web **Ludier**, diseñada con separación entre la interfaz cliente, la API REST en Express, los middlewares transversales, los adaptadores de persistencia y la infraestructura en contenedores.

## 1. Vista general por capas

```mermaid
flowchart TD
    subgraph Cliente ["Capa de Presentación (HTML / CSS / JS)"]
        UI["Tienda Pública<br/>(src/public/index.html + store.js)"]
        ADM["Panel Administrativo<br/>(src/public/admin.html + admin.js)"]
        SVG["Catálogo Vectorial SVG<br/>(src/public/js/svg-catalog.js)"]
        UI --> SVG
        ADM --> SVG
    end

    subgraph API ["Capa HTTP y Rutas (Express 4)"]
        APP["src/app.js<br/>Configuración, /health, /api/pedidos y CRUD admin"]
        RPROD["src/routes/productos.js<br/>GET /api/productos, GET /:id"]
        RCAT["src/routes/categorias.js<br/>GET /api/categorias"]
        MW["Middlewares<br/>logger.js · conErrores.js · errorHandler.js"]
        APP --> RPROD
        APP --> RCAT
        APP --> MW
    end

    subgraph Persistencia ["Capa de Datos y Adaptadores"]
        MEM["src/data/memoria.js<br/>Almacén en memoria (pruebas / Render)"]
        PG["src/data/postgres.js<br/>Pool pg + migración automática"]
        SEED["src/data/productos.js<br/>Catálogo inicial (12 piezas)"]
        MEM --> SEED
        PG --> SEED
    end

    subgraph Infra ["Capa de Infraestructura"]
        DB[("PostgreSQL 16<br/>Volumen db_data")]
        DOCKER["Docker Compose<br/>(Dockerfile multi-stage)"]
        K8S["Kubernetes<br/>(k8s/app.yaml)"]
        RENDER["Render Web Service<br/>(PUBLIC_CATALOG_ONLY=true)"]
    end

    UI -->|fetch JSON| APP
    ADM -->|fetch JSON + x-admin-token| APP
    APP --> MEM
    APP --> PG
    PG --> DB
    DOCKER --> APP
    DOCKER --> DB
    K8S --> APP
    RENDER --> APP
```

## 2. Modelo de datos en PostgreSQL

El adaptador `src/data/postgres.js` ejecuta una migración transaccional con bloqueo consultivo (`pg_advisory_xact_lock`) al iniciar el servicio para garantizar compatibilidad con el esquema inicial de `docker/init-db/01-init.sql`.

```mermaid
erDiagram
    CATEGORIAS ||--o{ PRODUCTOS : agrupa
    CATEGORIAS {
        serial id PK
        varchar nombre UK
        text descripcion
    }
    PRODUCTOS {
        serial id PK
        varchar nombre
        int categoria_id FK
        numeric precio
        int stock
        text descripcion
        text dimensiones
        text acabado
        text tipo_svg
        text color_esmalte
        timestamp creado_en
    }
    PEDIDOS {
        serial id PK
        jsonb cliente
        jsonb items
        numeric total
        text estado
        timestamptz creado_en
    }
    MIGRACIONES_LUDIER {
        int version PK
    }
```

## 3. Flujo de compra y administración

```mermaid
sequenceDiagram
    actor Cliente
    participant Tienda as Tienda (/ + store.js)
    participant API as Express (src/app.js)
    participant Almacen as Memoria / PostgreSQL
    actor Admin as Panel (/admin + admin.js)

    Cliente->>Tienda: Agrega piezas al carrito (localStorage)
    Cliente->>Tienda: Envía formulario de checkout
    Tienda->>API: POST /api/pedidos { cliente, items }
    API->>Almacen: listarProductos() y validar precios en servidor
    Almacen-->>API: Catálogo vigente
    API->>Almacen: crearPedido() con estado "pendiente"
    Almacen-->>API: PED-1002
    API-->>Tienda: 201 Created + código PED-1002

    Admin->>API: GET /api/pedidos (x-admin-token)
    API-->>Admin: Lista de pedidos
    Admin->>API: PATCH /api/pedidos/PED-1002 { estado: "en preparación" }
    API->>Almacen: actualizarPedido()
    Almacen-->>API: Pedido actualizado
    API-->>Admin: 200 OK
```

## 4. Seguridad y modos de ejecución

| Modo | Variables clave | Almacén | Endpoints activos |
| --- | --- | --- | --- |
| **Desarrollo / Pruebas** | `ADMIN_TOKEN` | Memoria (`src/data/memoria.js`) | Tienda + API completa + `/admin` |
| **Docker Compose local** | `PGHOST`, `PGUSER`, `PGPASSWORD`, `PGDATABASE`, `ADMIN_TOKEN` | PostgreSQL 16 (`src/data/postgres.js`) | Tienda + API completa + `/admin` |
| **Demo pública (Render)** | `PUBLIC_CATALOG_ONLY=true` | Memoria (`src/data/memoria.js`) | Solo lectura (`/` y `GET /api/productos`, `GET /api/categorias`, `/health`) |

## 6. Responsabilidades por integrante

| Integrante | Capa principal |
|------------|---------------|
| [Reverse07](https://github.com/Reverse07) | Presentación, API REST, rutas y middlewares |
| [JhonEscriba3](https://github.com/JhonEscriba3) | Calidad, pruebas, validaciones y pipeline CI |
| [RibauAlexander](https://github.com/RibauAlexander) | Persistencia, infraestructura Docker y Kubernetes |
