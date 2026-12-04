# Guía de despliegue de EmpresaCeramica

La configuración de contenedores y el esquema inicial de PostgreSQL incorporan el trabajo de [@RibauAlexander](https://github.com/RibauAlexander).

## Docker y Docker Compose en Windows

Inicia Docker Desktop con contenedores Linux. Desde PowerShell, en la raíz:

```powershell
docker version
docker compose version
$env:APP_PORT = '3300'
$env:ADMIN_TOKEN = [guid]::NewGuid().ToString('N')
docker compose -p ludier-entrega config --quiet
docker compose -p ludier-entrega up --build --detach --wait --wait-timeout 120
docker compose -p ludier-entrega ps
curl.exe -fsS http://127.0.0.1:3300/health
curl.exe -fsS http://127.0.0.1:3300/api/productos
docker compose -p ludier-entrega exec -T db psql -U ceramica -d ceramica -c 'SELECT count(*) FROM productos'
Start-Process http://127.0.0.1:3300/
```

El Dockerfile instala dependencias de producción con `npm ci --omit=dev`, ejecuta `node src/server.js` como usuario `node` y consulta `/health`. Compose publica el puerto elegido solo en IPv4 local. Configura `ADMIN_TOKEN` en la sesión o en un `.env` local usando `.env.example` como referencia. Para verlo durante el ensayo, ejecuta `$env:ADMIN_TOKEN` en privado. El navegador permite ingresar el mismo valor en `/admin`.

PostgreSQL 16 guarda los datos en el volumen `db_data`. La aplicación amplía el esquema existente y completa las 12 piezas iniciales durante el primer arranque. Conserva los productos existentes al migrar y los cambios posteriores al reiniciar. La verificación de salud incluye PostgreSQL cuando está configurado. Si personalizaste el usuario o la base, adapta `-U` y `-d` al consultar.

```powershell
docker compose -p ludier-entrega logs --tail 30 app db
docker compose -p ludier-entrega down
```

El archivo `docker-compose.dev.yml` es opcional. Aplícalo con `docker compose -f docker-compose.yml -f docker-compose.dev.yml up` si necesitas el depurador local. Para usar un PostgreSQL externo con Node, configura `DATABASE_URL` antes de ejecutar `npm.cmd start`.

## Kubernetes de Docker Desktop

En **Settings → Kubernetes**, selecciona **Enable Kubernetes → Kubeadm → Apply**, confirma la instalación si aparece y espera que el clúster esté listo. Usa el mismo Docker Desktop para construir y ejecutar. Kubeadm en Docker Desktop permite usar imágenes locales. `imagePullPolicy: Never` obliga a usar la etiqueta ya construida. Usa un clúster Kubeadm local para esta secuencia. [Documentación de Docker Desktop](https://docs.docker.com/desktop/use-desktop/kubernetes/)

```powershell
kubectl --context docker-desktop get nodes
docker build --tag empresa-ceramica:1.0.0 .
kubectl --context docker-desktop apply -f k8s/app.yaml
kubectl --context docker-desktop rollout status deployment/empresa-ceramica --timeout=120s
kubectl --context docker-desktop get deployments,pods,services,endpointslices
kubectl --context docker-desktop port-forward service/empresa-ceramica 8080:80
```

En otra terminal:

```powershell
curl.exe -fsS http://127.0.0.1:8080/health
curl.exe -fsS http://127.0.0.1:8080/api/productos
Start-Process http://127.0.0.1:8080/
```

Si PowerShell indica `Unable to listen on port 8080`, ese puerto local ya está ocupado. Si ya tienes un `port-forward` a `service/empresa-ceramica`, reutiliza la URL y comprueba `/health` y el catálogo con los comandos anteriores. Para iniciar una sesión nueva sin cerrar el proceso que ocupa el puerto, deja que Kubernetes elija un puerto local libre:

```powershell
kubectl --context docker-desktop port-forward service/empresa-ceramica :80
```

Usa el puerto que aparezca en la línea `Forwarding from 127.0.0.1:<puerto>` en lugar de `8080` en las URL de prueba.

El manifiesto de demostración ejecuta Express en memoria. El Deployment mantiene una réplica y comprueba disponibilidad y salud con HTTP. El Service ClusterIP selecciona el Pod y lleva el tráfico del puerto 80 al 3000. Para actualizar tras reconstruir con la misma etiqueta, ejecuta `kubectl --context docker-desktop rollout restart deployment/empresa-ceramica` y espera el rollout. Para diagnosticar la imagen o el arranque, usa `kubectl --context docker-desktop describe pod -l app=empresa-ceramica` y `kubectl --context docker-desktop logs deployment/empresa-ceramica`.

Si la prueba requiere el panel en Kubernetes, crea de forma privada un Secret genérico local llamado `empresa-ceramica-admin` con la clave `ADMIN_TOKEN` y reinicia el Deployment. Para terminar la exposición local, presiona **Ctrl+C** en la terminal que ejecuta `port-forward`.

## Render

1. Integra el PR revisado a `main` y comprueba que pasen los tres workflows para ese commit.
2. En el servicio de Render, enlaza `main` y selecciona **Auto Deploy ? After CI Checks Pass**. El Blueprint declara esos mismos valores. Comprueba el estado y el commit en Deploys. [Referencia de Blueprints](https://render.com/docs/blueprint-spec#autodeploytrigger)
3. Render construye con `./Dockerfile`. El comando de arranque del Dockerfile es `node src/server.js`. Express escucha en `0.0.0.0:10000` mediante `PORT`. Render sondea `/health`. La variable `PUBLIC_CATALOG_ONLY=true` habilita el catálogo y el carrito sin procesar pedidos ni ofrecer el panel administrativo. [Servicios Web de Render](https://render.com/docs/web-services)
4. Si el equipo prefiere configurar el servicio manualmente, elige **New → Web Service**, runtime **Docker**, Dockerfile `./Dockerfile`, deja que se use su CMD y aplica el mismo puerto, variable de catálogo y ruta de salud.
5. Cuando el servicio esté disponible, copia la URL HTTPS asignada por Render. Comprueba la portada, el filtro, el detalle y el carrito desde un navegador. Comprueba `/health` y `/api/productos` con `curl.exe -fsS`. Registra la URL y adjunta capturas del despliegue y de la tienda visible.

Para habilitar el panel en el catálogo público, agrega `PUBLIC_ADMIN_ENABLED=true` y un `ADMIN_TOKEN` propio en **Environment** del servicio de Render y aplica un despliegue. Accede a `/admin` con el token de producción. El catálogo sigue funcionando sin recibir pedidos públicos. Configura `DATABASE_URL` si quieres conservar las ediciones del catálogo y los pedidos tras un reinicio.
