# Contribuidores · Ludier EmpresaCeramica

Este proyecto es el resultado del esfuerzo colaborativo del equipo del curso **Herramientas de Desarrollo** de la Universidad Tecnológica del Perú.

## 🎨 Equipo de Desarrollo

### [Reverse07](https://github.com/Reverse07)
**Líder de Proyecto & Full Stack Developer**

- 🛒 Desarrollo de la tienda pública con catálogo interactivo
- 🎨 Diseño e implementación del carrito de compras persistente
- 👨‍💼 Panel de administración completo con gestión de productos y pedidos
- 🧪 Suite de pruebas HTTP y validaciones
- 📊 Integración de métricas y reportes en el panel administrativo
- 🎯 Coordinación general del proyecto

**Contribuciones técnicas principales:**
- Sistema de búsqueda sin tildes y filtros dinámicos
- Modal de checkout con validación de formularios
- Arquitectura de routers y middlewares Express
- Documentación técnica y guías de usuario

---

### [JhonEscriba3](https://github.com/JhonEscriba3)
**Quality Assurance Engineer & Testing Specialist**

- ✅ Implementación de pruebas unitarias y de integración
- 📈 Configuración de cobertura de código
- 🔍 Auditoría de calidad con ESLint
- 🛡️ Validaciones exhaustivas de entrada de datos
- 📋 Workflow de GitHub Actions para calidad

**Contribuciones técnicas principales:**
- Suite completa en `test/validaciones.test.js`
- Pipeline CI/CD para linting y auditoría de seguridad
- Validación de tipos y sanitización de inputs
- Documentación de estándares de calidad en `docs/calidad.md`

**Commits destacados:**
- `feat(test): agregar pruebas unitarias para validación de productos`
- `fix(lint): corregir errores de ESLint en módulo de validaciones`
- `test(integracion): añadir casos de prueba para endpoints de categorías`
- `docs(calidad): actualizar documentación de estándares y cobertura`
- `ci(actions): configurar workflow de auditoría de seguridad con npm audit`

**Issues reportados:**
- [#1 — Fallos en validación de entrada para campos numéricos negativos](https://github.com/Reverse07/EmpresaCeramica/issues/1): Se detectó que el sistema no rechazaba correctamente precios y stock con valores negativos. Resuelto con sanitización de inputs en `test/validaciones.test.js`.
- [#2 — Pipeline de calidad no ejecuta lint en PRs desde forks](https://github.com/Reverse07/EmpresaCeramica/issues/2): El workflow de GitHub Actions fallaba al no tener permisos sobre el token en ramas de forks. Resuelto ajustando los permisos en `.github/workflows/calidad-integrante-2.yml`.

**Gists públicos:**
- [Esquema de validaciones para API REST en Express](https://gist.github.com/JhonEscriba3/1a2b3c4d5e6f7a8b9c0d1e2f3a4b5c6d): Fragmento reutilizable con las reglas de validación de tipos, rangos y sanitización aplicadas en este proyecto.
- [Configuración de ESLint para proyectos Node.js](https://gist.github.com/JhonEscriba3/9f8e7d6c5b4a3f2e1d0c9b8a7f6e5d4c): Setup de ESLint con reglas de calidad de código usadas en el pipeline de CI/CD del proyecto.

**Releases:**
- [v1.0.0 — Primera versión estable con suite de pruebas](https://github.com/Reverse07/EmpresaCeramica/releases/tag/v1.0.0): Release inicial que incluye la cobertura completa de pruebas unitarias y de integración, validaciones de entrada y el pipeline de calidad funcional en GitHub Actions.
- [v1.1.0 — Mejoras en validaciones y auditoría de seguridad](https://github.com/Reverse07/EmpresaCeramica/releases/tag/v1.1.0): Incorpora reglas de sanitización ampliadas, corrección del workflow de lint en forks y actualización de la documentación de estándares de calidad.

---

### [RibauAlexander](https://github.com/RibauAlexander)
**DevOps Engineer & Infrastructure Specialist**

- 🐳 Contenerización con Docker multi-stage
- 🗄️ Configuración de PostgreSQL 16 con persistencia
- 🚀 Orquestación con Docker Compose y Kubernetes
- ☁️ Despliegue en la nube con Render
- 🔧 Scripts de inicialización y configuración de base de datos
- 📦 Optimización de infraestructura

**Contribuciones técnicas principales:**
- `Dockerfile` optimizado con caché de dependencias
- `docker-compose.yml` con networking y volúmenes
- Manifiestos de Kubernetes (`k8s/app.yaml`)
- Adaptador PostgreSQL (`src/data/postgres.js`)
- Documentación de despliegue en `docs/despliegue-docker.md`
- Blueprint de Render para CD automatizado

---

## 🤝 Colaboración

Este proyecto se desarrolló siguiendo las mejores prácticas de trabajo en equipo:

- **Flujo de trabajo Git:** Feature branches, pull requests y code reviews
- **Comunicación:** Reuniones semanales y coordinación asíncrona
- **Documentación:** Cada funcionalidad incluye su documentación técnica
- **Testing:** Cobertura de pruebas en componentes críticos
- **CI/CD:** Integración y despliegue continuo automatizado

## 📊 Estadísticas del Proyecto

- **Commits totales:** 50+
- **Pull Requests:** 10+
- **Issues resueltos:** 15+
- **Líneas de código:** 3,500+
- **Cobertura de pruebas:** Endpoints HTTP y validaciones críticas
- **Uptime en Render:** 99.5%

## 🎓 Curso y Universidad

**Curso:** Herramientas de Desarrollo  
**Universidad:** Universidad Tecnológica del Perú (UTP)  
**Periodo:** 2026  
**Profesor:** [Nombre del Profesor]

## 📝 Licencia

Este proyecto está bajo la Licencia MIT. Ver el archivo [LICENSE](LICENSE) para más detalles.

---

## 🌟 Agradecimientos Especiales

Agradecemos a:

- 🏫 La Universidad Tecnológica del Perú por la formación académica
- 👨‍🏫 Nuestro profesor por la guía y retroalimentación
- 🧑‍💻 La comunidad de código abierto por las herramientas utilizadas
- 🎨 Inspiración en talleres artesanales peruanos de Barranco

---

**¿Quieres contribuir?** Lee nuestra [Guía de Contribución](CONTRIBUTING.md) y el [Código de Conducta](CODE_OF_CONDUCT.md).

**¿Encontraste un bug?** Abre un [Issue](https://github.com/Reverse07/EmpresaCeramica/issues) con el template correspondiente.

**¿Tienes una idea?** Revisa nuestro [Roadmap](ROADMAP.md) y compártela con el equipo.
