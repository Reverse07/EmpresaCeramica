# API de Ludier

La tienda HTML está en `/`. Las rutas API devuelven JSON. El panel administrativo local se abre en `/admin`.

## 📋 Tabla de Endpoints

| Método y ruta | Función | Acceso |
| --- | --- | --- |
| `GET /health` | Comprueba Express y la conexión a PostgreSQL cuando está configurada | Público |
| `GET /api/configuracion` | Indica si el servicio está en modo catálogo | Público |
| `GET /api/productos` | Lista piezas. Admite `?categoria=vajilla` | Público |
| `GET /api/productos/:id` | Obtiene la ficha de una pieza | Público |
| `GET /api/categorias` | Devuelve `{ "categorias": ["decoración", "vajilla"] }` para el catálogo inicial | Público |
| `POST /api/productos` | Crea una pieza | Administración |
| `PUT /api/productos/:id` | Actualiza una pieza | Administración |
| `DELETE /api/productos/:id` | Elimina una pieza | Administración |
| `POST /api/pedidos` | Registra cliente e ítems. El servidor calcula los importes | Instalación local |
| `GET /api/pedidos` | Lista los pedidos | Administración |
| `PATCH /api/pedidos/:id` | Actualiza el estado del pedido | Administración |

## 🔐 Autenticación

Para administración, envía `x-admin-token` o `Authorization: Bearer <token>` con el valor de `ADMIN_TOKEN`. 

**Configuración del token:**

```powershell
# Windows PowerShell
$env:ADMIN_TOKEN = [guid]::NewGuid().ToString('N')
npm start
```

```bash
# Linux / macOS
export ADMIN_TOKEN=$(openssl rand -hex 32)
npm start
```

En modo catálogo (`PUBLIC_CATALOG_ONLY=true`), el registro público de pedidos devuelve 404. El panel y las rutas administrativas se pueden habilitar con `PUBLIC_ADMIN_ENABLED=true` y `ADMIN_TOKEN`.

## 📡 Ejemplos de Uso

### 1. Healthcheck

```powershell
# PowerShell
Invoke-RestMethod 'http://localhost:3000/health'
```

```bash
# cURL
curl http://localhost:3000/health
```

**Respuesta exitosa:**

```json
{
  "estado": "ok"
}
```

**Respuesta con PostgreSQL no disponible:**

```json
{
  "estado": "no disponible"
}
```
*HTTP 503 Service Unavailable*

---

### 2. Configuración del servicio

```powershell
Invoke-RestMethod 'http://localhost:3000/api/configuracion'
```

**Respuesta:**

```json
{
  "soloCatalogo": false
}
```

---

### 3. Listar todas las categorías

```powershell
Invoke-RestMethod 'http://localhost:3000/api/categorias'
```

**Respuesta:**

```json
{
  "categorias": ["decoración", "vajilla"]
}
```

---

### 4. Listar todos los productos

```powershell
Invoke-RestMethod 'http://localhost:3000/api/productos'
```

**Respuesta parcial:**

```json
[
  {
    "id": 1,
    "nombre": "Taza de cerámica esmaltada",
    "categoria": "vajilla",
    "precio": 18.5,
    "descripcion": "Taza artesanal con acabado satinado en terracota cruda y esmalte blanco nieve.",
    "dimensiones": "Alto 9.5 cm x Diámetro 8.5 cm (320 ml)",
    "acabado": "Terracota mate y esmalte blanco nieve",
    "tipoSvg": "taza",
    "colorEsmalte": "#e8e2d5"
  },
  {
    "id": 3,
    "nombre": "Macetero mediano",
    "categoria": "decoración",
    "precio": 35.0,
    "descripcion": "Macetero cilíndrico de gres estriado con orificio de drenaje.",
    "dimensiones": "Diámetro 14 cm x Alto 15 cm",
    "acabado": "Barro rojo natural texturado",
    "tipoSvg": "macetero",
    "colorEsmalte": "#c4704f"
  }
]
```

---

### 5. Filtrar productos por categoría

```powershell
Invoke-RestMethod 'http://localhost:3000/api/productos?categoria=vajilla'
```

**Respuesta:** Array de productos con `"categoria": "vajilla"`

---

### 6. Obtener producto específico

```powershell
Invoke-RestMethod 'http://localhost:3000/api/productos/1'
```

**Respuesta:**

```json
{
  "id": 1,
  "nombre": "Taza de cerámica esmaltada",
  "categoria": "vajilla",
  "precio": 18.5,
  "descripcion": "Taza artesanal con acabado satinado en terracota cruda y esmalte blanco nieve. Ideal para café de especialidad.",
  "dimensiones": "Alto 9.5 cm x Diámetro 8.5 cm (320 ml)",
  "acabado": "Terracota mate y esmalte blanco nieve",
  "tipoSvg": "taza",
  "colorEsmalte": "#e8e2d5"
}
```

**Error - Producto no encontrado:**

```json
{
  "error": "Producto no encontrado"
}
```
*HTTP 404 Not Found*

---

### 7. Crear producto (Admin)

```powershell
$headers = @{ 'x-admin-token' = $env:ADMIN_TOKEN; 'Content-Type' = 'application/json' }
$body = @{
  nombre = "Plato trinche minimalista"
  categoria = "vajilla"
  precio = 29.90
  descripcion = "Plato llano de diseño contemporáneo con borde orgánico"
  dimensiones = "Diámetro 28 cm x Alto 2 cm"
  acabado = "Esmalte crema mate"
  tipoSvg = "plato"
  colorEsmalte = "#f4ede2"
} | ConvertTo-Json

Invoke-RestMethod 'http://localhost:3000/api/productos' -Method Post -Headers $headers -Body $body
```

**Respuesta exitosa:**

```json
{
  "id": 13,
  "nombre": "Plato trinche minimalista",
  "categoria": "vajilla",
  "precio": 29.9,
  "descripcion": "Plato llano de diseño contemporáneo con borde orgánico",
  "dimensiones": "Diámetro 28 cm x Alto 2 cm",
  "acabado": "Esmalte crema mate",
  "tipoSvg": "plato",
  "colorEsmalte": "#f4ede2"
}
```
*HTTP 201 Created*

**Error - Sin autenticación:**

```json
{
  "error": "Token de administrador inválido o ausente"
}
```
*HTTP 401 Unauthorized*

---

### 8. Actualizar producto (Admin)

```powershell
$headers = @{ 'x-admin-token' = $env:ADMIN_TOKEN; 'Content-Type' = 'application/json' }
$body = @{
  precio = 24.90
  descripcion = "Plato llano de diseño contemporáneo - PROMOCIÓN"
} | ConvertTo-Json

Invoke-RestMethod 'http://localhost:3000/api/productos/13' -Method Put -Headers $headers -Body $body
```

**Respuesta:** Producto actualizado con nuevos valores

---

### 9. Eliminar producto (Admin)

```powershell
$headers = @{ 'x-admin-token' = $env:ADMIN_TOKEN }
Invoke-RestMethod 'http://localhost:3000/api/productos/13' -Method Delete -Headers $headers
```

**Respuesta:**

```json
{
  "mensaje": "Producto eliminado correctamente",
  "producto": {
    "id": 13,
    "nombre": "Plato trinche minimalista",
    "categoria": "vajilla",
    "precio": 24.9
  }
}
```

---

### 10. Crear pedido

```powershell
$body = @{
  cliente = @{
    nombre = "María González Pérez"
    telefono = "987654321"
    direccion = "Av. Larco 450, Dpto 302, Miraflores, Lima"
    notas = "Timbre 302, entregar por la mañana"
  }
  items = @(
    @{ productoId = 1; cantidad = 2 },
    @{ productoId = 3; cantidad = 1 }
  )
} | ConvertTo-Json -Depth 3

Invoke-RestMethod 'http://localhost:3000/api/pedidos' -Method Post -Headers @{'Content-Type'='application/json'} -Body $body
```

**Respuesta exitosa:**

```json
{
  "mensaje": "Pedido registrado con éxito",
  "pedido": {
    "id": "PED-1002",
    "cliente": {
      "nombre": "María González Pérez",
      "telefono": "987654321",
      "direccion": "Av. Larco 450, Dpto 302, Miraflores, Lima",
      "notas": "Timbre 302, entregar por la mañana"
    },
    "items": [
      {
        "productoId": 1,
        "nombre": "Taza de cerámica esmaltada",
        "cantidad": 2,
        "precioUnitario": 18.5,
        "subtotal": 37.0
      },
      {
        "productoId": 3,
        "nombre": "Macetero mediano",
        "cantidad": 1,
        "precioUnitario": 35.0,
        "subtotal": 35.0
      }
    ],
    "total": 72.0,
    "estado": "pendiente",
    "creadoEn": "2026-12-04T10:30:00.000Z"
  }
}
```
*HTTP 201 Created*

---

### 11. Listar pedidos (Admin)

```powershell
$headers = @{ 'x-admin-token' = $env:ADMIN_TOKEN }
Invoke-RestMethod 'http://localhost:3000/api/pedidos' -Headers $headers
```

**Respuesta:** Array de todos los pedidos registrados

---

### 12. Actualizar estado de pedido (Admin)

```powershell
$headers = @{ 'x-admin-token' = $env:ADMIN_TOKEN; 'Content-Type' = 'application/json' }
$body = @{ estado = "en preparación" } | ConvertTo-Json

Invoke-RestMethod 'http://localhost:3000/api/pedidos/PED-1002' -Method Patch -Headers $headers -Body $body
```

**Respuesta:**

```json
{
  "mensaje": "Estado del pedido actualizado con éxito",
  "pedido": {
    "id": "PED-1002",
    "cliente": { "nombre": "María González Pérez", "telefono": "987654321", "direccion": "Av. Larco 450, Dpto 302, Miraflores, Lima", "notas": "Timbre 302, entregar por la mañana" },
    "items": [...],
    "total": 72.0,
    "estado": "en preparación",
    "creadoEn": "2026-12-04T10:30:00.000Z"
  }
}
```

**Estados válidos:** `pendiente`, `en preparación`, `entregado`

---

## ⚠️ Códigos de Error

| Código | Significado |
| --- | --- |
| **400 Bad Request** | Validación fallida, JSON malformado, ID no entero/positivo |
| **401 Unauthorized** | Token de administrador inválido o ausente |
| **404 Not Found** | Ruta inexistente o recurso no encontrado |
| **503 Service Unavailable** | PostgreSQL configurado pero no responde |

## 🔒 Validaciones

### Productos

- **nombre:** Requerido, 1-100 caracteres
- **categoria:** Requerido, 1-50 caracteres
- **precio:** Requerido, número positivo entre 0.01 y 99,999,999.99
- **descripcion, dimensiones, acabado, tipoSvg, colorEsmalte:** Opcionales, deben ser strings

### Pedidos

- **cliente.nombre:** Requerido, mínimo 2 caracteres
- **cliente.telefono:** Requerido, mínimo 6 caracteres
- **cliente.direccion:** Requerido, mínimo 5 caracteres
- **cliente.notas:** Opcional, debe ser string
- **items:** Array no vacío con `productoId` (entero positivo) y `cantidad` (entero positivo)

## 📝 Notas Técnicas

Para administración, envía `x-admin-token` o `Authorization: Bearer <token>` con el valor de `ADMIN_TOKEN`. En modo catálogo el registro público de pedidos devuelve 404, incluso con el panel habilitado.

```powershell
Invoke-RestMethod 'http://localhost:3000/api/categorias'
Invoke-RestMethod 'http://localhost:3000/api/pedidos' -Headers @{
  'x-admin-token' = $env:ADMIN_TOKEN
}
```

## 📝 Notas Técnicas

- El servidor calcula automáticamente los subtotales y el total del pedido
- Los IDs de productos generados automáticamente son enteros incrementales
- Los IDs de pedidos tienen formato `PED-XXXX` (auto-incremental)
- El límite de tamaño del body JSON es 100KB
- Las respuestas incluyen el header `Content-Type: application/json`
- En modo producción (`PUBLIC_CATALOG_ONLY=true`), solo catálogo está disponible
- PostgreSQL usa el adaptador `src/data/postgres.js` si `DATABASE_URL` o `PGHOST` están configurados
- Sin PostgreSQL, usa almacén en memoria (se pierde al reiniciar)

## 🧪 Testing

```powershell
# Ejecutar todas las pruebas
npm test

# Solo pruebas de productos
node --test test/productos.test.js

# Solo pruebas de categorías
node --test test/categorias.test.js
```

Ver [docs/calidad.md](calidad.md) para más información sobre testing.

---

Para registrar un pedido, envía un objeto con `cliente` (`nombre`, `telefono`, `direccion` y `notas` como campo opcional) e `items`, una lista de objetos con `productoId` y `cantidad`. El código devuelto tiene el formato `PED-1002`. Los estados válidos son `pendiente`, `en preparación` y `entregado`.

Los errores de validación devuelven HTTP 400 (incluyendo identificadores `:id` no enteros o no positivos en `GET`, `PUT` y `DELETE`, así como cuerpos JSON malformados o superiores a `100kb`), el acceso administrativo sin token válido o con `ADMIN_TOKEN` sin configurar devuelve 401 y los recursos inexistentes devuelven 404. La comprobación de salud devuelve 503 si PostgreSQL está configurado y dejó de responder.

## 🔍 Notas de Validación QA

Los siguientes criterios fueron verificados por el equipo de calidad:

- `precio` debe ser un número mayor a `0`. Valores negativos o cero retornan `400 Bad Request`.
- `stock` debe ser un entero mayor o igual a `0`.
- `nombre` no puede estar vacío ni contener solo espacios en blanco.
- El header `Authorization` en rutas de administración debe tener el formato exacto `Bearer <token>`.
- IDs en rutas (`:id`) deben ser números enteros positivos; cualquier otro valor retorna `400`.
