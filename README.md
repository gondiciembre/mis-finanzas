# Mis finanzas

App personal de gastos, cartera, RSU, notas estructuradas y monitor global. Las cotizaciones se traen en vivo de las APIs públicas de rendimientos.co (BYMA · data912) cada vez que se abre la app y cada minuto mientras está abierta. Los datos se guardan en Supabase y se sincronizan entre dispositivos.

Este repositorio no contiene datos personales: todo se guarda en tu proyecto de Supabase, protegido por login y Row Level Security.

## Puesta en marcha

1. Publicá esta carpeta en GitHub Pages (Settings → Pages → Deploy from a branch → `main` / root).
2. Abrí la URL de Pages y seguí la pantalla de configuración: crear proyecto en Supabase, ejecutar el SQL, desactivar *Confirm email* y pegar Project URL y clave anon.
3. Creá tu cuenta en la app e importá `mis-finanzas-datos.json`.
4. En Supabase → Authentication → Sign In / Providers, desactivá *Allow new users to sign up* para que nadie más pueda crear cuentas.
5. En el iPhone: abrí la URL en Safari → Compartir → Agregar a pantalla de inicio.

## Estructura del código

- `index.html`: el esqueleto de la página y `BUILD`, la versión publicada.
- `app.js` y `app.css`: toda la app. Se cargan como `app.js?v=BUILD` y quedan guardados en el teléfono hasta que cambia la versión.
- Al publicar un cambio, actualizá `BUILD` (fecha y hora, `AAAAMMDDhhmmss`) en `index.html` y en los dos `?v=`: así la app detecta la versión nueva y se recarga sola.
- `supabase/functions/`: `alertas` (avisos), `iol` (cotizaciones de IOL) `hist` (cierres diarios en US$ de las acciones de la cartera y las RSU, para las medias móviles de Análisis) `earnings` (calendario de resultados de EE.UU. de rendimientos.co, EPS real vs estimado de Nasdaq y reacción del precio de Yahoo, para Mercados → Earnings; y pre/after-market de los CEDEAR para Cartera), `reloj` (tres renglones de texto para el Atajo del Apple Watch; se publica sin verificación JWT porque valida su propia clave) y `byma-fichas` (fichas técnicas y calificaciones de ONs, todos los días hábiles a las 7:43).
