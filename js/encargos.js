'use strict';
/* ==========================================================
   A lenda da Xacia do Cabe · encargos dos veciños
   Empezan cando a historia remata: cada un dos oito ten un recado
   (Sofía, dous), e cada recado xógase doutro xeito. Non hai xeito de perder: o que
   se deixa a medias agarda onde quedou.
   O de Luca (`aparte`) vai fóra da conta dos veciños: ver balons.js.
   Para cambiar un, abonda con ENCARGOS: `pasos` é a lista do que hai
   que facer. Os textos van en parellas [galego, castelán].
     fala    ir onde alguén e escoitalo
     colle   apañar cousas (tellados ou fondo do río); con `pistas`, a marca só leva ata a zona
     sitios  ir a varios lugares e premer o botón alí
     foto    poñer algo enteiro na pantalla e premer o botón
     busca   atopar algo sen marca: só di frío ou quente
     quente  repartir por varias casas antes de que arrefríe
     ovos    levar unha ducia sen rompela: rómpense ao caer de golpe
   `de` di quen o encarga (se falta, é o propio id) e `tras`, o encargo
   que hai que ter feito antes.
   Os recados son INVENTADOS, coma os veciños. É tradición de verdade
   a de levarlles ovos ás clarisas para pedir bo tempo.
   Gárdase en save.encargos: { id: { s: paso, m: feitos, f: rematado } } e, en save.encargo, o que está en marcha.
   ========================================================== */
const EU = 'A Xacia';
const ENCARGOS = [
  { id: 'sabela', n: ['As sabas voadoras', 'Las sábanas voladoras'],
    di: [['sabela', 'Filla, botoume o vento tres sabas. Estaban tendidas, e agora andan de paseo polos tellados.', 'Hija, me ha volado el viento tres sábanas. Estaban tendidas, y ahora andan de paseo por los tejados.', 'sorpresa'],
      [EU, 'Tres sabas voando e ninguén me avisou. Iso é facerme a competencia.', 'Tres sábanas volando y nadie me avisó. Eso es hacerme la competencia.', 'riso'],
      ['sabela', 'Pois tráemas antes de que chova. E sen pisalas, que te coñezo.', 'Pues tráemelas antes de que llueva. Y sin pisarlas, que te conozco.', 'riso']],
    pasos: [
      { t: 'colle', forma: 'saba', l: ['Recolle as sabas dos tellados', 'Recoge las sábanas de los tejados'], pts: () => xhRoofs(-109.6, 68.8, 3, 130) },
      { t: 'fala', npc: 'sabela', di: [['sabela', 'Enteiras e secas! A miña avoa dicía que unha saba ao vento é unha carta que a casa lle escribe ao río.', '¡Enteras y secas! Mi abuela decía que una sábana al viento es una carta que la casa le escribe al río.', 'riso'],
        [EU, 'E que lle escribe?', '¿Y qué le escribe?'], ['sabela', 'Sempre o mesmo: que volva cando queira.', 'Siempre lo mismo: que vuelva cuando quiera.', 'riso']] }],
    fin: ['Agora poño dúas pinzas en cada saba. E unha pedra, por se acaso.', 'Ahora pongo dos pinzas en cada sábana. Y una piedra, por si acaso.'] },

  { id: 'breixo', n: ['Onde mellor soa', 'Donde mejor suena'],
    di: [['breixo', 'Quero tocar a muiñeira nun sitio onde soe coma merece. Pero ir probando coa gaita ás costas é moito probar. Préstasme a voz?', 'Quiero tocar la muiñeira en un sitio donde suene como merece. Pero ir probando con la gaita a cuestas es mucho probar. ¿Me prestas la voz?'],
      [EU, 'Cantar canto ben. Os peixes nunca se queixaron.', 'Cantar canto bien. Los peces nunca se han quejado.', 'riso'],
      ['breixo', 'Proba en tres sitios: baixo a Ponte Vella, na praza da Compañía e no alto da torre. E ti que es de auga, dime cal che contesta.', 'Prueba en tres sitios: bajo la Ponte Vella, en la plaza de la Compañía y en lo alto de la torre. Y tú que eres de agua, dime cuál te contesta.', 'riso']],
    pasos: [
      { t: 'sitios', l: ['Canta nos tres sitios', 'Canta en los tres sitios'], b: ['Cantar', 'Cantar'], pose: 'brazos', r: 8, pts: [
        { p: () => [LM.vella.x, LM.vella.z, XA_AUGA], r: 9, n: ['baixo a Ponte Vella', 'bajo la Ponte Vella'], di: ['A Xacia: «Baixo o arco a voz volve dobre. A ponte canta comigo!»', 'La Xacia: «Bajo el arco la voz vuelve doble. ¡El puente canta conmigo!»'] },
        { p: () => [FT_DESTS[0].x, FT_DESTS[0].z], r: 12, n: ['na praza da Compañía', 'en la plaza de la Compañía'], di: ['A Xacia: «Aquí a pedra devolve a nota limpa, coma recén lavada.»', 'La Xacia: «Aquí la piedra devuelve la nota limpia, como recién lavada.»'] },
        { p: () => [G.torre.x, G.torre.z, G.torre.top], r: 10, n: ['no alto da torre', 'en lo alto de la torre'], di: ['A Xacia: «Aquí non volve nada: lévao todo o vento.»', 'La Xacia: «Aquí no vuelve nada: se lo lleva todo el viento.»'] }] },
      { t: 'fala', npc: 'breixo', di: [['breixo', 'E logo? Con cal quedamos?', '¿Y entonces? ¿Con cuál nos quedamos?'], [EU, 'Coa ponte. É a única que contesta.', 'Con el puente. Es el único que contesta.', 'riso'],
        ['breixo', 'Pois o domingo, baixo a ponte. Eu poño a gaita e ti o eco.', 'Pues el domingo, bajo el puente. Yo pongo la gaita y tú el eco.', 'riso']] }],
    fin: ['O domingo tocamos baixo a ponte. O eco xa ten ensaiado.', 'El domingo tocamos bajo el puente. El eco ya ha ensayado.'] },

  { id: 'iago', n: ['Empanada quente', 'Empanada caliente'],
    di: [['iago', 'A avoa fixo empanada para media vila! Eu levo a do centro e ti a de quen queda máis lonxe: Pedro, na Compañía; David, no Club Fluvial; e ela mesma, que quedou sen probala.', '¡La abuela ha hecho empanada para media villa! Yo llevo la del centro y tú la de quien queda más lejos: Pedro, en la Compañía; David, en el Club Fluvial; y ella misma, que se ha quedado sin probarla.', 'riso'],
      [EU, 'E a que vén tanta présa?', '¿Y a qué viene tanta prisa?'], ['iago', 'É que fría non é empanada: é un castigo. Dálle, que xa está fumegando menos!', 'Es que fría no es empanada: es un castigo. ¡Dale, que ya echa menos humo!', 'sorpresa']],
    pasos: [
      { t: 'quente', s: 300, l: ['Reparte a empanada antes de que arrefríe', 'Reparte la empanada antes de que se enfríe'], outra: [['iago', 'Arrefriou? Toma outra. A avoa conta sempre co que se perde polo camiño.', '¿Se ha enfriado? Toma otra. La abuela cuenta siempre con lo que se pierde por el camino.', 'riso']], casas: [
        ['ramiro', [['ramiro', 'Aínda queima! Déixoa aquí un minuto... Non, que arrefría.', '¡Aún quema! La dejo aquí un minuto... No, que se enfría.', 'riso']]],
        ['nuno', [['nuno', 'Non a toques: primeiro a foto. Xa está. Agora, o coitelo.', 'No la toques: primero la foto. Ya está. Ahora, el cuchillo.', 'riso']]],
        ['sabela', [['sabela', 'A miña propia empanada, e tráesma ti. Ese rapaz lístoo é un anaco.', 'Mi propia empanada, y me la traes tú. Ese chico es listo un rato.', 'riso']]]] },
      { t: 'fala', npc: 'iago', di: [['iago', 'As tres quentes? A min caeume a miña nunha costa.', '¿Las tres calientes? A mí se me cayó la mía en una cuesta.', 'pena'], [EU, 'E que fixeches?', '¿Y qué hiciste?'], ['iago', 'Baixar detrás dela. Gañou ela.', 'Bajar detrás de ella. Ganó ella.', 'riso']] }],
    fin: ['A próxima empanada vai atada ao manillar!', '¡La próxima empanada va atada al manillar!'] },

  { id: 'nuno', n: ['Tres placas novas', 'Tres placas nuevas'],
    di: [['nuno', 'Quedáronme tres placas de vidro do meu avó sen usar. Quero darlles boa vida, pero eu non subo onde subes ti.', 'Me quedaron tres placas de cristal de mi abuelo sin usar. Quiero darles buena vida, pero yo no subo adonde subes tú.'],
      [EU, 'E se as rompo?', '¿Y si las rompo?', 'sorpresa'], ['nuno', 'Terei tres placas rachadas por unha xacia. Tamén valen.', 'Tendré tres placas rotas por una xacia. También valen.', 'riso'],
      ['nuno', 'Quero a Ponte Vella, a Torre da Homenaxe e o Colexio. Enteiros, e sen nada diante: van para marcos novos.', 'Quiero la Ponte Vella, la Torre del Homenaje y el Colegio. Enteros, y sin nada delante: van para marcos nuevos.']],
    pasos: [
      { t: 'foto', l: ['Fai as tres fotos', 'Haz las tres fotos'], b: ['Facer a foto', 'Hacer la foto'], pts: [
        { p: () => [LM.vella.x, 2, LM.vella.z], d: [30, 110], n: ['a Ponte Vella', 'la Ponte Vella'] },
        { p: () => [G.torre.x, G.torre.top - 10, G.torre.z], d: [45, 190], n: ['a Torre da Homenaxe', 'la Torre del Homenaje'] },
        { p: () => [ENC_COLEXIO().x, ENC_COLEXIO().y, ENC_COLEXIO().z], d: [40, 150], n: ['o Colexio', 'el Colegio'] }] },
      { t: 'fala', npc: 'nuno', di: [['nuno', 'Déixame ver... A da ponte saíu movida.', 'Déjame ver... La del puente ha salido movida.', 'serio'], [EU, 'Se cadra movinme eu.', 'A lo mejor me moví yo.', 'pena'],
        ['nuno', 'Non. É a auga, que non para. Esta quédoa eu.', 'No. Es el agua, que no para. Esta me la quedo yo.', 'riso']] }],
    fin: ['A placa movida está pendurada na casa. É a que máis miran.', 'La placa movida está colgada en casa. Es la que más miran.'] },

  { id: 'brais', n: ['O conto que medra', 'El cuento que crece'],
    di: [['brais', 'Vouche dar un conto dunha soa frase: «Había un río que perdeu a voz». Lévallo a tres veciños, e que cada un lle engada a súa.', 'Te voy a dar un cuento de una sola frase: «Había un río que perdió la voz». Llévaselo a tres vecinos, y que cada uno le añada la suya.', 'riso'],
      [EU, 'Un conto con patas.', 'Un cuento con patas.'], ['brais', 'Neste caso, con cola.', 'En este caso, con cola.', 'riso']],
    pasos: [
      { t: 'fala', npc: 'herminia', di: [['herminia', '«E foina buscar ao quiosco, porque alí chegan todas as novas.» Que? É o que sei eu de voces.', '«Y fue a buscarla al quiosco, porque allí llegan todas las noticias.» ¿Qué? Es lo que sé yo de voces.', 'riso']] },
      { t: 'fala', npc: 'pablo', di: [['pablo', '«E dixéronlle: a túa voz colleu o tren, pero sacou billete de ida e volta.»', '«Y le dijeron: tu voz cogió el tren, pero sacó billete de ida y vuelta.»', 'riso']] },
      { t: 'fala', npc: 'nuno', di: [['nuno', '«Mentres agardaba, atopou unha foto vella. E quen a miraba amodo víaa mover os beizos.»', '«Mientras esperaba, encontró una foto vieja. Y quien la miraba despacio la veía mover los labios.»']] },
      { t: 'fala', npc: 'brais', di: [['brais', 'Un quiosco, un tren e unha foto que fala. É un conto sen pés nin cabeza.', 'Un quiosco, un tren y una foto que habla. Es un cuento sin pies ni cabeza.', 'sorpresa'], [EU, 'É un conto de Monforte. Falta o final: «E volveu, porque a chamaron».', 'Es un cuento de Monforte. Falta el final: «Y volvió, porque la llamaron».', 'riso'],
        ['brais', 'Apuntado. Con catro nomes debaixo, que os contos tamén teñen pais.', 'Apuntado. Con cuatro nombres debajo, que los cuentos también tienen padres.', 'riso']] }],
    fin: ['O conto do río vai por once frases. Alguén lle meteu unha vaca.', 'El cuento del río va por once frases. Alguien le ha metido una vaca.'] },

  { id: 'herminia', n: ['A caixa de música', 'La caja de música'],
    di: [['herminia', 'Limpando o quiosco apareceu a chave da caixa de música da miña nai. A chave! A caixa perdeuse nunha mudanza, por aquí preto.', 'Limpiando el quiosco apareció la llave de la caja de música de mi madre. ¡La llave! La caja se perdió en una mudanza, por aquí cerca.', 'pena'],
      [EU, 'E como a busco?', '¿Y cómo la busco?'], ['herminia', 'De oído. Se lle pasan preto, soa ela soa. Sempre foi moi súa.', 'De oído. Si le pasan cerca, suena ella sola. Siempre fue muy suya.', 'riso']],
    pasos: [
      { t: 'busca', forma: 'caixa', l: ['Busca a caixa de música preto da estación', 'Busca la caja de música cerca de la estación'], p: () => { const q = xhNPC('herminia'); return segChan(q.x - 45, q.z + 40); } },
      { t: 'fala', npc: 'herminia', di: [['herminia', 'É ela! Escoita... É a muiñeira que cantaba a miña nai.', '¡Es ella! Escucha... Es la muiñeira que cantaba mi madre.', 'sorpresa'], [EU, 'E sen perder unha nota.', 'Y sin perder una nota.', 'riso'],
        ['herminia', 'Vai soar cada mañá, ao abrir. Quen queira o xornal, que agarde a que acabe.', 'Va a sonar cada mañana, al abrir. Quien quiera el periódico, que espere a que acabe.', 'riso']] }],
    fin: ['Dende que soa a caixa, a xente compra o xornal máis amodo.', 'Desde que suena la caja, la gente compra el periódico más despacio.'] },

  { id: 'pablo', n: ['O bronce do fondo', 'El bronce del fondo'],
    di: [['pablo', 'Cando desmontaron os talleres, dúas placas de bronce caeron dun carro ao cruzar a ponte. Cada unha levaba o nome dunha máquina.', 'Cuando desmontaron los talleres, dos placas de bronce cayeron de un carro al cruzar el puente. Cada una llevaba el nombre de una máquina.', 'pena'],
      [EU, 'E agardaches ata hoxe para dicilo?', '¿Y has esperado hasta hoy para decirlo?', 'sorpresa'], ['pablo', 'Filla, eu non sei nadar.', 'Hija, yo no sé nadar.', 'riso']],
    pasos: [
      { t: 'colle', forma: 'placa', fondo: 1, l: ['Busca as placas no fondo, augas abaixo da Ponte Vella', 'Busca las placas en el fondo, aguas abajo de la Ponte Vella'], pts: () => [[1578, 3], [1640, -4]].map(([s, l]) => { const q = rioPunto(s), x = q.x - q.tz * l, z = q.z + q.tx * l; return [x, rioFondo(x, z) + 0.35, z]; }) },
      { t: 'fala', npc: 'pablo', di: [['pablo', 'Aínda se le o nome! Destas dúas lembro ata o asubío.', '¡Aún se lee el nombre! De estas dos recuerdo hasta el silbido.', 'sorpresa'], [EU, 'E que vas facer con elas?', '¿Y qué vas a hacer con ellas?'],
        ['pablo', 'Penduralas no museo, á altura dos nenos. Que as toquen. O bronce quere mans.', 'Colgarlas en el museo, a la altura de los niños. Que las toquen. El bronce quiere manos.', 'riso']] }],
    fin: ['As placas xa brillan. Por onde as tocan os nenos, máis.', 'Las placas ya brillan. Por donde las tocan los niños, más.'] },

  { id: 'ramiro', n: ['Cinco ameneiros', 'Cinco alisos'],
    di: [['ramiro', 'Di David que á beira lle faltan ameneiros, e ten razón. Teño cinco, criados en caldeiros da obra.', 'Dice David que a la orilla le faltan alisos, y tiene razón. Tengo cinco, criados en cubos de la obra.'],
      [EU, 'E para que me queres a min?', '¿Y para qué me quieres a mí?'], ['ramiro', 'Para plantalos onde diga o río. Eu sei de muros. De raíces molladas sabes ti.', 'Para plantarlos donde diga el río. Yo sé de muros. De raíces mojadas sabes tú.', 'riso']],
    pasos: [
      { t: 'sitios', arbores: 1, l: ['Planta os cinco ameneiros', 'Planta los cinco alisos'], b: ['Plantar', 'Plantar'], r: 3.5, pts: [0, 1, 2, 3, 4].map(i => ({ p: () => ENC.beira[i], n: ['na beira do Cabe', 'en la orilla del Cabe'] })) },
      { t: 'fala', npc: 'ramiro', di: [['ramiro', 'Cinco! Cando collan raíz, suxeitarán a beira mellor ca un muro meu.', '¡Cinco! Cuando echen raíz, sujetarán la orilla mejor que un muro mío.', 'riso'], [EU, 'E dilo ti, que es albanel?', '¿Y lo dices tú, que eres albañil?', 'sorpresa'], ['ramiro', 'Por iso o digo: aos muros teño que volver eu. Aos ameneiros, non.', 'Por eso lo digo: a los muros tengo que volver yo. A los alisos, no.', 'riso']] }],
    fin: ['Os ameneiros xa agarran. Vou velos cada mañá, antes de ir á obra.', 'Los alisos ya agarran. Voy a verlos cada mañana, antes de ir a la obra.'] },

  { id: 'ovos', de: 'breixo', tras: 'breixo', ceo: 'nubrado', n: ['Ovos para Santa Clara', 'Huevos para Santa Clara'],
    di: [['breixo', 'O domingo tocamos baixo a ponte, e o ceo non me gusta nada. A avoa di que hai que levarlles ovos ás clarisas.', 'El domingo tocamos bajo el puente, y el cielo no me gusta nada. La abuela dice que hay que llevarles huevos a las clarisas.', 'pena'],
      [EU, 'E que teñen que ver as galiñas coa chuvia?', '¿Y qué tienen que ver las gallinas con la lluvia?', 'sorpresa'], ['breixo', 'Pregúntallo a ela, que xa ten a ducia contada.', 'Pregúntaselo a ella, que ya tiene la docena contada.', 'riso']],
    pasos: [
      { t: 'fala', npc: 'sabela', di: [['sabela', 'Doce, da casa. Aquí, antes dunha voda, lévanselles ovos ás monxas de Santa Clara, e elas rezan polo bo tempo.', 'Doce, de casa. Aquí, antes de una boda, se les llevan huevos a las monjas de Santa Clara, y ellas rezan por el buen tiempo.'],
        [EU, 'E funciona?', '¿Y funciona?'], ['sabela', 'Na miña voda fixo sol. Agora baixa amodo, filla: planea ao caer, que os ovos non saben.', 'En mi boda hizo sol. Ahora baja despacio, hija: planea al caer, que los huevos no saben.', 'riso']] },
      { t: 'ovos', n: 12, npc: 'sabela', l: ['Leva os ovos a Santa Clara sen rompelos', 'Lleva los huevos a Santa Clara sin romperlos'], p: () => { const q = encClara(); return [q.x, q.y, q.z]; },
        outra: [['sabela', 'Os doce? Filla, iso xa é tortilla. Toma outra ducia, e planea ao caer.', '¿Los doce? Hija, eso ya es tortilla. Toma otra docena, y planea al caer.', 'riso']],
        di: [['Unha clarisa', 'Déixaos aí, filla. É para unha voda?', 'Déjalos ahí, hija. ¿Es para una boda?'], [EU, 'É para unha gaita.', 'Es para una gaita.', 'riso'],
          ['Unha clarisa', 'Tamén vale. Hoxe tráennolos para toda clase de festas. Rezaremos polo domingo.', 'También vale. Hoy nos los traen para toda clase de fiestas. Rezaremos por el domingo.']] },
      { t: 'fala', npc: 'breixo', di: [['breixo', 'Mira para arriba! Está abrindo!', '¡Mira para arriba! ¡Está abriendo!', 'sorpresa'], [EU, 'Eu só levei os ovos.', 'Yo solo llevé los huevos.', 'riso'], ['breixo', 'Pois o domingo toco a primeira por elas.', 'Pues el domingo toco la primera por ellas.', 'riso']] }],
    fin: ['O domingo non caeu nin unha pinga. A avoa xa garda outra ducia para a festa.', 'El domingo no cayó ni una gota. La abuela ya guarda otra docena para la fiesta.'] },
  { id: 'luca', aparte: 1, n: ['Balóns embarcados', 'Balones embarcados'],
    di: [['luca', 'Xacia! Temos catro balóns embarcados, e o míster di que así non hai partido.', '¡Xacia! Tenemos cuatro balones embarcados, y el míster dice que así no hay partido.', 'pena'],
      [EU, 'Embarcados? En que barco?', '¿Embarcados? ¿En qué barco?', 'sorpresa'],
      ['luca', 'En ningún! Embarcar un balón é botalo onde ninguén o pode coller. Un quedou no tellado do colexio. Outro foi dar ao Cabe, e como está picado, afundiu.', '¡En ninguno! Embarcar un balón es mandarlo adonde nadie lo puede coger. Uno se quedó en el tejado del colegio. Otro fue a parar al Cabe y, como está pinchado, se hundió.', 'riso'],
      ['luca', 'O terceiro saltou por riba do parque e anda aboiando na lagoa. E o cuarto caeu enriba do bus urbano, e alí segue, dando voltas pola vila.', 'El tercero saltó por encima del parque y anda flotando en la laguna. Y el cuarto cayó encima del bus urbano, y ahí sigue, dando vueltas por la villa.'],
      [EU, 'E nas paradas ninguén o colle?', '¿Y en las paradas nadie lo coge?'], ['luca', 'É que o bus para moi pouco, e ninguén chega tan alto. Ti si: cáelle enriba en marcha e xa está.', 'Es que el bus para muy poco, y nadie llega tan alto. Tú sí: cáele encima en marcha y ya está.', 'riso'],
      [EU, 'E quen chuta así de ben?', '¿Y quién chuta así de bien?'], ['luca', 'Así de mal, quererás dicir. Os catro son meus.', 'Así de mal, querrás decir. Los cuatro son míos.', 'riso']],
    pasos: [
      { t: 'colle', forma: 'balon', l: ['Recupera os balóns embarcados', 'Recupera los balones embarcados'], pts: () => balonsSitios(), feito: ['Balón recuperado', 'Balón recuperado'],
        pistas: [['No tellado dos Escolapios', 'En el tejado de los Escolapios'], ['No fondo do Cabe', 'En el fondo del Cabe'], ['Na lagoa do Parque dos Condes', 'En la laguna del Parque dos Condes'], ['No teito do bus urbano', 'En el techo del bus urbano']] },
      { t: 'fala', npc: 'luca', di: [['luca', 'Os catro! E o do río aínda bota auga polo burato.', '¡Los cuatro! Y el del río aún echa agua por el agujero.', 'sorpresa'], [EU, 'No do tellado xa estaba facendo o niño un merlo.', 'En el del tejado ya estaba haciendo el nido un mirlo.', 'riso'],
        ['luca', 'Falamos co míster: dende hoxe tes ficha no equipo, co dorsal quince.', 'Hemos hablado con el míster: desde hoy tienes ficha en el equipo, con el dorsal quince.', 'riso'], [EU, 'E de que xogo?', '¿Y de qué juego?'], ['luca', 'De porteira. Balón que vaia para o río, é teu.', 'De portera. Balón que vaya al río, es tuyo.', 'riso']] }],
    fin: ['Agora chuto máis baixo. Case sempre.', 'Ahora chuto más bajo. Casi siempre.'] },
];
/* textos soltos */
for (const [g, e] of [
  ['Encargos dos veciños', 'Encargos de los vecinos'], ['Encargo', 'Encargo'], ['Encargo feito', 'Encargo hecho'], ['Falar con {0}', 'Hablar con {0}'], ['Fala con {0}', 'Habla con {0}'],
  ['Deixar o encargo', 'Dejar el encargo'], ['Deixaches o encargo. Agarda onde quedou.', 'Has dejado el encargo. Espera donde quedó.'], ['Ir onde {0}', 'Ir adonde {0}'], ['Seguir este encargo', 'Seguir este encargo'],
  ['Frío', 'Frío'], ['Morno', 'Templado'], ['Quente', 'Caliente'], ['Queimas!', '¡Te quemas!'], ['A empanada arrefriou. Volve onde {0} por outra.', 'La empanada se ha enfriado. Vuelve adonde {0} a por otra.'], ['Pídelle outra empanada a {0}', 'Pídele otra empanada a {0}'],
  ['Achégate máis', 'Acércate más'], ['Afástate un pouco', 'Aléjate un poco'], ['Xira a cámara ata velo no medio', 'Gira la cámara hasta verlo en el centro'], ['Hai algo diante: proba dende máis alto', 'Hay algo delante: prueba desde más alto'],
  ['Todos os encargos feitos', 'Todos los encargos hechos'], ['Veciña de Monforte', 'Vecina de Monforte'], ['Xa non es a que durmía baixo a ponte: es a do lado. O título queda no Caderno e na túa postal.', 'Ya no eres la que dormía bajo el puente: eres la de al lado. El título queda en el Cuaderno y en tu postal.'],
  ['Título de Veciña de Monforte, no Caderno e na túa postal', 'Título de Vecina de Monforte, en el Cuaderno y en tu postal'], ['Os encargos e os seus obxectos son inventados. É tradición de verdade levarlles ovos ás clarisas de Santa Clara para pedir bo tempo, sobre todo antes dunha voda.', 'Los encargos y sus objetos son inventados. Es tradición de verdad llevarles huevos a las clarisas de Santa Clara para pedir buen tiempo, sobre todo antes de una boda.'],
  ['Monforte ten cousas que pedirche', 'Monforte tiene cosas que pedirte'], ['Encargos e retos', 'Encargos y retos'],
  ['Os veciños que teñen un encargo levan unha pinga dourada enriba. Os banderíns de cores son retos de nado, voo e saltos. Tes a lista enteira no Caderno do Cabe.', 'Los vecinos que tienen un encargo llevan una gota dorada encima. Los banderines de colores son retos de nado, vuelo y saltos. Tienes la lista entera en el Cuaderno del Cabe.'],
  ['Foto feita: {0}', 'Foto hecha: {0}'], ['Ameneiro plantado', 'Aliso plantado'], ['Unha clarisa', 'Una clarisa'], ['Rompeu un ovo! Planea ao caer', '¡Se ha roto un huevo! Planea al caer'], ['Romperon {0} ovos! Planea ao caer', '¡Se han roto {0} huevos! Planea al caer'],
  ['Non quedou un ovo enteiro. Volve onde {0} por máis.', 'No ha quedado un huevo entero. Vuelve adonde {0} a por más.'], ['Pídelle outra ducia a {0}', 'Pídele otra docena a {0}'], ['Despois de «{0}»', 'Después de «{0}»'], ['En marcha · {0}', 'En marcha · {0}'], ['Quédache {0}', 'Te queda {0}'],
  ['Ficha do equipo', 'Ficha del equipo'], ['Dorsal quince', 'Dorsal quince'], ['Xa es do equipo dos Escolapios. Os catro balóns quedan á beira do campo, xunto a Luca.', 'Ya eres del equipo de los Escolapios. Los cuatro balones se quedan a la orilla del campo, junto a Luca.'],
  ['Busca por aquí', 'Busca por aquí'], ['Busca as burbullas', 'Busca las burbujas'], ['O equipo dos Escolapios', 'El equipo de los Escolapios'], ['Ficha do equipo, co dorsal quince', 'Ficha del equipo, con el dorsal quince'],
]) CASTELAN[g] = e;
for (const E of ENCARGOS) {
  const par = ([g, e]) => { CASTELAN[g] = e; }, fala = L => L.forEach(q => { CASTELAN[q[1]] = q[2]; }); par(E.n); par(E.fin); fala(E.di);
  for (const S of E.pasos) { if (S.l) par(S.l); if (S.feito) par(S.feito); (S.pistas || []).forEach(par); if (S.b) par(S.b); if (S.di) fala(S.di); if (S.outra) fala(S.outra); for (const c of S.casas || []) fala(c[1]); if (Array.isArray(S.pts)) for (const q of S.pts) { par(q.n); if (q.di) par(q.di); } }
}

const ENC = { E: null, s: 0, m: 0, items: [], t: 0, avisa: 0, sel: null, marca: {}, beira: [], arb: [], preme: null, pose: 0, mat: null };
const encGarda = id => (save.encargos && save.encargos[id]) || null, encFeito = id => { const g = encGarda(id); return !!(g && g.f); };
const encDe = E => E.de || E.id;
/* o seguinte encargo que ten para dar un veciño, se lle queda algún */
const encTen = id => ENCARGOS.find(E => encDe(E) === id && !encFeito(E.id) && (!E.tras || encFeito(E.tras)));
/* os de `aparte` (Luca) van na súa sección do caderno e non contan para o título de Veciña */
const ENC_VECINOS = ENCARGOS.filter(E => !E.aparte), encConta = () => ENC_VECINOS.filter(E => encFeito(E.id)).length, encTodos = () => encConta() === ENC_VECINOS.length;
/* queda algo do encargo no fondo da auga: lixo.js non apaga as burbullas */
const encFondo = () => ENC.items.some(g => g.parent && g.userData.fondo);
/* encargos e retos: só coa historia rematada e sen ningunha escena en marcha */
const actLibre = () => G.started && segPistas() && !XA.mission;
const actPausa = () => !!(G.dialog || G.cine || ESC.on || CINE.on || EPI.on);
let _encCol = null;
/* o centro da fachada do Colexio que mira á praza */
function ENC_COLEXIO() { if (!_encCol) { const D = FT_DESTS[0], c = G.colexioAlto, dx = c.x - D.x, dz = c.z - D.z, l = Math.hypot(dx, dz) || 1, a = Math.atan2(dx, dz); let d = 0; while (d < 90 && xaFloor(D.x + Math.sin(a) * d, D.z + Math.cos(a) * d, 999) - groundH(D.x + Math.sin(a) * d, D.z + Math.cos(a) * d) < 4) d += 1; const x = D.x + Math.sin(a) * d, z = D.z + Math.cos(a) * d; _encCol = { x, z, y: groundH(x, z) + 9 }; } return _encCol; }

/* na porta do convento, enriba da escalinata que dá ao adro; z, metros diante da porta */
function encClara(z = 1.3) { const a = 1.077, x = 4.3, X = -193.7 + x * Math.cos(a) + z * Math.sin(a), Z = 122.5 - x * Math.sin(a) + z * Math.cos(a); return { x: X, y: xaFloor(X, Z, groundH(X, Z) + 1.6), z: Z }; }
/* o ceo só cambia se quen xoga o ten en «Cambia só» */
const encCeo = k => { if (k && TEMPO.modo === 'cambia') tempoPon(k); };

/* ---------- pezas ---------- */
function encForma(k) {
  if (!ENC.xeo) ENC.xeo = {}; if (ENC.xeo[k]) return ENC.xeo[k];
  const C = (a, b, h, x, y, z, rx = 0, rz = 0) => xform(new THREE.CylinderGeometry(a, b, h, 12), x, y, z, 0, rx, rz), K = (a, b, c, x, y, z) => xform(boxGeo(a, b, c), x, y, z); let L;
  if (k === 'saba') { const g = new THREE.PlaneGeometry(1.9, 1.5, 12, 8), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i); p.setZ(i, Math.sin(x * 4.2) * 0.13 + Math.sin(y * 3 + x) * 0.09); } g.computeVertexNormals(); const b = xform(boxGeo(1.9, 0.09, 0.02), 0, -0.6, 0.02); L = [[g, '#f7f4ea'], [b, '#7fb2c9']]; }
  else if (k === 'placa') L = [[C(0.5, 0.5, 0.07, 0, 0, 0, Math.PI / 2), '#b8862f'], [xform(new THREE.TorusGeometry(0.47, 0.05, 7, 26), 0, 0, 0), '#e0b354'], [K(0.62, 0.1, 0.03, 0, 0.06, 0.045), '#f0d08a'], [K(0.42, 0.07, 0.03, 0, -0.12, 0.045), '#f0d08a']];
  else if (k === 'cesta') { L = [[C(0.42, 0.32, 0.3, 0, 0.15, 0), '#a8763c'], [xform(new THREE.TorusGeometry(0.42, 0.04, 7, 22), 0, 0.3, 0, 0, Math.PI / 2), '#c4924e'], [xform(new THREE.TorusGeometry(0.4, 0.03, 7, 20, Math.PI), 0, 0.3, 0), '#8a5c2c']]; for (let i = 0; i < 12; i++) { const a = i * 2.4, R0 = i < 4 ? 0.12 : 0.28; L.push([xform(new THREE.SphereGeometry(1, 9, 7), Math.cos(a) * R0, i < 4 ? 0.38 : 0.33, Math.sin(a) * R0, a, 0.5, 0, 0.075, 0.1, 0.075), i % 3 ? '#e9c9a4' : '#f6ecdc']); } }
  else if (k === 'balon') return ENC.xeo[k] = balonXeo(BALON_R);
  else L = [[K(0.56, 0.26, 0.4, 0, 0.13, 0), '#7a3f26'], [K(0.6, 0.04, 0.44, 0, 0.02, 0), '#c9a24a'], [xform(boxGeo(0.56, 0.05, 0.4), 0, 0.42, -0.2, 0, -1.15), '#8a4a2c'], [C(0.06, 0.06, 0.4, 0, 0.28, 0, 0, Math.PI / 2), '#d8b45a'], [C(0.015, 0.015, 0.16, 0.34, 0.16, 0, 0, Math.PI / 2), '#c9a24a']];
  return ENC.xeo[k] = mergeGeos(L.map(([g, c]) => colorize(g.index ? g.toNonIndexed() : g, c)));
}
function encPeza(k, [x, y, z], fondo) {
  if (!ENC.mat) ENC.mat = std({ vertexColors: true, roughness: 0.55, metalness: 0.1, side: THREE.DoubleSide, emissive: 0xffffff, emissiveIntensity: 0.1 });
  const g = new THREE.Group(), m = new THREE.Mesh(encForma(k), ENC.mat), h = new THREE.Sprite(new THREE.SpriteMaterial({ map: world.smoke.tex, color: 0xffd98a, transparent: true, opacity: k === 'caixa' || k === 'cesta' ? 0.25 : 0.55, blending: THREE.AdditiveBlending, depthWrite: false })); h.scale.setScalar(k === 'caixa' ? 1.4 : k === 'balon' ? 1.9 : 3);
  m.castShadow = true; g.add(m, h); g.position.set(x, y, z); g.userData = { y, fondo: !!fondo }; G.scene.add(g); return g;
}
/* ameneiro novo: a mesma especie das ribeiras, en pequeno, co seu titor; medra un pouco cada día do xogo */
function encArbore() {
  const g = ESPECIES.ameneiro().xeo(), c = g.attributes.color, t = g.attributes.aT, v = new THREE.Color().setHSL(0.27, 0.5, 0.34).convertSRGBToLinear();
  for (let i = 0; i < c.count; i++) if (t.getX(i) < 0.5 || t.getX(i) > 2.5) c.setXYZ(i, c.getX(i) * (v.r * 1.2 + 0.012), c.getY(i) * (v.g * 1.2 + 0.012), c.getZ(i) * (v.b * 1.2 + 0.012));     // a cor que as demais levan por copia
  const L = [[xform(new THREE.CylinderGeometry(0.03, 0.03, 1.6, 6), 0.24, 0.72, 0), '#b99a68'], [xform(boxGeo(0.26, 0.04, 0.05), 0.12, 1.25, 0), '#d8cfae'], [xform(new THREE.CylinderGeometry(0.42, 0.52, 0.07, 14), 0, 0.01, 0), '#4a3624']]; g.userData.noTess = true;
  return [g, mergeGeos(L.map(([q, k]) => colorize(q.index ? q.toNonIndexed() : q, k)))];
}
const ENC_ALTO = 0.3;     // un ameneiro feito mide uns nove metros
/* herba libre na beira, preto dese punto do río: nin beirarrúa nin paseo */
function encHerba(s, l) {
  for (let k = 0; k < 60; k++) { const q = rioPunto(s + (k % 2 ? -1 : 1) * Math.floor(k / 12) * 5), w = q.w + 1.5 + k % 12 * 0.7, x = q.x - q.tz * l * w, z = q.z + q.tx * l * w; if (riverDist(x, z) > RIVER_HW + 1 && !inRoad(x, z, 1.4) && !bridgeAt(x, z) && [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]].every(([a, b]) => groundH(x + a, z + b) < 0.05 && vLibre(x + a, z + b, 0))) return [x, z, groundH(x, z)]; }
  const q = rioPunto(s), c = segChan(q.x - q.tz * l * (q.w + 4), q.z + q.tx * l * (q.w + 4)); return [c.x, c.z, c.y];
}
function encPlantados() { const g = encGarda('ramiro'), m = !g ? 0 : g.f || g.s > 0 ? 31 : g.m || 0; ENC.arb.forEach((a, i) => { a.visible = !!(m & 1 << i); a.children[0].scale.setScalar(ENC_ALTO * clamp(1 + 0.12 * ((save.dia || 0) - (g && g.d || 0)), 1, 2.4)); }); }
/* pinga dourada enriba de quen ten algo que pedir */
function encPinga() {
  const c = cnv(128, 160), x = c.getContext('2d'), g = x.createLinearGradient(0, 10, 0, 150); g.addColorStop(0, '#fff0b8'); g.addColorStop(1, '#f0a92e');
  x.beginPath(); x.moveTo(64, 8); x.bezierCurveTo(74, 44, 112, 66, 112, 100); x.arc(64, 100, 48, 0, Math.PI); x.bezierCurveTo(16, 66, 54, 44, 64, 8); x.fillStyle = g; x.fill(); x.lineWidth = 8; x.strokeStyle = '#0b1e24'; x.stroke();
  x.fillStyle = '#0b1e24'; x.font = '900 74px "Big Shoulders Display", "Arial Narrow", sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('!', 64, 98); return toTex(c, false);
}
function initEncargos(scene) {
  ENC.beira = [[1580, 1], [1605, -1], [1630, 1], [1655, -1], [1690, 1]].map(q => encHerba(...q));
  const [copa, pe] = encArbore(), mat = std({ vertexColors: true, roughness: 0.85 }), tex = encPinga();
  ENC.arb = ENC.beira.map(([x, z, y], i) => {
    const g = new THREE.Group(), a = new THREE.Mesh(copa, MAT.verde), b = new THREE.Mesh(pe, mat); if (ARB.hi.ameneiro) a.customDepthMaterial = ARB.hi.ameneiro.customDepthMaterial;
    a.castShadow = b.castShadow = a.receiveShadow = b.receiveShadow = true; g.add(a, b); g.position.set(x, y, z); g.rotation.y = i * 1.9; g.visible = false; scene.add(g); return g;
  });
  for (const n of NPCS) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false })); s.renderOrder = 11; s.visible = false; scene.add(s); ENC.marca[n.id] = s; }
  encPlantados();
}

/* ---------- marcha ---------- */
const encPaso = () => ENC.E && ENC.E.pasos[ENC.s];
function encApunta(f) { const id = ENC.E.id; save.encargos = save.encargos || {}; save.encargos[id] = { ...encGarda(id), s: ENC.s, m: ENC.m, ...f }; save.encargo = f && f.f ? null : id; persist(); }
function encLimpa() { for (const g of ENC.items) if (g.parent) G.scene.remove(g); ENC.items = []; ENC.sel = null; if (XA.ringLuz) xaRingLuz(0); }
function encPon(id, comezo) {   // colle un encargo (ou retoma o que quedou a medias)
  encLimpa(); const E = ENCARGOS.find(q => q.id === id), g = encGarda(id); ENC.E = E; ENC.s = g ? Math.min(g.s || 0, E.pasos.length - 1) : 0; ENC.m = g ? g.m || 0 : 0; encEmpeza(comezo); encApunta();
}
function encEmpeza(quente) {
  const S = encPaso(); encLimpa(); ENC.avisa = 0;
  if (S.t === 'colle') { const P = S.pts(); ENC.n = P.length; ENC.items = P.map((q, i) => { if (ENC.m & 1 << i) return null; const g = Object.assign(encPeza(S.forma, q, S.fondo || q[3] === 'fondo'), { i }); g.userData.quedo = !!S.pistas && q[3] !== 'aboia'; g.userData.bus = q[3] === 'bus'; return g; }).filter(Boolean); }
  if (S.t === 'busca') { const q = S.p(); ENC.items = [encPeza(S.forma, [q.x, q.y, q.z])]; }
  if (S.t === 'quente') { ENC.t = quente ? S.s : 0; if (!quente) ENC.m = 0; }     // sen reloxo en marcha, hai que ir pedir outra
}
function encSegue() {
  const E = ENC.E; G.sfx.ding(); if (ENC.s + 1 < E.pasos.length) { ENC.s++; ENC.m = 0; encApunta(); encEmpeza(true); return; }
  encLimpa(); encApunta({ f: 1, s: 0, m: 0 }); ENC.E = null; G.curTarget = null; actHud(null); xamFesta(2);
  SEG.cola.push({ t: 6, k: E.aparte ? trad('Encargo feito') : `${trad('Encargo feito')} · ${encConta()}/${ENC_VECINOS.length}`, n: E.n[0], x: `${nomeDe(encDe(E))}: «${trad(E.fin[0])}»`, premio: true });
  if (E.aparte) SEG.cola.push({ t: 8, k: trad('Ficha do equipo'), n: 'Dorsal quince', x: 'Xa es do equipo dos Escolapios. Os catro balóns quedan á beira do campo, xunto a Luca.', premio: true });
  else if (encTodos()) SEG.cola.push({ t: 9, k: trad('Todos os encargos feitos'), n: 'Veciña de Monforte', x: 'Xa non es a que durmía baixo a ponte: es a do lado. O título queda no Caderno e na túa postal.', premio: true });
}
function encDeixa(cala) { if (!ENC.E) return; if (!cala) toast('Deixaches o encargo. Agarda onde quedou.', 3.5); encLimpa(); ENC.E = null; G.curTarget = null; save.encargo = null; persist(); actHud(null); }
const encLinas = L => L.map(([w, t, , e]) => [ELENCO[w] ? ELENCO[w].nome : w, t, e]);
function encFala(id, L, then) { const p = G.player.ped, t = xhNPC(id); XA.vx = XA.vz = 0; xhAparta(p); p.yaw = Math.atan2(t.x - p.x, t.z - p.z); G.curTarget = null; epiBoton(''); actHud(null); xaSay(encLinas(L), then); }
/* di cada veciño ao pasar, unha vez feito o seu */
const encDito = id => { const L = actLibre() ? ENCARGOS.filter(E => encDe(E) === id && encFeito(E.id)) : []; return L.length ? L[L.length - 1].fin[0] : null; };

/* ---------- panel de arriba á esquerda, compartido cos retos ---------- */
function actHud(nome, txt, extra, i, n) {
  const m = $('mission'); if (!nome) { m.hidden = true; ENC.hud = ''; return; }
  const k = [nome, txt, extra, i, n].join('|'); m.hidden = false; if (ENC.hud === k) return; ENC.hud = k; const P = $('mPasos');
  $('mName').textContent = nome; $('mText').textContent = txt; $('mDist').textContent = extra || ''; $('mForzas').hidden = true; $('mForzas').dataset.k = '';
  P.dataset.k = 'act'; P.innerHTML = ''; for (let q = 0; q < (n || 0); q++) { const e = document.createElement('i'); e.className = q < i ? 'si' : q === i ? 'agora' : ''; P.append(e); }
}
const actDist = (x, y, z) => { const p = G.player.ped, dy = y - p.y; return `${Math.round(Math.hypot(x - p.x, z - p.z))} m${dy > 6 ? ' ↑' : dy < -6 ? ' ↓' : ''}`; };
/* ¿vese ese punto dende a cámara, sen casas nin monte polo medio? */
function encVese(x, y, z) { const c = camera.position; for (let i = 2; i < 26; i++) { const t = i / 30, a = lerp(c.x, x, t), b = lerp(c.z, z, t); if (xaFloor(a, b, 999) > lerp(c.y, y, t) + 0.5) return false; } return true; }
/* que lle falta á foto; baleiro se xa está ben */
function encEncadre(q) {
  const [x, y, z] = q.p(), p = G.player.ped, d = Math.hypot(x - p.x, z - p.z); if (d > q.d[1]) return 'Achégate máis'; if (d < q.d[0]) return 'Afástate un pouco';
  const c = camera.position, v = _sg.set(x, y + (RELEVO.on ? relH(x, z) - relH(c.x, c.z) : 0), z).project(camera); if (v.z > 1 || Math.abs(v.x) > 0.5 || Math.abs(v.y) > 0.72) return 'Xira a cámara ata velo no medio';
  return encVese(x, y, z) ? '' : 'Hai algo diante: proba dende máis alto';
}

/* ---------- cada fotograma; devolve o texto do botón de acción e, en ENC.preme, o que fai ---------- */
function updateEncargos(dt) {
  if (ENC.pose > 0 && (ENC.pose -= dt) <= 0) XAM.pose = null;
  const libre = actLibre(), pausa = actPausa(); ENC.preme = null;
  if (libre && !pausa && !ENC.lista) { ENC.lista = true; encPlantados(); if (save.encargo && !encFeito(save.encargo) && ENCARGOS.some(E => E.id === save.encargo)) encPon(save.encargo); }
  if (!libre && ENC.lista) { ENC.lista = false; if (ENC.E) { encLimpa(); ENC.E = null; actHud(null); } }
  for (const g of ENC.items) g.visible = !CINE.on; balonBus();
  for (const n of NPCS) {   // as pingas douradas
    const s = ENC.marca[n.id], p = n.p, pide = encAgarda(n.id), d = Math.hypot(camera.position.x - p.x, camera.position.z - p.z);
    s.visible = libre && !pausa && !RET.on && d < 110 && (pide || encTen(n.id) && encTen(n.id) !== ENC.E); if (!s.visible) continue;
    const k = clamp(d / 22, 0.55, 2.4); s.scale.set(k * 0.8, k, 1); s.material.opacity = sstep(110, 92, d); s.position.set(p.x, p.y + 2.75 * p.scale + k * 0.5 + Math.sin(G.t * 2.4) * 0.08, p.z);
  }
  if (!libre || pausa || RET.on || !(dt > 0)) return '';
  if (!save.xacia.encargos && (ENC.espera = SEG.cola.length ? 8 : (ENC.espera === undefined ? 8 : ENC.espera) - dt) < 0 && save.xacia.convite && !ENC.E && !SEG.cola.length) { save.xacia.encargos = 1; persist(); SEG.cola.push({ t: 13, k: trad('Encargos e retos'), n: 'Monforte ten cousas que pedirche', x: 'Os veciños que teñen un encargo levan unha pinga dourada enriba. Os banderíns de cores son retos de nado, voo e saltos. Tes a lista enteira no Caderno do Cabe.', premio: true }); }
  const b = ENC.E ? encPasa(dt) : ''; if (b || G.dialog) return b;
  // quen ten un encargo e está ao lado
  const p = G.player.ped; if (XA.st !== 'ground' || SEG.cola.length && SEG.cola[0].t > 5) return '';
  for (const n of NPCS) if (encTen(n.id) && encTen(n.id) !== ENC.E && xhNear(p, n.p, n.id === 'iago' ? 7 : 3.6, 3)) {
    ENC.preme = () => { const E = encTen(n.id); encDeixa(true); encFala(n.id, E.di, () => { encCeo(E.ceo); encPon(E.id, true); }); }; return trad('Falar con {0}', nomeDe(n.id));
  }
  return '';
}
/* ¿é a este veciño a quen hai que ir ver agora? */
const encAgarda = id => { const S = encPaso(); return !!S && (S.npc === id && (S.t !== 'ovos' || ENC.m >= S.n) || S.t === 'quente' && encCasa(S, id)); };
const ENC_GOLPE = 13;   // por riba desta velocidade de caída, rompe algún ovo
const encCasa = (S, id) => ENC.t > 0 ? S.casas.some(([q], i) => q === id && !(ENC.m & 1 << i)) : ENC.E.id === id;
function encPasa(dt) {
  const E = ENC.E, S = encPaso(), p = G.player.ped, mk = xhMarker(), nome = trad(E.n[0]), N = E.pasos.length;
  const hud = (t, x) => actHud(nome, t, x, ENC.s, N), marca = (x, y, z) => { G.curTarget = { x, y, z }; mk.visible = true; mk.position.set(x, y + Math.sin(XA.t * 3) * 0.25, z); mk.rotation.y = XA.t * 2; };
  const dist = (x, z) => Math.hypot(x - p.x, z - p.z), xunto = id => { const t = xhNPC(id); return xhNear(p, t, id === 'iago' ? 6 : 3.4, 3) && XA.st === 'ground'; }, feito = i => { ENC.m |= 1 << i; encApunta(); };
  if (S.t === 'fala') {
    const t = xhNPC(S.npc); G.curTarget = { x: t.x, y: t.y + 3, z: t.z }; hud(trad('Fala con {0}', nomeDe(S.npc)), actDist(t.x, t.y, t.z)); if (xunto(S.npc)) encFala(S.npc, S.di, encSegue);
  } else if (S.t === 'quente') {
    if (ENC.t > 0 && (ENC.t -= dt) <= 0) { ENC.m = 0; encApunta(); toast(trad('A empanada arrefriou. Volve onde {0} por outra.', nomeDe(E.id)), 5); }
    if (!(ENC.t > 0)) { const t = xhNPC(E.id); G.curTarget = { x: t.x, y: t.y + 3, z: t.z }; hud(trad('Pídelle outra empanada a {0}', nomeDe(E.id)), actDist(t.x, t.y, t.z)); if (xunto(E.id)) encFala(E.id, S.outra, () => encEmpeza(true)); return ''; }
    const L = S.casas.map(([id, di], i) => ({ id, di, i, t: xhNPC(id) })).filter(q => !(ENC.m & 1 << q.i)).sort((a, b) => dist(a.t.x, a.t.z) - dist(b.t.x, b.t.z)), q = L[0];
    G.curTarget = { x: q.t.x, y: q.t.y + 3, z: q.t.z }; hud(`${trad(S.l[0])} · ${S.casas.length - L.length}/${S.casas.length}`, `${retReloxo(ENC.t, true)} · ${nomeDe(q.id)}, ${actDist(q.t.x, q.t.y, q.t.z)}`);
    if (Math.random() < dt * 9) world.smoke.emit(p.x, p.y + 1.2, p.z, (Math.random() - 0.5) * 0.3, 0.8, (Math.random() - 0.5) * 0.3, 0.16, 0.9, 0xffffff, 0.35 * ENC.t / S.s + 0.1);
    if (xunto(q.id)) { feito(q.i); G.sfx.ding(); encFala(q.id, q.di, () => { if (L.length === 1) encSegue(); }); }
  } else if (S.t === 'colle') {
    const L = ENC.items.filter(g => g.parent); if (!L.length) { encSegue(); return ''; } const n = ENC.n;
    for (const g of L) {
      const fondo = g.userData.fondo; if (S.pistas) { if (!g.userData.quedo) { g.position.y = g.userData.y + Math.sin(XA.t * 1.7) * 0.05; g.children[0].rotation.set(Math.sin(XA.t * 1.1) * 0.25, XA.t * 0.2, 0); } } else g.children[0].rotation.y = Math.sin(XA.t * 0.9 + g.i) * 0.9; if (!fondo && !S.pistas) g.position.y = g.userData.y + 0.5 + Math.sin(XA.t * 2 + g.i * 2) * 0.12;
      if (g.userData.bus ? balonBusColle(g, p) : dist(g.position.x, g.position.z) < 2.6 && (fondo ? p.y - g.userData.y < 2 : Math.abs(p.y + 0.8 - g.position.y) < 2.8)) { G.scene.remove(g); feito(g.i); G.sfx.voz('achado', p, 1); if (S.feito) toast(`${trad(S.feito[0])} · ${n - ENC.items.filter(q => q.parent).length}/${n}`, 2.6); for (let i = 0; i < 18; i++) { const a = i / 18 * 6.283; world.smoke.emit(p.x, p.y + 0.9, p.z, Math.cos(a) * 2.4, 1 + Math.random() * 2, Math.sin(a) * 2.4, 0.2, 0.9, 0xffe2a0, 0.8); } }
    }
    const R = L.filter(g => g.parent), g = R.sort((a, b) => dist(a.position.x, a.position.z) - dist(b.position.x, b.position.z))[0]; if (!g) return ''; const d = dist(g.position.x, g.position.z);
    const fondo = g.userData.fondo, bus = g.userData.bus, preto = S.pistas && d < 30 && !bus;      // cos balóns, a marca leva ata a zona; o resto é buscar
    if (fondo) { lixoBurbullas(d < 80 ? g : null); G.curTarget = d > 60 ? { x: g.position.x, y: XA_AUGA, z: g.position.z } : null; } else if (preto) G.curTarget = null; else marca(g.position.x, g.userData.y + 3, g.position.z);
    const dis = actDist(g.position.x, g.userData.y, g.position.z), onde = fondo && d < 60 ? trad(S.pistas ? 'Busca as burbullas' : 'Busca burbullas e auga turbia') : bus ? balonBusPista(dis) : preto ? trad('Busca por aquí') + (g.userData.y - p.y > 3 ? ' ↑' : '') : dis;
    hud(`${trad(S.l[0])} · ${n - R.length}/${n}`, S.pistas ? `${trad(S.pistas[g.i][0])} · ${onde}` : onde);
  } else if (S.t === 'sitios') {
    const L = S.pts.map((q, i) => ({ q, i, p: q.p() })).filter(o => !(ENC.m & 1 << o.i)).sort((a, b) => dist(a.p[0], a.p[1]) - dist(b.p[0], b.p[1])), o = L[0]; if (!o) { encSegue(); return ''; }
    const [x, z] = o.p, y = o.p[2] === undefined ? groundH(x, z) : o.p[2]; marca(x, y + 2.6, z); hud(`${trad(S.l[0])} · ${S.pts.length - L.length}/${S.pts.length}`, `${trad(o.q.n[0])} · ${actDist(x, y, z)}`);
    if (dist(x, z) < (o.q.r || S.r) && Math.abs(p.y - y) < 5 && XA.st === 'ground') {
      ENC.preme = () => {
        XA.vx = XA.vz = 0; if (S.pose) { XAM.pose = S.pose; ENC.pose = 2.6; } if (o.q.di) { toast(o.q.di[0], 4.5); [0, 330, 660, 990].forEach((t, i) => setTimeout(() => { if (!G.paused) G.sfx.voz('crista', p, [1, 1.12, 1.33, 1.5][i]); }, t)); }
        if (S.arbores) { save.encargos[E.id] = { ...encGarda(E.id), d: save.dia || 0 }; G.sfx.voz('pinga', p, 1); toast(`${trad('Ameneiro plantado')} · ${S.pts.length - L.length + 1}/${S.pts.length}`, 2.6); for (let i = 0; i < 20; i++) world.smoke.emit(x, y + 0.3, z, (Math.random() - 0.5) * 3, 1 + Math.random() * 2, (Math.random() - 0.5) * 3, 0.2, 0.8, 0xbdf4a8, 0.7); }
        feito(o.i); if (S.arbores) encPlantados();
      }; return trad(S.b[0]);
    }
  } else if (S.t === 'foto') {
    const L = S.pts.map((q, i) => ({ q, i })).filter(o => !(ENC.m & 1 << o.i)); if (!L.length) { encSegue(); return ''; }
    const D = o => { const [x, , z] = o.q.p(); return dist(x, z); }, o = L.sort((a, b) => D(a) - D(b))[0], [x, y, z] = o.q.p(), falta = (ENC.avisa -= dt) > 0 ? ENC.falta : (ENC.avisa = 0.15, ENC.falta = encEncadre(o.q)); G.curTarget = { x, y, z };
    hud(`${trad(S.l[0])} · ${S.pts.length - L.length}/${S.pts.length}`, `${trad(o.q.n[0])} · ${falta === 'Achégate máis' ? actDist(x, y, z) : falta ? trad(falta) : '✓'}`);
    if (!falta) { ENC.preme = () => { const f = $('fotoFlash'); f.classList.remove('on'); void f.offsetWidth; f.classList.add('on'); G.sfx.ding(); feito(o.i); toast(trad('Foto feita: {0}', trad(o.q.n[0])), 2.4); }; return trad(S.b[0]); }
  } else if (S.t === 'ovos') {
    const caeu = ENC.ar && XA.st === 'ground' && !xaAuga(p.x, p.z, p.y); ENC.ar = XA.st === 'air';
    if (ENC.m >= S.n) { const t = xhNPC(S.npc); G.curTarget = { x: t.x, y: t.y + 3, z: t.z }; hud(trad('Pídelle outra ducia a {0}', nomeDe(S.npc)), actDist(t.x, t.y, t.z)); if (xunto(S.npc)) encFala(S.npc, S.outra, () => { ENC.m = 0; encApunta(); }); return ''; }
    if (caeu && XA.land > ENC_GOLPE) {
      const k = Math.min(S.n - ENC.m, 1 + Math.floor((XA.land - ENC_GOLPE) / 5)); ENC.m += k; encApunta(); G.sfx.voz('pinga', p, 0.8); for (let i = 0; i < 12; i++) world.smoke.emit(p.x, p.y + 0.8, p.z, (Math.random() - 0.5) * 3, 1 + Math.random() * 2, (Math.random() - 0.5) * 3, 0.13, 0.7, i % 2 ? 0xffd23a : 0xfff6e4, 0.9);
      toast(ENC.m >= S.n ? trad('Non quedou un ovo enteiro. Volve onde {0} por máis.', nomeDe(S.npc)) : k > 1 ? trad('Romperon {0} ovos! Planea ao caer', k) : 'Rompeu un ovo! Planea ao caer', 3.2); if (ENC.m >= S.n) return '';
    }
    const [x, y, z] = S.p(); marca(x, y + 2.6, z); hud(`${trad(S.l[0])} · ${S.n - ENC.m}/${S.n}`, actDist(x, y, z));
    if (dist(x, z) < 2.6 && Math.abs(p.y - y) < 2.5 && XA.st === 'ground') { { const q = encClara(0.4); ENC.items = [encPeza('cesta', [q.x, q.y, q.z])]; } XA.vx = XA.vz = 0; G.curTarget = null; actHud(null); G.sfx.ding(); xaSay(encLinas(S.di), () => { encCeo('claro'); encSegue(); }); }
  } else if (S.t === 'busca') {
    const g = ENC.items[0], d = dist(g.position.x, g.position.z), t = xhNPC(E.id); g.children[0].rotation.y = XA.t * 0.7; const lonxe = dist(t.x, t.z) > 160; G.curTarget = lonxe ? { x: t.x, y: t.y, z: t.z } : null;
    hud(trad(S.l[0]), lonxe ? actDist(t.x, t.y, t.z) : trad(d > 48 ? 'Frío' : d > 26 ? 'Morno' : d > 9 ? 'Quente' : 'Queimas!'));
    if (d < 60 && (ENC.son = (ENC.son || 0) - dt) < 0) { ENC.son = 0.35 + d * 0.05; G.sfx.voz('brillo', p, 1.3 - d / 60); }
    if (d < 2 && Math.abs(p.y - g.position.y) < 2) { G.sfx.voz('achado', p, 1); encSegue(); }
  }
  return '';
}

/* ---------- caderno: encargos e título ---------- */
function encCaderno(e, c) {
  encSeccion(e, c, ENC_VECINOS, 'Encargos dos veciños', 'Título de Veciña de Monforte, no Caderno e na túa postal', 'Os encargos e os seus obxectos son inventados. É tradición de verdade levarlles ovos ás clarisas de Santa Clara para pedir bo tempo, sobre todo antes dunha voda.');
  encSeccion(e, c, ENCARGOS.filter(E => E.aparte), 'O equipo dos Escolapios', 'Ficha do equipo, co dorsal quince');
}
function encSeccion(e, c, L, titulo, premio, nota) {
  const s = e('section'), h = e('h3', '', trad(titulo)), u = e('ul'), k = L.filter(E => encFeito(E.id)).length, f = k === L.length; h.append(e('b', '', `${k}/${L.length}`)); s.append(h, e('p', 'cad-premio' + (f ? ' si' : ''), `${f ? '✓' : trad('Recompensa:')} ${trad(premio)}`), u);
  for (const E of L) {
    const g = encGarda(E.id), feito = g && g.f, quen = encDe(E), pecho = E.tras && !encFeito(E.tras), li = e('li', feito ? 'si' : ''), marcha = ENC.E === E; li.append(e('strong', '', g || marcha ? trad(E.n[0]) : nomeDe(quen)), e('span', '', feito ? `${nomeDe(quen)}: «${trad(E.fin[0])}»` : marcha ? trad('En marcha · {0}', nomeDe(quen)) : pecho ? trad('Despois de «{0}»', trad(ENCARGOS.find(q => q.id === E.tras).n[0])) : trad('Falar con {0}', nomeDe(quen))));
    if (!feito && !pecho) { const B = e('div', 'cad-bots'), bot = (t, fn) => { const b = e('button', '', t); b.type = 'button'; b.onclick = () => { pechaCaderno(); togglePause(false); fn(); }; B.append(b); };
      if (marcha) bot(trad('Deixar o encargo'), () => encDeixa()); else { if (g) bot(trad('Seguir este encargo'), () => { retDeixa(true); encPon(E.id); }); bot(trad('Ir onde {0}', nomeDe(quen)), () => actVai(xhNPC(quen), nomeDe(quen), 5.5)); } li.append(B); }
    u.append(li);
  }
  if (nota) s.append(e('p', 'cad-nota', trad(nota))); c.append(s);
}
/* viaxe rápida a uns pasos dun sitio, mirando cara a el */
function actVai(t, n, r) { retDeixa(true); let q = null; for (let k = 0; k < 12 && !q; k++) { const a = (t.yaw || 0) + (k % 2 ? -1 : 1) * Math.ceil(k / 2) * 0.52, x = t.x + Math.sin(a) * r, z = t.z + Math.cos(a) * r; if (vLibre(x, z, t.y) && riverDist(x, z) > RIVER_HW && Math.abs(groundH(x, z) - t.y) < 1.5) q = { x, z }; } q = q || segChan(t.x, t.z); viaxar({ n, x: q.x, z: q.z, yaw: Math.atan2(t.x - q.x, t.z - q.z) }); }
