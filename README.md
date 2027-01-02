# A lenda da Xacia do Cabe

Videojuego 3D de aventura en Monforte de Lemos. Una xacia sale de la poza de la Ponte Vella y recorre la villa cabalgando olas que ella misma llama, trepando, planeando y nadando para reunir los tres anacos de su cuncha. Historia en siete capítulos y un epílogo: «A Cuncha do Pacto».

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
| Saltar | Espacio | botón AUGA |
| Saltar una escena | mantener Espacio, Intro, Esc o el ratón | mantener pulsada la pantalla |
| Ola: en el aire, pulsar y mantener; soltar para salir lanzada | Espacio | botón AUGA |
| Planear | mantener Espacio al caer | mantener AUGA al caer |
| Golpe de cola: impulso hacia arriba y hacia donde vayas | E | botón COLA |
| Picado: en el aire, mantener; soltar para remontar (mientras brilla, sube más) | E | botón COLA |
| Bucear · subir | E mantenida · Espacio | COLA mantenida · AUGA |
| Girar la cámara | ratón | arrastrar el dedo |
| Distancia de la cámara | C o rueda | botón de cámara |
| Mapa · viaje rápido | M · Y | botón ⌖ |
| Descubrimientos | B o desde la pausa | desde la pausa |
| Modo foto | V o desde la pausa | desde la pausa |
| Pausa | Esc | botón superior |

El volumen y la velocidad de la cámara se ajustan en el menú de pausa. También se puede jugar con mando.

## Instalarlo en Android

Abre la web del juego en Chrome y toca «Instalar en el móvil» en el menú. Si Chrome no ofrece la instalación en ese momento, el botón explica cómo hacerla desde el menú ⋮. Después se abre desde su icono, a pantalla completa y en horizontal, y funciona sin conexión.

Lo que lo hace posible: `manifest.json` y `manifest.es.json` (nombre, iconos, capturas), `sw.js` (copia sin conexión) y `js/app.js` (botón). Al publicar cambios, sube también el número de `CACHE` en `sw.js`.

## Dónde cambiar cada cosa

- **Memoria en Android**: `js/memoria.js`. Antes, cada fachada a la que se acercaba la Xacia se quedaba para siempre en la tarjeta gráfica y, con la villa ya grande, se agotaba. Ahora los dibujos se guardan comprimidos a su tamaño completo (en dos hilos aparte) y solo están abiertos los más cercanos, hasta un tope según la calidad (`MEM.tope`: 240, 300 o 420 MB); los demás llevan una miniatura. Añadir edificios ya no hace crecer ese gasto. Si aun así el teléfono retira la tarjeta gráfica, `memPerdida` guarda la partida y vuelve a abrir en calidad ligera. En ordenador no cambia nada. Pruebas: `memxogo.js`, `paseo.js`, `perde.js`.
- **Tejados y vértices sueltos**: en móvil los vértices se sueltan al subirlos, así que `memTellas` guarda antes los triángulos con los que `xaAlturasReais` mide los tejados. Prueba: `alt.js` (tiene que dar lo mismo en ordenador, Android y iPhone).
- **Nitidez en el móvil**: `js/nitidez.js`. En «Automática», la resolución se elige al abrir según lo medido la última vez: sube si la gráfica va sobrada y baja si es ella la que frena. También se fija a mano en Opciones. Solo en Android.
- **Calidad Mínima** (móviles modestos): `js/minima.js`. Es la Baja con la niebla más cerca (280 m), el suelo por trozos, paredes sin relieve pintado, texturas a la mitad, menos gente y coches, y una lista corta de lo que está al alcance para no mirar los 3.000 objetos en cada fotograma. Se elige en Opciones; la primera vez, sola, si la tarjeta gráfica es de las flojas (`MINIMA_FROUXAS`), y para quien nunca eligió calidad, si el juego va lento, en la siguiente apertura. `Q` sigue valiendo `'low'`: para distinguirla, `MINIMA.on`. Gasto: `node probas/gasto.js --minima`.
- **Modo ligero en Android**: tras quedarse sin memoria, el juego abre más ligero (`xaciacabe_leve3`); con cinco minutos jugados sin problemas vuelve solo a la calidad normal, salvo que vuelva a caer.
- **Piezas quietas**: `js/quieto.js`. Lo que está en su sitio y no se mueve no se recalcula en cada fotograma. Si una pieza construida en la carga ya en su sitio va a moverse jugando, ponle `userData.vivo = true`.
- **Panel de medición**: `js/panel.js`. Se enciende en Opciones o abriendo el juego con `?debug=1` en la dirección. La memoria y los tiempos de carga solo se ven si ya estaba encendido al abrir. Muestra fotogramas por segundo, tiempo del procesador y de la tarjeta gráfica (si el navegador lo da), dibujos y triángulos, memoria de texturas y formas (estimada a partir de lo que se sube a la tarjeta), resolución, gente y vehículos, parones con su sitio, tiempos de carga y errores. Empieza en una línea y se despliega al tocarlo. Apagado no cambia nada. «Construír» detalla qué partes de la villa tardan más en levantarse y cuántas veces se lee un lienzo.
- **Parones por programas de la gráfica**: `progAgochados` (`js/arranque.js`) prepara, con el menú abierto, los de todo lo que está escondido o lejos. Lo que se cree después de empezar a jugar con un material nuevo debe crearse antes, como `guiaInit`. Prueba: `progxogo2.js` (tiene que dar 0 nuevos).
- **Lienzos en la carga**: créalos siempre con `cnv()`. En Android los pinta el procesador (`willReadFrequently`): si los pinta la tarjeta gráfica, se le amontonan y el móvil se queda varios segundos esperando al leerlos o guardarlos.
- **Estreno de materiales**: con el menú abierto (o en pausa), en Android, `progEstrea` (`js/arranque.js`) dibuja un triángulo con cada tipo de material, para que el móvil no termine de prepararlo jugando.
- **«Prueba fija» del panel**: una cuenta siempre igual. Si tarda más que otras veces, el móvil va frenado (calor, ahorro de batería) y las demás medidas no se pueden comparar.
- **Menos dibujos por fotograma**: preparar cada dibujo es lo que más cuesta en el móvil. Los lotes (`Batch`) con pocos vértices se unen por material al acabar la villa, en zonas de ~640 m (~320 si llevan un dibujo grande) (`migas`, en `js/core.js`; con `{ solta: true }` un lote no entra). En three.js r128 un `InstancedMesh` nace con `frustumCulled = false` y se dibuja siempre, también detrás de la cámara: si no se mueve, ponle su `boundingSphere` y `frustumCulled = true`; `quietoCopias` (`js/quieto.js`) lo hace con las que queden.
- **Relieves de las paredes en Android**: `normalFrom` deja el cálculo al hilo que guarda cada dibujo (`js/memoria.js`), y `normalPinta` se usa igual dentro y fuera del hilo: no puede depender de nada de fuera.
- **Gasto por zona**: `node probas/gasto.js` (necesita Playwright) recorre la villa en modo móvil y compara lo que hay que dibujar en cada zona con `probas/gasto.json`. Pasarlo antes de publicar edificios o calles: avisa si una zona crece más de un 8 % o pasa del tope. Si el aumento es a propósito, `--garda` actualiza la referencia.
- **Aviso si no hay gráficos 3D**: `memSenGrafica`, en `js/memoria.js`.
- **Memoria en iPhone y iPad**: `js/memoria.js`. El iPhone cierra la página si gasta demasiada memoria al cargar. Ahí, además: las piezas de cada lote se juntan según se construyen y las paredes de las casas se escriben ya en su formato final (`CasaFluxo`, en `js/casas.js`); los vértices se sueltan en cuanto están en la tarjeta gráfica; los dibujos de más de 256 × 256 quedan a la mitad y se guardan comprimidos, con una miniatura mientras están lejos (`MEM_PRETO`, `MEM_LONXE`). Marcas: `t.nitida` no se reduce, `t.viva` se repinta jugando, `lienzo.fonte` se usa de pincel para pintar otros. Quien necesite leer los vértices de un lote tiene que hacerlo antes de `memXeometria`. Si la página se cae durante la carga, la siguiente vez se abre en calidad baja (`xaciacabe_leve2`), hasta que se elige otra en Opciones, y una línea arriba dice en qué momento se cayó.
- **Personajes** (nombre, ropa, colores, retrato): la tabla `ELENCO`, al principio de `js/personaxes.js`. Cambiar `nome` lo cambia también en los objetivos y en el cuadro de diálogo; los nombres escritos dentro de una frase se cambian en `js/xaciahistoria.js`.
- **Ropa, cara y pelo de los vecinos**: `TRAXES`, en `js/traxes.js`; ahí también están los modelos de paseante (`PASEANTES`). `js/corpos.js` construye los cuerpos y `js/figuras.js` los mueve y decide cuántos se ven con detalle según la calidad (`FIG_PRETO`). Lo que cada vecino tiene al lado (cesta, cámara, farol) está en `AO_LADO`, en `js/personaxes.js`.
- **Formas de andar de los paseantes, parejas, niños de la mano, paraguas, bolsas y quién se sienta en las terrazas**: `js/xente.js` (`XEITOS` tiene cada forma de andar). Cuánta gente hay según la calidad: `peds` y `mais` en `QUALITY`, `js/game.js`.
- **Bancos, jardineras, papeleras, terrazas, pizarras de menú, carteles de fiestas y placas de calle**: `js/rueiro.js`. Los sitios que se dejan libres están en `rueiroVedado`.
- **Suelo mojado y charcos**: `js/charcos.js`; `CHARCOS_ESC` es el tamaño de las manchas.
- **Retratos de los diálogos**: `img/retratos/`, una lámina por vecino hecha con su propio modelo (cinco emociones por tres gestos de boca y ojos). Si cambia la cara o la ropa de alguien, hay que volver a generar su lámina.
- **Capítulos y diálogos**: `js/xaciahistoria.js`. En un paso, `musica` pide un tono a `js/musica.js` y `voces` es lo que dice la Xacia al apagar cada ojo del Secaño.
- **Qué es historia, leyenda, naturaleza o invención en cada capítulo**: `ESC_CAP`, en `js/escena.js`. Sale en el Cuaderno, en «Que hai de certo».
- **Textos en castellano**: `js/idioma.js`. Cada línea empareja la frase gallega con su traducción. Si cambias una frase en gallego, cambia también ahí la clave; si falta, el juego muestra el texto en gallego.
- **Nombres de los negocios**: `js/comercios.js`. Son inventados. Los rótulos pintados, las calles y las plazas salen en gallego en los dos idiomas.
- **Colexio da Compañía (Escolapios)**: `js/colexio.js`: edificio, explanada, jardines y luces de noche. Las medidas están en `COLEXIO`, `EXPLANADA`, `XARDIN_FLORES` y `MURO_COLEXIO`.
- **Escolapios, lado del muro**: `js/colexiolado.js`: la esquina alta y el ala baja del claustro (`colexioSur`, medidas en `COLEXIO_SUR`), el muro antiguo de la calle de la Compañía (`colexioMuroVello`) y, detrás, el campo de tierra, el patio, el pabellón y la bancada (`colexioPatio`).
- **Lateral de los Escolapios hacia el Parque dos Condes**: `js/escolapios.js`: el ala larga (`escolapiosLado`, medidas y ventanas en `ESCOLAPIOS`) y, al pie, seto, árboles, farolas y coches fijos del aparcamiento (`escolapiosParque`).
- **Monte de San Vicente**: `js/castelo.js`: Torre da Homenaxe, monasterio, iglesia, muralla, césped y Pazo dos Condes con su plaza empedrada (`casteloPazo`, `PRAZA_PAZO`). Las medidas están en `CASTELO`, `ADRO` y `CESPEDE`.
- **Estación**: `js/estacion.js`: edificio y plaza. `ESTACION` lista los siete cuerpos del edificio con sus puertas y ventanas. `estPrazas()` pone los coches en las plazas pintadas; `prazasRepasa()` (`js/vehiculos.js`) mueve o quita, en toda la villa, las plazas de aparcamiento que pisan una acera o una casa.
- **Casco antiguo**: `js/centro.js`: Rúa do Cardeal, Praza de España, Rúa do Doutor Teixeiro, Rúa do Comercio y Praza do Doutor Goyanes. `CENTRO.casas` fija el aspecto de los edificios que siguen una foto (estilo, plantas, bajo, rótulo); el resto sale de `centroAspecto`. Los rótulos son inventados. La escalinata está en `ESCADA`.
- **Praza de Carude**: `js/carude.js`. Las fachadas van en las láminas de `js/centro.js`; `carudeBorde` calcula la explanada a partir de los ejes de las calles.
- **Ponte Vella y Santa Clara**: `js/pontevella.js`: puente (`VELLA_OLLOS`, `VELLA_ALTO`), barcas, abedules, salida del puente y convento (`conventoDebuxa`).
- **A Régoa**: `js/regoa.js`: iglesia, atrio, pilares y muro de roca. `REGOA.relevo` aplana el relieve real bajo el atrio.
- **Mural de Lois Pereiro y su solar**: `js/mural.js` dibuja el mural a trazo limpio (sin imagen) y `js/xoanramon.js` hace la pared del 9 con su tejado a dos aguas, el solar (`XOAN.solar`), las casas de la acera de enfrente (`xoanCasas`) y el bloque de franjas naranjas de Jacinto Benavente (`xoanBloque`). Los edificios del Catastro que sustituyen llevan `modelo = 1`.
- **Muralla y puertas**: `js/muralla.js`: `murLenzo` levanta cada tramo a partir de su eje (altura, ruina, almenas, hiedra), `murAlcazaba` y `murPortaNova` son las dos puertas y `MURALLA.chans` allana el paso bajo los arcos. El trazado entre los tramos fotografiados es aproximado.
- **Casa de los Gaibor**: `js/gaibor.js`: fachada, balcón corrido y la casa baja de al lado.
- **Praza do Campo de San Antonio**: `js/campo.js`: cruceiro, plátanos podados, quiosco, casas con soportales y mobiliario.
- **Casa do Concello**: `js/concello.js`: planta en U del Catastro, fachadas dibujadas a medida, patio, escalera y rampa a la plaza, explanada trasera con coches fijos en batería (`concAparcadoiro`) y seto con muro al oeste.
- **Museo do Ferrocarril y rotonda**: `js/museo.js`: naves (`museoNaves`, `museoFachada`), explanada, jardín con el tren pequeño (`museoTrenNeno`), puerta y valla (`museoPorta`), rotonda (`museoRotonda`) y vagones (`museoCoche`, `museoVapor`). Las medidas están en `MUSEO`; `MUSEO.relevo` aplana el terreno.
- **Bus urbano**: un único autobús. `js/busmodelo.js` (modelo, dibujos de la chapa y postes de parada), `js/busdatos.js` (paradas y horario del cartel del Concello) y `js/bus.js` (recorrido). Una hora de juego dura un minuto, así que solo circula de verdad cerca de la jugadora: sale de fuera de la vista con el tiempo justo para llegar a la parada más próxima a la hora del cartel. Puede saltarse alguna salida si aún está terminando la anterior.
- **Zona norte del mapa** (Rúa Padre Feijóo, vías y casas hasta la rotonda): `js/norte.js`. Lleva sus datos aparte y los suma a los del mapa; `poly` es el límite. Usa su propio azar (`azar` en `js/core.js`), así que el resto de Monforte no cambia.
- **IES Daviña Rey y Doutor Casares**: `js/davina.js`: tres fachadas en `FACHADAS`, entrada, casas de `CENTRO.casas` y pavimento de la calle.
- **Iglesia de la estación (Sagrado Corazón)**: `js/sagrado.js`: fachada de piedra con hornacina e imagen, pórtico con reja, naves, atrio con cadena y plátano podado. El edificio de OSM lleva `modelo = 1` para que no se dibuje dos veces.
- **Gasolinera de Doutor Casares**: `js/gasolineira.js`: marquesina, surtidores, tienda, tótem y explanada (`GASOL`). Nombres y logotipo inventados: `ROTULOS.gasolineira` y `ROTULOS.tendaGas`.
- **IES Río Cabe**: `js/iescabe.js`: bloque de tres plantas, ala lateral, pórtico, pabellones bajos, muro, alambradas y jardín (`IES`). Contiene también las herramientas comunes `obra…` (marcos de fachada, revoco, ladrillo, malla) que usan los archivos siguientes.
- **Estación de autobuses**: `js/estacionbus.js`: nave, cubierta de las dársenas, patio, verja y autocares sin marca (`ESTBUS`). La punta este de la cubierta se recorta para no invadir Carlos Casares.
- **Rúa de San Pedro, del 1 al 10**: `js/sanpedro.js`: bloque de ladrillo, bloque de los balcones, casa amarilla, bolardos, semáforos y flechas (`SANPEDRO`). Comercios inventados: `ROTULOS.ruaSanPedro`, `portal1` y `emprego`.
- **Rúa do Caneiro**: `js/caneiro.js` (`CANEIRO`): casa de la hiedra, casas blancas de enfrente, caseta y aparcamiento, casa naranja, entrada del Club Fluvial con la alambrada de las pulseras de tela, barandilla del canal, naves y muros. El eje de la calle se corrige en `js/osmfix.js`. Taller inventado: `ROTULOS.caneiro`.
- **Rúa dos Abeledos**: `js/zonas.js`: `ABEL_CASAS` dice cómo es cada casa con foto (galería, balcón de madera, saledizo, colores) y `ABEL_PORTAL` dónde está; las demás salen de `js/casas.js`. `buildAbeledos` pone marcas, árboles, farolas, aparcamiento y el muro del 14. El eje y el ancho de la calle están al final de `js/osmfix.js`. Las tiradas de azar de `ABEL.azar` son las que gastaban las antiguas ruinas: no quitarlas.
- **Glorieta de la estación**: `js/prazaestacion.js` (`GLORIETA`, coordenadas `(u, v)` desde el centro de la fuente): fuente, isleta, quiosco de Dona Teresiña (`G.quiosco`) y los cuatro edificios que la rodean. Los dos carriles se corrigen en `js/osmfix.js`. Hotel, hostal y cafetería inventados (`ROTULOS`).
- **Ancho de las calles**: `js/anchos.js` corrige el plano con el hueco real entre fachadas. `EIXOS` centra las calles que iban pegadas a un lado (los cruces no se mueven) y `ANCHOS` da medio ancho de calzada y distancia a la fachada; lo que pierde la calzada lo gana la acera. Es una tabla ya calculada: al cargar no se mide nada. `r.hw0` y `r.sw0` conservan los anchos de antes para no cambiar el azar de la villa.
- **Paso a nivel de A Florida**: `js/pasonivel.js` (`PASO`: centro, sentido de la vía, barreras, isleta y caseta; `PASO_CASAS`: aspecto de los edificios del cruce, por su centro). `updatePaso` baja las barreras cuando el tren está a menos de 300 m y las sube cuando pasa la cola; `pasoFreo` detiene a coches y bus y `pasoPeon` a los peatones.
- **Tren**: `js/tren.js` dibuja los tres coches (`trenCoche`) y los apoya uno a uno en la vía (`trenDobra`); el recorrido está en la clase `Train` de `js/actors.js`. El nombre de la compañía es inventado. Cerca del paso a nivel (`pasoPreto`) los trenes pasan más a menudo.
- **Plazuela de Correos y rotonda pequeña**: `js/correos.js` (`CORREOS`): pérgolas de colores, bancos corridos, estatua de Manuel María (`js/estatua.js`, modelada a partir de fotos de la escultura, con su placa), Correos, bloque rosa e isla de la rotonda con su palmera. Tiendas inventadas en `ROTULOS.prazaCorreos`.
- **Praza do Doutor Goyanes y salida de la Ponte Vella**: `js/goyanespraza.js` (`GOYP`): clínica auditiva, óptica, Oficina del Peregrino, hostal, casa del estanco, empedrado, muro en curva, escalera, bolardos, bancos y árboles, sobre las plantas del Catastro. El bar está en `js/goyanes.js` y las casas de la Rúa do Comercio, en `CENTRO.casas`. Letreros inventados: `ROTULOS.goyanes`.
- **Antiguo Liceo**: `js/liceo.js` (`LICEO`): pórtico con la escalera, galería y cuerpo de la terraza. Se puede subir al rellano.
- **Pasarela do Malecón**: `js/pasarela.js` (`PASARELA`): arcos de madera, tablero en lomo, barandilla, focos y el paseo de la orilla del Malecón (murete, bancos, fuente, valla y árboles). La altura del tablero es `PASARELA_ALTO`, en `js/core.js`; los accesos enlosados, en `js/osmfix.js`.
- **Hogar San José**: `js/hogar.js` (`HOGAR`): edificio, torre, verja, muro del Malecón y la huerta cerrada con su pabellón. Se entra por la cancela de Doutor Casares.
- **Paseo do Malecón**: `js/malecon.js` (`MALE`): casas, caseta pintada, molino, paseo arbolado, aparcamientos, traseras del centro de salud, casa del mural y hotel. `MALE.P(s, d)` da un punto a `s` metros de Doutor Casares y a `d` del eje (positivo hacia el río). El quiosco Anchoas se dibuja en `js/details.js`.
- **Edificios emblemáticos**: `js/cultura.js` (Casa da Cultura y edificio contiguo de la Praza de España, y los ayudantes `emblema…` comunes: `emblemaLotes()` comparte materiales, `emblemaChan` pone escalones que se pisan y `emblemaFreo` barandillas), `js/santonio.js` (iglesia de San Antonio de Padua), `js/lazaro.js` (capilla de San Lázaro, girada unos 18 grados porque la planta del mapa pisaba la calzada) y `js/abastos.js` (Plaza de Abastos, dos fachadas, nave y cuerpo nuevo). Farolas y jardineras de la estación: `estMediana` en `js/estacion.js`.
- **A Pinguela**: `js/pinguela.js` (`PING`): estadio con pista de atletismo y bancada a la que se sube, pabellón, piscina municipal, plaza, aparcamiento y tenis. `PING.E.pt(x, z)` y `PING.P.pt(x, z)` dan puntos del mundo desde el centro del campo y desde la esquina del pabellón. Las zonas del mapa que sustituye llevan `oculto` o `adro` y gastan las mismas tiradas de azar.
- **Rotonda del hórreo**: `js/horreo.js` (`HORREO`): hórreo, islote, marcas de la calzada, gasolinera inventada (`ROTULOS.gasRonda`) y los tres edificios del cruce con la Rúa de Chantada. Aquí están también las herramientas `rd…` que comparten los dos siguientes: `rdSinal` (señales de un solo lienzo), `rdBolardo`, `rdFarola`, `rdLina` (líneas pintadas), `rdCuna` (cebreado), `rdBeira` (acera alrededor de una casa) y `rdChan` (suelos).
- **Ronda de María Emilia Casas y Parque do Hospital**: `js/ronda.js` (`RONDAC`). `RONDAC.at(s, d)` da un punto a `s` metros a lo largo de la vía de servicio y `d` hacia el parque. El parque infantil va en el marco `RONDAC.X` y su suelo de colores es un solo lienzo.
- **Resto de la ronda** (del conservatorio a la rotonda del hórreo): `js/rondavia.js` (`RVIA`): líneas, flechas, pasos y ceda el paso, acera por el lado de la vía de servicio, paseo con bancos por el otro, farolas y las dos rotondas de césped (`RVIA.aneis`). Todas las líneas van de este a oeste, así que la derecha es el norte; `rviaEixo(P).at(s, d)` da un punto a `s` metros y `d` hacia la derecha. En `js/osmfix.js`, `liso` quita las líneas automáticas de una calle y `folga` guarda lo que se estrechó, para que los árboles del resto de la villa no cambien.
- **Hospital**: `js/hospital.js` (`HOSP`). `HOSP.F.pt(x, z)` da puntos desde la fachada (x de norte a sur, z hacia el parque) y `HOSP.altura(x)` la rampa de acceso. Sus calles y aparcamientos salen del plano y se ajustan al final de `js/osmfix.js`; `w0` guarda el ancho antiguo de una calle para no cambiar el azar del resto de la villa.
- **Óptica Optimauri** (Rúa das Hortas, 25): `js/optimauri.js` (`OPTIM`): bajo de tesela naranja con escaparates, letras en relieve (`OPTIM_LETRAS`) y casa de granito encima. El nombre está en `ROTULOS.optimauri`. Los pisos altos y las traseras son supuestos.
- **Parque da Compañía** (delante de los Escolapios): `js/compania.js` (`COMPA`). Las medidas van en puntos del plano (7,885 por metro) y `COMPA.w([x, y])` las pasa al mundo. `COMPA_ARB` tiene el sitio de árboles, bancos, mesas, farolas y papeleras; `compaXogos`, los juegos; `compaRuas`, los aparcamientos. `compaChan` recorta cada suelo por los ya puestos, para que no se pisen: el orden importa. `COMPA.esquinas()` cambia la acera del Paseo de Lugo y `compaDesvio` lleva a los peatones por ella y alrededor de la fuente. Las zonas del mapa que sustituye se marcan al final de `js/osmfix.js`. Los juegos y aparatos son de diseño propio.
- **Quioscos de la Compañía y terrazas de enfrente** (Campo da Compañía, 9 a 40): `js/quioscos.js` (`TERRA`). `TERRA.at(s, d)` da el punto a `s` metros a lo largo de la calle y `d` del eje (positivo hacia las casas). `terraQuiosco` hace cada caseta, `terraToldo` los toldos (se pisan y cuentan para la cámara), `terraMesas` las terrazas y `terraRua` aparcamiento, robles, farolas y setos. Los bajos, paneles y letreros salen de un solo lienzo (`terraAtlas`); los nombres, inventados, están en `ROTULOS.terrazas`. Plantas del Catastro; traseras, interiores y lo que tapan los coches en las fotos son supuestos.
- **Cruce del Paseo de Lugo con Carude y Acea Nova**: `js/cruce.js` (`CRUCE`). `CRUCE.at(s, d)` da el punto a `s` metros del cruce por el Paseo de Lugo y `d` del eje (positivo hacia el café). `cruceCasa` es la casa blanca de la esquina, `cruceCafe` el café del toldo rojo, `cruceNova` el edificio blanco estrecho y `cruceRua` los pasos de peatones, las señales, el remate del muro, los contenedores, las farolas y las mesas. Las plantas son las del Catastro. Inventado: el nombre del café (`ROTULOS.cruce`) y las caras que no salen en las fotos.
- **Parque do Doutor López Suárez, cuartel y murete de Rosalía de Castro**: `js/suarez.js` (`SUAREZ`, `CUARTEL`). Las medidas del parque van en puntos del plano (22,52 por metro) y `SUAREZ.w([u, v])` las pasa al mundo; `SUAREZ.at(s, d)` da el punto a `s` metros a lo largo de la calle y `d` hacia el parque; `SUAREZ.F` es la pista cubierta y `SUAREZ.X` el parque infantil. `suaChan` pone los suelos, `suaRua` el aparcamiento y la acera, `suaPista`, `suaXogos`, `suaVerde` y `suaAparellos` lo que hay encima, `suaCuartel` los bloques y el alpendre, `suaMurete` el muro de piedra y `suaCuberto` el cobertizo largo de la estación. Lo que se quita del mapa está al final de `js/norte.js`. Los juegos y aparatos son de diseño propio y los letreros no llevan escudos.
- **Regato de Rioseco**: `js/regato.js` (`REGATO`). Baja por detrás del parque de López Suárez, pasa bajo la Ponte da Virxe y desemboca junto a la presa del Club Fluvial. `treitos` es el eje (OpenStreetMap, apartado de las casas); `REGATO.chan` hunde el terreno, `lagoaChan(scene, REGATO)` pone el suelo fino, `regatoAuga` el agua y `buildRegato` las bocas de piedra, las piedras y los árboles. La pista que OSM pone encima lleva `liso` y no se pinta.
- **Ponte da Virxe**: también en `js/regato.js` (`PV`), según dos fotos de la Rúa Morín. `PV.pt(s, d)` da el punto a `s` metros hacia el sur del cruce y `d` hacia el oeste del eje. `REGATO.ponte` deja entera la calle encima del regato. `pvConstrue` pone barandillas, pilar, casa del 255, garaje, las dos casas viejas de enfrente y las marcas de la calzada. La última casa de la acera norte de Concepción Arenal (`js/arenal.js`) tiene poco fondo para no tapar la acera de Doutor Casares.
- **Rúa da Ponte da Virxe**: `js/virxe.js` (`VIRXE`), según ocho fotos de la calle. Plantas del Catastro, una función por casa, la calle más estrecha y sin aceras (`eixo`, `ancho`) y el fondo con banco, barandilla y árboles. Las casas sustituidas van en `fora`. Se construye desde `pvConstrue`.
- **Casa roja del 211**: entradas `casares211`, `casares211muro` y `nave211` de `js/fachadas.js`. `chapa: true` pone tejado de chapa gris.
- **Fachadas copiadas de fotos**: `js/fachadas.js`. Cada `add(...)` es un edificio: un punto junto a su pared (o su calle y número con `ad`), una función que dibuja la fachada en metros y, si lleva `relevo`, las piezas que sobresalen (pilastras, balcones, frontones). `tramos` reparte una fachada entre varios edificios del mapa, `H` fija la altura, `muro` es el color de las demás paredes, `ref` iguala el apoyo de casas pegadas y `arbore` aparta un árbol que la tape. Las fotos solo sirven de referencia: no se suben al repositorio, y los rótulos son inventados (`ROTULOS` en `js/comercios.js`).
- **Casas sin foto**: `js/casas.js`. Cada casa se monta con piezas (una por ventana y planta) de una sola lámina que se tiñe con el color de la casa. `casaDeseno` elige familia (cantería, mampostería, encalada, ecléctica, años sesenta, ladrillo, bloque, moderna, nave, alpendre) según el año del Catastro, la altura y las fachadas con foto cercanas (`CASAS.refs`: centro, radio, familias y colores). `casaParede` pone balcones, galerías y cornisas en las paredes que dan a la calle. No gasta tiradas de `R()`; las que gastaban las láminas antiguas se siguen gastando en `buildOSMBuildings` para que no cambie el resto de la villa. En móvil (`CASAS.leve`) se quitan los remates pequeños.
- **Título**: `index.html` (etiqueta `title`, `apple-mobile-web-app-title` y los dos `wordmark`) y `manifest.json` (en castellano, `js/idioma.js` y `manifest.es.json`).
- **Icono**: `img/app/icona.svg` y sus copias en PNG.
- **Movimiento de la Xacia**: `js/xacia.js`. El picado y la remontada se ajustan en `PIC` (altura mínima, momento del brillo, metros que gana cada acierto y techo) y el tope de la ola en `ONDA_TEITO`. **Modelo, poses y animaciones**: `js/xaciamodel.js`, con el modelo `models/xacia.glb`: un solo cuerpo y esqueleto, con las piezas `Terra` (falda, mallas y botas) y `Auga` (cola de pez) que se alternan. El pelo, las trenzas y la falda se mueven solos (`XAM_SOLTO`: fuerza, freno y peso de cada hueso) y los ojos parpadean (`xamPisca`). El modelo se genera con los guiones de `modelo-xacia/` de la carpeta del proyecto; la anatomía de partida es la malla de MakeHuman (dominio público, CC0) y el resto es propio.
- **Pantalla de carga**: `js/voo.js`. La Xacia vuela sobre el Cabe y se guía con el dedo, el ratón o las flechas. Se dibuja aparte del juego (en un «worker» si el navegador lo permite) para que no se pare mientras se levanta la villa. Las frases están en `VOO_FRASES`, con `lenda` o `real` y los dos idiomas. La figura es `img/xacia-voa.webp`, hecha con el modelo del juego: si cambia el modelo, hay que volver a generarla.
- **Música de la carga y del menú**: `js/sintonia.js` y `son/sintonia.mp3` (440 KB). Es la pieza `poza` de `js/musica.js` ya grabada, porque durante la carga no se puede tocar en directo sin tirones. Empieza al abrir si el navegador lo permite; si no, con el primer toque. Respeta el volumen de Opciones y se retira al pulsar Jugar. Si cambia esa pieza, hay que volver a grabarla y subir el `?v=` de su dirección.
- **Arranque a trozos**: `js/arranque.js` y `arrinca()` en `js/game.js`. Las funciones que construyen la villa son generadores (`function*`) y ceden el paso con `yield`. El orden no puede cambiar: el azar `R()` depende de él. Quien llame a una de esas funciones tiene que usar `yield*`.
- **Carga de los modelos 3D**: `js/modelos.js`. Reintenta si la descarga falla o se para y guarda el modelo en el móvil (caché `xacia-cabe-modelos`, que se conserva entre versiones). Si cambias un archivo de `models/`, sube el `?v=` de su dirección. La partida no se abre hasta que la Xacia está cargada (`agardaXacia` en `js/game.js`).
- **Cámara y modo foto**: `js/camara.js`. **Río, fondo y peces**: `js/rio.js`.
- **Tiempo atmosférico** (duración y frecuencia de cada uno): tabla `TEMPO_TIPOS` en `js/tempo.js`. **Árboles, matas y flores** (especies, reparto por zonas y colores): `js/arbores.js`. **Hierba y chimeneas**: `js/natureza.js`. **Animales y pingotas**: `js/vida.js`.
- **Descubrimientos** (nombres, textos, pistas y recompensas en los dos idiomas): tablas `SEG_LISTA` y `SEG_CLASES`, al principio de `js/segredos.js`. El lugar de cada uno está en `segSitios`. Los monumentos (clase `mon`) llevan su historia en la misma tabla, con la leyenda o tradición aparte, y su zona en `segMonumentos`, o en `G.tesouros` si el edificio se construye en otro archivo; sin zona, el monumento no aparece ni se cuenta. `segPistas` decide cuándo hay avisos y pistas: solo con la historia terminada.
- **Tarjetas de capítulo, escenas y cámara de los diálogos**: `js/escena.js` (resúmenes en `ESC_CAP`).
- **Reflejos del cielo**: `ENV_NIVEL` en `js/game.js`.
- **Música**: tablas `MUS_PEZAS` (celta) y `MUS_GALEGA` (la primera) en `js/musica.js` (velocidad, acordes y melodía de cada pieza). `MUS_REPERTORIO` dice qué piezas pueden sonar en cada zona, hora o momento y cuántos segundos de pausa dejan entre ellas; `MUS_TOCA`, cuánto dura cada una. En qué situación estás se decide en `musEscolle`. Un paso o un capítulo de la historia puede pedir su propio tono con `musica: 'misterio'` (o `'emocion'`, `'festa'`, `'carreira'`, `'secano'`...).
- **Señal de la concha**: `js/sinal.js`. En un paso de `js/xaciahistoria.js`, `forzas` hace que las pingotas acompañen a la Xacia, `senMapa` quita el mapa pequeño y `dest` pone la señal sobre un sitio.
- **Manchas del capítulo 2**: `js/lixo.js` (`LIXO_SITIOS` dice dónde está cada montón y `LIXO_XOGO` qué lleva).
- **Anxo O dos Contos**: `js/anxo.js`: arreglos del modelo (`models/anxo.glb`), poses, paseo por el parque (`ANX_PASEO`), conversación (`ANX_CONVERSA`) y frases sueltas (`ANX_DITOS`). Su retrato es `img/anxo-contos.jpg`.
- **Cinemáticas**: `js/cinematicas.js`: la apertura (`cineApertura`), los comienzos (`CINE_INI`), los finales (`CINE_FIN`) y el cierre (`cineColofon`), con sus planos, textos y traducciones. El motor (cámara, desenfoque, estado que se guarda y se devuelve) está en `js/cine.js` y las músicas en `js/cinemusica.js`. Las escenas del pasado llevan `sepia` y `epoca` en su plano: `js/sepia.js` es la fotografía antigua (lente, grano, rayas, oro que conserva su color) y `js/epoca.js` los trajes, los oficios, las casas viejas y lo que se esconde de la villa de hoy.
- **Final del juego**: `js/epilogo.js`: sitio de cada personaje (`EPI_SITIO`), lo que dicen en la fiesta (`EPI_DITO`), textos de la escena (`EPI_TEXTO`), planos de cámara (`epiPlanos`) y lo que pasa en cada segundo (`EPI_FEITOS`). Su música es `MUS_FINAL`, en `js/musica.js`, y la escena toma de ahí los tiempos.
- **Encargos de los vecinos**: tabla `ENCARGOS`, al principio de `js/encargos.js`, con los diálogos y los pasos de cada uno en los dos idiomas. Se guardan en `save.encargos` y `save.encargo`.
- **Luca y los balones embarcados**: `js/balons.js`: dónde está Luca (`LUCA`) y dónde cada balón (`balonsSitios`). Los diálogos van en `ENCARGOS`, con el id `luca`.
- **Retos**: tabla `RETOS`, al principio de `js/retos.js`: recorrido, banderín y segundos de cada medalla. Los mejores tiempos se guardan en `save.retos`. Si se mueve un aro, hay que volver a medir los tiempos.
- **Farolillos**: tabla `FAROIS`, al principio de `js/farois.js` (cuántos, viento, zona de la gente). **Fuegos artificiales**: `js/fogos.js` (colores en `FOG_COR`). Si los cambias, no pases de dos por segundo: más de tres destellos por segundo pueden sentar mal a quien es sensible a la luz.
- **Menú, indicadores de los botones y guardado del lugar**: `js/interface.js`.
- **Calidades gráficas**: tabla `QUALITY`, al principio de `js/game.js`.
- **Destinos del viaje rápido**: `js/viaxe.js`.

Al publicar cambios, sube el número `?v=` de los scripts en `index.html`.

## Guardado

La partida y los ajustes se guardan en el navegador con claves propias (`xaciacabe_v1` partida, `xaciacabe_q` calidad, `xaciacabe_lang` idioma, `xaciacabe_cam` cámara, `xaciacabe_tempo` tiempo atmosférico y `xaciacabe_vol` volumen), separadas de las de GTA Lemos. Si los dos juegos se publican en el mismo dominio de GitHub Pages, GTA Lemos puede borrar la copia sin conexión de este juego al actualizarse. La partida no se pierde y la copia se vuelve a crear al jugar con conexión.

Las opciones de escenas y de tamaño de letra usan `xaciacabe_escenas` y `xaciacabe_texto`, y la música `xaciacabe_musica` (volumen) y `xaciacabe_estilo` (estilo).

## Registro de cambios

### Enero de 2027 · Pablo, a la vista

- **Pablo** pasa de la mediana de la plaza de la estación a la acera, junto a la entrada: un abeto lo tapaba al hablar con él.
- Ya no lleva barba, solo el bigote blanco: cambian la figura, el retrato y las cinemáticas.

### Enero de 2027 · Pedro albañil, Carmiña y David en el río

- **Pedro** ya no es barrendero: es albañil, nieto de cantero y quien tira los cohetes en las fiestas. Lleva paleta, guantes, boina y pañuelo, y a su lado están el caldero de masa y la caja de cohetes.
- **Carmiña la Recolectora** (en gallego, a Recolledora) sustituye a Brais. Recoge cuentos delante de la biblioteca, en la entrada de la Casa da Cultura de la Praza de España, con su cuaderno, una pizarra y la grabadora.
- **David** está en el Club Fluvial, junto a las nutrias y los patos del Cabe. Retrata el río y enseña cuatro marcos colgados en la pared de los vestuarios: A Ponte Vella, la Torre da Homenaxe, el Colexio do Cardeal y San Vicente do Pino. Las cuatro fotos (`img/marcos.jpg`) son capturas del propio juego.
- Cambian con ellos los diálogos en los dos idiomas, los capítulos 3 a 6, las cinemáticas del capítulo 4, los encargos y el final. El plazo de la empanada de Uxío sube de 4 a 5 minutos, porque ahora David queda más lejos.
- Los identificadores `ramiro`, `brais` y `nuno` y el número de capítulos y pasos no cambian: las partidas guardadas siguen valiendo.

### Enero de 2027 · Los balones embarcados

- **Una misión nueva tras el final.** Luca, uno de los jugadores que entrenan en el campo de tierra de los Escolapios, pide que la Xacia recupere cuatro balones: el del tejado del colegio, el hundido en el Cabe, el que flota en la laguna del Parque dos Condes y el que va en el techo del bus urbano.
- El del bus solo se coge aterrizando encima con el bus en marcha. Mientras falte ese balón, el bus pasa a cualquier hora, también de noche; el resto del tiempo sigue el horario del cartel.
- Una marca lleva hasta cada zona y desaparece al llegar: el último tramo hay que buscarlo. Lo recuperado se guarda aunque se deje a medias.
- Luca espera junto al campo a cualquier hora y con cualquier tiempo, aunque el equipo no esté entrenando. El premio es la ficha del equipo, con el dorsal quince, y los cuatro balones quedan a su lado.
- Va en su propio apartado del Cuaderno y no cuenta para el título de Vecina de Monforte. Luca y la misión son inventados.

### Enero de 2027 · La Ponte da Virxe

- **El paso del regato en la Rúa Morín.** El regato de Río Seco pasa ahora por debajo de la Ponte da Virxe, con sus barandillas grises y el pilar de piedra. Antes salía de un caño inventado.
- **Las casas de alrededor.** La casa amarilla del 255 con sus dos miradores, el garaje blanco, las casas viejas de enfrente, los cebreados y la señal de resalto, según las fotos.
- **La Rúa da Ponte da Virxe, casa por casa.** Según las fotos: la del 3 con su galería, la blanca alta, la crema, la de piedra, la amarilla del fondo, los garajes, la roja baja y la huerta con parra. La calle ya no lleva aceras debajo de las casas.

### Diciembre de 2026 · Parque do Doutor López Suárez

- **El parque, según el plano.** Los senderos con sus tres entradas, la plaza redonda, los céspedes y el parque infantil con su valla de colores. Al lado, la pista cubierta con pilares blancos y granates, y el césped con los aparatos de ejercicio, los bancos de piedra y los plátanos podados.
- **El cuartel de enfrente.** Los bloques de color crema, con el alpendre, la verja, la escalera y la bandera (sin escudo).
- **Rúa Rosalía de Castro.** El murete de piedra que separa la calle de la vía y, detrás, el cobertizo largo de la estación, ahora abierto.
- **El regato de Río Seco.** Lo que se veía como un camino detrás del parque es ahora el regato, con agua, piedras y arboleda, hasta la presa del Club Fluvial.

### Diciembre de 2026 · Parque da Compañía

- El parque de delante de los Escolapios sigue ahora el plano de la reforma: paseo central con la fuente redonda y su anillo de flores, carril para andar e ir en bici alrededor, arboleda de plátanos con aparatos de ejercicio, zona infantil con suelo de colores y valla de tablillas, skatepark y pista deportiva.
- El Paseo de Lugo gana la acera ancha y el aparcamiento en batería, y la calle del muro, su adoquín con parterres.

### Diciembre de 2026 · Actualizaciones de la app y caída en la fuente

- La app instalada coge sola la versión nueva: pregunta al abrirse y al volver del segundo plano (`appVersion` en `js/app.js`), y `sw.js` ya no se fía de la portada que el navegador guarda diez minutos. Con una partida abierta no se recarga nada: sale «Actualizar el juego» en el menú de pausa, que guarda antes. El número de versión se ve abajo a la derecha en el menú. Prueba: `actualiza.js`, `nova.js`.
- Un picado que acaba en la fuente de los Condes ya no rebota. Desde menos de 100 metros salpica y dice cuánto se bajó; desde más, la vacía, aunque se suelte la cola antes de tocar el agua. La altura cuenta desde el punto más alto del vuelo.

### Diciembre de 2026 · La gran zambullida

- Un picado que empieza a más de 100 metros y acaba en la fuente grande del Parque dos Condes la vacía con una explosión de agua y da el logro «La gran zambullida», que queda en el Cuaderno.
- La gente que anda cerca acude a aplaudir, salen fuegos artificiales y la fuente se llena otra vez poco a poco (unos 30 segundos). Después se puede repetir.
- Todo está en `js/zambullida.js` (`ZAM`: altura mínima y tiempos). Si la Xacia cae cerca, `zamGuia` la endereza hacia el centro. Los fuegos no pasan de uno cada 1,75 segundos. Prueba: `zambullida.js`.

### Diciembre de 2026 · Metros de altura

- A partir de cinco picados seguidos a tiempo, arriba a la derecha en el móvil (abajo en el ordenador) salen el contador y los metros sobre el suelo o el río. Se quitan al fallar o al posarse. Se ajusta con `PIC.metros`. Prueba: `metros.js`.

### Diciembre de 2026 · Picado y remontada

- En el aire, mantener COLA (o E) lanza a la Xacia en picado; al soltar, remonta. El toque corto sigue siendo el impulso de siempre.
- Soltar mientras brilla el botón la sube más de donde empezó. Cada acierto seguido gana más altura (6, 9, 12, 15 y 18 metros), hasta unos 160 metros sobre el suelo.
- Fuera de tiempo recupera casi toda la altura, y si no se suelta remonta sola antes de tocar el suelo. Sobre el río, se zambulle.
- La ola sola sigue subiendo hasta unos 24 metros, pero más arriba ya no la hace bajar de golpe: la mantiene casi a la misma altura.
- En los retos de saltos no hay picado, igual que no hay olas. Un consejo lo explica la primera vez que se vuela alto. Prueba: `picado.js`.

### Diciembre de 2026 · Los focos de los Escolapios

- De noche, el resplandor de los focos en la explanada nace al pie de la fachada y se apaga poco a poco. Antes salía como una mancha naranja lisa, de borde recto, rojo y amarillo.
- Un lienzo que se use solo como luz (`emissiveMap`) necesita fondo negro: el material lee el color y no la transparencia.

### Diciembre de 2026 · Nombres nuevos de cuatro vecinos

- El barrendero se llama Pedro (antes Ramiro) y la abuela de Uxío y Sofía, Dona Rosiña (en castellano, Doña Rosa; antes Dona Teresiña y Doña Teresa).
- La quiosquera se llama Dona Teresiña (en castellano, Doña Teresiña; antes Herminia) y el fotógrafo, David (antes Nuno). Ojo: hasta la versión 93 «Teresiña» era la abuela.
- Por dentro conservan los identificadores `ramiro`, `sabela`, `herminia` y `nuno`, de los que dependen las partidas guardadas y los retratos.

### Diciembre de 2026 · El pasado, en fotografía antigua
- Las cinemáticas en sepia ya no llevan muñecos sencillos: lavanderas, canteros, herrero y aprendiz, molineros, bailadores y vecinas de otro tiempo tienen el mismo detalle que los vecinos, con ropa de época y manos que agarran la herramienta.
- Cada una tiene más cosas que ver: lavaderos, cestos y sábanas al clareo; aceñas con su rueda y una muiñada en la orilla; andamios, grúa y bloques a medio labrar ante los Escolapios; la fragua con su fuelle; y el hombre de la capa con su farol en A Ponte Vella. Estos decorados y personas son inventados.
- En esas escenas se esconde la villa de hoy (bloques, rótulos, farolas y coches) y aparecen casas antiguas, también inventadas.
- El sepia es ahora una fotografía antigua de verdad: con los colores envejecidos, grano, rayas finas y bordes gastados. El oro de la concha y el fuego conservan su color, como en las fotos pintadas a mano. La cantidad de color es `SEPIA.cor`, en `js/sepia.js` (0 es solo sepia). No hay destellos, y con «menos movimiento» el grano se queda quieto.
- El desenfoque de las cinemáticas en ordenador ya no emborrona los brazos y la ropa de quien está enfocado.

### Diciembre de 2026 · Encargos de los vecinos y retos

- Al terminar la historia y su escena final, los vecinos piden favores. Son nueve encargos y ninguno se puede perder: lo que se deja a medias espera donde quedó.
- Uno de ellos recoge la tradición de llevar huevos a las clarisas de Santa Clara para pedir buen tiempo, contada por Oscar. Los huevos se rompen si la Xacia cae de golpe, así que hay que planear. Quien habla en el convento es un personaje inventado.
- Hay seis retos con cronómetro y medallas: dos de nado, dos de vuelo y dos de saltos. Empiezan en los banderines de colores y se repiten cuando se quiera.
- El Cuaderno reúne los encargos y los retos, con botones para ir a cada sitio. Los nueve encargos dan el título de Vecina de Monforte, y las seis medallas de oro, una estela dorada.
- Antes del final de la historia no aparece nada de esto.

### Diciembre de 2026 · El Hogar San José y el Paseo do Malecón
Según 33 fotos de Oscar, sobre las plantas del Catastro. Las fotos son solo referencia: no se usan como textura.
- Hogar San José con su torre, la mansarda de pizarra con terrazas blancas, la verja y, detrás, la huerta cerrada con muro, el pabellón de ocho lados, los caminos y los árboles de la vista aérea.
- El Malecón entero, de Doutor Casares a la Praza de Doutor Goyanes: calzada de hormigón, muro de piedra ocre, bloque amarillo, casa del hastial granate, caseta pintada, molino viejo, paseo de árboles con bancos, quiosco Anchoas, traseras del centro de salud, casa del mural y hotel.
- Los dos murales son dibujos propios. El nombre del hotel es inventado; Anchoas se usa porque Oscar lo pidió.
- La calle que sube a Doutor Casares junto al centro de salud sigue llana: el terreno del juego no tiene ahí desnivel. Alturas y traseras sin foto, supuestas.

### Diciembre de 2026 · La pasarela de madera del Malecón

- La pasarela se rehace según las fotos: dos arcos grandes de madera oscura por encima del tablero, tirantes, travesaños con focos y barandilla de cuatro tablas.
- El tablero sube en cuesta desde la acera en las dos orillas y llega al nivel del suelo, sin escalón.
- En el lado del Malecón hay un paseo enlosado con murete, bancos de granito, fuente de beber y valla de madera junto a la calzada.
- La cámara pasa por debajo de los travesaños.

### Diciembre de 2026 · La plaza de Doutor Goyanes en su sitio y el Liceo

- Se quitan dos edificios que no están en el Catastro. La clínica auditiva pasa a la derecha según se sale de la Ponte Vella, y en su lugar queda la óptica.
- La Oficina del Peregrino, el hostal y la casa del estanco se rehacen con las fotos de Oscar y el ancho que da el Catastro.
- La salida del puente lleva adoquín, pasos de peatones, muro en curva y escalera. En la plaza hay bancos de granito, bolardos y árboles nuevos.
- El comienzo de la Rúa do Comercio cambia sus galerías, la cruz de la farmacia y la franja de adoquín.
- El antiguo Liceo se levanta en el Paseo do Malecón y es un monumento más del Cuaderno.
- Supuesto, porque no sale en las fotos: las traseras y laterales, y el frente de la óptica que da a la plaza por abajo.

### Diciembre de 2026 · De paseo encima del bus

- Los coches y el bus ya no atraviesan a la Xacia: si topan con ella se paran en seco, nadie sale herido, y los que vienen detrás esperan. Ella tampoco los atraviesa.
- La Xacia puede posarse en el bus (y en los coches) y viajar encima. Basta con saltar contra el costado o caer sobre el techo. En el bus no se cae andando; para bajar hay que saltar.
- Con ella encima, el bus no desaparece ni termina: al llegar a la última parada enlaza con el recorrido contrario. Si hay un diálogo o una escena, espera.
- Se quita el aviso de arriba con la hora del próximo bus. El horario sigue en el cartel de cada parada.
- El código está en `js/vehiculos.js`; los enlaces entre recorridos, en `BUS_SEGUE` (`js/bus.js`).

### Diciembre de 2026 · La villa tiene vida propia

- **Un pueblo con horario** (`js/pobo.js`). Por la mañana se va al colegio y a la compra, a mediodía se llenan las terrazas, por la tarde se pasea por el Malecón y de noche quedan cuatro. Con lluvia sale menos gente.
- **Los vecinos ven a la Xacia.** La saludan, se giran o comentan algo en un globo pequeño. Antes del final nadie dice quién es.
- **Entrenamiento en el campo de tierra** (`js/adestramento.js`): un equipo de niños y niñas inventados (de rojo y azul marino, el portero de verde) y dos entrenadores hacen eslalon, rondo y tiros a puerta, de 10 a 13:36 y de 16 a 21 h, si no llueve.
- **Escenas en sitios fijos** (`js/estampas.js`): partida de cartas en el parque, pesca en el Malecón, pandereta en la Praza de España y quien riega las jardineras.
- **Días especiales.** Uno de cada tres días hay mercado en el Campo da Compañía por la mañana, y otro, fiesta en el Campo de San Antonio al caer la tarde.
- **Detalles que se mueven** (`js/lar.js`): ropa tendida, humo en las chimeneas, persianas que suben y bajan y ventanas que se encienden a distintas horas.
- **Sonidos de cada sitio** (`js/sons.js`): campanas del Colexio dando la hora, terrazas, niños, mercado, avisos de la estación y pandereta.
- La gente que está lejos o a la espalda se mueve por turnos, y nada aparece ni desaparece a la vista.

### Diciembre de 2026 · Aceras enteras de lejos y menos tirones

- **Aceras.** Los suelos que pasan por debajo de una acera (aparcamientos, losas de plaza, césped) se dibujaban por encima de ella a partir de cierta distancia, y la acera parecía construirse al acercarse. Ahora todo suelo que entra en un lote se recorta por el borde de las aceras (`firmeSenBeira`, en `js/firme.js`), también los que se añadan más adelante.
- **Tirones.** La ropa y los cuerpos de los paseantes se preparan durante la carga, no cuando alguien se acerca por primera vez. Las fachadas a las que aún no se ha llegado se van preparando poco a poco, de la más cercana a la más lejana (en los móviles lo hace `js/memoria.js`, con un tope de memoria). La gente que queda lejos o a la espalda se actualiza por turnos.

### Diciembre de 2026 · Música en la carga y el menú

- El tema de la Xacia suena durante el vuelo de carga y en el menú.

### Diciembre de 2026 · Manos que agarran

- Las manos de vecinos y paseantes tienen muñeca, cuatro dedos que se cierran y pulgar (js/mans.js). El brazo va a buscar lo que coge en lugar de quedarse en el aire.
- Materiales de los monumentos (prueba): `js/pbr.js` añade grano, poros, brillo desigual piedra mojada con la lluvia, juntas y sillares con volumen también en sombra, y manchas de humedad y desgaste a los Escolapios, al conjunto de San Vicente do Pino y a A Ponte Vella. Son tres dibujos compartidos (granito, cal y teja, unos 4 MB en total); a cambio, el relieve propio de esas fachadas va a la mitad de tamaño. Se apaga en Opciones («Piedra de los monumentos») o con `?pbr=off`. En el iPhone y en el modo ligero de Android viene apagado.
- Piedra y orilla: la torre del castillo y A Ponte Vella comparten la cantería de `js/cantaria.js` (sillares desiguales, esquinas gastadas, musgo junto al agua). La orilla del Cabe lleva tierra húmeda, cantos, piedras (`rioOrela` en js/rio.js) y juncos (`plantarOrela` en js/arbores.js); en el móvil hay menos.
- A Ponte Vella sigue las fotos del puente real (js/pontevella.js): cuatro arcos desiguales (`VELLA_VANS`), pilares hasta el pretil (`VELLA_PIAS`), tajamares con musgo y farolas por parejas en los apartaderos. El suelo (`vellaChan`) es de piedras pequeñas atravesadas, con acera solo en el lado norte; `VELLA_BEIRA` y `VELLA_NICHOS` (js/core.js) dan su altura al andar. La altura del tablero es `vellaLombo` (js/core.js).
- Sofía toca el punteiro de la gaita con las dos manos, Uxío agarra el manillar también en marcha, Pedro lleva la escoba y se gira con ella, Doña Teresiña sujeta el periódico, Brais las correas de la mochila y David la de la cartera. Doña Rosa y Pablo juntan las manos.
- También en las cinemáticas (la placa de David, la luz que Pablo le da a la Xacia) y con los farolillos del final.
- Para añadir otro objeto: `garra` en js/traxes.js para lo que alguien lleva siempre, o `p.garra` para un momento (`garraDous` si es con las dos manos).
- Al retomar una partida guardada en el final, los vecinos ya tienen su farolillo.

### Diciembre de 2026 · La historia, jugada de principio a fin

- Nombres nuevos: Dona Rosiña (en castellano, Doña Rosa) y Uxío Foguete. Por dentro conservan los identificadores `sabela` e `iago`, de los que dependen las partidas guardadas y los retratos.
- En los diálogos la cámara encuadra siempre a quien habla: también en el río, en lo alto de la torre y en las cuestas (San Vicente). Si alguien se pone en medio, busca otro ángulo; a Uxío se le ve la cara; los rótulos con el nombre se esconden mientras se habla.
- La Xacia gesticula también dentro del agua, y si llega volando encima de un vecino da un paso atrás.
- Cinemáticas: los vecinos que cuidan el río ya no salen metidos en el muro del Malecón, la concha y la placa de David van en las manos (`cMans`) y la valla ya no tapa a Anxo al final.

### Diciembre de 2026 · Cámara bajo las marquesinas

- En el andén de la estación, la gasolinera y las dársenas de autobuses, la cámara baja con la Xacia y ya no queda por encima del tejado.
- La Xacia ya no atraviesa esas marquesinas: puede posarse encima, y si salta desde abajo da con la cabeza. Se declaran con `addTeito`, en `js/core.js`.

### Diciembre de 2026 · Plazuela de Correos y rotonda del parque

- Pérgolas de colores, bancos de granito y madera con lavandas y la estatua de bronce sentada a la mesa, según las fotos de Oscar. Es la de Manuel María, con su nombre en una placa, a petición de Oscar.
- Edificio de Correos y bloque rosa de la esquina.
- Rotonda pequeña de Roberto Baamonde con Cardenal: palmera, bordillo de granito y corona de adoquín.

### Diciembre de 2026 · Glorieta de la estación

- El quiosco de Dona Teresiña, en su sitio real: la acera de enfrente de la fuente. Caseta oscura con tejado a cuatro aguas y expositores de revistas abiertos a los lados.
- Fuente de acero corten alargada, con surtidores y chorros a los dos lados, y su isleta con la escultura, las jardineras y el busto (cabeza genérica).
- Edificios de alrededor y farolas según las fotos de Oscar; donde no coinciden, manda la de 2023.

### Diciembre de 2026 · Rúa do Caneiro

- Casa cubierta de hiedra en la esquina con la Rolda y entrada del Club Fluvial, con las pulseras de tela atadas a la alambrada, según las fotos de Oscar.
- La calzada pasa ahora entre las casas: antes las pisaba.
- La puerta del Club Fluvial queda metida hacia el río, detrás de la acera, y girada hacia el aparcamiento (`CANEIRO.porta`).

### Diciembre de 2026 · Rúa de San Pedro

- El IES Río Cabe, la estación de autobuses y los bloques hasta el cruce con Doutor Casares, rehechos según las fotos. Se retiran las entradas `iesRioCabe` y `estacionBus` de `js/fachadas.js`.
- Imaginado, por no verse en las fotos: traseras, patio del instituto y fachada de Doutor Casares del bloque de la esquina.

### Diciembre de 2026 · El mural, su solar y las casas de Juan Ramón Jiménez

- El mural de Lois Pereiro se redibujó entero a trazo limpio según el mural real; ya no usa la imagen pixelada, que se retiró.
- La pared es ahora un hastial de cemento gastado con tejado a dos aguas. La altura del alero y las medidas de fondo son aproximadas.
- El solar pasa de césped a tierra con hierba rala, postes con alambre, tapias, poste de la luz y coches aparcados.
- Casas nuevas según la foto: la gris de la esquina con su lateral de chapa granate, la ocre, la blanca y el tejado de la siguiente, y el bloque de franjas naranjas al otro lado del solar.

### Diciembre de 2026 · Vuelo mientras carga

- La pantalla de carga es un vuelo de la Xacia sobre el Cabe: se guía, recoge gotas y cruza aros. Salen frases sobre la leyenda y el río, marcadas como leyenda o como dato real.
- Al terminar aparece «Toca para entrar» y la niebla se abre sobre el menú.
- La villa se construye a trozos y lo que no se ve al principio se prepara después.

### Diciembre de 2026 · Mural de Lois Pereiro

- Vuelve el mural de la pared lateral de Juan Ramón Jiménez, 9 (`pereiroMural` en `js/fachadas.js`, imagen `img/mural-lois.png`), que no se había traído al crear el juego.

### Diciembre de 2026 · Agua, fondo del río y fuentes

- El Cabe refleja las casas, los árboles y, de noche, las farolas de cada orilla. La corriente baja con tramos lisos y rizados, y deja una línea fina de espuma en las orillas.
- Fondo nuevo: arena, cantos, algas, peñascos con musgo y ramas hundidas, con la luz del sol temblando encima. Las hierbas se tumban con la corriente y hay matas de flores blancas flotando.
- Peces con aletas, ojos y pintas que ondean al nadar. Bajo el agua se ven rayos de luz de día.
- El agua de las fuentes se prepara durante la pantalla de carga (`rioQuenta()` en `js/rio.js`). Antes se preparaba al mirarla por primera vez y el juego se paraba un momento al llegar. Desde el vuelo de la pantalla de carga se prepara ya con el menú abierto y, lo que falte, al pulsar Jugar (`rioQuentaXa()`).
- Los reflejos no son un espejo exacto: `rioRibeiras()` guarda la altura y un color aproximado de lo que hay en cada orilla. En móvil el agua no recibe sombras, para compensar lo que cuestan.

### Diciembre de 2026 · Fachadas de las casas sin foto

- Las casas genéricas tienen ventanas con recerco de piedra, contras, persianas, balcones de forja, galerías, miradores, portales, garajes, escaparates y toldos.
- Cerca de las fachadas copiadas de fotos toman su estilo y sus colores, sin repetirlas.
- Las paredes entre casas vecinas ya no llevan ventanas.

### Diciembre de 2026 · El Museo do Ferrocarril en su sitio

- El mapa crece 1,4 km hacia el norte, siguiendo las vías: unos 1.150 edificios y 150 tramos de calle con su trazado y su relieve reales.
- Museo en la Rúa Padre Feijóo, copiado de fotos: naves amarillas, puerta con arco, valla de traviesas, barrera, automotor amarillo, jardín y apeadero. El tren pequeño da vueltas y para en el apeadero. Se entra a pie por el hueco junto a la puerta.
- Rotonda con 38 vías, puente giratorio, locomotora de vapor y vagones en las cocheras.
- El museo cuenta como tesoro de Monforte, sale en el mapa y tiene dos paradas de viaje rápido. La nave de adorno que había junto a la estación desaparece.
- El tren grande llega ahora desde más allá de la rotonda.
- Sin escudos, logotipos ni marcas. El interior, los laterales, la trasera y el exterior de la rotonda son imaginados: no salen en las fotos.

### Diciembre de 2026 · Saltar escenas sin querer

- Las cinemáticas y las escenas cortas ya no se saltan con un toque: hay que mantener pulsado un segundo (pantalla, ratón, teclado o mando) mientras se llena una barra. Un toque suelto solo resalta el aviso, sin tapar los subtítulos. La duración es `ESC_MANTEN`, en `js/escena.js`.

### Diciembre de 2026 · La Xacia a la luz de la luna

- De noche la luna ilumina a la Xacia y se refleja en sus escamas, que destellan al moverse. En el aire recibe toda la luz; en el suelo, algo menos, y con nubes o niebla se atenúa sin dejar de verse. De día no cambia nada. Va en el material de la Xacia (`xamLuar` en `js/xaciamodel.js`), sin luces nuevas en la escena ni cambios en los modelos.

### Diciembre de 2026 · La persecución de Uxío

- Capítulo 3: Uxío ya no da vueltas a la fuente cuando se le persigue. Sale del parque y recorre el centro por la avenida de Galicia, Cardeal, la rúa do Comercio, la plaza del Doutor Goyanes, A Ponte Vella y Santa Clara.
- La carrera tiene tres tramos. En los dos primeros, al alcanzarlo cansado se escapa con un esprint; en el tercero se rinde. El objetivo cuenta los tramos.
- No se puede perder: si la Xacia queda muy atrás, Uxío se para y toca el timbre hasta que se acerca.
- Recorrido y ajustes en `js/fuga.js`.

### Diciembre de 2026 · La fuente grande, en su sitio

- La fuente grande está ahora junto a la rúa, en el círculo que se ve en la vista aérea, y no en medio del parque. Mide 25 m de diámetro, tiene un paseo de 5 m alrededor y cuatro accesos, con sus jardines, bancos, papeleras, farolas y árboles colocados según el plano de la reforma. De noche, las luces cambian de color.
- El chorro y la parte ancha de la laguna se han movido unos 12 m hacia el puente, donde están en la vista aérea.
- Uxío y Anxo dan ahora sus vueltas por el paseo de la fuente, y la persecución sale por el acceso norte. La gente que cruza el parque rodea la fuente.
- El sitio y las medidas están en `PRAZA` (`js/lagoa.js`). `LM.parkV` guarda el punto antiguo: solo sirve para que el azar del mundo dé la misma villa y para el claro de Sofía.

### Diciembre de 2026 · La laguna y la fuente grande del parque

- El Parque dos Condes tiene ya su laguna, según las fotos de Oscar: chorro alto en el medio, patos, orillas de piedra, sauces podados, la baranda negra de la rúa y el puente de piedra de dos ojos. Está donde la marca OpenStreetMap (regueiro das Malloadas).
- La laguna comunica con el Cabe: la Xacia puede entrar nadando desde el río, por debajo de los dos puentes, y bucear en ella.
- La fuente grande se rehízo como la real: vaso bajo de granito, agua verdosa, borbotón central, abanicos de agua y chorritos en el borde, con plaza clara, bancos y farolas rojas alrededor.
- Todo está en `js/lagoa.js`. La forma del agua se cambia en `LAGOA.eixo` y el chorro en `LAGOA.chorro`.

### Diciembre de 2026 · Parque dos Condes

- Fuera la pista de vóley playa, con sus focos, bancos y pancartas. En su lugar hay césped, y el camino del parque que quedaba tapado se ve entero. Sofía toca en el mismo sitio y Uxío da la vuelta completa a la fuente.

### Diciembre de 2026 · Los monumentos, tesoros de Monforte

- Diez monumentos reales son ahora tesoros: Torre da Homenaxe, San Vicente do Pino, Pazo dos Condes, Colexio da Antiga, A Ponte Vella, Santa Clara, A Régoa, la estación, el Parque dos Condes y el Malecón. Se descubren al llegar a pie, y el Cuaderno guarda una pequeña historia de cada uno, con la leyenda o la tradición aparte.
- Durante la historia no hay ninguna pista de los tesoros: ni aviso de distancia, ni sonido, ni lista de lo que falta. Lo que se encuentra por casualidad cuenta y sale en el Cuaderno.
- Después de la escena final, un mensaje invita a buscar los que quedan y se activan los avisos y las pistas. Quien ya había terminado lo ve al cargar su partida. Al empezar de nuevo se vuelven a ocultar.
- Al completarlos todos: título de Cronista de Monforte, en el Cuaderno y en la postal del modo foto.

### Diciembre de 2026 · Las fuerzas de la Xacia

- Capítulos 1 y 4: cinco pingotas siguen a la Xacia y cada aro enciende una. No se gastan nunca ni limitan el vuelo. Si se llega a la torre antes de tiempo, el juego avisa de las que faltan y dónde está el siguiente aro.
- En esos dos capítulos no sale el mapa pequeño: la pingota que toca se pone al costado de la Xacia por donde queda el siguiente aro, y una gotita en el borde izquierdo o derecho avisa si ese aro queda fuera de la vista. El mapa grande y el viaje rápido siguen disponibles.
- Con las cinco encendidas suben al cielo y dibujan la concha sobre el destino: la torre en el 1 y David en el 4. Se ve de día, de noche y con niebla, no parpadea y se desvanece al acercarse.
- Capítulo 1: los cinco aros van ahora antes de la torre, que es el destino.
- Capítulo 2: seis montones de basura (latas, botellas, bolsas y una zapatilla) repartidos por unos 260 m de río: dos flotan en manchas de suciedad y cuatro están en el fondo, así que hay que bucear. Encima suben burbujas y el agua va turbia. Es basura de la historia, inventada: no describe el estado real del río.
- Quien narra se llama siempre Anxo O dos Contos. En el parque da vueltas a la fuente grande, con su nombre encima, timbre y luces de noche.
- Arreglado: el empedrado de A Ponte Vella se salía del tablero y colgaba hasta el fondo del río.

### Diciembre de 2026 · Anxo O dos Contos y las cinemáticas

- Anxo O dos Contos cuenta la historia: abre el juego, da vueltas en bicicleta a la fuente grande del Parque dos Condes con su remolque de libros y cierra la narración a la orilla del río. No da misiones, objetos ni marcas en el mapa.
- Dieciséis cinemáticas nuevas: la apertura, un comienzo y un final para cada capítulo y el cierre de Anxo, que sigue a la noche de los farolillos. Cada una tiene su cámara, su música y sus sonidos. Se saltan con dos toques, o con uno si ya se han visto, y se pueden volver a ver desde el Cuaderno.
- Al cargar una partida no se repite ninguna. Con «Sen escenas» en Opciones no sale ninguna.
- Los farolillos son luz: se encogen y se apagan solos, sin dejar nada en el río.
- El ferroviario se llama ahora Pablo O Ferroviario.
- Arreglado en ordenador: con el relieve encendido no se veían las sombras del sol, el humo ni los halos de las farolas.

### Diciembre de 2026 · La historia, reescrita

- Hay un misterio, quién rompió la concha, y una respuesta que cambia a la Xacia. El Secaño nace de esa grieta y bebe lo que nadie recuerda.
- Los ocho personajes tienen un motivo para estar en Monforte y en la historia. Sofía, hermana de Uxío y nieta de Rosa, toca la gaita y guarda la canción de las cinco aceñas; David guarda las placas de vidrio de su abuelo; Brais recoge cuentos por la ribera; Rosa, Uxío, Pablo O Ferroviario y Pedro guardan los fragmentos; el del Hierro se lo dejaron a Pablo sus compañeros de los talleres. Doña Teresiña reconoce en una gota la voz de su madre, que cantaba el nombre de la quinta aceña.
- Los descubrimientos dan pistas del misterio. Las escamas son de la propia Xacia y las losas llevan el texto del pacto.
- El Cuaderno separa, en cada capítulo terminado, historia documentada, leyenda popular, naturaleza e invención.
- No cambian las mecánicas ni el orden de los pasos: las partidas guardadas siguen donde estaban.

### Diciembre de 2026 · Una melodía para cada sitio

- Veintiuna piezas nuevas, casi todas con melodía propia y siempre originales: la poza (el tema de la Xacia, que vuelve en el final), calles, plazas, la Compañía, la estación, el Malecón, el parque, el campo, San Vicente, tejados, amanecer, atardecer, noche, lluvia, niebla, bajo el agua, las persecuciones, el misterio, la fiesta, las noches de farolillos y la segunda parte del Secaño.
- Al quedarse en un sitio, las piezas se turnan y entre una y otra queda un rato solo con el sonido ambiente. Una misma pieza tarda unos cinco minutos en volver.
- Cada vuelta cambia un poco: otro instrumento, otro dibujo del arpa y una segunda voz.
- Al cambiar de zona, la pieza termina su frase antes de dar paso a la siguiente.

### Diciembre de 2026 · La noche de los farolillos

- Epílogo después del Secaño: la villa se reúne en San Vicente, cae la noche (se puede esperar o adelantar) y la Xacia suelta el primer farolillo. Están los ocho personajes de la historia.
- Escena final hecha con el propio juego y acompasada con una pieza celta nueva y original: los farolillos subiendo, la villa, los fuegos sobre el Parque dos Condes, el Cabe con las luces reflejadas y la Xacia de vuelta a su poza. Se puede saltar y volver a ver desde el Cuaderno.
- Desde entonces, cada noche despejada hay farolillos en la Torre da Homenaxe y, a ratos, fuegos artificiales. Antes del final no aparecen.
- Quien ya había terminado la historia entra directamente en el epílogo.
- Los fuegos se encienden poco a poco, sin destellos a pantalla completa.

### Diciembre de 2026 · Las dos músicas

- La primera música, más suave, vuelve al juego junto a la celta. Se alternan solas o se elige una en Opciones, «Estilo de la música».

### Diciembre de 2026 · Música celta

- Melodías nuevas, todas originales, con aire de jiga, muiñeira, marcha y canción lenta. Las llevan por turnos la flauta, el violín y la gaita con su ronco, con los adornos propios de esos instrumentos.
- El bodhrán marca el ritmo con la gaita, en el castillo, ante el Secaño y al cabalgar olas.

### Diciembre de 2026 · Música, interfaz y rendimiento

- Música original que el propio juego toca, sin archivos de sonido. Hay ocho piezas: calles, río y parques, castillo, tejados, noche, lluvia, bajo el agua y el Secaño. Al cabalgar olas entran el bombo y la pandereta, y en las conversaciones baja.
- El volumen de la música se ajusta aparte del sonido general.
- El menú tiene apartados de Opciones y Controles, y en pausa todo queda más a mano.
- Los botones muestran lo que hacen en cada momento (saltar, ola, planear, bucear) y si el golpe de cola está listo.
- La partida guarda el lugar exacto y el objetivo del capítulo. Cambiar la calidad recarga el juego y se sigue en el mismo sitio.
- Al salir de la pestaña o apagar la pantalla, el juego se pausa y calla.
- La calidad baja dibuja menos a lo lejos, detrás de la niebla. Si el juego va lento, avisa una vez de dónde cambiar la calidad.

### Diciembre de 2026 · Presentación de la historia

- Cada capítulo se abre con una tarjeta (número, título y recuerdo de lo anterior) y una escena corta. Hay escenas propias para los fragmentos de la concha, la aparición del Secaño y el final.
- En las conversaciones la cámara encuadra a los dos personajes, la Xacia gesticula y los retratos cambian de expresión, parpadean y mueven la boca.
- El diálogo muestra cuántas frases quedan y se puede saltar entero. Las escenas también se saltan.
- El objetivo muestra los pasos del capítulo y la distancia.
- Opciones nuevas en pausa: escenas sí o no, y letra de los diálogos normal o grande.
- Corregido: los reflejos del cielo se perdían al alejarse del centro del mapa, y con ellos la luz de las paredes en sombra. Ahora son iguales en toda la villa.

### Diciembre de 2026 · Olas en lugar de cuerda

- La cuerda de agua desaparece. En el aire, mantener el botón de salto llama una ola que lleva a la Xacia en arco hacia delante y hacia arriba, sin engancharse a nada.
- Al soltar conserva la inercia. Soltar cerca de la cresta da más impulso, y encadenar olas sin tocar el suelo aumenta la velocidad.
- Si la ola choca con una fachada, la lanza pared arriba.
- Mientras va en la ola o salta desde ella tiene cola de xacia.
- El golpe de cola impulsa también hacia arriba, en el suelo y en el aire.

### Diciembre de 2026 · Descubrimientos y secretos

- 27 descubrimientos en cinco colecciones: recuerdos en el fondo del río, objetos perdidos, escamas en los tejados, inscripciones en losas de piedra y criaturas que se hacen amigas. Son inventados para el juego, no historia real.
- Un aviso discreto indica la distancia cuando hay algo cerca, y si queda más arriba o más abajo.
- Cuaderno del Cabe, con lo encontrado, una pista de lo que falta y los tres fragmentos de la concha.
- Completar una colección da una recompensa: ver más lejos bajo el agua, marco de postal en el modo foto, olas doradas, doble impulso de cola en el aire o pingotas que te acompañan por toda la villa.
- Lo encontrado se conserva al empezar una partida nueva. La historia no depende de ello.

### Diciembre de 2026 · Mundo y ambientación

- Tiempo despejado, nublado, con lluvia o con niebla. Cambia solo o se fija en el menú. La lluvia salpica el suelo y el río, y las losas tardan en secarse.
- Palomas en las plazas, patos con sus crías, golondrinas de día, murciélagos y luciérnagas de noche, gatos y mariposas. Huyen o se acercan según cómo se mueva la Xacia.
- Pingotas: gotas de agua vivas, inventadas para el juego, que salen del Cabe y la acompañan un rato.
- Árboles con hojas que se mueven con el viento, hierba y flores que se apartan al pasar (calidad media y alta) y chimeneas en los tejados.
- Sonido ambiental distinto en calles, zonas verdes, tejados y orilla, y voces de los animales.
- El viaje rápido a la estación llega frente a su fachada. El hostal vecino ya tiene ventanas en sus cuatro lados.

### Diciembre de 2026 · Movimiento, cámara y río

- Movimiento con inercia, salto más o menos alto según se mantenga el botón, margen para saltar al borde de un tejado y golpe de cola. Se comporta igual en equipos rápidos y lentos.
- La Xacia ya no atraviesa edificios ni da tirones al moverse.
- La cámara no entra en los edificios, busca otro ángulo en sitios estrechos y tiene tres distancias.
- Buceo en el Cabe, con fondo, rocas, plantas y peces. Se pasa por debajo de todos los puentes, también por los arcos de la Ponte Vella.
- Cambios de postura suaves y poses nuevas de celebración, golpe y aterrizaje.
- Modo foto con encuadre, zoom, tres poses y descarga de la imagen.
- Ayuda de controles al empezar la historia, volumen y velocidad de la cámara.
- Cerrar un diálogo ya no provoca un salto.

### Diciembre de 2026 · Fachadas de la Rúa do Cardeal

- Números 38, 40 y 44 rehechos a partir de fotos: casa de piedra con pilastras, frontones y balcón de balaústres (óptica, librería, tienda de hierbas y portal), casa de granito del fotógrafo con balcones de forja, y el edificio alto del banco. Rótulos inventados.

### Diciembre de 2026 · Colexio dos Escolapios

- Fachada nueva a partir de fotos: dos torres, iglesia central con columnas y frontón, galería de arcos, cúpula y remates de bola en granito dorado.
- Gran explanada empedrada delante y, después, jardines con bojes redondeados y macizos de flores fucsias.
- De noche la fachada se ilumina en tonos dorados y el cielo tiene más estrellas y Vía Láctea.
- El fragmento de la Piedra del capítulo 6 está ahora en lo alto de la iglesia del Colexio.
- Los patios, la parte trasera y los laterales son imaginados: las fotos solo muestran el frente.

### Diciembre de 2026 · Torre da Homenaxe y San Vicente do Pino

- Edificios nuevos a partir de fotos, colocados según su planta real: la torre con sus almenas, el monasterio con portada y claustro, y la iglesia con contrafuertes y campanario.
- Alrededor: muralla almenada con cubo, puerta en arco, césped con plátanos podados, escalinata y suelo de losas. Ya no hay muralla redonda.
- Se puede trepar a la torre, al monasterio, a la iglesia y al campanario.
- Son imaginados la parte trasera del monasterio, el claustro y dos caras de la torre, que las fotos no enseñan.

### Diciembre de 2026 · Estación y muro de los Escolapios

- Estación con sus siete cuerpos según la planta real: paredes blancas, granito, carpintería azul, cuerpo central de tres pisos con chimeneas. Plaza de adoquín, acera con bandas rosadas y farolas azules. Rótulos inventados y sin logotipos.
- A la izquierda de los Escolapios: portada con frontón curvo, muro de piedra y calle empedrada.
- El lado de los andenes es imaginado: las fotos solo enseñan la plaza.

### Pendiente

- Comprobar en móviles reales la fluidez, el sonido y los controles táctiles. Hasta ahora se ha probado en un navegador automático sin tarjeta gráfica.
- En callejones muy estrechos la cámara todavía se acerca mucho a la Xacia.
- La Xacia no puede entrar en los edificios, así que no hay sonido de interiores.
- Escuchar la música con altavoces y auriculares reales: se ha medido el volumen, pero nadie la ha oído aún.

## Relieve en el móvil

En los móviles el juego va sin el relieve detallado del terreno (`js/relevo.js`), porque en algunos daba pantallazos blancos y negros. El monte de San Vicente se conserva. En ordenador el relieve sigue activo. Para comparar en cualquier equipo: `?relevo=on` o `?relevo=off` en la dirección.

## Fuentes de la historia

- Lemavos, Dactonio, irmandiños, el nombre Chalibe, el tren y los talleres: [Historia de Monforte, Concello](https://www.monfortedelemos.es/web/sites/default/files/pdf/Historia_Completa_Gallego.pdf).
- Las cinco aceñas de 1753: [Monforte a la luz del catastro](https://www.estudioshistoricos.com/wp-content/uploads/2018/11/monforte_a_la_luz_del_catastro.pdf).
- [Leyenda de las xacias](https://turismo.ribeirasacra.org/en/the-xacias-and-the-fish-men-legend), [corona de fuego](https://turismo.ribeirasacra.org/en/the-crown-of-fire), [Ponte Vella](https://turismo.ribeirasacra.org/en/old-bridge-monforte-de-lemos) y [Colegio](https://turismo.ribeirasacra.org/en/school-of-our-lady-of-la-antigua): Turismo Ribeira Sacra.
- [Parque dos Condes](https://www.turismo.gal/recurso/-/detalle/31815/parque-dos-condes-e-monte-san-vicente): Turismo de Galicia, y [Galicia pueblo a pueblo](https://galiciapuebloapueblo.blogspot.com/2022/06/parque-de-los-condes-monforte-de-lemos.html) (1995).
- Rúa dos Ferreiros en 1316: [Do burgo do Pino á vila de Monforte, Cuadernos de Estudios Gallegos](https://estudiosgallegos.revistas.csic.es/index.php/estudiosgallegos/article/download/416/423/424).
- Venta del cuadro en 1913: [College of Nosa Señora da Antiga, Wikipedia](https://en.wikipedia.org/wiki/College_of_Nosa_Se%C3%B1ora_da_Antiga).
- Dedicatoria de Cervantes: [Centro Virtual Cervantes](https://cvc.cervantes.es/literatura/clasicos/quijote/edicion/parte2/portada/default.htm).
- [Lavanderas](https://www.elprogreso.es/articulo/ribeira-sacra/parte-pasado-monforte-60-fotografias/202403011138221735353.html), [nutrias y cangrejos](https://www.elprogreso.es/articulo/ribeira-sacra/nutria-buceadora-espectaculo-rio-monforte/202504140919501866372.html) y [recuperación de la ribera](https://www.elprogreso.es/articulo/ribeira-sacra/monforte-crea-recursos-medioambientales/202212081653431623027.html): El Progreso.
- Muros del cauce: [informe del Ministerio, 2013](https://miteco.gob.es/content/dam/miteco/es/agua/planes-y-estrategias/informes-de-viabilidad-de-obras-hidraulicas/IV_RIO%20CABE_tcm30-81984.PDF).

Monumentos del Cuaderno:

- [Torre](https://turismo.ribeirasacra.org/en/keep-museum), [conjunto de San Vicente](https://turismo.ribeirasacra.org/conjunto-monumental-san-vicente-do-pino) (pazo, incendio de 1672, sepulcro de 1334), [monasterio](https://turismo.ribeirasacra.org/monasterio-san-vicente-do-pino) y [A Régoa](https://turismo.ribeirasacra.org/convento-de-santo-domingo-da-regoa): Turismo Ribeira Sacra. El taller de cañones de 1809, en la historia del Concello, que recoge dos versiones del lugar.
- Santa Clara: [Museos de Galicia](https://museos.xunta.gal/en/clarisas-monforte) (1622) y [Turismo Ribeira Sacra](https://turismo.ribeirasacra.org/en/museum-of-sacred-art-of-the-clarisas-in-monforte), que da 1662, fecha imposible porque el conde ya había muerto.
- Antiguo Liceo: texto de Oscar, [El Progreso, el edificio](https://www.elprogreso.es/articulo/ribeira-sacra/venta-antiguo-liceo-monforte-reconvertido-edificio-apartamentos/202602061251301943865.html) (riada de 1909, terminado en 1911, juzgado y registro), [El Progreso, el viceconsulado alemán](https://www.elprogreso.es/articulo/ribeira-sacra/conoce-aqui-curiosa-historia-viceconsul-aleman-que-echo-raices-monforte/202603091058251951485.html) y [Jrcasan](http://www.jrcasan.com/MONFORTE/malecon/maleconpgoyanes.htm).
- Ponte Vella, riada de 1909 y Malecón: [El puente viejo y los desbordamientos del Cabe](https://galicia.swred.com/monforte_lemos_puente.htm) y [Jrcasan](http://www.jrcasan.com/MONFORTE/malecon/maleconpgoyanes.htm) (1929).
- Muralla y puertas: [Turismo Ribeira Sacra](https://turismo.ribeirasacra.org/en/medieval-walls), [Páxinas Galegas](https://www.paxinasgalegas.es/fiestas/la-muralla-de-monforte-de-lemos-4877.html) y [Rede de Xudarías](https://redjuderias.org/wp-content/uploads/2020/03/M.Lemos19320.pdf), que también sitúa las casas de los Gaibor.
- Estación: [Turismo de Galicia](https://blog.turismo.gal/?p=8969).
- Puertas: [muralla, Turismo Ribeira Sacra](https://turismo.ribeirasacra.org/muralla-medieval), [Páxinas Galegas](https://www.paxinasgalegas.es/fiestas/la-muralla-de-monforte-de-lemos-monforte-de-lemos-4877.html) y [Red de Juderías](https://redjuderias.org/wp-content/uploads/2023/04/Monforte-Lemos-Portuges.pdf) (Porta Nova, 1470-1486).
- Casa de los Gaibor: el [Anuario Brigantino 27](https://dialnet.unirioja.es/descarga/articulo/1399815.pdf) la sitúa nada más cruzar la Porta da Alcazaba; la [Red de Juderías](https://redjuderias.org/monforte-de-lemos-2/), en la Rúa Falagueira. El juego sigue la primera.
- Museo do Ferrocarril: [Páxinas Galegas](https://www.paxinasgalegas.es/fiestas/museo-do-ferrocarril-monforte-de-lemos-18954.html) y [Turismo Ribeira Sacra](https://turismo.ribeirasacra.org/en/galicia-railway-museum) (38 vías; Turismo de Galicia dice 40).
- Cruceiro: [Turismo Ribeira Sacra](https://turismo.ribeirasacra.org/en/cross-of-the-campo-de-santo-antonio). Casa do Concello: [Jrcasan](http://www.jrcasan.com/MONFORTE/sanantonio/santonio.htm) y [El Progreso](https://www.elprogreso.es/articulo/ribeira-sacra/ano-grandes-cambios-monforte/202609130500001997339.html).

La basura y la falta de agua de la historia son ficción: no describen el estado real del Cabe.

## Créditos del mapa

- © colaboradores de OpenStreetMap (ODbL).
- Edificios: Dirección General del Catastro, servicio INSPIRE (CC BY 4.0).
- Relieve y alturas: Instituto Geográfico Nacional (CC BY 4.0).

Los datos están transformados para el juego. **El mapa no es información catastral oficial.** Los archivos originales del Catastro y del IGN no se incluyen ni deben subirse a este repositorio.

Motor 3D: three.js r128 (licencia MIT). Los personajes son inventados; Anxo O dos Contos es un homenaje a quienes llevan los cuentos de pueblo en pueblo, y no implica la participación ni el respaldo de nadie.
