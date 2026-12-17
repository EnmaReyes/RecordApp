# Plan de mejoras del frontend — Auditoría, seguridad y actualización

> Documento vivo. Cada fase es autocontenida y puede ejecutarse en un contexto/sesión distinta.
> Antes de empezar una fase: leer esta sección, ejecutar el checklist de entrada y respetar los archivos asignados.

## 0. Contexto y reglas

- **Alcance:** solo `frontend/`. No tocar `backend/` ni contratos de API.
- **Idioma:** código, comentarios y UI en español.
- **Sin suite de tests todavía.** La validación mínima por fase es `npm run lint` y `npm run build` desde `frontend/`.
- **Rama sugerida:** `frontend` (o ramas `frontend/fase-N` si se quiere PR por fase).
- **Regla de oro por fase:** un solo objetivo por PR, sin mezclar actualizaciones mayores con refactors.
- **Compatibilidad:** no cambiar comportamiento visible salvo que la fase lo indique explícitamente.

## 1. Diagnóstico actual (resumen)

Fortalezas:
- Lint en 0 errores / 0 warnings.
- Build de producción OK (~472 kB JS, gzip ~154 kB).
- Provider de contexto memoizado (`useCallback` + `useMemo`) y hook `useCurrencies` separado.
- Fallback de rutas `*` y redirección por inactividad implementados.

Hallazgos abiertos (ordenados por prioridad):

| Prioridad | Hallazgo | Evidencia |
|-----------|----------|-----------|
| Alta | Dependencias con vulnerabilidades conocidas | `npm audit`: 25 (2 críticas, 15 altas). Directas: `axios` 1.13.1 (high), `react-router-dom` 7.12.0 (high), `vite` 7.1.7 (critical en transitivas), `postcss` 8.5.6 (high). |
| Alta | `scrollTo` en `location.state` nunca se consume | `Header.jsx` y `MobileNavbar.jsx` navegan a `/` con `state: { scrollTo: id }`, pero `Home`/`Layout` no leen `location.state`. Navegar desde `/calculator` a una sección no hace scroll. |
| Alta | Sin manejo de sesión expirada / 401 | `CurrencyProvider` usa el token de `localStorage` sin detectar 401 ni limpiar auth; un JWT vencido (1h) deja la UI en estado inconsistente. |
| Media | Sin Error Boundary | Cualquier excepción de render deja pantalla en blanco. |
| Media | Sin code-splitting | La calculadora y librerías asociadas viajan en el bundle inicial. |
| Media | `index.html` y PWA con rutas/atributos incorrectos | `href="public/RecordLogo.jpg"`, `href="public/manifest.json"` (Vite sirve desde raíz); `manifest.json` usa `"type": "image/jpg"` (inválido, debería ser `image/jpeg`) y sizes ficticios. |
| Media | CSS global importado desde componentes | `Header.jsx` importa `App.css` y `CurrencyTable.jsx` importa `index.css`; deben importarse una vez en `main.jsx`. |
| Media | Mapa de monedas duplicado | `fiatFlags`/`fiatNames`/`fiatOrder` repetidos en `Filter`, `CurrencyTable`, `CurrencySelector`, `ExchangeBox`, `ExchangeCards`, `CurrencyProvider`. |
| Baja | Código muerto y props sobrantes | `PrivateRoute` exportado sin uso (solo `RoleGuard`), `DayAndTime.jsx`/`formatUpdateTime` sin uso, `useThousandsInput` sin uso, prop `sellPrice` aún pasada a `ExchangeCard` sin consumirse. |
| Baja | `console.log` en producción | `GoogleLoginButton.jsx` imprime la respuesta del login. |
| Baja | Navegación relativa | `Header.jsx`: `navigate("calculator")` puede resolver mal desde rutas anidadas; usar `/calculator`. |
| Baja | Accesibilidad | Botones de icono sin `aria-label`, `nav` sin `aria-current`, `label` faltantes en inputs/range, `alt` revisables. |
| Baja | Scroll listener no optimizado | `Filter.jsx` escucha `scroll` sin `passive` ni throttle/rAF. |
| Baja | Deuda de versiones mayores | `tailwindcss` 3.4 → 4.3, `eslint` 9 → 10, plugins de hooks/refresh atrasados, `vite` 7 → 8, `react` 19.1 → 19.3. |
| Baja | Sin CI ni `--max-warnings=0` | Los warnings de lint no rompen el pipeline. |

---

## Fase 0 — Línea base y red de seguridad

**Objetivo:** poder detectar regresiones antes de tocar código funcional.

**Tareas:**
1. Crear rama de trabajo (`frontend/fase-0-ci`).
2. Añadir script en `frontend/package.json`:
   - `"lint:strict": "eslint . --max-warnings=0"`
3. Añadir workflow de CI (`.github/workflows/frontend.yml`) con Node 22: `npm ci`, `npm run lint:strict`, `npm run build` en `frontend/`.
4. (Opcional) Añadir `.editorconfig` y `engines` en `package.json` (`node >=22`).

**Archivos:** `frontend/package.json`, `.github/workflows/frontend.yml`.

**Criterios de aceptación:**
- [ ] CI corre en push/PR y falla si hay warnings o rompe el build.
- [ ] `npm run lint:strict` y `npm run build` pasan en local.

**Riesgo:** bajo. **Rollback:** revertir workflow/script.

---

## Fase 1 — Seguridad de dependencias

**Objetivo:** eliminar vulnerabilidades conocidas dentro de rangos compatibles y sacar dependencias muertas.

**Tareas:**
1. Actualizar directas con parches de seguridad:
   - `axios` → `^1.13.x` más reciente seguro (disponible 1.22.0; subir a `^1.22.0`).
   - `react-router-dom` → última 7.x (7.18.x) manteniendo API actual.
   - `vite` → última 7.x parcheada o preparar salto a 8 en Fase 6 (según compatibilidad con `@vitejs/plugin-react`).
   - `postcss` → última 8.x.
2. Tras actualizar, ejecutar `npm audit --omit=dev` y `npm audit` y documentar lo que quede (solo dev/transitivas sin parche).
3. Revisar dependencias declaradas sin uso en `src/`: `framer-motion` y `gapi-script` **no se importan** → eliminar. Confirmar `@headlessui/react` y `@heroicons/react` (sí se usan en `CurrencySelector.jsx`) → mantener.
4. Regenerar `package-lock.json` con `npm install` y no editar a mano.
5. No ejecutar `npm audit fix --force` (rompe majors).

**Archivos:** `frontend/package.json`, `frontend/package-lock.json`.

**Verificación:** `npm run lint:strict`, `npm run build`, `npm audit --omit=dev`.

**Criterios de aceptación:**
- [ ] 0 vulnerabilidades en dependencias de producción directas (`axios`, `react-router-dom`).
- [ ] `framer-motion` y `gapi-script` eliminados.
- [ ] Build y lint OK.

**Riesgo:** medio (lockfile). **Rollback:** restaurar `package.json`/`package-lock.json`.

---

## Fase 2 — Correcciones de bajo riesgo y correctitud

**Objetivo:** arreglar bugs concretos y limpieza visible sin cambiar arquitectura.

**Tareas:**
1. **Scroll entre rutas:** consumir `location.state?.scrollTo` en `Home` (o `Layout`) con un `useEffect` que haga `scrollIntoView` tras montar y luego limpie el estado con `navigate(".", { replace: true, state: null })`. Aplicar en `src/App.jsx` o `src/Layout.jsx`.
2. **Navegación absoluta:** en `Header.jsx`, `navigate("/calculator")`.
3. **`index.html`:** cambiar a `/RecordLogo.jpg` y `/manifest.json`; añadir `theme-color` y `description`.
4. **`public/manifest.json`:** corregir `type` a `image/jpeg`, `sizes` reales o retirar el campo engañoso, añadir `background_color`/`theme_color`, `lang: "es"`.
5. **CSS global:** importar `./index.css` y `./App.css` solo en `main.jsx`; quitar imports desde `Header.jsx` y `CurrencyTable.jsx`.
6. **Logs:** eliminar `console.log` de `GoogleLoginButton.jsx`.
7. **Lint:** revisar que `App.css` no conserve restos de plantilla Vite (`.logo`, `#root`, etc.) y eliminar selectores muertos.

**Archivos:** `src/App.jsx` (o `Layout.jsx`), `src/components/Header.jsx`, `src/components/CurrencyTable.jsx`, `src/main.jsx`, `src/index.css`, `src/App.css`, `src/components/GoogleLogin/GoogleLoginButton.jsx`, `index.html`, `public/manifest.json`.

**Verificación:** lint + build; prueba manual: desde `/calculator` pulsar "Precios" y confirmar scroll; consola sin logs de login; DevTools → Application → Manifest sin errores.

**Criterios de aceptación:**
- [ ] `scrollTo` funciona desde otra ruta y no deja estado residual en el historial.
- [ ] Recursos PWA cargan sin 404.
- [ ] Sin `console.log` de depuración.
- [ ] `index.css`/`App.css` importados una sola vez.

**Riesgo:** bajo.

---

## Fase 3 — Constantes compartidas y limpieza de código muerto

**Objetivo:** una sola fuente de verdad para monedas y eliminar restos.

**Tareas:**
1. Crear `src/constants/fiats.js` con:
   - `FIAT_ORDER` (orden de presentación),
   - `FIAT_FLAGS` (código ISO de bandera),
   - `FIAT_NAMES` (nombre legible).
2. Reemplazar mapas locales en `Filter.jsx`, `CurrencyTable.jsx`, `CurrencySelector.jsx`, `ExchangeBox.jsx`, `ExchangeCards.jsx` y `CurrencyProvider.jsx` por imports de `constants/fiats.js`.
3. Eliminar código muerto:
   - `DayAndTime.jsx` si nadie importa `formatUpdateTime` (verificar con grep antes de borrar).
   - `useThousandsInput` en `utils/calcs.js` si sigue sin uso.
   - `PrivateRoute` sin uso (dejar `RoleGuard`; renombrar archivo solo si se actualizan imports — valorar no hacerlo para no tocar 4 imports).
4. Quitar prop `sellPrice` de `ExchangeBox → ExchangeCards`.
5. Mantener el orden lógico de monedas idéntico al actual (probar tabla y calculadora).

**Archivos:** `src/constants/fiats.js` (nuevo), componentes citados, `src/context/CurrencyProvider.jsx`, `src/utils/calcs.js`.

**Verificación:** lint + build + revisión visual de tabla, filtros, selector y calculadora.

**Criterios de aceptación:**
- [ ] Ningún mapa de monedas duplicado en `src/`.
- [ ] Sin archivos/funciones sin importadores.
- [ ] Orden de monedas en UI sin cambios.

**Riesgo:** bajo-medio (visual). **Rollback:** restaurar mapas locales.

---

## Fase 4 — Capa de red y resiliencia

**Objetivo:** centralizar HTTP, manejar 401 y evitar pantallas en blanco.

**Tareas:**
1. Crear `src/services/http.js` (instancia `axios.create`) con:
   - `timeout` razonable (p. ej. 15s),
   - interceptor de request que añada `Authorization: Bearer <jwt>` cuando exista token,
   - interceptor de response que en 401 limpie auth de `localStorage` y redirija a `/` (evitar bucles con flag).
2. Migrar en `CurrencyProvider.jsx` las llamadas `axios.get/post/patch` a la instancia compartida. No cambiar endpoints ni payloads.
3. Crear `src/components/common/ErrorBoundary.jsx` (clase) y envolver `<App />` en `main.jsx`; mostrar UI en español con botón "Recargar".
4. **Code-splitting:** cargar `ExchangeCalculator` con `React.lazy` + `Suspense` usando `CalculatorSkeleton` como fallback. Verificar que el chunk de calculadora se separa en `dist/`.
5. Validar `VITE_*` críticas al arranque (log claro si faltan; no romper si es solo dev).

**Archivos:** `src/services/http.js` (nuevo), `src/components/common/ErrorBoundary.jsx` (nuevo), `src/context/CurrencyProvider.jsx`, `src/main.jsx`, `src/App.jsx`.

**Verificación:** lint + build; revisar `dist/assets` con chunk separado; simular token vencido/401 y observar logout limpio; forzar error de render y ver fallback.

**Criterios de aceptación:**
- [ ] Un único punto de configuración HTTP.
- [ ] 401 limpia sesión y no deja la UI colgada.
- [ ] Error de render muestra ErrorBoundary, no pantalla blanca.
- [ ] Calculadora en chunk aparte; fallback con skeleton.

**Riesgo:** medio. **Rollback:** volver a `axios` directo y quitar boundary/lazy.

---

## Fase 5 — UX, rendimiento y accesibilidad

**Objetivo:** pulido de interacción y calidad percibida.

**Tareas:**
1. `Filter.jsx`: listener `scroll` con `{ passive: true }`, umbral con `requestAnimationFrame` o throttle, y limpieza correcta.
2. Respetar `prefers-reduced-motion` en scrolls suaves (`behavior: motionOK ? "smooth" : "auto"`).
3. Accesibilidad:
   - `aria-label` en botones de solo icono (nav móvil, copiar, WhatsApp, etc.).
   - `aria-current="page"` en el ítem activo de `MobileNavbar`.
   - `label`/`aria-label` en inputs de rango y cantidad.
   - Revisar `alt` de imágenes.
4. Revisar renderizado de listas y cálculos derivados no memoizados restantes; evitar `useMemo` sin necesidad.
5. Revisar `Loading`/`skeleton` en tabla y home si hay saltos visuales.

**Archivos:** `src/components/Filter.jsx`, `src/components/MobileNavbar.jsx`, `src/components/Calculator/*`, `src/components/ExchangeBox.jsx`, `src/components/CurrencyTable.jsx`.

**Verificación:** lint + build + navegación por teclado y auditoría Lighthouse básica en local.

**Criterios de aceptación:**
- [ ] Navegación por teclado operativa en nav y calculadora.
- [ ] Sin listeners sin `passive`/limpieza.
- [ ] Sin warnings de accesibilidad evidentes en consola/Axe.

**Riesgo:** bajo.

---

## Fase 6 — Actualizaciones mayores controladas

**Objetivo:** poner el stack al día sin mezclar con funcionalidad.

**Orden recomendado (una PR por salto):**
1. **Tailwind 3 → 4:** migrar `@tailwind` a `@import "tailwindcss"`, mover configuración a CSS (`@theme`) o adaptar `tailwind.config.js`, revisar clases removidas/deprecadas y `postcss.config.cjs`. Validar visualmente todas las pantallas.
2. **ESLint 9 → 10 + plugins** (`eslint-plugin-react-hooks` 7, `eslint-plugin-react-refresh` 0.5): revisar cambios de reglas y corregir nuevos avisos.
3. **Vite 7 → 8 + `@vitejs/plugin-react` 6:** revisar requisitos de Node (22+) y build.
4. **React 19.1 → 19.3** (y `@types/react`): cambio menor, validar StrictMode.
5. **Opcional:** `babel-plugin-react-compiler` (el README ya lo menciona) evaluando beneficio real y tamaño de bundle.

**Regla:** no iniciar el punto siguiente hasta que lint, build y smoke manual pasen.

**Criterios de aceptación:**
- [ ] Cada salto compila y lint limpio.
- [ ] Sin cambios visuales no intencionados (revisión de home, tabla, filtros, calculadora, modales).

**Riesgo:** alto (Tailwind 4 y Vite 8). **Rollback:** una PR por salto facilita revertir.

---

## Fase 7 — Calidad continua y tests

**Objetivo:** evitar regresiones futuras.

**Tareas:**
1. Añadir Vitest + `@testing-library/react` + `jsdom` (solo devDependencies).
2. Tests mínimos de alto valor:
   - `calcs.js`: `calcSpread`, `calculateGeneral`, `calculateCOPtoFiat`.
   - `exchangeRates`/utilidades puras restantes.
   - `useIdleRedirect`: dispara redirección tras el tiempo configurado y se reinicia con actividad.
   - `NotFound`: redirige con `replace`.
   - `normalizeCurrency` (exportar o mover a utilidad testeable).
3. Integrar `npm run test -- --run` en el workflow de CI de Fase 0.
4. Configurar Dependabot o Renovate para PRs semanales agrupadas (patch/minor).
5. (Opcional, evaluación separada) migración gradual a TypeScript; no emprenderla hasta cerrar Fases 0–6.

**Criterios de aceptación:**
- [ ] CI ejecuta lint + test + build.
- [ ] Tests deterministas (< 10s) sin red real (mock de axios).

---

## Orden de ejecución y dependencias

```
Fase 0 (CI/baseline)
  └─> Fase 1 (deps seguridad)
  └─> Fase 2 (correctitud)  ──┐
  └─> Fase 3 (constantes)    ──┼─> Fase 5 (UX/a11y)
  └─> Fase 4 (red/resiliencia)─┘
Fases 0–5 ─> Fase 6 (majors)
Fases 0–5 ─> Fase 7 (tests/CI continua; puede solaparse con 6)
```

- Fases 1, 2 y 3 pueden ir en paralelo (archivos casi disjuntos; conflicto potencial en `Header.jsx`/`App.jsx`, coordinar).
- Fase 4 toca `CurrencyProvider.jsx` y `App.jsx`: ejecutar después de 2 y 3 para evitar conflictos.
- Fase 6 siempre al final; Fase 7 puede arrancar tras Fase 4 (los tests protegen la Fase 6).

## Prompt reutilizable por fase

```
Contexto: repositorio RecordApp, rama frontend. Lee frontend/docs/PLAN_MEJORAS.md (secciones 0, 1 y la fase indicada).
Ejecuta únicamente la Fase N respetando alcance, archivos y criterios de aceptación.
No modifiques el backend ni endpoints. Código/comentarios/UI en español.
Validación obligatoria antes de terminar: cd frontend && npm run lint:strict && npm run build.
Reporta: archivos cambiados, decisiones tomadas, verificación y riesgos residuales.
```
