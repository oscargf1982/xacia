'use strict';
/* ==========================================================
   A lenda da Xacia do Cabe · idiomas: galego (orixinal) e castelán
   O xogo está escrito en galego. A táboa CASTELAN leva cada texto
   galego á súa versión en castelán; o que non está na táboa
   amósase tal cal. {0}, {1}... son os ocos que enche o xogo.
   Se cambias unha frase en galego, cambia tamén aquí a súa clave.
   ========================================================== */
const CASTELAN = {
  /* ---- título, menú e axuda ---- */
  'A lenda da Xacia do Cabe': 'La leyenda de la Xacia del Cabe',
  'Monforte de Lemos · Terra de Lemos': 'Monforte de Lemos · Tierra de Lemos',
  'do Cabe': 'del Cabe', 'A Cuncha do Pacto': 'La Concha del Pacto',
  'Erguendo a Torre da Homenaxe…': 'Levantando la Torre del Homenaje…',
  'Pintando texturas de granito e lousa…': 'Pintando texturas de granito y pizarra…',
  'Trazando o río Cabe e as rúas…': 'Trazando el río Cabe y las calles…',
  'Chamando aos veciños e ao tráfico…': 'Llamando a los vecinos y al tráfico…',
  'O Cabe cala. Unha xacia esperta na poza da Ponte Vella coa súa cuncha rachada en tres. Quen llo fixo? En Monforte hai quen o sabe, pero non llo vai dicir tan axiña.':
    'El Cabe calla. Una xacia despierta en la poza de la Ponte Vella con su concha rota en tres. ¿Quién se lo hizo? En Monforte hay quien lo sabe, pero no se lo va a decir tan pronto.',
  'Xogar': 'Jugar', 'Comezar de novo': 'Empezar de nuevo', 'Volver á Ponte Vella': 'Volver a la Ponte Vella',
  'Seguir a historia': 'Seguir la historia', 'Nadar en liberdade': 'Nadar en libertad', 'Perderás o progreso. Seguro?': 'Perderás el progreso. ¿Seguro?',
  'Unha historia en {0} capítulos': 'Una historia en {0} capítulos', 'Historia rematada': 'Historia terminada', 'Capítulo {0} de {1}': 'Capítulo {0} de {1}',
  'Instalar no móbil': 'Instalar en el móvil', 'como app, a pantalla completa': 'como app, a pantalla completa',
  'Abre esta páxina en Chrome, toca o menú ⋮ e escolle «Instalar aplicación» ou «Engadir á pantalla de inicio». Se xa a instalaches, ábrea dende a súa icona.':
    'Abre esta página en Chrome, toca el menú ⋮ y elige «Instalar aplicación» o «Añadir a pantalla de inicio». Si ya la instalaste, ábrela desde su icono.',
  'Tempo': 'Tiempo', 'Calidade': 'Calidad', 'Mañá · 10:00': 'Mañana · 10:00', 'Solpor · 18:36': 'Atardecer · 18:36', 'Noite · 22:30': 'Noche · 22:30',
  'Toca ou preme Espazo para saltar': 'Toca o pulsa Espacio para saltar', 'Saltar conversa': 'Saltar conversación', 'Escenas': 'Escenas', 'Completas': 'Completas', 'Sen escenas': 'Sin escenas', 'Letra dos diálogos': 'Letra de los diálogos', 'Grande': 'Grande',
  'Capítulo {0} de {1}': 'Capítulo {0} de {1}', '{0} de 3 anacos': '{0} de 3 fragmentos', 'A sede sen fondo': 'La sed sin fondo', 'Apaga os cinco ollos': 'Apaga los cinco ojos', 'A lenda da': 'La leyenda de la', 'Xacia do Cabe': 'Xacia del Cabe', 'A historia ata aquí': 'La historia hasta aquí', 'Agora: {0}': 'Ahora: {0}', 'En marcha': 'En marcha', 'Praza de España': 'Praza de España',
  'Descubrimentos': 'Descubrimientos', 'Caderno do Cabe': 'Cuaderno del Cabe', 'Mapa · viaxe rápida · descubrimentos': 'Mapa · viaje rápido · descubrimientos', 'Marco': 'Marco', '{0} de {1} descubertos': '{0} de {1} descubiertos', 'A cuncha do pacto': 'La concha del pacto', 'Anaco da Auga': 'Fragmento del Agua', 'Anaco do Ferro': 'Fragmento del Hierro', 'Anaco da Pedra': 'Fragmento de la Piedra', 'Recompensa:': 'Recompensa:', 'Colección completa': 'Colección completa', 'Todos os segredos': 'Todos los secretos', 'Gardiá do Cabe': 'Guardiana del Cabe', 'O río xa non ten nada que che agochar. Agora gardádelo a medias.': 'El río ya no tiene nada que esconderte. Ahora lo guardáis a medias.', 'Algo brilla preto': 'Algo brilla cerca', 'Os obxectos, as inscricións e as pingotas son inventados. A campá asulagada, as mouras e a coroa de lume veñen de lendas populares.': 'Los objetos, las inscripciones y las pingotas son inventados. La campana sumergida, las mouras y la corona de fuego vienen de leyendas populares.',
  'Claro': 'Despejado', 'Cambia só': 'Cambia solo', 'Nubrado': 'Nublado', 'Néboa': 'Niebla', 'Escampa': 'Escampa', 'Anúbrase': 'Se nubla', 'Empeza a chover': 'Empieza a llover', 'Baixa a néboa do Cabe': 'Baja la niebla del Cabe', 'Chuvia galega': 'Lluvia gallega', 'Baixa': 'Baja',
  'A calidade cámbiase ao cargar o xogo de novo. A partida queda gardada.': 'La calidad cambia al cargar el juego de nuevo. La partida queda guardada.', 'Aplicar agora': 'Aplicar ahora',
  'Epílogo': 'Epílogo', 'A noite dos farois': 'La noche de los farolillos', 'Sobe a San Vicente': 'Sube a San Vicente', 'Agarda a que caia a noite': 'Espera a que caiga la noche', 'Que caia a noite': 'Que caiga la noche', 'Solta o teu farol': 'Suelta tu farolillo', 'Soltar o farol': 'Soltar el farolillo', 'Volver ver a noite dos farois': 'Volver a ver la noche de los farolillos',
  'Ao día seguinte, a nova correu de porta en porta: o Secaño marchou, e o río baixa san.': 'Al día siguiente, la noticia corrió de puerta en puerta: el Secaño se ha ido, y el río baja sano.',
  'Dona Sabela mandoume recado: ao caer a noite, todos a San Vicente. Nunca me convidaran a unha festa.': 'Doña Sabela me mandó recado: al caer la noche, todos a San Vicente. Nunca me habían invitado a una fiesta.',
  'Chegaches! Mira canta xente. Hoxe ninguén quixo quedar na casa.': '¡Has llegado! Mira cuánta gente. Hoy nadie quiso quedarse en casa.', 'Todos estes viñeron polo río?': '¿Todos estos han venido por el río?',
  'Polo río e por ti. Cada un trouxo un farol de papel. En canto caia a noite, soltámolos xuntos.': 'Por el río y por ti. Cada uno trajo un farolillo de papel. En cuanto caiga la noche, los soltamos juntos.',
  'Podes seguir cabalgando ondas por Monforte canto queiras. Os farois volverán cada noite.': 'Puedes seguir cabalgando olas por Monforte cuanto quieras. Los farolillos volverán cada noche.',
  'Na Torre da Homenaxe están soltando farois': 'En la Torre da Homenaxe están soltando farolillos',
  'Opcións': 'Opciones', 'Controis': 'Controles', 'Volver': 'Volver', 'Sen música': 'Sin música', 'Estilo da música': 'Estilo de la música', 'As dúas, por quendas': 'Las dos, por turnos', 'Celta': 'Celta', 'Galega': 'Gallega', 'A partida gárdase soa neste navegador': 'La partida se guarda sola en este navegador', 'Descubrimentos: {0} de {1}': 'Descubrimientos: {0} de {1}',
  'Subir': 'Subir', 'Soltar': 'Soltar', 'Planear': 'Planear', 'Onda': 'Ola', 'Saltar': 'Saltar', 'Mergullar': 'Bucear', 'Impulso': 'Impulso', 'Cola': 'Cola', 'cola': 'cola',
  'Vai amodo? En Pausa, Opcións, proba a calidade media': '¿Va lento? En Pausa, Opciones, prueba la calidad media', 'Vai amodo? En Pausa, Opcións, proba a calidade baixa': '¿Va lento? En Pausa, Opciones, prueba la calidad baja',
  'Moverse · trepar polas fachadas': 'Moverse · trepar por las fachadas', 'Espazo': 'Espacio', 'Rato': 'Ratón',
  'Saltar (mantén: máis alto e planear); outra vez no aire e mantén: unha onda lévate': 'Saltar (mantén: más alto y planear); otra vez en el aire y mantén: una ola te lleva',
  'Cámara (clic para capturar); a roda achega e afasta': 'Cámara (clic para capturar); la rueda acerca y aleja', 'Mapa · viaxe rápida': 'Mapa · viaje rápido', 'Panca: moverse e trepar': 'Palanca: moverse y trepar',
  'Auga: saltar (mantén: planear); outra vez no aire, onda': 'Agua: saltar (mantén: planear); otra vez en el aire, ola',
  'Mapa e viaxe rápida': 'Mapa y viaje rápido', 'Xirar a cámara': 'Girar la cámara',
  'Plano da cidade: datos © colaboradores de': 'Plano de la ciudad: datos © colaboradores de',
  '(ODbL). Volumetría dos edificios elaborada a partir de datos da': '(ODbL). Volumetría de los edificios elaborada a partir de datos de la',
  '(CC BY 4.0). Relevo do terreo e alturas dos edificios elaborados a partir do MDT02 e do MDSnE2,5 do PNOA-LiDAR, ©': '(CC BY 4.0). Relieve del terreno y alturas de los edificios elaborados a partir del MDT02 y del MDSnE2,5 del PNOA-LiDAR, ©',
  '(CC BY 4.0). O mapa é unha recreación para xogar: non é información catastral oficial.': '(CC BY 4.0). El mapa es una recreación para jugar: no es información catastral oficial.',
  'Historia, personaxes e música orixinais: calquera parecido con persoas reais é casual. Cidade recreada a escala reducida.':
    'Historia, personajes y música originales: cualquier parecido con personas reales es casual. Ciudad recreada a escala reducida.',

  'Impulso da cola; no río, mergullarse (mantén para baixar)': 'Impulso de la cola; en el río, sumergirse (mantén para bajar)', 'Cola: impulso; no río, mergullarse': 'Cola: impulso; en el río, sumergirse',
  'Xiro da cámara': 'Giro de la cámara', 'Amodo': 'Lento', 'Rápido': 'Rápido', 'Son': 'Sonido', 'Baixo': 'Bajo', 'Sen son': 'Sin sonido',
  /* ---- modo foto ---- */
  'Modo foto': 'Modo foto', 'Gardar foto': 'Guardar foto', 'Saír': 'Salir', 'Foto gardada nas descargas': 'Foto guardada en las descargas', 'Non se puido gardar a foto': 'No se ha podido guardar la foto',
  'Rato: xirar · WASD: mover · Q e E: baixar e subir · roda: distancia · F: gardar · Esc: saír': 'Ratón: girar · WASD: mover · Q y E: bajar y subir · rueda: distancia · F: guardar · Esc: salir',
  'Afastar o zoom': 'Alejar el zoom', 'Achegar o zoom': 'Acercar el zoom', 'Baixar a cámara': 'Bajar la cámara', 'Subir a cámara': 'Subir la cámara',

  /* ---- pantalla de xogo, mapa e viaxe ---- */
  'Viaxe rápida': 'Viaje rápido', 'Espazo / toque para continuar ▸': 'Espacio / toque para continuar ▸',
  'Arrastra para moverte · roda ou belisca para ampliar · toca para marcar destino no GPS': 'Arrastra para moverte · rueda o pellizca para ampliar · toca para marcar destino en el GPS',
  'EU': 'YO', 'Centrar en min': 'Centrar en mí', 'Pechar': 'Cerrar', 'auga': 'agua',
  'Xira o móbil en horizontal para xogar': 'Gira el móvil en horizontal para jugar', 'Por onde queres saír da auga?': '¿Por dónde quieres salir del agua?',
  'Mando conectado': 'Mando conectado', 'Cámara: preto': 'Cámara: cerca', 'Cámara: media': 'Cámara: media', 'Cámara: lonxe': 'Cámara: lejos',
  'Destino marcado no GPS': 'Destino marcado en el GPS', 'Chegaches ao destino': 'Has llegado al destino', 'Ai! Coidado co tráfico': '¡Ay! Cuidado con el tráfico',
  'Chegando ao destino': 'Llegando al destino', 'Xira á dereita': 'Gira a la derecha', 'Xira á esquerda': 'Gira a la izquierda', 'Dá a volta': 'Da la vuelta', 'Segue recto': 'Sigue recto',
  'Nada con W A S D; o rato xira a cámara': 'Nada con W A S D; el ratón gira la cámara', 'Nada coa panca; arrastra o dedo para xirar a cámara': 'Nada con la palanca; arrastra el dedo para girar la cámara',
  'Mantén E para mergullarte': 'Mantén E para sumergirte', 'Mantén COLA para mergullarte': 'Mantén COLA para sumergirte',
  'Mantén Espazo para subir: se vas con présa, saes da auga dun chimpo': 'Mantén Espacio para subir: si vas deprisa, sales del agua de un salto', 'Mantén AUGA para subir: se vas con présa, saes da auga dun chimpo': 'Mantén AGUA para subir: si vas deprisa, sales del agua de un salto',
  'Vai á beira e salta con Espazo': 'Ve a la orilla y salta con Espacio', 'Vai á beira e salta con AUGA': 'Ve a la orilla y salta con AGUA',
  'Solta na crista e volve premer: encadea ondas': 'Suelta en la cresta y vuelve a pulsar: encadena olas',
  'No aire, preme Espazo outra vez e mantén: unha onda lévate': 'En el aire, pulsa Espacio otra vez y mantén: una ola te lleva', 'No aire, preme AUGA outra vez e mantén: unha onda lévate': 'En el aire, pulsa AGUA otra vez y mantén: una ola te lleva',
  'E no aire: impulso da cola. Sen dirección, vai cara arriba': 'E en el aire: impulso de la cola. Sin dirección, va hacia arriba', 'COLA no aire: impulso. Sen dirección, vai cara arriba': 'COLA en el aire: impulso. Sin dirección, va hacia arriba',
  'Mantén Espazo ao caer e planearás': 'Mantén Espacio al caer y planearás', 'Mantén AUGA ao caer e planearás': 'Mantén AGUA al caer y planearás', 'Quitar axuda ✕': 'Quitar ayuda ✕',
  'A Xacia do Cabe · modo libre: percorre a vila ao teu xeito': 'La Xacia del Cabe · modo libre: recorre la villa a tu manera',
  'A XACIA DO CABE': 'LA XACIA DEL CABE', 'CAPÍTULO {0} DE {1}': 'CAPÍTULO {0} DE {1}', 'CAPÍTULO SUPERADO': 'CAPÍTULO SUPERADO',
  'Fin · o río segue a correr': 'Fin · el río sigue corriendo', 'Podes seguir cabalgando ondas por Monforte canto queiras.': 'Puedes seguir cabalgando olas por Monforte cuanto quieras.',

  'Perdeuse o contexto WebGL (memoria gráfica esgotada?). Proba calidade Baixa e recarga.': 'Se ha perdido el contexto WebGL (¿memoria gráfica agotada?). Prueba la calidad Baja y recarga.',

  /* ---- lugares (as rúas e os topónimos quedan co seu nome oficial, en galego) ---- */
  'Castelo': 'Castillo', 'CASTELO': 'CASTILLO', 'ESTACIÓN': 'ESTACIÓN', 'CONCELLO': 'AYUNTAMIENTO', 'EMBARCADOIRO': 'EMBARCADERO',
  'Castelo de San Vicente': 'Castillo de San Vicente', 'Castelo de Monforte de Lemos': 'Castillo de Monforte de Lemos', 'Torre da Homenaxe': 'Torre del Homenaje', 'Torre Pequena': 'Torre Pequeña',
  'Torre da Homenaxe e Mosteiro': 'Torre del Homenaje y Monasterio', 'Colexio da Compañía': 'Colegio de la Compañía', 'Colexio da Compañía (Escolapios)': 'Colegio de la Compañía (Escolapios)', 'Colexio dos Escolapios': 'Colegio de los Escolapios',
  'Santa Clara e Praza Dr. Goyanes': 'Santa Clara y Praza Dr. Goyanes', 'Bares e terrazas': 'Bares y terrazas', 'Plataneiros e varanda sobre o Cabe': 'Plataneros y barandilla sobre el Cabe', 'A gran fonte': 'La gran fuente',
  'Andéns e Museo do Ferrocarril': 'Andenes y Museo del Ferrocarril', 'Ponte Vella sobre o Cabe': 'Ponte Vella sobre el Cabe', 'Mosteiro de Santa Clara': 'Monasterio de Santa Clara', 'Convento das Clarisas': 'Convento de las Clarisas',
  'Museo do Ferrocarril': 'Museo del Ferrocarril', 'Colexio Ferroviario': 'Colegio Ferroviario', 'Colexio Privado Ferroviario': 'Colegio Privado Ferroviario', 'Colexio Privado Torre de Lemos': 'Colegio Privado Torre de Lemos', 'Colexio da Nosa Señora da Antiga': 'Colegio de Nuestra Señora de la Antigua',
  'Auditorio e Conservatorio Mestre Ibáñez': 'Auditorio y Conservatorio Mestre Ibáñez', 'Pista de volei praia': 'Pista de vóley playa', 'Oficina do Peregrino': 'Oficina del Peregrino', 'Casa do Concello': 'Casa Consistorial', 'Concello de Monforte de Lemos': 'Ayuntamiento de Monforte de Lemos',
  'Club Fluvial · volei praia': 'Club Fluvial · vóley playa', 'Estación de Autobuses de Monforte de Lemos': 'Estación de Autobuses de Monforte de Lemos',
  'Beira do río Cabe': 'Orilla del río Cabe', 'Ponte sobre o Cabe': 'Puente sobre el Cabe', 'Val de Lemos': 'Valle de Lemos',
  'Pazo dos Condes de Lemos': 'Palacio de los Condes de Lemos', 'Hopital Público de Monforte de Lemos': 'Hospital Público de Monforte de Lemos', 'Centro de Maiores': 'Centro de Mayores', 'Residencia da Terceira Idade': 'Residencia de la Tercera Edad',
  'Igrexa de Santa María da Régoa': 'Iglesia de Santa María da Régoa', 'Igrexa do Sagrado Corazón de Xesús': 'Iglesia del Sagrado Corazón de Jesús', 'Igrexa de San Vicente do Pino': 'Iglesia de San Vicente do Pino', 'Igrexa de San Antón': 'Iglesia de San Antón',
  'Capela de San Lázaro': 'Capilla de San Lázaro', 'Capela de San Pedro': 'Capilla de San Pedro', 'Centro de Saúde de Monforte de Lemos': 'Centro de Salud de Monforte de Lemos', 'Pavillón Polideportivo Municipal da Pinguela': 'Pabellón Polideportivo Municipal da Pinguela',
  'Praza de Abastos': 'Plaza de Abastos', 'Oficina da Confederación Hidrográfica do Norte': 'Oficina de la Confederación Hidrográfica del Norte', 'Edificio Multiúsos de Monforte de Lemos': 'Edificio Multiusos de Monforte de Lemos', 'Hospital do Santo Espírito': 'Hospital del Santo Espíritu',
  'Muíño de Acea de Covas': 'Molino de Acea de Covas', 'Muíño de Acea da Pena': 'Molino de Acea da Pena', 'Aparcadoiro da Estación': 'Aparcamiento de la Estación', 'Área Recreativa do Río Cabe': 'Área Recreativa del Río Cabe', 'Parque da Gardería': 'Parque de la Guardería', 'Parque do Hospital': 'Parque del Hospital', 'Instalacións Deportivas Álex Blanco Regalado': 'Instalaciones Deportivas Álex Blanco Regalado',

  /* ---- personaxes ---- */
  'A Xacia': 'La Xacia', 'O Secaño': 'El Secaño', 'Dona Sabela': 'Doña Sabela', 'Breixo o Gaiteiro': 'Breixo el Gaitero', 'Nuno o Retratista': 'Nuno el Retratista', 'Brais o Recolledor': 'Brais el Recolector', 'Anxo o Ferroviario': 'Anxo el Ferroviario', 'Dona Herminia': 'Doña Herminia',
  'O río fala baixiño, pero fala.': 'El río habla bajito, pero habla.', 'Unha muiñeira sen río soa a zapato mollado.': 'Una muiñeira sin río suena a zapato mojado.', 'Non podo parar! É longo de explicar!': '¡No puedo parar! ¡Es largo de explicar!',
  'Unha foto é un río que se está quedo. Por iso hai que mirala amodo.': 'Una foto es un río que se está quieto. Por eso hay que mirarla despacio.', 'Un conto que non se conta dúas veces xa vai camiño de perderse.': 'Un cuento que no se cuenta dos veces ya va camino de perderse.',
  'As vías lembran todos os trens que pasaron.': 'Las vías recuerdan todos los trenes que han pasado.', 'Xornal, caramelos ou conversa? A conversa págase con outra.': '¿Periódico, caramelos o conversación? La conversación se paga con otra.', 'De noite varro as follas. De día volven caer.': 'De noche barro las hojas. De día vuelven a caer.',

  /* ---- a historia, por orde (xaciahistoria.js) ---- */
  'A cuncha rachada': 'La concha rota',
  'Douscentos anos durmindo na poza da Ponte Vella, e espértame a sede. A unha xacia! No medio dun río!': 'Doscientos años durmiendo en la poza de la Ponte Vella, y me despierta la sed. ¡A una xacia! ¡En medio de un río!',
  'Contan que cando os lemavos vivían no castro de San Vicente fixeron un pacto co Cabe: a xente coidaba a auga, e a auga coidaba o val. Selárono cunha cuncha de ouro.': 'Cuentan que cuando los lemavos vivían en el castro de San Vicente hicieron un pacto con el Cabe: la gente cuidaba el agua, y el agua cuidaba el valle. Lo sellaron con una concha de oro.',
  'A cuncha lévoa eu ao pescozo. Está rachada, fáltanlle tres anacos e non lembro como foi. Tiveron que ser eles: a xente de terra rompe canto lle deixan.': 'La concha la llevo yo al cuello. Está rota, le faltan tres fragmentos y no recuerdo cómo fue. Tuvieron que ser ellos: la gente de tierra rompe todo lo que le dejan.',
  'E o Cabe cala. Un río calado é mala cousa. Vou subir á torre, a ver quen lle está a beber a voz.': 'Y el Cabe calla. Un río callado es mala cosa. Voy a subir a la torre, a ver quién se le está bebiendo la voz.',
  'Sobe á Torre da Homenaxe': 'Sube a la Torre del Homenaje',
  'Aí está. Unha sombra seca que repta río arriba, cara a onde nace. Por onde pasa, a auga esquece o camiño.': 'Ahí está. Una sombra seca que repta río arriba, hacia donde nace. Por donde pasa, el agua olvida el camino.',
  'Chámanlle o Secaño. Non trae lume nin espada: vai detrás do que xa ninguén lembra, e bébeo.': 'Lo llaman el Secaño. No trae fuego ni espada: va detrás de lo que ya nadie recuerda, y se lo bebe.',
  'Esta torre botárona abaixo os irmandiños, no século XV. Logo tivérona que erguer as mesmas mans.': 'Esta torre la derribaron los irmandiños, en el siglo XV. Luego tuvieron que levantarla las mismas manos.',
  'As mesmas mans... Pois que vaian collendo práctica. O anaco da Auga, o do Ferro e o da Pedra: vanmos devolver un por un.': 'Las mismas manos... Pues que vayan cogiendo práctica. El fragmento del Agua, el del Hierro y el de la Piedra: me los van a devolver uno por uno.',
  'A regra das lavandeiras': 'La regla de las lavanderas',
  'A cuncha treme cara ao Malecón: o anaco da Auga anda preto. Alí hai unha muller cun cesto de herbas que lle fala ao río. E non parece que agarde resposta.': 'La concha tiembla hacia el Malecón: el fragmento del Agua anda cerca. Allí hay una mujer con un cesto de hierbas que le habla al río. Y no parece que espere respuesta.',
  'Fala con {0} no Malecón': 'Habla con {0} en el Malecón',
  'Boas tardes, moza. Vés pingando, e por ese lado do río non hai ningunha porta.': 'Buenas tardes, moza. Vienes chorreando, y por ese lado del río no hay ninguna puerta.',
  'Busco unha cousa miña. Un anaco de ouro que me roubastes.': 'Busco una cosa mía. Un trozo de oro que me robasteis.',
  'Roubar é palabra grande. A miña avoa lavaba baixo a Ponte Vella, e a avoa dela tamén. As lavandeiras tiñan unha regra: quen lle pide algo ao río, antes faille algo ao río.': 'Robar es palabra grande. Mi abuela lavaba bajo la Ponte Vella, y la abuela de ella también. Las lavanderas tenían una regla: quien le pide algo al río, antes hace algo por el río.',
  'Señora, eu son do río.': 'Señora, yo soy del río.',
  'Mellor mo pos. Daquela isto que baixa é teu: latas, plásticos e unha zapatilla do corenta e tres. Dálle, que eu miro.': 'Mejor me lo pones. Entonces esto que baja es tuyo: latas, plásticos y una zapatilla del cuarenta y tres. Dale, que yo miro.',
  'Recolle o lixo do Cabe': 'Recoge la basura del Cabe',
  'Volve onde {0}': 'Vuelve con {0}',
  'Mira alí, onde a auga fai remuíño. Unha lontra! Viven aquí, no medio da vila, pero levaba días sen vela.': 'Mira allí, donde el agua hace remolino. ¡Una nutria! Viven aquí, en medio de la villa, pero llevaba días sin verla.',
  'Mergúllase peor ca min. Pero ten estilo.': 'Bucea peor que yo. Pero tiene estilo.',
  'Come cangrexos vidos de América, que os do país xa non quedan. O río non perde as cousas dun golpe: pérdeas mentres miramos para outro lado.': 'Come cangrejos venidos de América, que de los del país ya no quedan. El río no pierde las cosas de golpe: las pierde mientras miramos para otro lado.',
  'Diso se mantén o Secaño. E o meu anaco?': 'De eso vive el Secaño. ¿Y mi fragmento?',
  'Lévao o meu neto Iago, no Parque dos Condes. E non cho vai dar por xunto, que así llo mandei eu. Pregúntalle antes ao gaiteiro, que el sabe o porqué.': 'Lo lleva mi nieto Iago, en el Parque dos Condes. Y no te lo va a dar sin más, que así se lo mandé yo. Pregúntale antes al gaitero, que él sabe el porqué.',
  'Unha avoa que me pon a limpar e un neto que me vai fuxir. E aínda por riba caeume ben. Estou perdendo facultades.': 'Una abuela que me pone a limpiar y un nieto que se me va a escapar. Y encima me ha caído bien. Estoy perdiendo facultades.',
  'Auga que non para': 'Agua que no para',
  'Din que isto foi horta de frades antes ca parque. Teño que atopar un gaiteiro. Non debe de ser difícil: os gaiteiros non saben agocharse.': 'Dicen que esto fue huerta de frailes antes que parque. Tengo que encontrar a un gaitero. No debe de ser difícil: los gaiteros no saben esconderse.',
  'Fala con {0}': 'Habla con {0}',
  'Agarda, que acabo a volta... Xa. Esta muiñeira tocábase na acea do meu bisavó, mentres moía. De aí lle vén o nome: do muíño.': 'Espera, que acabo la vuelta... Ya. Esta muiñeira se tocaba en la aceña de mi bisabuelo, mientras molía. De ahí le viene el nombre: del molino.',
  'Moi bonita. Busco un rapaz en bicicleta, neto de lavandeira.': 'Muy bonita. Busco a un chico en bicicleta, nieto de lavandera.',
  'Iago leva o teu anaco na mochila. O Secaño bebe todo o que queda quedo, así que el non para: pedalea dende onte. A auga que non corre, morre.': 'Iago lleva tu fragmento en la mochila. El Secaño se bebe todo lo que se queda quieto, así que él no para: pedalea desde ayer. El agua que no corre, muere.',
  'E só llo dará a quen o alcance. É a proba que deixaron as lavandeiras: o Secaño arrástrase, pero correr non sabe.': 'Y solo se lo dará a quien lo alcance. Es la prueba que dejaron las lavanderas: el Secaño se arrastra, pero correr no sabe.',
  'Escoita, ti que es vella: a letra desta muiñeira nomeaba as cinco aceas do Cabe. Caneiro, a Pena, Carude, San Lázaro... e a quinta voóuseme. Esta mañá aínda a sabía.': 'Oye, tú que eres vieja: la letra de esta muiñeira nombraba las cinco aceñas del Cabe. Caneiro, A Pena, Carude, San Lázaro... y la quinta se me ha ido. Esta mañana aún la sabía.',
  'Non son vella. Estou conservada en auga. Pero que se che vaia un nome así, de golpe... Iso non é cousa túa.': 'No soy vieja. Estoy conservada en agua. Pero que se te vaya un nombre así, de golpe... Eso no es cosa tuya.',
  'Alcanza a {0}': 'Alcanza a {0}',
  'Recupera o anaco': 'Recupera el fragmento',
  'Alcanzáchesme! Por fin! Levo douscentas voltas a esta fonte. Xa soño con ela.': '¡Me has alcanzado! ¡Por fin! Llevo doscientas vueltas a esta fuente. Ya sueño con ella.',
  'Podías ter parado.': 'Podías haber parado.',
  'Non podía. Cando freo, o anaco apágase. Toma: levamos sete xeracións gardándocho. Sempre as mulleres da casa, ata min. A min tocoume a carreira.': 'No podía. Cuando freno, el fragmento se apaga. Toma: llevamos siete generaciones guardándotelo. Siempre las mujeres de la casa, hasta mí. A mí me tocó la carrera.',
  'Gardándomo? Non mo roubárades?': '¿Guardándomelo? ¿No me lo habíais robado?',
  'Se cho roubásemos, xa o teriamos vendido. Pregunta pola vila, que hai máis xente coma nós.': 'Si te lo hubiéramos robado, ya lo habríamos vendido. Pregunta por la villa, que hay más gente como nosotros.',
  'O anaco da Auga. A cuncha volve cantar... e abre aros no aire, cara á Praza de España.': 'El fragmento del Agua. La concha vuelve a cantar... y abre aros en el aire, hacia la Praza de España.',
  'Gardáronchos, si. Pregúntalles por que fixo falta gardalos.': 'Te los guardaron, sí. Pregúntales por qué hizo falta guardarlos.',
  'Quen falou?': '¿Quién ha hablado?',
  'O río nas placas': 'El río en las placas',
  'Os aros levan onda un retratista. Din que garda a vila enteira en placas de vidro. Se alguén viu os outros anacos, está nunha desas caixas.': 'Los aros llevan hasta un retratista. Dicen que guarda la villa entera en placas de vidrio. Si alguien vio los otros fragmentos, está en una de esas cajas.',
  'Cruza a vila ata {0}': 'Cruza la villa hasta {0}',
  'Achégate amodo, que isto é vidro. Mira esta, do meu avó: as lavandeiras, baixo a Ponte Vella. Que ves?': 'Acércate despacio, que esto es vidrio. Mira esta, de mi abuelo: las lavanderas, bajo la Ponte Vella. ¿Qué ves?',
  'Roupa branca. Nenos. Ameneiros ata a auga... Agora hai treitos nos que só queda muro.': 'Ropa blanca. Niños. Alisos hasta el agua... Ahora hay tramos en los que solo queda muro.',
  'A raíz do ameneiro suxeita a beira, e a sombra garda os peixes. O muro suxeita a beira e nada máis. Agora volven plantar. Vai amodo, coma as fotos boas.': 'La raíz del aliso sujeta la orilla, y la sombra guarda a los peces. El muro sujeta la orilla y nada más. Ahora vuelven a plantar. Va despacio, como las fotos buenas.',
  'Pero mira debaixo do arco. No fondo da poza.': 'Pero mira debajo del arco. En el fondo de la poza.',
  'Unha cola. Son eu. Durmida.': 'Una cola. Soy yo. Dormida.',
  'A placa viña cunha nota do avó: «Non ensinar. Deixádea durmir». Sabíao media vila, e ninguén dixo nada.': 'La placa venía con una nota del abuelo: «No enseñar. Dejadla dormir». Lo sabía media villa, y nadie dijo nada.',
  'Toma estoutra: os talleres do tren. O que lle brilla na man a ese ferreiro non é unha ferramenta.': 'Toma esta otra: los talleres del tren. Lo que le brilla en la mano a ese herrero no es una herramienta.',
  'O anaco do Ferro, na estación. Levo todo o día buscando ladróns e só atopo xente que me garda o sono. É moi molesto.': 'El fragmento del Hierro, en la estación. Llevo todo el día buscando ladrones y solo encuentro gente que me guarda el sueño. Es muy molesto.',
  'O río de ferro': 'El río de hierro',
  'O tren chegou a Monforte en 1883. Dous anos despois, a vila xa era cidade.': 'El tren llegó a Monforte en 1883. Dos años después, la villa ya era ciudad.',
  'E eu durmindo. Tanto ferro e tanto asubío, e nin me decatei. Ou non me quixen decatar.': 'Y yo durmiendo. Tanto hierro y tanto silbido, y ni me enteré. O no me quise enterar.',
  'Pregunta a {0} na estación': 'Pregunta a {0} en la estación',
  'Senta, que o tren vén con retraso e eu veño con contos. Ando recolléndoos pola ribeira: gravadora, botas e tres pares de calcetíns.': 'Siéntate, que el tren viene con retraso y yo vengo con cuentos. Voy recogiéndolos por la ribera: grabadora, botas y tres pares de calcetines.',
  'Escoita este, de Vilar de Ortelle, á beira do Miño. Un home casou cunha xacia. Tiveron fillos, e os rapaces non saían da auga.': 'Escucha este, de Vilar de Ortelle, a la orilla del Miño. Un hombre se casó con una xacia. Tuvieron hijos, y los críos no salían del agua.',
  'Un día, anoxado, berroulles: «Marchade de aquí, fillos dunha xacia!». Ela volveu ao río, e non a viron máis.': 'Un día, enfadado, les gritó: «¡Marchaos de aquí, hijos de una xacia!». Ella volvió al río, y no la vieron más.',
  'E os fillos?': '¿Y los hijos?',
  'Diso xa ninguén se lembra. Oe, estás ben? Pingas máis ca antes.': 'De eso ya nadie se acuerda. Oye, ¿estás bien? Goteas más que antes.',
  'É auga. Que é o que brilla alá, nos tellados?': 'Es agua. ¿Qué es lo que brilla allá, en los tejados?',
  'Tres pingas azuis. E se poñes a orella, falan. Eu xa o intentei, pero o meu non son os tellados.': 'Tres gotas azules. Y si pones la oreja, hablan. Yo ya lo intenté, pero lo mío no son los tejados.',
  'Colle as pingas de lembranza dos tellados': 'Coge las gotas de recuerdo de los tejados',
  'Ensínalle as pingas a {0}': 'Enséñale las gotas a {0}',
  'Déixame escoitar. Nesta hai unha máquina de vapor. Nesta, unha muller que canta unha muiñeira: «...e a de Covas, a derradeira».': 'Déjame escuchar. En esta hay una máquina de vapor. En esta, una mujer que canta una muiñeira: «...y la de Covas, la última».',
  'Covas! A acea que lle falta ao gaiteiro.': '¡Covas! La aceña que le falta al gaitero.',
  'E nesta soa ferro contra ferro. Antes ca de trens, isto foi terra de ferreiros. Os antigos chamábanlle ao Cabe Chalibe, e dicían que a súa auga temperaba as espadas coma ningunha.': 'Y en esta suena hierro contra hierro. Antes que de trenes, esto fue tierra de herreros. Los antiguos llamaban al Cabe Chalibe, y decían que su agua templaba las espadas como ninguna.',
  'O teu anaco pasou dos ferreiros aos talleres, de man en man. Cando os talleres marcharon, deillo a Herminia. Non o ía deixar onde xa non quedaba ninguén.': 'Tu fragmento pasó de los herreros a los talleres, de mano en mano. Cuando los talleres se fueron, se lo di a Herminia. No lo iba a dejar donde ya no quedaba nadie.',
  'Visita o quiosco de {0}': 'Visita el quiosco de {0}',
  'Este? É o mellor pisapapeis de Monforte. Levo anos sen que me voe un xornal.': '¿Este? Es el mejor pisapapeles de Monforte. Llevo años sin que se me vuele un periódico.',
  'É meu.': 'Es mío.',
  'Xa o sei, muller. Pero aquí cóbrase en historias. E que non sexa a do abade e a coroa de lume, que esa xa ma contaron catro veces.': 'Ya lo sé, mujer. Pero aquí se cobra en historias. Y que no sea la del abad y la corona de fuego, que esa ya me la han contado cuatro veces.',
  'Hai un conto de Vilar de Ortelle ao que lle falta o final. O dos fillos da xacia... A máis nova son eu.': 'Hay un cuento de Vilar de Ortelle al que le falta el final. El de los hijos de la xacia... La más pequeña soy yo.',
  'Baixei polo Miño, subín polo Sil e despois polo Cabe, ata onde ninguén soubese o que me chamaran.': 'Bajé por el Miño, subí por el Sil y después por el Cabe, hasta donde nadie supiera lo que me habían llamado.',
  'Metade do río e metade da terra. Por iso tes pernas para os tellados e cola para volver. Toma, filla: pagado de sobra.': 'Mitad del río y mitad de la tierra. Por eso tienes piernas para los tejados y cola para volver. Toma, hija: pagado de sobra.',
  'Nunca llo contara a ninguén. E agora peso menos. Será que o ferro pasou para a cuncha.': 'Nunca se lo había contado a nadie. Y ahora peso menos. Será que el hierro ha pasado a la concha.',
  'Falta o da Pedra. A cuncha apunta ao Colexio.': 'Falta el de la Piedra. La concha apunta al Colegio.',
  'A derradeira pedra': 'La última piedra',
  'O Colexio do Cardeal empezouse en 1593. As obras non remataron ata 1913.': 'El Colegio del Cardenal se empezó en 1593. Las obras no terminaron hasta 1913.',
  'Tres séculos para acabar unha casa. E logo a que durmiu moito fun eu.': 'Tres siglos para acabar una casa. Y luego la que durmió mucho fui yo.',
  'Fala con {0} na Compañía': 'Habla con {0} en la Compañía',
  'Boas noites. Non me pises o montón, que mañá vai para o pé das árbores: a folla que cae dálle de comer á que vén.': 'Buenas noches. No me pises el montón, que mañana va para el pie de los árboles: la hoja que cae da de comer a la que viene.',
  'Busco o anaco da Pedra. Supoño que ti tamén mo gardas.': 'Busco el fragmento de la Piedra. Supongo que tú también me lo guardas.',
  'Está no máis alto. Subiuno o meu bisavó, que era canteiro, cando remataron a obra. Na miña casa pasaba de pais a fillos, xunto cun recado para ti.': 'Está en lo más alto. Lo subió mi bisabuelo, que era cantero, cuando acabaron la obra. En mi casa pasaba de padres a hijos, junto con un recado para ti.',
  'Para min?': '¿Para mí?',
  'Hai douscentos anos, un dos nosos berrouche algo dende a Ponte Vella. Tres palabras. Arrepentiuse antes de que chegasen á auga, e pasou a vida querendo pedirche perdón.': 'Hace doscientos años, uno de los nuestros te gritó algo desde la Ponte Vella. Cuatro palabras. Se arrepintió antes de que llegaran al agua, y pasó la vida queriendo pedirte perdón.',
  'Que palabras?': '¿Qué palabras?',
  'Nunca as quixo repetir. Dicía que ti xa as sabías.': 'Nunca las quiso repetir. Decía que tú ya las sabías.',
  'Rube ao máis alto': 'Sube a lo más alto',
  'Está enteira... e agora lémbroo. A ponte. A voz. «Filla dunha xacia». As mesmas palabras ca meu pai.': 'Está entera... y ahora lo recuerdo. El puente. La voz. «Hija de una xacia». Las mismas palabras que mi padre.',
  'Non ma rachou ninguén. Racheina eu, contra a pedra da ponte. E boteime a durmir para non oílos máis.': 'No me la rompió nadie. La rompí yo, contra la piedra del puente. Y me eché a dormir para no oírlos más.',
  'E por esa fenda nacín eu. Son fillo teu, Xacia. Teu e deles. Ven: o Cabe xa case non lembra como te chamas.': 'Y por esa grieta nací yo. Soy hijo tuyo, Xacia. Tuyo y de ellos. Ven: el Cabe ya casi no recuerda cómo te llamas.',
  'A torre volvérona erguer as mesmas mans que a botaran abaixo. Pois tócame a min.': 'La torre la volvieron a levantar las mismas manos que la habían derribado. Pues me toca a mí.',
  'Para que loitas? Esqueceron as aceas, as lavandeiras, o cangrexo do río. Hante esquecer a ti.': '¿Para qué luchas? Olvidaron las aceñas, las lavanderas, el cangrejo del río. Te olvidarán a ti.',
  'Levan douscentos anos gardándome o sitio. A que esqueceu fun eu.': 'Llevan doscientos años guardándome el sitio. La que olvidó fui yo.',
  'Tes cinco ollos, un por cada acea que deixaron de nomear. E eu, grazas a un gaiteiro, sei os cinco nomes.': 'Tienes cinco ojos, uno por cada aceña que dejaron de nombrar. Y yo, gracias a un gaitero, sé los cinco nombres.',
  'Apaga os ollos do Secaño': 'Apaga los ojos del Secaño',
  'A Xacia: «Caneiro!»': 'La Xacia: «¡Caneiro!»',
  'A Xacia: «A Pena!»': 'La Xacia: «¡A Pena!»',
  'A Xacia: «Carude!»': 'La Xacia: «¡Carude!»',
  'A Xacia: «San Lázaro!»': 'La Xacia: «¡San Lázaro!»',
  'A Xacia: «E a de Covas, a derradeira!»': 'La Xacia: «¡Y la de Covas, la última!»',
  'E se volven esquecer?': '¿Y si vuelven a olvidar?',
  'Volverán. E eu tamén. Por iso hai que gardalo entre moitos: para que sempre quede alguén que se lembre.': 'Volverán. Y yo también. Por eso hay que guardarlo entre muchos: para que siempre quede alguien que se acuerde.',
  'O Cabe volveu baixar cheo. Levou os cinco nomes na boca ata o Sil, e do Sil ao Miño, onde din que aínda hai quen escoita.': 'El Cabe volvió a bajar lleno. Llevó los cinco nombres en la boca hasta el Sil, y del Sil al Miño, donde dicen que aún hay quien escucha.',
  'Vou durmir. Só esta noite, eh? Que mañá teño xente.': 'Me voy a dormir. Solo esta noche, ¿eh? Que mañana tengo gente.',
  'Neste monte din que se fixo o primeiro pacto.': 'En este monte dicen que se hizo el primer pacto.',
  'Iso contan. Este de hoxe, polo menos, vímolo todos.': 'Eso cuentan. El de hoy, por lo menos, lo hemos visto todos.',
  'Cinco aceas, cinco nomes. Hoxe toqueina enteira tres veces.': 'Cinco aceñas, cinco nombres. Hoy la he tocado entera tres veces.',
  'No meu farol vai a derradeira máquina de vapor que vin marchar.': 'En mi farolillo va la última máquina de vapor que vi marcharse.',
  'E no meu, un conto de Vilar de Ortelle que xa ten final.': 'Y en el mío, un cuento de Vilar de Ortelle que ya tiene final.',
  'O meu tren saíu hai unha hora. Que vaia. Este conto non o perdo.': 'Mi tren salió hace una hora. Que se vaya. Este cuento no me lo pierdo.',
  'O meu vai subir máis rápido ca ningún! E sen dar voltas.': '¡El mío va a subir más rápido que ninguno! Y sin dar vueltas.',
  'E no meu vai un perdón que chega con douscentos anos de retraso.': 'Y en el mío va un perdón que llega con doscientos años de retraso.',
  'Quietos, dous segundos... Esta placa si que se vai ensinar.': 'Quietos, dos segundos... Esta placa sí que se va a enseñar.',
  'Falta o teu, filla da xacia.': 'Falta el tuyo, hija de la xacia.',
  'Iso berráronmo dúas veces. As dúas, para botarme.': 'Eso me lo gritaron dos veces. Las dos, para echarme.',
  'Pois hoxe dicímoscho para que quedes. Sóltao ti primeiro, e nós imos detrás.': 'Pues hoy te lo decimos para que te quedes. Suéltalo tú primero, y nosotros vamos detrás.',
  'Eu cría que gardaba o río soa. E mentres durmía, gardábao unha vila enteira.': 'Yo creía que guardaba el río sola. Y mientras dormía, lo guardaba una villa entera.',
  'Que hai de certo': 'Qué hay de cierto',
  'Historia': 'Historia',
  'Lenda': 'Leyenda',
  'Natureza': 'Naturaleza',
  'Inventado': 'Inventado',
};

const LANG_KEY = 'xaciacabe_lang';
let LANG = window.__lang || 'gl';   // decídese na cabeceira de index.html
/* texto no idioma escollido: trad('Alcanza a {0}', nome) */
function trad(t, ...v) {
  const s = LANG === 'es' && Object.prototype.hasOwnProperty.call(CASTELAN, t) ? CASTELAN[t] : t;
  return v.length ? s.replace(/\{(\d)\}/g, (_, i) => v[i]) : s;
}
/* textos fixos da páxina: gárdase o orixinal galego de cada un para poder ir e volver */
const FIXOS = [];
function lerFixos() {
  const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  while (w.nextNode()) { const n = w.currentNode, k = n.nodeValue.trim(); if (k && Object.prototype.hasOwnProperty.call(CASTELAN, k)) FIXOS.push([k, s => { n.nodeValue = n.nodeValue.replace(n.nodeValue.trim(), () => s); }]); }
  for (const a of ['aria-label', 'title']) document.querySelectorAll(`[${a}]`).forEach(e => { const k = e.getAttribute(a); if (CASTELAN[k]) FIXOS.push([k, s => e.setAttribute(a, s)]); });
}
function aplicarIdioma() {
  document.documentElement.lang = LANG; document.title = trad('A lenda da Xacia do Cabe');
  const m = document.querySelector('link[rel=manifest]'), f = LANG === 'es' ? 'manifest.es.json' : 'manifest.json'; if (m.getAttribute('href') !== f) m.setAttribute('href', f);
  for (const [k, pon] of FIXOS) pon(trad(k));
  document.querySelectorAll('[data-lang]').forEach(b => b.setAttribute('aria-pressed', b.dataset.lang === LANG));
}
function cambiarIdioma(l) {
  if (l === LANG) return; LANG = l; try { localStorage.setItem(LANG_KEY, l); } catch (e) { }
  aplicarIdioma(); if (typeof idiomaCambiado === 'function') idiomaCambiado();
}
lerFixos(); aplicarIdioma();
document.querySelectorAll('[data-lang]').forEach(b => { b.onclick = () => cambiarIdioma(b.dataset.lang); });
