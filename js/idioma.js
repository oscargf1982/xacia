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
  'O Cabe leva cada día menos auga. Unha xacia esperta na poza da Ponte Vella e percorre os tellados de Monforte na procura dos tres anacos da súa cuncha.':
    'El Cabe lleva cada día menos agua. Una xacia despierta en la poza de la Ponte Vella y recorre los tejados de Monforte en busca de los tres fragmentos de su concha.',
  'Xogar': 'Jugar', 'Comezar de novo': 'Empezar de nuevo', 'Volver á Ponte Vella': 'Volver a la Ponte Vella',
  'Seguir a historia': 'Seguir la historia', 'Nadar en liberdade': 'Nadar en libertad', 'Perderás o progreso. Seguro?': 'Perderás el progreso. ¿Seguro?',
  'Unha historia en {0} capítulos': 'Una historia en {0} capítulos', 'Historia rematada': 'Historia terminada', 'Capítulo {0} de {1}': 'Capítulo {0} de {1}',
  'Instalar no móbil': 'Instalar en el móvil', 'como app, a pantalla completa': 'como app, a pantalla completa',
  'Abre esta páxina en Chrome, toca o menú ⋮ e escolle «Instalar aplicación» ou «Engadir á pantalla de inicio». Se xa a instalaches, ábrea dende a súa icona.':
    'Abre esta página en Chrome, toca el menú ⋮ y elige «Instalar aplicación» o «Añadir a pantalla de inicio». Si ya la instalaste, ábrela desde su icono.',
  'Tempo': 'Tiempo', 'Calidade': 'Calidad', 'Mañá · 10:00': 'Mañana · 10:00', 'Solpor · 18:36': 'Atardecer · 18:36', 'Noite · 22:30': 'Noche · 22:30',
  'Toca ou preme Espazo para saltar': 'Toca o pulsa Espacio para saltar', 'Saltar conversa': 'Saltar conversación', 'Escenas': 'Escenas', 'Completas': 'Completas', 'Sen escenas': 'Sin escenas', 'Letra dos diálogos': 'Letra de los diálogos', 'Grande': 'Grande',
  'Capítulo {0} de {1}': 'Capítulo {0} de {1}', '{0} de 3 anacos': '{0} de 3 fragmentos', 'A sede sen fondo': 'La sed sin fondo', 'Apaga os cinco ollos': 'Apaga los cinco ojos', 'A lenda da': 'La leyenda de la', 'Xacia do Cabe': 'Xacia del Cabe', 'A historia ata aquí': 'La historia hasta aquí', 'Agora: {0}': 'Ahora: {0}', 'En marcha': 'En marcha', 'Praza de España': 'Praza de España',
  'Descubrimentos': 'Descubrimientos', 'Caderno do Cabe': 'Cuaderno del Cabe', 'Mapa · viaxe rápida · descubrimentos': 'Mapa · viaje rápido · descubrimientos', 'Marco': 'Marco', '{0} de {1} descubertos': '{0} de {1} descubiertos', 'A cuncha do pacto': 'La concha del pacto', 'Anaco da Auga': 'Fragmento del Agua', 'Anaco do Ferro': 'Fragmento del Hierro', 'Anaco da Pedra': 'Fragmento de la Piedra', 'Recompensa:': 'Recompensa:', 'Colección completa': 'Colección completa', 'Todos os segredos': 'Todos los secretos', 'Gardiá do Cabe': 'Guardiana del Cabe', 'O río xa non ten nada que che agochar. Agora gardádelo a medias.': 'El río ya no tiene nada que esconderte. Ahora lo guardáis a medias.', 'Algo brilla preto': 'Algo brilla cerca', 'Obxectos, inscricións e criaturas son inventados para este xogo.': 'Los objetos, las inscripciones y las criaturas son inventados para este juego.',
  'Claro': 'Despejado', 'Cambia só': 'Cambia solo', 'Nubrado': 'Nublado', 'Néboa': 'Niebla', 'Escampa': 'Escampa', 'Anúbrase': 'Se nubla', 'Empeza a chover': 'Empieza a llover', 'Baixa a néboa do Cabe': 'Baja la niebla del Cabe', 'Chuvia galega': 'Lluvia gallega', 'Baixa': 'Baja',
  'A calidade cámbiase ao cargar o xogo de novo. A partida queda gardada.': 'La calidad cambia al cargar el juego de nuevo. La partida queda guardada.', 'Aplicar agora': 'Aplicar ahora',
  'Epílogo': 'Epílogo', 'A noite dos farois': 'La noche de los farolillos', 'Sobe a San Vicente': 'Sube a San Vicente', 'Agarda a que caia a noite': 'Espera a que caiga la noche', 'Que caia a noite': 'Que caiga la noche', 'Solta o teu farol': 'Suelta tu farolillo', 'Soltar o farol': 'Soltar el farolillo', 'Volver ver a noite dos farois': 'Volver a ver la noche de los farolillos',
  'Ao día seguinte, a nova correu de porta en porta: o Secaño marchou, e o río baixa san.': 'Al día siguiente, la noticia corrió de puerta en puerta: el Secaño se ha ido, y el río baja sano.',
  'Dona Sabela mandoume recado: ao caer a noite, todos a San Vicente. Nunca me convidaran a unha festa.': 'Doña Sabela me mandó recado: al caer la noche, todos a San Vicente. Nunca me habían invitado a una fiesta.',
  'Chegaches! Mira canta xente. Hoxe ninguén quixo quedar na casa.': '¡Has llegado! Mira cuánta gente. Hoy nadie quiso quedarse en casa.', 'Todos estes viñeron polo río?': '¿Todos estos han venido por el río?',
  'Polo río e por ti. Cada un trouxo un farol de papel. En canto caia a noite, soltámolos xuntos.': 'Por el río y por ti. Cada uno trajo un farolillo de papel. En cuanto caiga la noche, los soltamos juntos.',
  'No meu farol vai o primeiro tren que vin chegar.': 'En mi farolillo va el primer tren que vi llegar.', 'E no meu, todas as historias que me quedan por escoitar.': 'Y en el mío, todas las historias que me quedan por escuchar.', 'O meu vai subir máis rápido ca ningún!': '¡El mío va a subir más rápido que ninguno!',
  'Pois o meu que non teña présa. Xa chegará.': 'Pues el mío que no tenga prisa. Ya llegará.', 'Quietos un momento... Esta foto si que non sae tremida.': 'Quietos un momento... Esta foto sí que no sale movida.', 'Falta o teu, Xacia. Toma. Sóltao ti primeiro e nós imos detrás.': 'Falta el tuyo, Xacia. Toma. Suéltalo tú primero y nosotros vamos detrás.',
  'Douscentos anos gardando o río eu soa. Hoxe gárdao unha vila enteira.': 'Doscientos años guardando el río yo sola. Hoy lo guarda una villa entera.',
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
  'A Xacia': 'La Xacia', 'O Secaño': 'El Secaño', 'Dona Sabela': 'Doña Sabela', 'Breixo o Malabarista': 'Breixo el Malabarista', 'Anxo o Ferroviario': 'Anxo el Ferroviario', 'Dona Herminia': 'Doña Herminia',
  'O río fala baixiño, pero fala.': 'El río habla bajito, pero habla.', 'Tres mazas no aire e ningunha no chan. De momento.': 'Tres mazas en el aire y ninguna en el suelo. De momento.', 'Aparta, que levo présa!': '¡Aparta, que llevo prisa!',
  'Agardo por unha curuxa. As curuxas non teñen horario.': 'Espero a una lechuza. Las lechuzas no tienen horario.', 'O meu tren vén con retraso. O teu tamén?': 'Mi tren viene con retraso. ¿El tuyo también?',
  'As vías lembran todos os trens que pasaron.': 'Las vías recuerdan todos los trenes que han pasado.', 'Xornal, caramelos ou conversa? A conversa é de balde.': '¿Periódico, caramelos o conversación? La conversación es gratis.', 'De noite varro as follas. De día volven caer.': 'De noche barro las hojas. De día vuelven a caer.',

  /* ---- capítulo 1 ---- */
  'A cuncha rachada': 'La concha rota',
  'Douscentos anos durmindo na poza da Ponte Vella. Espertoume a sede: o Cabe leva cada día menos auga.': 'Doscientos años durmiendo en la poza de la Ponte Vella. Me ha despertado la sed: el Cabe lleva cada día menos agua.',
  'Contan que cando os lemavos vivían no Castro Dactonio, no alto de San Vicente, fixeron un pacto co río: eles coidaban a auga e a auga coidaba o val.': 'Cuentan que cuando los lemavos vivían en el Castro Dactonio, en lo alto de San Vicente, hicieron un pacto con el río: ellos cuidaban el agua y el agua cuidaba el valle.',
  'O selo do pacto é unha cuncha de ouro. A gardiá do Cabe lévaa ao pescozo.': 'El sello del pacto es una concha de oro. La guardiana del Cabe la lleva al cuello.',
  'E a miña está rachada. Fáltanlle tres anacos. Teño que mirar o val dende o máis alto.': 'Y la mía está rota. Le faltan tres fragmentos. Tengo que mirar el valle desde lo más alto.',
  'Sobe á Torre da Homenaxe': 'Sube a la Torre del Homenaje',
  'Agora véxoo. Unha sombra seca repta río arriba: o Secaño, a sede que non ten fondo.': 'Ahora lo veo. Una sombra seca repta río arriba: el Secaño, la sed que no tiene fondo.',
  'Esperta cando unha vila esquece o seu río. Para pechalo preciso os tres anacos: o da Auga, o do Ferro e o da Pedra.': 'Despierta cuando una villa olvida su río. Para encerrarlo necesito los tres fragmentos: el del Agua, el del Hierro y el de la Piedra.',
  /* ---- capítulo 2 ---- */
  'O brillo no río': 'El brillo en el río',
  'O anaco da Auga caeu preto da ponte. No Malecón hai unha muller cun cesto de flores. Leva toda a mañá mirando a corrente.': 'El fragmento del Agua cayó cerca del puente. En el Malecón hay una mujer con un cesto de flores. Lleva toda la mañana mirando la corriente.',
  'Fala con {0} no Malecón': 'Habla con {0} en el Malecón',
  'Boas tardes, moza. Estás pingando. Ti vés de dentro do río, non si?': 'Buenas tardes, moza. Estás chorreando. Tú vienes de dentro del río, ¿verdad?',
  'Veño. Busco un anaco dourado que caeu á auga.': 'Sí. Busco un fragmento dorado que cayó al agua.',
  'Vino caer, coma unha estrela pequena. Pero o Cabe baixa cheo de lixo e non deixa ver o fondo. Límpao un pouco e miramos xuntas.': 'Lo vi caer, como una estrella pequeña. Pero el Cabe baja lleno de basura y no deja ver el fondo. Límpialo un poco y miramos juntas.',
  'Recolle o lixo do Cabe': 'Recoge la basura del Cabe', 'Volve onde {0}': 'Vuelve con {0}',
  'Agora si, vese ata o último coio. E vese que o anaco xa non está.': 'Ahora sí, se ve hasta el último canto. Y se ve que el fragmento ya no está.', 'Levouno alguén.': 'Se lo ha llevado alguien.',
  'Un ciclista. Colleuno da beira esta mañá e marchou cara ao Parque dos Condes. Alí sempre hai un malabarista: con tres mazas no aire, ten que mirar para todas partes.': 'Un ciclista. Lo cogió de la orilla esta mañana y se fue hacia el Parque dos Condes. Allí siempre hay un malabarista: con tres mazas en el aire, tiene que mirar a todas partes.',
  'Unha bicicleta contra unha xacia. Vai ser unha carreira curta.': 'Una bicicleta contra una xacia. Va a ser una carrera corta.',
  /* ---- capítulo 3 ---- */
  'Tres mazas e dúas rodas': 'Tres mazas y dos ruedas', 'O Parque dos Condes. Hai que atopar o malabarista.': 'El Parque dos Condes. Hay que encontrar al malabarista.', 'Fala con {0}': 'Habla con {0}',
  'Non me fagas rir, que se me caen. Unha moza de auga! Este parque mellora por días.': 'No me hagas reír, que se me caen. ¡Una moza de agua! Este parque mejora por días.', 'Busco un ciclista que leva un anaco dourado.': 'Busco a un ciclista que lleva un fragmento dorado.',
  'Iago Centella. Dá voltas á fonte e leva o anaco pendurado da mochila, para que brille. Cando alguén o segue, acelera.': 'Iago Centella. Da vueltas a la fuente y lleva el fragmento colgado de la mochila, para que brille. Cuando alguien lo sigue, acelera.',
  'Un consello de malabarista: non vaias onde está. Vai onde vai estar.': 'Un consejo de malabarista: no vayas adonde está. Ve adonde va a estar.',
  'Alcanza a {0}': 'Alcanza a {0}', 'Recupera o anaco': 'Recupera el fragmento',
  'Para, para! Nunca me alcanzara ninguén a pé. Ti es feita de vento?': '¡Para, para! Nunca me había alcanzado nadie a pie. ¿Tú estás hecha de viento?', 'De auga. E iso que levas é o anaco da Auga. Sen el, o Cabe queda en nada.': 'De agua. Y eso que llevas es el fragmento del Agua. Sin él, el Cabe se queda en nada.',
  'Pensei que era un reflectante perdido. Toma, é teu. E se algún día precisas levar unha mensaxe rápido, xa sabes.': 'Pensé que era un reflectante perdido. Toma, es tuyo. Y si algún día necesitas llevar un mensaje rápido, ya sabes.',
  'Primeiro anaco: a Auga. A cuncha xa canta un pouco máis alto.': 'Primer fragmento: el Agua. La concha ya canta un poco más alto.',
  /* ---- capítulo 4 ---- */
  'A foto dos tellados': 'La foto de los tejados', 'Na vila falan dunha foto: unha sombra con cola saltando polos tellados. Fíxoa un tal Nuno Flash, que retrata aves na Praza de España.': 'En la villa hablan de una foto: una sombra con cola saltando por los tejados. La hizo un tal Nuno Flash, que retrata aves en la Praza de España.',
  'Cruza a vila ata {0}': 'Cruza la villa hasta {0}', 'Quieta. Non te movas. Levo trinta anos agardando por unha curuxa e aparéceme unha xacia.': 'Quieta. No te muevas. Llevo treinta años esperando a una lechuza y se me aparece una xacia.',
  'Polo menos sabes como se di. Ensíname a foto.': 'Por lo menos sabes cómo se dice. Enséñame la foto.', 'Saíu tremida, pero mira o fondo: ese punto dourado non é unha farola. Está na estación, xunto ás vías.': 'Salió movida, pero mira el fondo: ese punto dorado no es una farola. Está en la estación, junto a las vías.',
  'O ferro... Cando chegou o tren, o anaco do Ferro marchou cos raís.': 'El hierro... Cuando llegó el tren, el fragmento del Hierro se fue con los raíles.', 'Garda ben esa foto. Que se saiba que no Cabe vive alguén.': 'Guarda bien esa foto. Que se sepa que en el Cabe vive alguien.',
  /* ---- capítulo 5 ---- */
  'O ferro e o tren': 'El hierro y el tren', 'Monforte medrou co ferrocarril. O anaco do Ferro ten que andar pola estación.': 'Monforte creció con el ferrocarril. El fragmento del Hierro tiene que andar por la estación.', 'Pregunta a {0} na estación': 'Pregunta a {0} en la estación',
  'Se vés polo tren, senta. Eu levo aquí tanto tempo que xa saúdo ás andoriñas polo nome.': 'Si vienes por el tren, siéntate. Yo llevo aquí tanto tiempo que ya saludo a las golondrinas por su nombre.', 'Busco un anaco dourado. Viches brillar algo?': 'Busco un fragmento dorado. ¿Has visto brillar algo?',
  'Dourado non. Pero naqueles tellados brillan tres pingas azuis dende hai días. E sen chover!': 'Dorado no. Pero en aquellos tejados brillan tres gotas azules desde hace días. ¡Y sin llover!', 'Son pingas de lembranza. A auga garda o que a xente esquece.': 'Son gotas de recuerdo. El agua guarda lo que la gente olvida.',
  'Colle as pingas de lembranza dos tellados': 'Coge las gotas de recuerdo de los tejados', 'Ensínalle as pingas a {0}': 'Enséñale las gotas a {0}',
  'Déixame ver... Nesta escóitase unha locomotora de vapor. Nesta, unha despedida. E nesta outra vai o teu anaco.': 'Déjame ver... En esta se oye una locomotora de vapor. En esta, una despedida. Y en esta otra va tu fragmento.', 'Onde está agora?': '¿Dónde está ahora?',
  'Atopárono entre as pedras da vía e levárono ao quiosco da praza. Herminia garda alí todo o que ninguén reclama.': 'Lo encontraron entre las piedras de la vía y lo llevaron al quiosco de la plaza. Herminia guarda allí todo lo que nadie reclama.', 'Visita o quiosco de {0}': 'Visita el quiosco de {0}',
  'Obxectos perdidos? Teño tres paraugas, unha luva e unha cuncha partida que pesa coma un raíl.': '¿Objetos perdidos? Tengo tres paraguas, un guante y una concha partida que pesa como un raíl.', 'A cuncha. Pesa porque leva dentro todos os trens que pasaron.': 'La concha. Pesa porque lleva dentro todos los trenes que han pasado.',
  'Daquela é túa. Pero a cambio cóntame a historia enteira, que aquí as historias véndense mellor ca os xornais.': 'Entonces es tuya. Pero a cambio cuéntame la historia entera, que aquí las historias se venden mejor que los periódicos.', 'Dous de tres. Falta o da Pedra, o máis vello e o máis teimudo.': 'Dos de tres. Falta el de la Piedra, el más viejo y el más testarudo.',
  /* ---- capítulo 6 ---- */
  'A pedra da Compañía': 'La piedra de la Compañía', 'A pedra garda o que a xente esquece. O Colexio do Cardeal leva en pé séculos. Alguén da praza saberá algo.': 'La piedra guarda lo que la gente olvida. El Colegio del Cardenal lleva siglos en pie. Alguien de la plaza sabrá algo.', 'Fala con {0} na Compañía': 'Habla con {0} en la Compañía',
  'Boas noites. O Colexio empezouno o cardeal Rodrigo de Castro en 1593, e dende entón caen follas nesta praza.': 'Buenas noches. El Colegio lo empezó el cardenal Rodrigo de Castro en 1593, y desde entonces caen hojas en esta plaza.', 'Eu varro de noite, cando non hai ninguén. E hai un resplandor alá arriba, no máis alto. Non é a lúa: a lúa móvese.': 'Yo barro de noche, cuando no hay nadie. Y hay un resplandor allá arriba, en lo más alto. No es la luna: la luna se mueve.',
  'É o anaco da Pedra. Leva séculos agardando que alguén mire para arriba.': 'Es el fragmento de la Piedra. Lleva siglos esperando a que alguien mire hacia arriba.', 'Rube ao máis alto': 'Sube a lo más alto', 'Os tres anacos. A cuncha está enteira outra vez.': 'Los tres fragmentos. La concha está entera otra vez.',
  'Río abaixo, o Cabe deixa de correr. O Secaño sabe que xa vén por el.': 'Río abajo, el Cabe deja de correr. El Secaño sabe que ella ya viene a por él.',
  /* ---- capítulo 7 ---- */
  'Xacia... Mírame. Son cada lata tirada, cada verquido calado, cada lenda que ninguén conta.': 'Xacia... Mírame. Soy cada lata tirada, cada vertido callado, cada leyenda que nadie cuenta.', 'Es o que queda cando unha vila vira as costas ao río. Pero hoxe lembráronse.': 'Eres lo que queda cuando una villa da la espalda al río. Pero hoy se han acordado.',
  'Ten cinco ollos de sombra. Cabalga as ondas ata cada un e tócao coa cuncha.': 'Tiene cinco ojos de sombra. Cabalga las olas hasta cada uno y tócalo con la concha.', 'Apaga os ollos do Secaño': 'Apaga los ojos del Secaño', 'Se volven esquecer... volverei...': 'Si vuelven a olvidar... volveré...', 'Entón haberá que contalo moitas veces.': 'Entonces habrá que contarlo muchas veces.',
  'O Cabe volveu baixar cheo. Din que de noite, na Ponte Vella, aínda se ve unha cola turquesa entre os arcos.': 'El Cabe volvió a bajar lleno. Dicen que de noche, en la Ponte Vella, todavía se ve una cola turquesa entre los arcos.', 'Din ben. Debaixo da ponte, como sempre.': 'Dicen bien. Debajo del puente, como siempre.',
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
