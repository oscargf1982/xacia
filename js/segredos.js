'use strict';
/* ==========================================================
   A lenda da Xacia do Cabe · descubrimentos e segredos
   Cinco coleccións repartidas pola vila, un caderno con pistas
   e unha recompensa de verdade por cada colección rematada.
   As escamas son da propia Xacia, de antes de durmir, e as catro laxes son
   o texto do pacto: pistas do misterio da historia. Son INVENTADAS, coma os
   obxectos; hai alusións a lendas populares (campá, mouras, coroa de lume).
   Gárdase en save.segredos (lista de identificadores).
   Os monumentos (clase 'mon') son o contrario: lugares reais. O que se conta
   deles leva fonte (README) e o que é lenda ou tradición vai á parte, sinalado.
   Descóbrense poñendo os pés diante deles.
   Mentres dura a historia non hai pista ningunha (segPistas): nin aviso, nin son,
   nin lista do que falta. Todo iso empeza despois da escena final.
   Para engadir un: unha liña en SEG_LISTA e o seu sitio en segSitios (ou, se é
   un monumento, en segMonumentos).
   ========================================================== */
const SEG_CLASES = {
  mar: { n: ['Recordos do río', 'Recuerdos del río'], cor: 0x8ff0ff, premio: ['Ollos de río: ves máis lonxe baixo a auga', 'Ojos de río: ves más lejos bajo el agua'] },
  obx: { n: ['Obxectos perdidos', 'Objetos perdidos'], cor: 0xffc26a, premio: ['Marco de postal no modo foto', 'Marco de postal en el modo foto'] },
  esc: { n: ['Escamas dos tellados', 'Escamas de los tejados'], cor: 0xffd54a, premio: ['As ondas vólvense de ouro', 'Las olas se vuelven de oro'] },
  lax: { n: ['Inscricións da auga', 'Inscripciones del agua'], cor: 0x7dffc8, premio: ['Dobre impulso da cola no aire', 'Doble impulso de la cola en el aire'] },
  bic: { n: ['Criaturas amigas', 'Criaturas amigas'], cor: 0xff9ec4, premio: ['As pingotas van contigo por toda a vila', 'Las pingotas te acompañan por toda la villa'] },
  mon: { n: ['Monumentos de Monforte', 'Monumentos de Monforte'], cor: 0xffe2a0, premio: ['Título de Cronista de Monforte, no Caderno e na túa postal', 'Título de Cronista de Monforte, en el Cuaderno y en tu postal'] },
};
// [id, clase, [nome gl, es], [texto gl, es], [pista gl, es], [lenda ou tradición gl, es] (só monumentos)]
const SEG_LISTA = [
  ['campa', 'mar', ['A campá asulagada', 'La campana sumergida'], ['En media Galicia contan de vilas asulagadas nas que aínda toca unha campá. Esta toca cando alguén cruza a ponte sen saudar.', 'En media Galicia cuentan de villas sumergidas en las que aún toca una campana. Esta toca cuando alguien cruza el puente sin saludar.'], ['No fondo da poza, baixo a Ponte Vella', 'En el fondo de la poza, bajo la Ponte Vella']],
  ['canica', 'mar', ['A canica azul', 'La canica azul'], ['Un neno botouna á auga para pedir un desexo: ver unha xacia. Ti durmías, pero cumprirse, cumpriuse.', 'Un niño la tiró al agua para pedir un deseo: ver una xacia. Tú dormías, pero cumplirse, se cumplió.'], ['Nunha poza fonda, fronte ao Malecón', 'En una poza honda, frente al Malecón']],
  ['barco', 'mar', ['O barquiño de papel', 'El barquito de papel'], ['Feito cunha folla de xornal. Leva escrito «para o mar». Polo Cabe, o Sil e o Miño, non ía mal encamiñado.', 'Hecho con una hoja de periódico. Lleva escrito «para el mar». Por el Cabe, el Sil y el Miño, no iba mal encaminado.'], ['Nunha poza fonda, entre a Ponte Vella e o Parque dos Condes', 'En una poza honda, entre la Ponte Vella y el Parque dos Condes']],
  ['anel', 'mar', ['O anel sen dono', 'El anillo sin dueño'], ['Unha lavandeira perdeuno fregando unha saba. Por dentro pon «volve». E volveu cada luns a buscalo.', 'Una lavandera lo perdió frotando una sábana. Por dentro pone «vuelve». Y volvió cada lunes a buscarlo.'], ['Na última poza fonda, chegando ao Parque dos Condes', 'En la última poza honda, llegando al Parque dos Condes']],
  ['chave', 'mar', ['A chave de auga', 'La llave de agua'], ['Contan que do pazo dos condes ao mosteiro ía un pasadizo, e que por el se vían un abade e unha dama, ata que un conde lle puxo a el unha coroa de lume. Esta chave di que non sabe nada.', 'Cuentan que del palacio de los condes al monasterio iba un pasadizo, y que por él se veían un abad y una dama, hasta que un conde le puso a él una corona de fuego. Esta llave dice que no sabe nada.'], ['No leito do Cabe, augas arriba do Malecón', 'En el lecho del Cabe, río arriba del Malecón']],
  ['espello', 'mar', ['O espello dos peixes', 'El espejo de los peces'], ['As mouras dos contos péiteanse con peite de ouro á beira das fontes. Os peixes, a falta de peite, veñen aquí mirarse.', 'Las mouras de los cuentos se peinan con peine de oro a la orilla de las fuentes. Los peces, a falta de peine, vienen aquí a mirarse.'], ['No leito do Cabe, entre o Malecón e a Ponte Vella', 'En el lecho del Cabe, entre el Malecón y la Ponte Vella']],
  ['reloxo', 'obx', ['O reloxo de peto', 'El reloj de bolsillo'], ['Parou á hora do primeiro tren. O tren xa marchou; el aínda está agardando que baixe alguén.', 'Se paró a la hora del primer tren. El tren ya se fue; él todavía espera a que baje alguien.'], ['Diante da estación', 'Delante de la estación']],
  ['gaita', 'obx', ['O punteiro da gaita', 'El puntero de la gaita'], ['É de Sofía. Ela di que non o perdeu, que o deixou ensaiando. Se sopras, contesta un merlo.', 'Es de Sofía. Ella dice que no lo perdió, que lo dejó ensayando. Si soplas, contesta un mirlo.'], ['No Parque dos Condes, preto da fonte', 'En el Parque dos Condes, cerca de la fuente']],
  ['pluma', 'obx', ['A pluma do escribán', 'La pluma del escribano'], ['Cervantes dedicoulle a segunda parte do Quixote a un conde de Lemos. Esta pluma xura que a idea foi súa.', 'Cervantes le dedicó la segunda parte del Quijote a un conde de Lemos. Esta pluma jura que la idea fue suya.'], ['Na praza da Compañía', 'En la plaza de la Compañía']],
  ['cunca', 'obx', ['A cunca de barro', 'La taza de barro'], ['Cheira a viño novo da Ribeira Sacra e a sobremesa longa. Alguén deixou aquí un conto a medias.', 'Huele a vino nuevo de la Ribeira Sacra y a sobremesa larga. Alguien dejó aquí un cuento a medias.'], ['Ao comezo da Rúa do Cardeal', 'Al principio de la Rúa do Cardeal']],
  ['balon', 'obx', ['O balón remendado', 'El balón remendado'], ['Catorce remendos. Caeu ao Cabe en todos os partidos, e sempre houbo quen se mollase por el.', 'Catorce remiendos. Cayó al Cabe en todos los partidos, y siempre hubo quien se mojara por él.'], ['Xunto ao Campo da Pinguela', 'Junto al Campo da Pinguela']],
  ['torre', 'esc', ['A escama da Torre', 'La escama de la Torre'], ['É túa. Non lembras subir aquí antes, pero a escama si: buscabas dende o alto o camiño do Miño.', 'Es tuya. No recuerdas haber subido aquí antes, pero la escama sí: buscabas desde lo alto el camino del Miño.'], ['No máis alto do castelo', 'En lo más alto del castillo']],
  ['tcard', 'esc', ['A escama do Cardeal', 'La escama del Cardeal'], ['Tamén é túa, e está quente coma pan. Antes de durmir gustábache escoitar esta rúa os días de feira.', 'También es tuya, y está caliente como el pan. Antes de dormir te gustaba escuchar esta calle los días de feria.'], ['Nun tellado da Rúa do Cardeal', 'En un tejado de la Rúa do Cardeal']],
  ['tmal', 'esc', ['A escama do Malecón', 'La escama del Malecón'], ['Caeuche mentres mirabas lavar. Quedabas ata que recollían a derradeira saba.', 'Se te cayó mientras mirabas lavar. Te quedabas hasta que recogían la última sábana.'], ['Nun tellado fronte ao Malecón', 'En un tejado frente al Malecón']],
  ['test', 'esc', ['A escama da estación', 'La escama de la estación'], ['Esta trouxérona as andoriñas. Treme un pouco antes de que chegue o tren: aínda non se afixo.', 'Esta la trajeron las golondrinas. Tiembla un poco antes de que llegue el tren: aún no se ha acostumbrado.'], ['Nun tellado preto da estación', 'En un tejado cerca de la estación']],
  ['tvel', 'esc', ['A escama da Ponte Vella', 'La escama de la Ponte Vella'], ['Está partida. Quen a perdeu saltou de aquí ao río, de noite e sen mirar atrás.', 'Está partida. Quien la perdió saltó de aquí al río, de noche y sin mirar atrás.'], ['Nun tellado a carón da Ponte Vella', 'En un tejado junto a la Ponte Vella']],
  ['talt', 'esc', ['A escama do vento', 'La escama del viento'], ['Pesa menos ca o aire. É do día en que aprendiches a planear. Non llo contaches a ninguén, e víronte todos.', 'Pesa menos que el aire. Es del día en que aprendiste a planear. No se lo contaste a nadie, y te vieron todos.'], ['No tellado máis alto preto da Compañía', 'En el tejado más alto cerca de la Compañía']],
  ['l1', 'lax', ['Primeira laxe', 'Primera losa'], ['«Quen bebe do río, débelle unha historia.»', '«Quien bebe del río, le debe una historia.»'], ['Xunto á Ponte Vella', 'Junto a la Ponte Vella']],
  ['l2', 'lax', ['Segunda laxe', 'Segunda losa'], ['«Quen corta a árbore da beira, córtalle unha man ao río.»', '«Quien corta el árbol de la orilla, le corta una mano al río.»'], ['No Parque dos Condes, lonxe da fonte', 'En el Parque dos Condes, lejos de la fuente']],
  ['l3', 'lax', ['Terceira laxe', 'Tercera losa'], ['«Quen manda no alto, que non esqueza a quen pasa polo baixo.»', '«Quien manda en lo alto, que no olvide a quien pasa por lo bajo.»'], ['Preto da entrada do castelo', 'Cerca de la entrada del castillo']],
  ['l4', 'lax', ['Cuarta laxe', 'Cuarta losa'], ['«Se o pacto racha, que o arranxen as mesmas mans.»', '«Si el pacto se rompe, que lo arreglen las mismas manos.»'], ['Preto do Campo da Pinguela', 'Cerca del Campo da Pinguela']],
  ['pomba', 'bic', ['As pombas', 'Las palomas'], ['Fan coma se tivesen medo. En realidade gústalles o aplauso das ás.', 'Hacen como si tuvieran miedo. En realidad les gusta el aplauso de las alas.'], ['Bota a correr entre as pombas dunha praza', 'Echa a correr entre las palomas de una plaza']],
  ['pato', 'bic', ['A nai pata', 'La mamá pata'], ['Conta os parrulos cada cinco minutos, agochados entre as herbas da beira. Sempre lle sae un de máis: ti.', 'Cuenta a sus patitos cada cinco minutos, escondidos entre las hierbas de la orilla. Siempre le sale uno de más: tú.'], ['Nada amodo ata os patos do Cabe', 'Nada despacio hasta los patos del Cabe']],
  ['gato', 'bic', ['O gato da rúa', 'El gato de la calle'], ['Non ten dono. Ten sete casas e en todas o chaman distinto.', 'No tiene dueño. Tiene siete casas y en todas lo llaman distinto.'], ['Achégate amodo a un gato e queda quieta', 'Acércate despacio a un gato y quédate quieta']],
  ['peixe', 'bic', ['O banco de peixes', 'El banco de peces'], ['Son bogas. Na primavera soben o río para poñer os ovos, e móvense todas á vez porque ningunha quere ser a primeira.', 'Son bogas. En primavera suben el río para poner los huevos, y se mueven todas a la vez porque ninguna quiere ser la primera.'], ['Mergúllate e nada entre os peixes', 'Bucea y nada entre los peces']],
  ['vaga', 'bic', ['Os vagalumes', 'Las luciérnagas'], ['Precisan herba alta e noites escuras. Escriben coa luz, seica sempre a mesma palabra: «aquí».', 'Necesitan hierba alta y noches oscuras. Escriben con la luz, al parecer siempre la misma palabra: «aquí».'], ['Busca luces entre a herba, de noite e sen choiva', 'Busca luces entre la hierba, de noche y sin lluvia']],
  ['pinga', 'bic', ['As pingotas', 'Las pingotas'], ['Gotas que non quixeron chegar ao mar. Bailan se moves a cola.', 'Gotas que no quisieron llegar al mar. Bailan si mueves la cola.'], ['Dá un golpe de cola cando te rodeen, á beira do Cabe', 'Da un golpe de cola cuando te rodeen, a la orilla del Cabe']],
  ['mtorre', 'mon', ['Torre da Homenaxe', 'Torre del Homenaje'], ['Trinta metros de altura e muros de tres de grosor. Aquí os vasalos xurábanlle fidelidade ao señor: a esa cerimonia, a homenaxe, débelle o nome. Entre 1467 e 1469 os irmandiños, xente farta de abusos, botárona abaixo. Perderon a guerra e tiveron que volver levantala.', 'Treinta metros de altura y muros de tres de grosor. Aquí los vasallos juraban fidelidad al señor: a esa ceremonia, el homenaje, le debe el nombre. Entre 1467 y 1469 los irmandiños, gente harta de abusos, la echaron abajo. Perdieron la guerra y tuvieron que volver a levantarla.'], ['No máis alto do monte de San Vicente', 'En lo más alto del monte de San Vicente']],
  ['mmost', 'mon', ['Mosteiro de San Vicente do Pino', 'Monasterio de San Vicente do Pino'], ['Os monxes beneditinos xa estaban neste monte no século X. O edificio de hoxe empezouse no XVI, e o claustro ten o chan inclinado para levar a chuvia a un alxibe. Na igrexa está a sepultura dun abade, Diego García, de 1334. Agora o mosteiro é parador.', 'Los monjes benedictinos ya estaban en este monte en el siglo X. El edificio de hoy se empezó en el XVI, y el claustro tiene el suelo inclinado para llevar la lluvia a un aljibe. En la iglesia está la sepultura de un abad, Diego García, de 1334. Ahora el monasterio es parador.'], ['Onde vivían os monxes, a carón da torre', 'Donde vivían los monjes, junto a la torre'], ['Contan que un abade viña ás agachadas ao pazo do conde por un pasadizo. Cando o conde o soubo, convidouno a cear e, de sobremesa, puxéronlle unha coroa de ferro ardendo.', 'Cuentan que un abad iba a escondidas al palacio del conde por un pasadizo. Cuando el conde lo supo, lo invitó a cenar y, de postre, le pusieron una corona de hierro ardiendo.']],
  ['mpazo', 'mon', ['Pazo dos Condes de Lemos', 'Palacio de los Condes de Lemos'], ['A casa dos condes de Lemos. En 1672 ardeu durante quince días, e co lume foise boa parte dos papeis da familia. A un destes condes, Pedro Fernández de Castro, dedicoulle Cervantes a segunda parte do Quixote. Mira a porta: é de mármore do Incio, a terra onde nace o Cabe.', 'La casa de los condes de Lemos. En 1672 ardió durante quince días, y con el fuego se fue buena parte de los papeles de la familia. A uno de estos condes, Pedro Fernández de Castro, le dedicó Cervantes la segunda parte del Quijote. Mira la puerta: es de mármol de O Incio, la tierra donde nace el Cabe.'], ['No monte de San Vicente, na praza empedrada', 'En el monte de San Vicente, en la plaza empedrada']],
  ['mcole', 'mon', ['Colexio da Nosa Señora da Antiga', 'Colegio de Nuestra Señora de la Antigua'], ['Chámanlle o Escorial galego. Empezouno en 1593 o cardeal Rodrigo de Castro e levárono os xesuítas, por iso a praza é a da Compañía. Garda dous cadros do Greco. Outro, de Hugo van der Goes, vendeuse en 1913 para poder rematar as obras: tardaran máis de trescentos anos.', 'Lo llaman el Escorial gallego. Lo empezó en 1593 el cardenal Rodrigo de Castro y lo llevaron los jesuitas, por eso la plaza es la de la Compañía. Guarda dos cuadros del Greco. Otro, de Hugo van der Goes, se vendió en 1913 para poder terminar las obras: habían tardado más de trescientos años.'], ['Ten diante a explanada máis grande da vila', 'Tiene delante la explanada más grande de la villa']],
  ['mponte', 'mon', ['A Ponte Vella', 'A Ponte Vella'], ['Refíxoa a finais do século XVI o mestre Pedro Rodríguez Remberde, e no seu testamento aínda lle reclamaba á vila mil ducados que lle debía. Algúns dos seus arcos quedaron tapados con obras posteriores. Baixo ela lavaban a roupa as lavandeiras.', 'La rehízo a finales del siglo XVI el maestro Pedro Rodríguez Remberde, y en su testamento todavía le reclamaba a la villa mil ducados que le debía. Algunos de sus arcos quedaron tapados con obras posteriores. Bajo ella lavaban la ropa las lavanderas.'], ['Cruza o Cabe a pé, por onde sempre se cruzou', 'Cruza el Cabe a pie, por donde siempre se cruzó'], ['Dise que é romana. Pode que antes houbese alí outra ponte, pero ninguén atopou a proba.', 'Se dice que es romana. Puede que antes hubiera allí otro puente, pero nadie ha encontrado la prueba.'], ['Tradición', 'Tradición']],
  ['mclara', 'mon', ['Convento de Santa Clara', 'Convento de Santa Clara'], ['Fundouno en 1622 Catalina de la Cerda, condesa de Lemos. Ao quedar viúva, deixou o pazo e fíxose monxa aquí. O museo das clarisas garda arte que reuniron os condes, que tamén foron vicerreis de Nápoles, e está no que era a enfermería.', 'Lo fundó en 1622 Catalina de la Cerda, condesa de Lemos. Al quedar viuda, dejó el palacio y se hizo monja aquí. El museo de las clarisas guarda arte que reunieron los condes, que también fueron virreyes de Nápoles, y está en lo que era la enfermería.'], ['Ao outro lado da Ponte Vella', 'Al otro lado de la Ponte Vella']],
  ['mregoa', 'mon', ['Igrexa de Santa María da Régoa', 'Iglesia de Santa María da Régoa'], ['Foi a igrexa do convento dominico de San Xacinto, que fundaron no século XVII os mesmos condes de Santa Clara. En 1809, na guerra contra os franceses, disque montaron no adro un taller para facer canóns. O seu órgano ten uns trescentos anos.', 'Fue la iglesia del convento dominico de San Jacinto, que fundaron en el siglo XVII los mismos condes de Santa Clara. En 1809, en la guerra contra los franceses, dicen que montaron en el atrio un taller para hacer cañones. Su órgano tiene unos trescientos años.'], ['Na Costa da Pena, ao pé da muralla', 'En la Costa da Pena, al pie de la muralla']],
  ['mesta', 'mon', ['Estación de Monforte', 'Estación de Monforte'], ['En 1883 chegou o tren que unía Galicia con Madrid, e Alfonso XII veu inaugurar a liña. Dous anos despois, Monforte era cidade. Arredor da estación medraron os talleres das locomotoras de vapor. Algunhas desas máquinas seguen preto de aquí, no Museo do Ferrocarril.', 'En 1883 llegó el tren que unía Galicia con Madrid, y Alfonso XII vino a inaugurar la línea. Dos años después, Monforte era ciudad. Alrededor de la estación crecieron los talleres de las locomotoras de vapor. Algunas de esas máquinas siguen cerca de aquí, en el Museo del Ferrocarril.'], ['Onde se di adeus con présa', 'Donde se dice adiós con prisa']],
  ['mparq', 'mon', ['Parque dos Condes', 'Parque dos Condes'], ['Antes de ser parque foi horta: a dos frades do Colexio. Abriuse en 1995, e a auga do seu estanque vén do regueiro das Malloadas. A gran fonte está onde outros plantaban verzas.', 'Antes de ser parque fue huerta: la de los frailes del Colegio. Se abrió en 1995, y el agua de su estanque viene del arroyo de las Malloadas. La gran fuente está donde otros plantaban berzas.'], ['Entre o río e o Colexio, onde salta a auga', 'Entre el río y el Colegio, donde salta el agua']],
  ['mmale', 'mon', ['Paseo do Malecón', 'Paseo do Malecón'], ['Abriuse en 1929. Para facelo ergueuse un muro na beira do Cabe, e con esa obra quedaron tapados algúns arcos da Ponte Vella. En 1909 o río medrara uns catro metros: foi a maior enchente do século en Monforte.', 'Se abrió en 1929. Para hacerlo se levantó un muro en la orilla del Cabe, y con esa obra quedaron tapados algunos arcos de la Ponte Vella. En 1909 el río había crecido unos cuatro metros: fue la mayor riada del siglo en Monforte.'], ['Un paseo pegado á auga, augas arriba da ponte', 'Un paseo pegado al agua, río arriba del puente']],
  // estes só contan cando o seu edificio está feito: quen o constrúe apunta a zona en G.tesouros (ver segMonumentos)
  ['malca', 'mon', ['Porta da Alcazaba', 'Puerta de la Alcazaba'], ['É a máis antiga das portas que lle quedan á muralla, e ten arco apuntado. Por ela baixábase á Ponte Vella e ao río. Tamén lle chamaron porta da Pescadería, polos postos de carne e peixe que había ao lado.', 'Es la más antigua de las puertas que le quedan a la muralla, y tiene arco apuntado. Por ella se bajaba a la Ponte Vella y al río. También la llamaron puerta de la Pescadería, por los puestos de carne y pescado que había al lado.'], ['Un arco apuntado na muralla, preto da Régoa', 'Un arco apuntado en la muralla, cerca de A Régoa']],
  ['mnova', 'mon', ['Porta Nova', 'Porta Nova'], ['De nova só lle queda o nome: ten máis de cinco séculos. Os irmandiños derrubárona en 1467 e o conde de Lemos mandouna refacer entre 1470 e 1486, cos seus escudos enriba, para que ninguén esquecese de quen era a vila.', 'De nueva solo le queda el nombre: tiene más de cinco siglos. Los irmandiños la derribaron en 1467 y el conde de Lemos la mandó rehacer entre 1470 y 1486, con sus escudos encima, para que nadie olvidara de quién era la villa.'], ['Onde a rúa Falagueira sae da muralla', 'Donde la calle Falagueira sale de la muralla']],
  ['mgaib', 'mon', ['Casa dos Gaibor', 'Casa de los Gaibor'], ['Os Gaibor eran unha das grandes familias xudías de Monforte. Juan de Gaibor, secretario do conde de Lemos, bautizouse en 1492, o ano en que expulsaron os xudeus que non o facían. Ao seu fillo Jorge chamouno igualmente a Inquisición, e morreu daquela viaxe.', 'Los Gaibor eran una de las grandes familias judías de Monforte. Juan de Gaibor, secretario del conde de Lemos, se bautizó en 1492, el año en que expulsaron a los judíos que no lo hacían. A su hijo Jorge lo llamó igualmente la Inquisición, y murió de aquel viaje.'], ['Nada máis cruzar unha porta da muralla', 'Nada más cruzar una puerta de la muralla'], ['Os libros non se poñen de acordo: uns sitúan a casa aquí, xunto á porta, e outros na rúa Falagueira. Tampouco se sabe onde acababa a xudaría, porque xudeus e cristiáns vivían mesturados.', 'Los libros no se ponen de acuerdo: unos sitúan la casa aquí, junto a la puerta, y otros en la calle Falagueira. Tampoco se sabe dónde acababa la judería, porque judíos y cristianos vivían mezclados.'], ['Sen resolver', 'Sin resolver']],
  ['mferr', 'mon', ['Museo do Ferrocarril', 'Museo del Ferrocarril'], ['Aquí durmían e curábanse as locomotoras de vapor. A súa cocheira ten forma de ferradura, con preto de corenta vías que saen dunha ponte xiratoria: a máquina entraba, a ponte daba a volta e cada unha marchaba á súa cama. É museo dende 2001.', 'Aquí dormían y se curaban las locomotoras de vapor. Su cochera tiene forma de herradura, con cerca de cuarenta vías que salen de un puente giratorio: la máquina entraba, el puente daba la vuelta y cada una se iba a su cama. Es museo desde 2001.'], ['Onde descansan as locomotoras vellas', 'Donde descansan las locomotoras viejas']],
  ['mcruc', 'mon', ['Cruceiro de Santo Antonio', 'Crucero de San Antonio'], ['É do século XVI e é o que queda á vista do gran convento franciscano de Santo Antonio, que empezou o conde Rodrigo en 1503 e que acabaron derrubando no XIX. O cruceiro non naceu aquí: estaba na rúa que viña da ponte, e mudouse de sitio varias veces.', 'Es del siglo XVI y es lo que queda a la vista del gran convento franciscano de San Antonio, que empezó el conde Rodrigo en 1503 y que acabaron derribando en el XIX. El crucero no nació aquí: estaba en la calle que venía del puente, y se mudó de sitio varias veces.'], ['Unha cruz de pedra no medio dunha praza', 'Una cruz de piedra en medio de una plaza']],
  ['mconc', 'mon', ['Casa do Concello', 'Casa do Concello'], ['Antes de ter alcalde tivo recreo. Construíuse nos anos vinte do século pasado como escola, e durante a República foi tamén instituto. Aquí aprenderon a ler moitos monfortinos. É a casa do Concello dende 2001.', 'Antes de tener alcalde tuvo recreo. Se construyó en los años veinte del siglo pasado como escuela, y durante la República fue también instituto. Aquí aprendieron a leer muchos monfortinos. Es la casa del Concello desde 2001.'], ['Unha antiga escola, cunha praza diante', 'Una antigua escuela, con una plaza delante']],
  ['mlice', 'mon', ['Antigo Liceo', 'Antiguo Liceo'], ['A sociedade do Liceo naceu en 1897 para xuntarse, facer música e bailar. A gran enchente de 1909 levoulle a primeira casa, e a sociedade levantou esta, rematada en 1911. Despois cambiou moito de oficio: aquí houbo un viceconsulado de Alemaña, un xulgado e un rexistro.', 'La sociedad del Liceo nació en 1897 para juntarse, hacer música y bailar. La gran riada de 1909 se llevó su primera casa, y la sociedad levantó esta, terminada en 1911. Después cambió mucho de oficio: aquí hubo un viceconsulado de Alemania, un juzgado y un registro.'], ['Dous arcos e unha galería branca que miran ao río', 'Dos arcos y una galería blanca que miran al río']],
];
for (const c of Object.values(SEG_CLASES)) { CASTELAN[c.n[0]] = c.n[1]; CASTELAN[c.premio[0]] = c.premio[1]; }
for (const q of SEG_LISTA) for (const [g, e] of q.slice(2)) CASTELAN[g] = e;
const SEG = { L: [], mon: [], feito: new Set(), cola: [], t: 0, preto: null, abriu: false };
const segTen = id => SEG.feito.has(id);
const segConta = k => { const L = SEG_LISTA.filter(q => !k || q[1] === k); return [L.filter(q => segTen(q[0])).length, L.length]; };
// rematada a historia e vista a escena final; quen comeza de novo volve xogar sen pistas
const segPistas = () => festaFeita() && !EPI.on && EPI.t < 0;
// quen xa era cronista segue séndoo aínda que se engadan monumentos
const segPremio = k => { const [a, b] = segConta(k); return a === b || k === 'mon' && !!save.cronista; };
const SEG_DEZ = ['mtorre', 'mmost', 'mpazo', 'mcole', 'mponte', 'mclara', 'mregoa', 'mesta', 'mparq', 'mmale'];

/* ---------- onde está cada un ---------- */
// punto libre no chan máis próximo ao pedido: nin rúa, nin edificio, nin río, nin dentro dun obxecto
function segChan(x, z, marxe = 0.7) {
  for (let r = 0; r < 60; r += 1.5) for (let k = 0, n = Math.max(1, Math.round(r * 2)); k < n; k++) {
    const a = k / n * 6.283 + r, px = x + Math.cos(a) * r, pz = z + Math.sin(a) * r, y = groundH(px, pz);
    if (riverDist(px, pz) < RIVER_HW + 1.5 || bridgeAt(px, pz) || inRoad(px, pz, 0.8) || trainDist(px, pz) < 6) continue;
    if ([[0, 0], [marxe, 0], [-marxe, 0], [0, marxe], [0, -marxe]].every(([a2, b2]) => vLibre(px + a2, pz + b2, y) && Math.abs(groundH(px + a2, pz + b2) - y) < 0.4)) return { x: px, y, z: pz };
  }
  return { x, y: groundH(x, z), z };
}
function segRio(x, z) { // punto do leito máis fondo arredor, fóra de pontes e penedos
  let m = null; for (let r = 0; r < 14; r += 1.5) for (let k = 0; k < 10; k++) { const a = k * 0.628 + r, px = x + Math.cos(a) * r, pz = z + Math.sin(a) * r; if (riverDist(px, pz) > RIVER_HW - 3.5) continue; const y = rioFondo(px, pz), b = bridgeAt(px, pz); if (b && !xaVan(b, px, pz)) continue; if (!m || y + r * 0.04 < m.y + m.r * 0.04) m = { x: px, y, z: pz, r }; }
  return m || { x, y: rioFondo(x, z), z };
}
function segTella(x, z, r, alto) {
  const usa = q => SEG.L.every(s => Math.hypot(s.x - q[0], s.z - q[2]) > 20); let q = alto ? xhTallest(x, z, r)[0] : xhRoofs(x, z, 8, r).find(usa) || xhRoofs(x, z, 1, r)[0];
  return { x: q[0], y: q[1] - 1, z: q[2] };
}
function segSitios() {
  const D = FT_DESTS, dn = (i, f, l = 0) => { const d = D[i], s = Math.sin(d.yaw), c = Math.cos(d.yaw); return [d.x + s * f + c * l, d.z + c * f - s * l]; }, V = LM.vella, P = LM.parkC, g = (i, f, l) => segChan(...dn(i, f, l));
  const po = i => POZAS[Math.min(i, POZAS.length - 1)], mr = f => { const s0 = rioS(D[4].x, D[4].z), s1 = rioS(V.x, V.z), q = rioPunto(lerp(s0, s1, f)); return segRio(q.x, q.z); };
  return {
    campa: () => segRio(V.x, V.z), canica: () => segRio(po(1).x, po(1).z), barco: () => segRio(po(2).x, po(2).z), anel: () => segRio(po(3).x, po(3).z), chave: () => mr(-1.5), espello: () => mr(0.55),
    reloxo: () => g(7, 22, -6), gaita: () => segChan(P.x - 26, P.z + 12), pluma: () => g(0, 12, 20), cunca: () => g(3, -9, 5), balon: () => g(6, -4, 12),
    torre: () => ({ x: G.torre.x, y: xaFloor(G.torre.x, G.torre.z, 999), z: G.torre.z }), tcard: () => { const q = LM.cardeal.at(LM.cardeal.len * 0.5); return segTella(q.x, q.z, 70); }, tmal: () => segTella(D[4].x, D[4].z, 90), test: () => segTella(D[7].x, D[7].z, 110), tvel: () => segTella(V.x, V.z, 90), talt: () => segTella(D[0].x, D[0].z, 140, true),
    l1: () => segChan(V.x - V.ux * (V.half + 16) + V.uz * 14, V.z - V.uz * (V.half + 16) - V.ux * 14, 1.1), l2: () => segChan(LM.parkV.x + 48, LM.parkV.z - 40, 1.1), l3: () => g(1, -10, 9), l4: () => g(6, -16, -12),
  };
}

/* ---------- monumentos: a que distancia queda cada un ---------- */
const distPoli = (x, z, P) => { if (inPoly(x, z, P)) return 0; let m = 1e9; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const a = P[j], b = P[i], dx = b[0] - a[0], dz = b[1] - a[1], t = clamp(((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz || 1), 0, 1); m = Math.min(m, Math.hypot(a[0] + dx * t - x, a[1] + dz * t - z)); } return m; };
/* [planta, marxe en metros]: conta como visita poñer os pés a esa distancia da planta, ou enriba.
   Os edificios que se constrúen noutro ficheiro apuntan alí a súa zona, antes de initSegredos:
   (G.tesouros = G.tesouros || {}).malca = [[[x, z], ...], 6];   sen zona, o monumento nin sae nin se conta */
function segMonumentos() {
  const casa = (n, m) => [osmBldg(n).p, m], V = LM.vella, P = LM.parkC, ponte = [[1, 1], [1, -1], [-1, -1], [-1, 1]].map(([a, b]) => [V.x + V.ux * V.half * a + V.uz * 2.5 * b, V.z + V.uz * V.half * a - V.ux * 2.5 * b]);
  return {
    mtorre: casa('Torre da Homenaxe', 7), mmost: casa('Castelo de Monforte de Lemos', 7), mpazo: casa('Pazo dos Condes de Lemos', 7), mcole: casa('Colexio da Nosa Señora da Antiga', 14), mponte: [ponte, 1],
    mclara: casa('Convento das Clarisas', 9), mregoa: casa('Igrexa de Santa María da Régoa', 9), mesta: casa('Monforte de Lemos', 10), mparq: [[[P.x, P.z]], 20], mmale: [LM.malecon.poly, 0], ...G.tesouros,
  };
}
const SEG_VISITA = 1.2;   // segundos co pé no sitio: pasar voando ou de camiño non chega
function segVisita(dt, p) {
  let near = null, nd = 90; const X = XA.mission, S = X && X.started && X.def.steps[X.s], libre = XA.st === 'ground' && !G.dialog && !G.cine && !ESC.on && !XA.axuda && !EPI.on && !ZAM.on && !(S && (S.t === 'chase' || S.t === 'boss'));
  for (const m of SEG.mon) { if (segTen(m.id)) continue; const d = Math.max(0, distPoli(p.x, p.z, m.P) - m.marxe); m.t = libre && d === 0 ? m.t + dt : 0; if (m.t > SEG_VISITA) { segAcha(m.id); return null; } if (d < nd) { nd = d; near = m; } }
  return near && { m: near, d: nd };
}

/* ---------- pezas visibles ---------- */
function segForma(id) { // cada obxecto coa súa forma, feita de pezas sinxelas
  const B = (r, x, y, z, a, b, c) => vBola(r, x, y, z, a, b, c), C = (r1, r2, h, x, y, z, rx = 0, rz = 0) => xform(new THREE.CylinderGeometry(r1, r2, h, 14), x, y, z, 0, rx, rz), T = (R0, r, x, y, z, rx = 0) => xform(new THREE.TorusGeometry(R0, r, 7, 20), x, y, z, 0, rx), K = (a, b, c, x, y, z, ry = 0, rx = 0, rz = 0) => xform(boxGeo(a, b, c), x, y, z, ry, rx, rz);
  const F = {
    campa: [[C(0.12, 0.32, 0.45, 0, 0.3, 0), '#c89a3c'], [T(0.32, 0.04, 0, 0.08, 0, Math.PI / 2), '#a87c28'], [T(0.08, 0.025, 0, 0.58, 0), '#a87c28'], [B(0.07, 0, 0.05, 0), '#6b5020']],
    canica: [[B(0.2, 0, 0.3, 0), '#2f7fd8'], [T(0.17, 0.035, 0, 0.3, 0, 0.9), '#d8f0ff']], barco: [[K(0.6, 0.02, 0.24, 0, 0.2, 0.09, 0, 0.9), '#f4f1e6'], [K(0.6, 0.02, 0.24, 0, 0.2, -0.09, 0, -0.9), '#f4f1e6'], [xform(new THREE.ConeGeometry(0.2, 0.36, 4), 0, 0.42, 0, 0.785, 0, 0, 1, 1, 0.3), '#ffffff']],
    anel: [[T(0.2, 0.045, 0, 0.28, 0), '#e8c04a'], [xform(new THREE.OctahedronGeometry(0.09), 0, 0.54, 0), '#8ff0ff']], chave: [[T(0.12, 0.035, 0, 0.55, 0), '#9fd8d8'], [C(0.03, 0.03, 0.42, 0, 0.24, 0), '#9fd8d8'], [K(0.14, 0.05, 0.03, 0.07, 0.08, 0), '#9fd8d8'], [K(0.1, 0.05, 0.03, 0.05, 0.18, 0), '#9fd8d8']],
    espello: [[xform(new THREE.CylinderGeometry(0.22, 0.22, 0.03, 20), 0, 0.5, 0, 0, Math.PI / 2), '#dff6ff'], [T(0.23, 0.035, 0, 0.5, 0), '#b88a48'], [C(0.03, 0.04, 0.26, 0, 0.14, 0), '#b88a48']],
    reloxo: [[xform(new THREE.CylinderGeometry(0.2, 0.2, 0.06, 20), 0, 0.3, 0, 0, Math.PI / 2), '#f3ecd8'], [T(0.2, 0.035, 0, 0.3, 0), '#d8a838'], [T(0.05, 0.018, 0, 0.55, 0), '#d8a838'], [K(0.015, 0.13, 0.01, 0, 0.35, 0.036), '#20242a'], [K(0.09, 0.015, 0.01, 0.04, 0.3, 0.036), '#20242a']],
    gaita: [[C(0.035, 0.06, 0.62, 0, 0.36, 0, 0, 0.35), '#4a2c1a'], [T(0.055, 0.02, 0.09, 0.12, 0, 1.4), '#e8dcc0'], [T(0.045, 0.02, -0.1, 0.62, 0, 1.4), '#e8dcc0']], pluma: [[xform(new THREE.ConeGeometry(0.09, 0.6, 6), 0.05, 0.45, 0, 0, 0, -0.3, 1, 1, 0.2), '#f4f1ea'], [C(0.012, 0.008, 0.3, -0.07, 0.12, 0, 0, -0.3), '#c8b890'], [C(0.09, 0.11, 0.12, -0.12, 0.06, 0), '#1d2b3a']],
    cunca: [[C(0.2, 0.1, 0.2, 0, 0.2, 0), '#b8643a'], [T(0.2, 0.02, 0, 0.3, 0, Math.PI / 2), '#8a4626'], [T(0.08, 0.02, 0.2, 0.2, 0), '#8a4626'], [xform(new THREE.CylinderGeometry(0.17, 0.17, 0.01, 16), 0, 0.28, 0), '#5a1426']], balon: [[B(0.22, 0, 0.24, 0), '#e8e0cc'], [T(0.221, 0.012, 0, 0.24, 0), '#4a3a2a'], [T(0.221, 0.012, 0, 0.24, 0, Math.PI / 2), '#4a3a2a'], [K(0.12, 0.12, 0.03, 0.05, 0.3, 0.19, 0.2, -0.3), '#b8643a']],
  };
  return F[id] || [[xform(new THREE.SphereGeometry(0.3, 14, 10), 0, 0.42, 0, 0, 0, 0, 0.85, 1.15, 0.28), '#ffd54a'], [xform(new THREE.TorusGeometry(0.2, 0.02, 6, 18), 0, 0.38, 0.06, 0, 0, 0, 0.85, 1.15, 1), '#fff2b0']];
}
function segLaxe(id) {
  const g = new THREE.Group(), n = +id[1], s = new THREE.BoxGeometry(1.15, 1.9, 0.34, 4, 6, 2), p = s.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), k = 1 - Math.max(0, y) ** 2 * 0.28; p.setXYZ(i, x * k + Math.sin(y * 3 + n) * 0.03, y + Math.cos(x * 4 + n) * 0.05, p.getZ(i) * (1 + Math.sin(x * 5 + y * 4) * 0.08)); } s.computeVertexNormals();
  const m = new THREE.Mesh(s, MAT.stone); m.position.y = 0.85; m.castShadow = m.receiveShadow = true; g.add(m);
  // signos gravados: ondas, puntos e raios inventados; brillan ao achegarse
  const c = cnv(256, 384), x = c.getContext('2d'), r = mulberry32(700 + n); x.strokeStyle = x.fillStyle = '#fff'; x.lineWidth = 9; x.lineCap = 'round';
  for (let f = 0; f < 4; f++) for (let k = 0; k < 3; k++) { const X = 58 + k * 70, Y = 60 + f * 86, t = Math.floor(r() * 4); x.beginPath(); if (t === 0) { x.moveTo(X - 24, Y); x.bezierCurveTo(X - 10, Y - 28, X + 8, Y + 28, X + 24, Y); } else if (t === 1) x.arc(X, Y, 20, 0, 5); else if (t === 2) { x.moveTo(X, Y - 24); x.lineTo(X, Y + 24); x.moveTo(X, Y); x.lineTo(X + 18, Y - 16); } else { x.moveTo(X - 18, Y + 18); x.lineTo(X, Y - 20); x.lineTo(X + 18, Y + 18); } x.stroke(); if (r() < 0.4) { x.beginPath(); x.arc(X + 28, Y + 24, 5, 0, 7); x.fill(); } }
  const mt = new THREE.MeshBasicMaterial({ map: toTex(c, false), color: SEG_CLASES.lax.cor, transparent: true, opacity: 0.5, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
  for (const z of [1, -1]) { const q = new THREE.Mesh(new THREE.PlaneGeometry(0.75, 1.15), mt); q.position.set(0, 0.92, z * 0.205); if (z < 0) q.rotation.y = Math.PI; g.add(q); } g.userData.runas = mt; return g;
}
function initSegredos(scene) {
  const zonas = segMonumentos(); for (let i = SEG_LISTA.length; i--;) if (SEG_LISTA[i][1] === 'mon' && !zonas[SEG_LISTA[i][0]]) SEG_LISTA.splice(i, 1);
  SEG.feito = new Set(Array.isArray(save.segredos) ? save.segredos.filter(id => SEG_LISTA.some(q => q[0] === id)) : []);
  const sit = segSitios(), mat = std({ vertexColors: true, roughness: 0.35, metalness: 0.25, emissive: 0xffffff, emissiveIntensity: 0.07 });
  for (const [id, k] of SEG_LISTA) {
    if (k === 'bic' || k === 'mon') continue; const q = sit[id](), g = k === 'lax' ? segLaxe(id) : new THREE.Group(), o = { id, k, x: q.x, y: q.y, z: q.z, g };
    if (k !== 'lax') { const m = new THREE.Mesh(mergeGeos(segForma(id).map(([a, c]) => colorize(a, c))), mat); m.scale.setScalar(1.25); g.add(m); o.m = m;
      const h = new THREE.Sprite(new THREE.SpriteMaterial({ map: world.smoke.tex, color: SEG_CLASES[k].cor, transparent: true, opacity: 0.5, blending: THREE.AdditiveBlending, depthWrite: false })); h.position.y = 0.5; h.scale.setScalar(2); g.add(h); o.h = h; }
    else { g.rotation.y = q.x * 7 % 6.28; addCircCol(q.x, q.z, 0.55, 1.8, 'laxe', q.y - 0.1); }
    g.position.set(q.x, q.y, q.z); g.visible = false; scene.add(g); SEG.L.push(o);
  }
  SEG.mon = Object.entries(zonas).map(([id, [P, marxe]]) => ({ id, P, marxe, t: 0 }));
  $('btnCaderno').onclick = () => abreCaderno(); $('cadPecha').onclick = pechaCaderno; $('fotoMarco').onclick = () => { FOTO.marco = !FOTO.marco; $('fotoMarco').setAttribute('aria-pressed', FOTO.marco); $('marco').hidden = !FOTO.marco; };
  if (SEG_DEZ.every(segTen)) save.cronista = 1; segPremios();
}

/* ---------- atopar ---------- */
function segAcha(id) {
  if (segTen(id)) return; const q = SEG_LISTA.find(s => s[0] === id); SEG.feito.add(id); save.segredos = [...SEG.feito]; persist();
  const p = G.player.ped, [a, b] = segConta(q[1]), cor = SEG_CLASES[q[1]].cor; if (XA.st === 'ground') xamFesta(); G.sfx.voz('achado', p, 1);
  for (let i = 0; i < 22; i++) { const t = i / 22 * 6.283; world.smoke.emit(p.x + Math.cos(t) * 0.5, p.y + 0.9, p.z + Math.sin(t) * 0.5, Math.cos(t) * 2.4, 1.2 + Math.random() * 2, Math.sin(t) * 2.4, 0.2, 1, cor, 0.85); }
  SEG.cola.push({ t: 6, k: trad(SEG_CLASES[q[1]].n[0]) + (segPistas() ? ` · ${a}/${b}` : ''), n: q[2][0], x: q[1] === 'mon' ? 'A súa historia xa está no Caderno.' : q[3][0] });
  if (SEG_DEZ.every(segTen)) save.cronista = 1;
  if (a === b) { SEG.cola.push({ t: 7, k: trad('Colección completa'), n: SEG_CLASES[q[1]].n[0], x: SEG_CLASES[q[1]].premio[0], premio: true }); segPremios(); }
  const [c, d] = segConta(); if (c === d) SEG.cola.push({ t: 8, k: trad('Todos os segredos'), n: 'Gardiá do Cabe', x: 'O río xa non ten nada que che agochar. Agora gardádelo a medias.', premio: true });
}
function segPremios() {
  const m = xaOndaMalla().material; m.color.setHex(segPremio('esc') ? 0xffc84a : 0x8fe6ff); $('fotoMarco').hidden = !segPremio('obx');
}
function segTarxeta(dt) {
  const el = $('achado'), q = SEG.cola[0]; if (G.dialog || ESC.on || !q) { el.hidden = true; return; }
  if (SEG.mostra !== q || SEG.lang !== LANG) { if (SEG.mostra !== q && q.premio) G.sfx.win(); SEG.mostra = q; SEG.lang = LANG; $('achK').textContent = q.k; $('achN').textContent = trad(q.n); $('achT').textContent = trad(q.x); }
  el.hidden = false; q.t -= dt; if (q.t <= 0) { SEG.cola.shift(); el.hidden = true; }
}
/* o convite a explorar: unha soa vez, despois da escena final (ou ao cargar unha partida xa rematada) */
function segConvite(dt) {
  if (!segPistas() || save.xacia.convite || G.dialog || G.cine || ESC.on || CINE.on || SEG.cola.length) return;
  if ((SEG.agarda = (SEG.agarda || 0) + dt) < 7.5) return;      // primeiro, o adeus da historia
  save.xacia.convite = 1; persist(); const [a, b] = segConta(); if (a === b) return;
  SEG.cola.push({ t: 13, k: trad('Tesouros de Monforte · {0} de {1}', a, b), n: 'Aínda quedan moitos tesouros de Monforte por descubrir', x: 'Dende agora, cando pases preto dun, un aviso dirache a que distancia está. No Caderno do Cabe tes unha pista de cada un.', premio: true });
}
function updateSegredos(dt) {
  if (!SEG.L.length || !G.started || !(dt > 0)) return; segTarxeta(dt); segConvite(dt); const p = G.player.ped; let near = null, nd = 32; SEG.t += dt;
  for (const o of SEG.L) {
    const feito = segTen(o.id), dx = o.x - p.x, dz = o.z - p.z, dh = Math.hypot(dx, dz); o.g.visible = !CINE.on && dh < 150 && (!feito || o.k === 'lax'); if (!o.g.visible) continue;
    if (o.k === 'lax') { const r = o.g.userData.runas; r.opacity = lerp(r.opacity, feito ? 0.95 : clamp(1.05 - dh / 14, 0.3, 0.95) * (0.8 + 0.2 * Math.sin(SEG.t * 3)), Math.min(1, dt * 4)); if (feito) continue; }
    else { o.m.rotation.y = SEG.t * 1.1; o.m.position.y = Math.sin(SEG.t * 2 + o.x) * 0.08 + 0.06; o.h.material.opacity = 0.32 + 0.16 * Math.sin(SEG.t * 2.6 + o.z); }
    const dy = o.y - p.y, d = Math.hypot(dx, dy, dz); if (d < nd) { nd = d; near = o; }
    if (G.dialog || G.cine || ESC.on) continue;
    if (o.k === 'lax' ? dh < 2 && Math.abs(dy) < 1.5 && XA.st === 'ground' : dh < 1.5 && dy > -1.6 && dy < 2.2) segAcha(o.id);
  }
  const mon = segVisita(dt, p), el = $('preto');
  if (near && segTen(near.id)) near = null;
  // aviso discreto, só despois do convite do final: distancia e, nos tesouros agochados, se quedan por riba ou por baixo
  const ve = segPistas() && save.xacia.convite && !G.dialog && !ESC.on && !CINE.on && !SEG.cola.length && !RET.on && !ENC.E && !ZAM.on && (near || mon && mon.d > 0); el.hidden = !ve; if (!ve) return;
  const dy = near ? near.y - p.y : 0, d = near ? nd : mon.d, t = `${trad(near ? 'Algo brilla preto' : 'Un monumento por descubrir')} · ${Math.max(1, Math.round(d))} m${dy > 3 ? ' ↑' : dy < -2 ? ' ↓' : ''}`; if (el.textContent !== t) el.textContent = t;
  if (near) { SEG.son = (SEG.son || 0) - dt; if (SEG.son < 0) { SEG.son = 0.7 + nd * 0.07; G.sfx.voz('brillo', p, 1 - nd / 40); } }
}
/* as criaturas avisan dende vida.js e rio.js cando a Xacia fai o que toca */
function segCriatura(id) { if (!segTen(id) && !G.dialog && !G.cine && !ESC.on) segAcha(id); }

/* ---------- caderno ---------- */
function abreCaderno(directo) {
  SEG.abriu = !!directo; if (directo) togglePause(true); const c = $('cadLista'); c.innerHTML = ''; const e = (t, cl, tx) => { const n = document.createElement(t); if (cl) n.className = cl; if (tx) n.textContent = tx; return n; };
  c.append(escHistoria(e)); const paso = save.xacia ? save.xacia.step : 0, [a, b] = segConta(), pistas = segPistas(); $('cadSub').textContent = pistas ? trad('{0} de {1} descubertos', a, b) : a ? trad('Achados polo camiño: {0}', a) : '';
  { const s = e('section'), l = e('div', 'cad-cuncha'); s.append(e('h3', '', trad('A cuncha do pacto')), l); for (const [n, k] of [['Anaco da Auga', 3], ['Anaco do Ferro', 5], ['Anaco da Pedra', 6]]) l.append(e('span', paso >= k ? 'si' : '', `${paso >= k ? '✓' : '·'} ${trad(n)}`)); c.append(s); }
  if (actLibre()) { encCaderno(e, c); retCaderno(e, c); }
  zamCaderno(e, c);
  // mentres dura a historia só sae o que xa se atopou: nin ocos, nin pistas, nin cantos faltan
  for (const [k, K] of Object.entries(SEG_CLASES)) {
    const [f, n] = segConta(k); if (!f && !pistas) continue; const s = e('section'), h = e('h3', '', trad(K.n[0])); h.append(e('b', '', pistas ? `${f}/${n}` : f)); s.append(h); const ten = segPremio(k); if (pistas || ten) s.append(e('p', 'cad-premio' + (ten ? ' si' : ''), `${ten ? '✓' : trad('Recompensa:')} ${trad(K.premio[0])}`)); const u = e('ul', k === 'mon' ? 'cad-mon' : '');
    for (const q of SEG_LISTA) if (q[1] === k) {
      const t = segTen(q[0]); if (!t && !pistas) continue; const li = e('li', t ? 'si' : ''); li.append(e('strong', '', t ? trad(q[2][0]) : '???'), e('span', '', trad(t ? q[3][0] : q[4][0])));
      if (t && q[5]) { const l = e('p', 'cad-lenda'); l.append(e('b', '', trad(q[6] ? q[6][0] : 'Lenda')), ' ' + trad(q[5][0])); li.append(l); } u.append(li);
    } s.append(u); c.append(s);
  }
  if (a || pistas) c.append(e('p', 'cad-nota', trad('Os obxectos, as inscricións e as pingotas son inventados. A campá asulagada, as mouras e a coroa de lume veñen de lendas populares. Os monumentos e a súa historia son reais.'))); $('caderno').hidden = false; c.scrollTop = 0; $('cadPecha').focus();
}
function pechaCaderno() { $('caderno').hidden = true; if (SEG.abriu) togglePause(false); SEG.abriu = false; }
/* marco de postal: debúxase sobre unha copia da foto */
function segMarco(cv) {
  const W = cv.width, H = cv.height, m = Math.round(H * 0.045), c = cnv(W + m * 2, H + m * 2 + Math.round(H * 0.11)), x = c.getContext('2d'); x.fillStyle = '#f3ecd8'; x.fillRect(0, 0, c.width, c.height); x.drawImage(cv, m, m);
  x.strokeStyle = '#c89a3c'; x.lineWidth = Math.max(2, H * 0.005); x.strokeRect(m, m, W, H); x.fillStyle = '#14414c'; x.textBaseline = 'middle'; x.font = `800 ${Math.round(H * 0.06)}px "Big Shoulders Display", "Arial Narrow", sans-serif`; x.fillText(trad('A lenda da Xacia do Cabe'), m, H + m * 2 + H * 0.05);
  x.textAlign = 'right'; x.font = `600 ${Math.round(H * 0.038)}px "Barlow Condensed", "Arial Narrow", sans-serif`; x.fillText([segPremio('mon') && trad('Cronista de Monforte'), encTodos() && trad('Veciña de Monforte')].filter(Boolean).join(' · ') || 'Monforte de Lemos', W + m, H + m * 2 + H * 0.05); return c;
}
