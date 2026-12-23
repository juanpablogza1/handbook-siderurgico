# Siderúrgica

Manual de bolsillo de la industria del acero. Aplicación web instalable (PWA) que funciona sin conexión: en el teléfono, sin zoom y siempre en vertical; en la computadora, con barra lateral y vistas en columnas.

Versión actual: **3.4.1** (diseño «Brasa»: mezcla de la 2.0 y de Colada; tema oscuro por defecto, naranja como color de acción, Archivo condensado en títulos, IBM Plex Sans en el texto, líneas finas e íconos angulares). Las versiones anteriores siguen disponibles tal cual: **3.0.1** (Colada) en [`/v3/`](https://juanpablogza1.github.io/handbook-siderurgico/v3/) y en la rama `respaldo-v3`; **2.0.1** en [`/v2/`](https://juanpablogza1.github.io/handbook-siderurgico/v2/) y en la rama `respaldo-v2`; **1.20.1** en [`/v1/`](https://juanpablogza1.github.io/handbook-siderurgico/v1/) y en la rama `respaldo-v1`.

## Contenido

| Sección | Qué incluye |
|---|---|
| **Inicio** | Precios del día, lo último que abriste, guardados, accesos y un proceso animado del día. |
| **Procesos** | 21 procesos animados, de la mina al producto terminado, con entradas, salidas, pasos, parámetros, reacciones, puntos clave y quién fabrica el equipo. Ruta del acero interactiva (elige producto y ruta) y gráfica de temperaturas. |
| **Aceros** | 63 grados con composición, propiedades, usos, índices metalúrgicos (carbono equivalente, Pcm, templabilidad, Ms, Ac1/Ac3, PREN), alertas y grados parecidos. 68 normas con grados, resistencias, usos y equivalencias. Diagrama hierro-carbono interactivo, 20 elementos, tratamientos térmicos, microestructuras, propiedades, familias, designaciones y organismos. |
| **Industria** | Precios (rollo caliente, chatarra, mineral, margen, metales, gas y tipo de cambio, en dólares o pesos), fichas de 37 empresas y grupos (plantas, clientes, historia, dirección, accionistas), directorio de 361 plantas y minas con su ficha, ranking mundial 2025 y panorama del mercado. |
| **Mapa** | Acerías y minas de hierro del mundo con carreteras y vías de ferrocarril, estado de operación, filtros, buscador por planta, empresa, ciudad o país, y ficha de cada planta. |

En cualquier pantalla: buscador (tecla `/` en la computadora), estrella para guardar, botón Atrás que regresa a donde estabas, tema claro u oscuro y letra más grande.

## Instalar en el celular

1. GitHub Pages publica la rama `main`: **Settings → Pages → Deploy from a branch → `main` / `(root)`**.
2. Abre `https://juanpablogza1.github.io/handbook-siderurgico/` en el teléfono.
3. Android (Chrome): menú → **Instalar app**. iPhone (Safari): **Compartir → Agregar a inicio**.

Después de la primera carga funciona sin internet. En **Ajustes → Buscar actualización** se comprueba si hay una versión nueva.

## Estructura

```
index.html              Carcasa de la app
manifest.webmanifest    Datos de instalación
sw.js                   Service worker (caché sin conexión; no toca /v1/, /v2/ ni /v3/)
css/estilo.css          Sistema de diseño y estilos
fonts/archivo.woff2     Letra Archivo (SIL Open Font License, ver OFL-Archivo.txt)
js/app.js               Núcleo: navegación, buscador, guardados, ajustes, instalación
js/v-inicio.js          Inicio, buscador, guardados, historial, ajustes y glosario
js/v-procesos.js        Procesos, ruta del acero, temperaturas y fabricantes
js/v-aceros.js          Grados, normas, elementos, diagrama Fe-C y metalurgia
js/v-industria.js       Industria, empresas, ranking y panorama
js/herramientas.js      Comparador de grados, calculadora, energía y CO₂ por ruta, y repaso
js/precios.js           Precios: datos en línea, gráfica y lecturas
js/plantas.js           Índice de plantas, estado de operación, directorio y fichas
js/mapa.js              Mapa mundial
js/metal.js             Clasificación, índices, alertas y grados parecidos
js/anim-lib.js          Piezas SVG animadas reutilizables
js/anim-1..3.js         Una animación por proceso
js/data-*.js            Contenido
js/mapa-*.js            Base cartográfica (Natural Earth)
data/precios.json       Precios; GitHub Actions lo actualiza cada día hábil (tools/precios.py)
v1/ v2/ v3/             Respaldos de las versiones 1.20.1, 2.0.1 y 3.0.1, cada uno con su propio service worker
icons/                  Iconos
```

Sin dependencias ni paso de compilación: HTML, CSS y JavaScript planos.

## Actualizar contenido

- Edita el archivo `js/data-*.js` que corresponda.
- Sube el valor de `VERSION` en `sw.js` y el `?v=` de `index.html` para que los teléfonos descarguen la versión nueva, y agrega la versión al historial en `js/v-inicio.js`.

Probar en local:

```
python3 -m http.server 8000
```

## Alcance y fuentes

- Los valores de proceso son rangos típicos de la industria.
- Los valores de normas son mínimos representativos; para comprar, diseñar o certificar rige la edición vigente del documento oficial.
- Los índices de cada grado usan correlaciones empíricas publicadas (IIW, Ito-Bessyo, Andrews, ASTM A255). Orientan; no sustituyen un ensayo.
- Datos de empresas a noviembre de 2026. Producción de acero crudo 2025: World Steel Association. México: CANACERO. Accionistas de Ternium: reporte 6-K a la SEC al 30 de junio de 2026.
