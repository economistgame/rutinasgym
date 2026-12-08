# Entrenos

App nativa (Expo / React Native + TypeScript) para registrar entrenos de gimnasio, con apps de reloj.

## Contenido
| Carpeta | Qué es |
|---|---|
| `App.tsx`, `src/` | App del móvil (iOS y Android): rutinas, series, descanso, historial, progreso |
| `targets/watch/` | App del **Apple Watch** (SwiftUI), se añade al proyecto iOS con `@bacons/apple-targets` |
| `src/watch/` | Puente móvil ⇄ reloj (`bridge.ts` contrato, `appleWatch.ts` WatchConnectivity) |
| `watch-amazfit/` | Mini-app **Zepp OS 1.0** (Amazfit GTR 3, GTR 3 Pro, T-Rex 2, GTS 3) |
| `.github/workflows/` | Compilación en GitHub: iOS (.ipa sin firmar), Android (.apk), Amazfit |

## Probar en el móvil (sin reloj)
    npm install
    npx expo start      # Expo Go; el puente del Apple Watch no funciona en Expo Go

## Compilar en GitHub (Actions)
- **iOS** → artefacto `Entrenos-ipa`. Instálalo con Sideloadly (Apple ID gratuito; caduca a los 7 días).
- **Android** → artefacto `Entrenos-apk` (instalable directamente).
- **Amazfit** → artefacto `Entrenos-amazfit` (se instala con la herramienta de Zepp / modo desarrollador).

## Apple Watch
Recibe el entreno del iPhone (WatchConnectivity), marca series y muestra el descanso con cuenta atrás y háptico.
Limitaciones de esta versión: sin medición de pulso ni sesión HealthKit (requiere cuenta de pago), y sin una
sesión de entrenamiento el sistema puede suspender la app con la muñeca bajada.

## Amazfit (Zepp OS 1.0)
Mini-app **independiente**: las rutinas se editan en `watch-amazfit/utils/routines.js` y el historial se guarda en el
reloj. No sincroniza con el móvil todavía. Es la API 1.0: no funciona en relojes con Zepp OS 2+ (necesitarían otra capa).
El `appId` (20431) es provisional; para publicar hay que registrarlo en el portal de desarrolladores de Zepp.

## LPM medio
Se guarda por entreno. Se calcula solo si el reloj envía eventos `heart-rate` al puente (`src/watch/bridge.ts`);
las apps de reloj actuales **todavía no los envían** (Apple Watch necesitaría HealthKit, que requiere cuenta de pago),
así que de momento se puede introducir a mano en el detalle del entreno.

## Catálogo de ejercicios
`src/data/catalog.json` contiene 880 ejercicios de [free-exercise-db](https://github.com/yuhonas/free-exercise-db)
(licencia Unlicense, dominio público). Los nombres están en inglés; músculo y material se han traducido al español.
Además hay 12 ejercicios propios en español (`src/exercises.ts`) y los que crees tú desde el buscador.

## Estado de verificación
- Comprobado en este entorno: `tsc`, `expo export` (Android), `expo prebuild` de iOS y Android (incluido el target del reloj).
- **No probado**: ejecución en dispositivos, compilación Xcode del target watchOS, `zeus build` de Amazfit,
  instalación con Sideloadly de la app del reloj embebida.

## Funciones tipo Hevy

- Tipos de serie (calentamiento, drop set, al fallo) y RPE opcional (se desactiva en Ajustes).
- Notas y descanso propio por ejercicio.
- Ficha de ejercicio: récords (peso máximo, 1RM estimado, mejor volumen), gráfica e historial.
- Récords personales 🏆 detectados al marcar series (el calentamiento no cuenta; la primera vez solo fija la base).
- Músculos trabajados (7 días / 30 días / todo).
- Carpetas de rutinas, duplicar rutinas y repetir entrenos del historial.
