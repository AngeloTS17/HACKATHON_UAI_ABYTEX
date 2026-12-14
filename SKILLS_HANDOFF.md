# Skills y guía de continuidad — AbyteX Trace

Documento portable para entregar el contexto de diseño y desarrollo a otro agente.
No contiene credenciales ni datos de usuarios. Es una guía de uso, no una copia de las skills: el agente debe disponer de sus respectivos `SKILL.md` y leerlos antes de aplicarlos.

## 1. Instrucción para el agente receptor

> Continúa el desarrollo de AbyteX Trace sobre el código existente. Lee primero `AGENTS.md`, `PROJECT.md`, `ARCHITECTURE.md` y `ROADMAP.md` cuando estén disponibles. Aplica las skills pertinentes descritas aquí para crear interfaces profesionales, limpias, accesibles y con identidad propia. Respeta las decisiones humanas más recientes y los tokens reales del proyecto. Revisa lo existente antes de modificarlo. Conserva la lógica de negocio y autenticación salvo autorización expresa. Entrega cambios concretos y comprueba su resultado visual sin prolongar el trabajo con procesos innecesarios.

## 2. Skills utilizadas en el trabajo de interfaz

| Skill                   | Para qué la usamos                                                                                       |
| ----------------------- | -------------------------------------------------------------------------------------------------------- |
| `frontend-design`       | Dirección visual, composición y diferenciación frente a plantillas genéricas.                            |
| `ui-ux-pro-max`         | Consulta de patrones UX, paletas, tipografía, accesibilidad y recomendaciones según el tipo de producto. |
| `impeccable`            | Brief de la superficie, criterio de acabado, revisión visual y documentación del sistema de diseño.      |
| `better-layout`         | Distribución, alineación, espaciado y adaptación a distintos tamaños de ventana.                         |
| `better-typography`     | Jerarquía, tamaños, pesos, interlineado y legibilidad.                                                   |
| `better-colors`         | Roles de color, contraste y consistencia de la paleta.                                                   |
| `better-motion`         | Animaciones útiles, entradas escalonadas, microinteracciones y movimiento reducido.                      |
| `better-accessibility`  | Navegación por teclado, foco visible, formularios accesibles y preferencias del usuario.                 |
| `web-design-guidelines` | Referencia para revisar buenas prácticas de interfaz web.                                                |

También está disponible `better-ui`, para el pulido de componentes, iconos y superficies. Aplicar las skills según la tarea; no ejecutar todas por rutina.

## 3. Colecciones solicitadas y disponibles para futuras tareas

Estas capacidades no implican que sus técnicas estén implementadas en el login:

| Skill o colección                                                                                 | Cuándo corresponde                                                                                                                                        |
| ------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `gsap-framer-scroll-animation`                                                                    | Recorridos narrativos y animaciones vinculadas al scroll. El login de escritorio no usa scroll.                                                           |
| `threejs-*`                                                                                       | Escenas 3D, shaders, iluminación, interacción, carga de recursos y rendimiento, cuando la superficie lo justifique. El login actual usa SVG, no Three.js. |
| UX: `ux-heuristics-review`, `ux-research-methods`, `journey-mapping`, `cognitive-load-conversion` | Investigación, revisión de recorridos, carga cognitiva y evaluación de usabilidad.                                                                        |
| `better-interface`, `better-writing`, `general-design-review`                                     | Revisión de interacción, textos y consistencia de producto.                                                                                               |

### Seguridad disponible

En el entorno también figuran estas skills especializadas:

- `testing-for-broken-access-control`
- `conducting-api-security-testing`
- `performing-security-headers-audit`
- `performing-web-application-vulnerability-triage`
- `performing-cryptographic-audit-of-application`
- `analyzing-sbom-for-supply-chain-vulnerabilities`

Usarlas cuando el alcance lo requiera. No presentar su disponibilidad como evidencia de una auditoría realizada: el rediseño del login no constituyó una auditoría integral de seguridad.

## 4. Fuentes de las colecciones

- Frontend Design: <https://github.com/anthropics/skills>
- UI/UX Pro Max: <https://github.com/nextlevelbuilder/ui-ux-pro-max-skill>
- Web Design Guidelines: <https://github.com/vercel-labs/agent-skills/tree/main/skills/web-design-guidelines>
- Interfaces, tipografía, colores y movimiento: <https://github.com/jakubkrehel/skills>
- Awesome UX Skills: <https://github.com/tommyjepsen/awesome-ux-skills>
- Three.js: <https://github.com/CloudAI-X/threejs-skills>
- Scroll animations: <https://github.com/github/awesome-copilot>
- Impeccable: se incorporó mediante el paquete `impeccable` y su instalador para Codex.

Las instalaciones locales de esta sesión se encuentran principalmente en `~/.agents/skills/` y `~/.codex/skills/`. Esas rutas pueden cambiar en el equipo del agente receptor. Comprobar su catálogo real y no asumir que este documento instala o activa automáticamente ninguna skill.

## 5. Identidad visual vigente

Las preferencias más recientes sustituyen la propuesta anterior de fondo oscuro, violeta y menta.

| Rol               | Valor actual    |
| ----------------- | --------------- |
| Principal         | `#074559`       |
| Principal hover   | `#053647`       |
| Textos            | `#475569`       |
| Acento secundario | `#0D7490`       |
| Fondo principal   | `#FFFFFF`       |
| Fondo suave       | `#F4F8FA`       |
| Bordes            | `#CFDAE1`       |
| Error             | `#B42335`       |
| Tipografía        | Instrument Sans |

La fuente de verdad de estos valores es `resources/css/auth-login.css`; revisar también los tokens globales de `resources/css/app.css` antes de extender la identidad al dashboard.

### Login aprobado como base de continuidad

- Texto principal: **Cada cambio. Cada avance. Una sola historia.**
- Texto secundario: **Conectamos requerimientos, código y entregas en tiempo real.**
- Escritorio: panel izquierdo al 65% y formulario al 35%, con el contenido dentro del alto de la ventana y sin scroll vertical.
- Móvil: adaptación propia con scroll natural para mantener accesible todo el formulario.
- `trace-visual`: sin borde exterior, fondo transparente, centrado, con márgenes laterales y ancho máximo de `58rem` en escritorio.
- SVG con `preserveAspectRatio="xMidYMid meet"`; evitar estirar los nodos o el texto.
- Red conceptual: requerimiento, repositorios frontend/backend, pull requests, evidencias, despliegue y reporte Excel.
- La red es una representación conceptual: sus partículas no prueban una conexión real con GitHub o eventos en vivo.
- El botón de llave de acceso y su separador se retiraron del login por solicitud expresa. No reintroducirlos automáticamente.
- Mantener validaciones, errores, recuperación de contraseña, estado de carga y controles accesibles.

## 6. Movimiento y tecnología real

- React + TypeScript + Inertia, Laravel, Tailwind CSS y MySQL.
- Animación: paquete **Motion**, importado desde `motion/react`.
- Conexiones y nodos: SVG.
- Iconos: `lucide-react`.
- Motion es una dependencia de ejecución, no una skill.
- Respetar `prefers-reduced-motion`: suprimir partículas y movimientos innecesarios para quienes lo solicitan.
- Preferir transiciones breves y específicas; evitar `transition: all` y efectos que dificulten completar el formulario.
- No incorporar GSAP, Three.js u otras dependencias solamente porque sus skills estén disponibles.

## 7. Archivos principales

| Archivo                                      | Responsabilidad                                          |
| -------------------------------------------- | -------------------------------------------------------- |
| `resources/js/layouts/auth-login-layout.tsx` | Marca, composición y red SVG animada.                    |
| `resources/js/pages/auth/login.tsx`          | Formulario y estados de autenticación.                   |
| `resources/css/auth-login.css`               | Tokens y estilos del login.                              |
| `resources/css/app.css`                      | Estilos globales e importación del CSS de autenticación. |
| `resources/js/app.tsx`                       | Selección del layout del login.                          |
| `resources/js/components/password-input.tsx` | Campo de contraseña y control de visibilidad.            |
| `package.json` y `package-lock.json`         | Dependencias y versiones.                                |

## 8. Forma de trabajar

1. Revisar instrucciones del proyecto, estado Git y diferencias locales antes de editar.
2. Identificar qué parte de la interfaz cambia y conservar los comportamientos existentes.
3. Leer las skills pertinentes y aplicar el cambio solicitado sin reabrir decisiones ya confirmadas.
4. Revisar escritorio y móvil en el navegador; comprobar que el SVG conserve sus proporciones y que ningún control quede cortado.
5. Ejecutar los controles adecuados: `npm run build`, `npm run types:check` y el formateador configurado. Para publicar, revisar además las comprobaciones de CI.
6. En las tareas de backend, aplicar validación y autorización del servidor según los contratos del proyecto.
7. No subir `.env`, credenciales, bases de datos, logs, sesiones, capturas con datos privados ni cachés. `.env.example` solamente puede contener placeholders.
8. No ejecutar resets destructivos ni modificar datos para resolver un problema visual. No afirmar que una prueba pasó sin ejecutarla.
9. Comunicar el resultado con brevedad y mencionar cualquier limitación real.

## 9. Precaución al continuar en esta máquina

La carpeta original se recibió sin `.git`. Durante esta sesión se utilizó `.publish-checkout/` como clon de integración con GitHub y se sincronizaron sus archivos versionados hacia la carpeta de trabajo. No asumir que ejecutar `git pull` en la raíz original funciona.

Las copias locales anteriores se guardaron en `.sync-backups/`. No publicarlas. Comprobar el checkout activo y las diferencias antes de sincronizar o publicar, y preservar los avances de otros integrantes.
