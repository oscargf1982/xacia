# A lenda da Xacia do Cabe

Videojuego 3D de aventura en Monforte de Lemos. Una xacia sale de la poza de la Ponte Vella y recorre la villa balanceándose con cuerdas de agua, trepando, planeando y nadando para reunir los tres anacos de su cuncha. Historia en siete capítulos: «A Cuncha do Pacto».

El juego está en gallego y en castellano: se cambia en el menú, también en pausa, y recuerda el último idioma. Para enlazar directamente una versión, añade `?lang=es` o `?lang=gl` a la dirección. Funciona en ordenador y en móvil, y se puede instalar como aplicación.

## Probarlo

No hay que compilar nada. Desde la carpeta del juego:

```
python3 -m http.server 8000
```

y abrir `http://localhost:8000/`. Abrir `index.html` con doble clic no sirve: el modelo de la Xacia no carga sin servidor.

| | Ordenador | Móvil |
|---|---|---|
| Moverse | WASD o flechas | palanca izquierda |
| Correr | Mayús | siempre |
| Saltar, cuerda, planear | Espacio | botón AUGA |
| Mapa · viaje rápido | M · Y | botón ⌖ |
| Cámara · pausa | C · Esc | botones superiores |

## Instalarlo en Android

Abre la web del juego en Chrome y toca «Instalar en el móvil» en el menú. Si Chrome no ofrece la instalación en ese momento, el botón explica cómo hacerla desde el menú ⋮. Después se abre desde su icono, a pantalla completa y en horizontal, y funciona sin conexión.

Lo que lo hace posible: `manifest.json` y `manifest.es.json` (nombre, iconos, capturas), `sw.js` (copia sin conexión) y `js/app.js` (botón). Al publicar cambios, sube también el número de `CACHE` en `sw.js`.

## Dónde cambiar cada cosa

- **Personajes** (nombre, ropa, colores, retrato): la tabla `ELENCO`, al principio de `js/personaxes.js`. Cambiar `nome` lo cambia también en los objetivos y en el cuadro de diálogo; los nombres escritos dentro de una frase se cambian en `js/xaciahistoria.js`.
- **Capítulos y diálogos**: `js/xaciahistoria.js`.
- **Textos en castellano**: `js/idioma.js`. Cada línea empareja la frase gallega con su traducción. Si cambias una frase en gallego, cambia también ahí la clave; si falta, el juego muestra el texto en gallego.
- **Nombres de los negocios**: `js/comercios.js`. Son inventados. Los rótulos pintados, las calles y las plazas salen en gallego en los dos idiomas.
- **Título**: `index.html` (etiqueta `title`, `apple-mobile-web-app-title` y los dos `wordmark`) y `manifest.json` (en castellano, `js/idioma.js` y `manifest.es.json`).
- **Icono**: `img/app/icona.svg` y sus copias en PNG.
- **Movimiento de la Xacia**: `js/xacia.js`. **Modelo y animaciones**: `js/xaciamodel.js`.
- **Destinos del viaje rápido**: `js/viaxe.js`.

Al publicar cambios, sube el número `?v=` de los scripts en `index.html`.

## Guardado

La partida, la calidad y el idioma se guardan en el navegador con claves propias (`xaciacabe_v1`, `xaciacabe_q` y `xaciacabe_lang`), separadas de las de GTA Lemos. Si los dos juegos se publican en el mismo dominio de GitHub Pages, GTA Lemos puede borrar la copia sin conexión de este juego al actualizarse. La partida no se pierde y la copia se vuelve a crear al jugar con conexión.

## Créditos del mapa

- © colaboradores de OpenStreetMap (ODbL).
- Edificios: Dirección General del Catastro, servicio INSPIRE (CC BY 4.0).
- Relieve y alturas: Instituto Geográfico Nacional (CC BY 4.0).

Los datos están transformados para el juego. **El mapa no es información catastral oficial.** Los archivos originales del Catastro y del IGN no se incluyen ni deben subirse a este repositorio.

Motor 3D: three.js r128 (licencia MIT). Los personajes son inventados; cualquier parecido con personas reales es casual.
