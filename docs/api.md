# API de Ludier

La tienda HTML está en `/`. Las rutas API devuelven JSON. El panel administrativo local se abre en `/admin`.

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

## Autenticación y ejemplos

Para administración, envía `x-admin-token` o `Authorization: Bearer <token>` con el valor de `ADMIN_TOKEN`. En modo catálogo (`PUBLIC_CATALOG_ONLY=true`), el servicio devuelve 404 para las escrituras de productos, pedidos y panel.

```powershell
Invoke-RestMethod 'http://localhost:3000/api/categorias'
Invoke-RestMethod 'http://localhost:3000/api/pedidos' -Headers @{
  'x-admin-token' = $env:ADMIN_TOKEN
}
```

Para registrar un pedido, envía un objeto con `cliente` (`nombre`, `telefono`, `direccion` y `notas` como campo opcional) e `items`, una lista de objetos con `productoId` y `cantidad`. El código devuelto tiene el formato `PED-1002`. Los estados válidos son `pendiente`, `en preparación` y `entregado`.

Los errores de validación devuelven HTTP 400 (incluyendo identificadores `:id` no enteros o no positivos en `GET`, `PUT` y `DELETE`, así como cuerpos JSON malformados o superiores a `100kb`), el acceso administrativo sin token válido o con `ADMIN_TOKEN` sin configurar devuelve 401 y los recursos inexistentes devuelven 404. La comprobación de salud devuelve 503 si PostgreSQL está configurado y dejó de responder.
