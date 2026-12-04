# Ruta de versionamiento

## Ramas

| Rama | Propósito | Se crea desde | Se integra en |
| --- | --- | --- | --- |
| `main` | Código estable y entregable (cada merge se etiqueta) | – | – |
| `develop` | Integración del trabajo del equipo | `main` | `main` (en cada release) |
| `feature/<n°issue>-<nombre>` | Funcionalidad nueva | `develop` | `develop` |
| `fix/<n°issue>-<nombre>` | Corrección de un error | `develop` | `develop` |
| `docs/<tema>` | Solo documentación | `develop` | `develop` |
| `release/vX.Y.Z` | Congelar y probar una entrega | `develop` | `main` y `develop` |

## Flujo de una tarea

```bash
# 1. Partir de develop actualizado
git checkout develop
git pull origin develop
git checkout -b feature/12-catalogo-productos

# 2. Trabajar con commits pequeños (Conventional Commits)
git add .
git commit -m "feat: agrega filtro de productos por categoría"

# 3. Antes de abrir el PR, actualizar la rama
git fetch origin
git rebase origin/develop      # si hay conflictos: resolverlos, git add, git rebase --continue

# 4. Subir la rama y abrir el Pull Request hacia develop
git push -u origin feature/12-catalogo-productos
```

5. Los 3 GitHub Actions deben quedar en verde.
6. Otro integrante revisa y aprueba (nadie aprueba su propio PR).
7. Se fusiona con **Squash and merge** y se borra la rama.

## Mensajes de commit

Formato: `tipo: descripción corta en minúscula`

| Tipo | Uso |
| --- | --- |
| `feat` | Funcionalidad nueva |
| `fix` | Corrección de error |
| `docs` | Documentación |
| `test` | Pruebas |
| `chore` | Mantenimiento, dependencias, configuración |
| `ci` | Workflows y Docker |

## Entrega final

1. Enlaza el issue y haz que otro integrante revise el PR de integración. Conserva el historial del merge que documenta los conflictos resueltos.
2. Integra en `main` y verifica los checks del commit resultante. Comprueba que Render muestre ese mismo SHA en Deploys.
3. Crea el tag anotado desde la rama principal actualizada y publícalo cuando se apruebe la entrega.

```powershell
git switch main
git pull --ff-only origin main
git tag -a v1.0.0 -m "Ludier - Proyecto final"
git push origin refs/tags/v1.0.0
```

Publica el release asociado con cambios de la tienda, persistencia, URL pública y guía de despliegue. Enlaza las evidencias desde el README y actualiza el tablero según los resultados observados.

## Protección de ramas (Settings → Branches)

Para `main` y `develop`: exigir Pull Request, 1 aprobación como mínimo, que pasen los checks de los 3 workflows, y bloquear push directo y force push.

## Checklist de calidad antes de abrir un PR

Antes de solicitar revisión, el autor del PR debe verificar:

- [ ] `npm test` pasa sin errores en Node 20 y 22
- [ ] `npm run lint` no reporta errores ni advertencias
- [ ] Los nuevos cambios tienen pruebas o están documentados
- [ ] El mensaje de commit sigue el formato Conventional Commits
- [ ] El PR describe claramente qué cambia y por qué

> Este checklist es responsabilidad del equipo de QA liderado por [JhonEscriba3](https://github.com/JhonEscriba3).
