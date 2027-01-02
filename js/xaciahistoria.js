'use strict';
/* ==========================================================
   A lenda da Xacia do Cabe · «A Cuncha do Pacto»
   Sete capítulos e un epílogo. O misterio: quen rachou a cuncha?
   A Xacia bótalle a culpa á xente. A verdade: rachouna ela, a noite
   en que lle berraron «filla dunha xacia» dende a Ponte Vella, e a vila
   gardou os tres anacos durante douscentos anos. O Secaño naceu desa
   fenda e bebe o que ninguén lembra; os seus cinco ollos son as cinco
   aceas esquecidas do Cabe.
   Que é historia, que é lenda e que é inventado: cóntao o caderno, en
   ESC_CAP (escena.js), e as fontes están no README.
   Cada capítulo é unha lista de pasos: rings · talk · items · chase · boss
   (musica: situación de musica.js · voces: o que di a Xacia en cada ollo).
   chega: o que di a Xacia, parada, ao poñer o pé nunha zona durante ese paso.
   O derradeiro da lista é o epílogo; os seus pasos (noite, farol) e a escena final están en epilogo.js
   ========================================================== */
const XH = { marker: null, boss: null };
const XAH_V = 2;   // versión da historia (partidas antigas comezan de novo)

const xhNPC = id => { const n = npcDe(id); return n ? n.p : null; };

/* puntos sobre tellados arredor de (x,z): n edificios distintos, separados entre si */
function xhRoofs(x, z, n, r) {
  const L = [...xaNear(x, z, r)].filter(b => { const h = b._top - groundH(b.cx, b.cz); return h > 6 && h < 20 && inPoly(b.cx, b.cz, b.poly); })
    .sort((a, b) => Math.hypot(a.cx - x, a.cz - z) - Math.hypot(b.cx - x, b.cz - z));
  const out = [];
  for (const b of L) { if (out.length >= n) break; if (out.every(q => Math.hypot(q[0] - b.cx, q[2] - b.cz) > 25)) out.push([b.cx, b._top + xaRoofH(b, b.cx, b.cz) + 1, b.cz]); }
  while (out.length < n) { const a = out.length * 2.1; const px = x + Math.cos(a) * 20, pz = z + Math.sin(a) * 20; out.push([px, groundH(px, pz) + 1.2, pz]); }
  return out;
}
/* o tellado máis alto preto de (x,z) */
function xhTallest(x, z, r) {
  let best = null, bh = 0;
  for (const b of xaNear(x, z, r)) { if (!inPoly(b.cx, b.cz, b.poly)) continue; const h = b._top - groundH(b.cx, b.cz); if (h > bh && Math.hypot(b.cx - x, b.cz - z) < r) { bh = h; best = b; } }
  return best ? [[best.cx, best._top + xaRoofH(best, best.cx, best.cz) + 1, best.cz]] : [[x, groundH(x, z) + 8, z]];
}
/* aros dende onde estea ata o destino */
function xhPath(to, n) {
  const p = G.player.ped, t = xhNPC(to), out = [];
  if (!t) return out;
  for (let k = 1; k <= n; k++) out.push([lerp(p.x, t.x, k / (n + 1)), lerp(p.z, t.z, k / (n + 1))]);
  return out;
}

function xaMissions() {
  const T = G.torre || { x: 164, z: 40 };
  // segundo dato, opcional: como o di (riso, sorpresa, pena, serio); cambia a cara, os xestos e nada máis
  const X = (t, e) => ['A Xacia', t, e], N = t => [ANXO_NOME, t], P = id => (t, e) => [ELENCO[id] ? ELENCO[id].nome : id, t, e];
  const sabela = P('sabela'), breixo = P('breixo'), iago = P('iago'), nuno = P('nuno'), brais = P('brais'), pablo = P('pablo'), herminia = P('herminia'), ramiro = P('ramiro'), secano = P('O Secaño');
  return [
    { name: 'A cuncha rachada', hour: 11,
      intro: [X('Douscentos anos durmindo na poza da Ponte Vella, e espértame a sede. A unha xacia! No medio dun río!', 'sorpresa'),
        N('Contan que cando os lemavos vivían no castro de San Vicente fixeron un pacto co Cabe: a xente coidaba a auga, e a auga coidaba o val. Selárono cunha cuncha de ouro.'),
        X('A cuncha lévoa eu ao pescozo. Está rachada, fáltanlle tres anacos e non lembro como foi. Tiveron que ser eles: a xente de terra rompe canto lle deixan.', 'serio'),
        X('E o Cabe cala. Un río calado é mala cousa. Vou subir á torre, a ver quen lle está a beber a voz.'),
        X('A cola pésame e as forzas non me chegan. Vinde comigo, pingotas! Cada aro é auga do Cabe: ao cruzalo espertará unha de vós. Coas cinco acesas faredes un sinal no ceo, enriba da torre.')],
      // forzas: as cinco pingotas van con ela · senMapa: guían os aros e o sinal, non o minimapa · dest: a cima, por se chega arriba antes de tempo
      steps: [
        { t: 'rings', forzas: 1, senMapa: 1, label: 'Esperta as cinco pingotas', dest: () => [T.x, T.z, xaRingY(T.x, T.z, 'torre')], rings: [[-100, 120], [-40, 190], [40, 150], [110, 90], [146, 62]] },
        { t: 'sinal', forzas: 1, senMapa: 1, label: 'Sobe á Torre da Homenaxe', aviso: 'As cinco pingotas acesas! Segue a luz da cuncha ata a torre', dest: () => [T.x, T.z, xaRingY(T.x, T.z, 'torre')] }],
      outro: [X('Aí está. Unha sombra seca que repta río arriba, cara a onde nace. Por onde pasa, a auga esquece o camiño.', 'serio'),
        X('Grazas polo sinal, pequenas. Volvede ao río e dicídelle que xa sei quen é.', 'riso'),
        N('Chámanlle o Secaño. Non trae lume nin espada: vai detrás do que xa ninguén lembra, e bébeo.'),
        N('Esta torre dos condes de Lemos botárona abaixo os irmandiños, no século XV. Logo tivérona que erguer as mesmas mans.'),
        X('As mesmas mans... Pois que vaian collendo práctica. O anaco da Auga, o do Ferro e o da Pedra: vanmos devolver un por un.', 'riso')] },

    { name: 'A regra das lavandeiras', hour: 13,
      intro: [X('A cuncha tira cara ao Malecón: o anaco da Auga anda preto. Alí hai unha muller cun cesto de herbas que lle fala ao río. E non parece que agarde resposta.')],
      steps: [
        { t: 'talk', npc: 'sabela', label: trad('Fala con {0} no Malecón', nomeDe('sabela')), lines: [
          sabela('Boas tardes, moza. Vés pingando, e por ese lado do río non hai ningunha porta.', 'riso'),
          X('Busco unha cousa miña. Un anaco de ouro que me roubastes.', 'serio'),
          sabela('Roubar é palabra grande. A miña avoa lavaba baixo a Ponte Vella, e a avoa dela tamén. As lavandeiras tiñan unha regra: quen lle pide algo ao río, antes fai algo por el.'),
          X('Señora, eu son do río.', 'sorpresa'),
          sabela('Mellor mo pos. Daquela isto que baixa é teu: latas, plásticos e unha zapatilla do corenta e tres. Dálle, que eu miro.', 'riso'),
          sabela('O que aboia, vese. O que foi ao fondo hai que ir buscalo: mira onde soben burbullas e a auga vai turbia. Está todo espallado, dende a Ponte Vella ata pasada a pasarela.')] },
        { t: 'items', label: 'Recolle o lixo do río e do fondo', n: 6, manchas: 1, pts: lixoSitios },
        { t: 'talk', npc: 'sabela', label: trad('Volve onde {0}', nomeDe('sabela')), lines: [
          sabela('Mira alí, onde a auga fai remuíño. Unha lontra! Viven aquí, no medio da vila, pero levaba días sen vela.', 'riso'),
          X('Mergúllase peor ca min. Pero ten estilo.', 'riso'),
          sabela('Come cangrexos vidos de América, que os do país xa non quedan. O río non perde as cousas dun golpe: pérdeas mentres miramos para outro lado.', 'pena'),
          X('Diso se mantén o Secaño. E o meu anaco?', 'serio'),
          sabela('Lévao o meu neto Uxío, no Parque dos Condes. E non cho vai dar así sen máis, que llo mandei eu. Pregúntalle antes á súa irmá Sofía, a gaiteira, que ela sabe o porqué.')] },
      ],
      outro: [X('Unha avoa que me pon a limpar, unha neta que toca e un neto que me vai fuxir. E aínda por riba caeume ben. Estou perdendo facultades.', 'riso')] },

    { name: 'Auga que non para', hour: 17,
      intro: [X('Ao Parque dos Condes, entón. Teño que atopar unha gaiteira. Non debe de ser difícil: unha gaita non sabe agocharse.', 'riso')],
      steps: [
        { t: 'talk', npc: 'breixo', label: trad('Fala con {0}', nomeDe('breixo')),
          chega: { zona: () => LM.parkPoly, lines: [X('Así que este é o Parque dos Condes. Din que isto foi horta de frades antes ca parque.', 'riso')] }, lines: [
          breixo('Agarda, que acabo a volta... Xa. Esta muiñeira tocábase na acea do meu bisavó, o pai da avoa Rosiña, mentres moía. De aí lle vén o nome: do muíño.', 'riso'),
          X('Moi bonita. Busco un rapaz en bicicleta, neto de lavandeira.'),
          breixo('Ese é meu irmán. Leva o teu anaco na mochila. O Secaño bebe todo o que queda quedo, así que el non para: pedalea dende onte. A auga que non corre, morre.', 'serio'),
          breixo('E só llo dará a quen o alcance. É a proba que deixaron as lavandeiras: o Secaño arrástrase, pero correr non sabe.'),
          breixo('El garda o anaco e eu gardo a canción. A letra nomeaba as cinco aceas do Cabe: Caneiro, a Pena, Carude, San Lázaro... e a quinta voóuseme. Ti que es vella, non a saberás? Esta mañá aínda a sabía.', 'pena'),
          X('Non son vella. Estou conservada en auga. Pero que se che vaia un nome así, de golpe... Iso non é cousa túa.', 'serio')] },
        { t: 'chase', npc: 'iago', label: trad('Alcanza a {0}', nomeDe('iago')) },
        { t: 'talk', npc: 'iago', label: 'Recupera o anaco', lines: [
          iago('Alcanzáchesme! Por fin! Douscentas voltas á fonte e, enriba, media vila contigo detrás. Xa non sinto as pernas.', 'sorpresa'),
          X('Podías ter parado.', 'riso'),
          iago('Non podía. Cando freo, o anaco apágase. Toma: levamos sete xeracións gardándocho. Sempre as mulleres da casa, ata min: Sofía toca mellor, pero eu corro máis.'),
          X('Gardándomo? Non mo roubárades?', 'sorpresa'),
          iago('Se cho roubásemos, xa o teriamos vendido. Pregunta pola vila, que hai máis xente coma nós.', 'riso')] },
      ],
      outro: [X('O anaco da Auga. A cuncha volve cantar, e o Cabe respóndelle baixiño. E mira ti: abre aros no aire, río arriba, cara ao Club Fluvial.', 'riso'),
        secano('Gardáronchos, si. Pregúntalles por que fixo falta gardalos.'),
        X('Quen falou?', 'sorpresa')] },

    { name: 'O río nas placas', hour: 19,
      intro: [X('Estes aros ábreos a cuncha, agora que ten o seu primeiro anaco: sinálanme o camiño. Levan onda un retratista que garda a vila enteira en placas de vidro. Se alguén viu os outros anacos, está nunha desas caixas.'),
        X('Pingotas, outra volta comigo! Cada aro esperta unha de vós. Coas cinco acesas, facede o sinal enriba do Club Fluvial.', 'riso')],
      steps: [
        { t: 'rings', forzas: 1, senMapa: 1, label: trad('Cruza a vila ata {0}', nomeDe('nuno')), rings: () => xhPath('nuno', 5) },
        { t: 'talk', npc: 'nuno', forzas: 1, senMapa: 1, aviso: 'As cinco pingotas acesas! Segue a luz da cuncha ata o Club Fluvial', dest: () => { const t = xhNPC('nuno'); return t && [t.x, t.z, (t.y || 0) + 2, 20]; }, musica: 'misterio', label: trad('Fala con {0}', nomeDe('nuno')), lines: [
          nuno('Amodo, que me espantas a lontra! Levo toda a tarde retratando o río e quen vive nel: lontras, parrulos, unha garza...', 'riso'),
          nuno('Os marcos da parede son os monumentos da vila. Eses saen sempre ben: non se moven. Pero ti non vés por iso.'),
          nuno('Nesta caixa vai o que xa non se pode retratar. Mira esta placa, do meu avó: as lavandeiras, baixo a Ponte Vella. Que ves?'),
          X('Roupa branca. Nenos. Ameneiros ata a auga... Agora hai treitos nos que só queda muro.', 'pena'),
          nuno('A raíz do ameneiro suxeita a beira, e a sombra garda os peixes. O muro suxeita a beira e nada máis. Agora volven plantar. Vai amodo, coma as fotos boas.'),
          nuno('Pero mira debaixo do arco. No fondo da poza.', 'serio'),
          X('Unha cola. Son eu. Durmida.', 'sorpresa'),
          nuno('A placa viña cunha nota do avó: «Non ensinar. Deixádea durmir». Daquela sabíao media vila, e ninguén dixo nada. Hoxe quedamos catro ou cinco.', 'riso'),
          X('Por iso medra o Secaño. Mentres o sabía media vila, non se atrevía.', 'serio'),
          nuno('Toma estoutra: os talleres do tren. O que lle brilla na man a ese ferreiro non é unha ferramenta.')] },
      ],
      outro: [X('O anaco do Ferro, na estación. Levo todo o día buscando ladróns e só atopo xente que me garda o sono. É moi molesto.', 'riso')] },

    { name: 'O río de ferro', hour: 20,
      intro: [N('O tren chegou a Monforte en 1883. Dous anos despois, a vila xa era cidade.'),
        X('E eu durmindo. Tanto ferro e tanto asubío, e nin me decatei. Ou non me quixen decatar.'),
        X('Antes de ir á estación quero saber que se conta de min. Diante da biblioteca da Praza de España hai unha muller que recolle contos.')],
      steps: [
        { t: 'talk', npc: 'brais', musica: 'emocion', label: trad('Pregunta a {0} diante da biblioteca', nomeDe('brais')), lines: [
          brais('Achégate, que a biblioteca pecha, pero os contos non. Ando recolléndoos pola ribeira: gravadora, botas e tres pares de calcetíns.', 'riso'),
          brais('Escoita este, que o recolleu nun libro un cura da parroquia de Vilar de Ortelle, á beira do Miño. Un home casou cunha xacia. Tiveron fillos, e os rapaces non saían da auga.'),
          brais('Un día, anoxado, berroulles: «Marchade de aquí, fillos dunha xacia!». Ela volveu ao río, e non a viron máis.', 'pena'),
          X('E os fillos?', 'pena'),
          brais('Diso xa ninguén se lembra. Oe, estás ben? Pingas máis ca antes.', 'sorpresa'),
          X('É auga. Que é o que brilla alá, nos tellados?', 'serio'),
          brais('Tres pingas azuis. E se poñes a orella, falan. O meu non son os tellados, pero se as colles, lévallas a Teresiña, a do quiosco: coñece as voces de toda a vila.')] },
        { t: 'items', label: 'Colle as pingas de lembranza dos tellados', n: 3, color: 0x6fdcff, pts: () => { const t = xhNPC('brais'); return xhRoofs(t.x - 30, t.z, 3, 130); } },
        { t: 'talk', npc: 'herminia', label: trad('Lévalle as pingas a {0}', nomeDe('herminia')), lines: [
          herminia('Aquí vendo xornais, pero as novas de verdade cóntanmas. A ver esas pingas... Agarda. Esta canta.', 'riso'),
          herminia('«...e a de Covas, a derradeira». Esa voz é a da miña nai! Cantaba esa muiñeira todas as mañás, mentres abría o quiosco.', 'pena'),
          X('Covas! A acea que lle falta a Sofía.', 'sorpresa'),
          herminia('E a min esquecérame ata a letra... Grazas, moza. As outras dúas soan a ferro. Desas sabe Pablo, que é o último que queda dos talleres.')] },
        { t: 'talk', npc: 'pablo', musica: 'emocion', label: trad('Ensínalle as pingas a {0}', nomeDe('pablo')), lines: [
          pablo('Déixame escoitar. Esta é unha máquina de vapor saíndo do taller. Eu era o aprendiz: quince anos e as mans negras.', 'riso'),
          pablo('E nesta soa ferro contra ferro. Antes ca de trens, isto foi terra de ferreiros. Os antigos chamábanlle ao Cabe Chalibe, e dicían que a súa auga temperaba as espadas coma ningunha.'),
          pablo('O teu anaco pasou dos ferreiros aos talleres, de man en man. Cando os talleres marcharon a León, os compañeiros déronmo a min: «Gárdao ti, que quedas». E quedei.', 'pena'),
          X('Todos estes anos... E como sabes que é meu?', 'sorpresa'),
          pablo('Porque o noto quente dende que chegaches. Só che pregunto o que lle preguntabamos a quen baixaba do tren: ti, de onde vés?'),
          X('Nun libro da parroquia de Vilar de Ortelle hai un conto ao que lle falta o final. O dos fillos da xacia... A máis nova son eu.', 'pena'),
          X('Baixei polo Miño, subín polo Sil e despois polo Cabe, ata onde ninguén soubese o que me chamaran.', 'pena'),
          pablo('Media vila chegou así, de lonxe e cunha maleta, e aquí botou raíces. Ti tamén es de Monforte. Toma, filla: o ferro xa fixo a súa viaxe.', 'riso')] },
      ],
      outro: [X('Nunca llo contara a ninguén. E agora peso menos. Será que o ferro pasou para a cuncha.', 'riso'),
          secano('Xa van dous anacos, e a cuncha segue sen dicirche quen a rachou. Por que será?'),
        X('Falta o da Pedra. A cuncha apunta ao Colexio.', 'serio')] },

    { name: 'A derradeira pedra', hour: 21,
      intro: [N('O Colexio do Cardeal empezouse en 1593. En 1913 aínda houbo que vender un cadro para rematar as obras.'),
        X('Máis de tres séculos para acabar unha casa. E resulta que a que durmiu moito fun eu.', 'riso')],
      steps: [
        { t: 'talk', npc: 'ramiro', musica: 'emocion', label: trad('Fala con {0} na Compañía', nomeDe('ramiro')), lines: [
          ramiro('Boas noites. Non me pises a masa, que está fresca. Son albanel e, nas festas, tiro os foguetes. Pero as xuntas desta casa repásoas de noite, con calma.'),
          X('Busco o anaco da Pedra. Supoño que ti tamén mo gardas.', 'riso'),
          ramiro('Está no máis alto. Subiuno o meu avó, que era canteiro, cando remataron a obra. Ata aquel día, na miña casa pasara de pais a fillos, xunto cun recado para ti.', 'riso'),
          X('Para min?', 'sorpresa'),
          ramiro('Hai douscentos anos, un dos nosos berrouche algo dende a Ponte Vella. Tres palabras. Arrepentiuse antes de que chegasen á auga, e pasou a vida querendo pedirche perdón.', 'pena'),
          X('Que palabras?', 'serio'),
          ramiro('Nunca as quixo repetir. Dicía que ti xa as sabías.', 'pena'),
          ramiro('Foi el quen baixou á auga recoller os tres anacos. Un deullo a unha lavandeira, outro a un ferreiro, e o terceiro quedouno na casa.'),
          X('E quen a rachou?', 'sorpresa'),
          ramiro('Iso vai no recado: que o lembres ti, alá arriba.', 'serio')] },
        { t: 'items', label: 'Rube ao máis alto', n: 1, color: 0xffd54a, pts: () => { const c = G.colexioAlto; return [[c.x, xaFloor(c.x, c.z, 999) + 1, c.z]]; } },
      ],
      outro: [X('Está enteira... e agora lémbroo. A ponte. A voz. «Filla dunha xacia». As mesmas palabras ca meu pai.', 'sorpresa'),
        X('Non ma rachou ninguén. Racheina eu, contra a pedra da ponte. E boteime a durmir para non oílos máis.', 'pena'),
        secano('E por esa fenda nacín eu. Son fillo teu, Xacia. Teu e deles. Ven: o Cabe xa case non lembra como te chamas.'),
        X('A torre volvérona erguer as mesmas mans que a botaran abaixo. Pois tócame a min.', 'serio')] },

    { name: 'O Secaño', hour: 22.5,
      intro: [secano('Para que loitas? Esqueceron as aceas, as lavandeiras, o cangrexo do río. Hante esquecer a ti.'),
        X('Levan douscentos anos gardándome o sitio. A que esqueceu fun eu.', 'serio'),
        X('Tes cinco ollos, un por cada acea que deixaron de nomear. E eu, grazas a unha gaiteira, sei os cinco nomes.', 'riso'),
          X('Unha onda ata cada ollo, un toque coa cuncha e o nome da acea. Cinco veces. Vamos.', 'serio')],
      steps: [{ t: 'boss', label: 'Apaga os ollos do Secaño', voces: ['A Xacia: «Caneiro!»', 'A Xacia: «A Pena!»', 'A Xacia: «Carude!»', 'A Xacia: «San Lázaro!»', 'A Xacia: «E a de Covas, a derradeira!»'] }],
      outro: [secano('E se volven esquecer?'),
        X('Volverán. E eu tamén. Por iso hai que gardalo entre moitos: para que sempre quede alguén que se lembre.'),
          X('E ti dorme, anda. Que nesta familia diso sabemos.', 'riso'),
        N('O Cabe volveu baixar cheo. Levou os cinco nomes na boca ata o Sil, e do Sil ao Miño, onde din que aínda hai quen escoita.'),
        X('E agora vou botarme eu un pouco. Só esta noite, eh? Que mañá teño xente.', 'riso')] },

    { name: 'A noite dos farois', hour: 19,
      intro: [N('Ao día seguinte, a nova correu de porta en porta: o Secaño marchou, e o río baixa san.'),
        X('Dona Rosiña mandoume recado: ao caer a noite, todos a San Vicente. Nunca me convidaran a unha festa.', 'sorpresa')],
      steps: [
        { t: 'talk', npc: 'sabela', label: 'Sobe a San Vicente', lines: [sabela('Chegaches! Mira canta xente. Hoxe ninguén quixo quedar na casa.', 'riso'), X('Todos estes viñeron polo río?', 'sorpresa'),
          sabela('Polo río e por ti. Son farois de luz e de lembranza: nin papel, nin arame, nin nada que quede no río. En canto caia a noite, soltámolos xuntos.'),
          X('Neste monte din que se fixo o primeiro pacto.'), sabela('Iso contan. Este de hoxe, polo menos, vímolo todos.', 'riso')] },
        { t: 'noite', label: 'Agarda a que caia a noite' },
        { t: 'talk', npc: 'sabela', label: trad('Volve onde {0}', nomeDe('sabela')), lines: [
          breixo('Cinco aceas, cinco nomes. Hoxe toqueina enteira tres veces.', 'riso'),
          pablo('No meu farol vai a derradeira máquina de vapor que vin marchar.'),
          herminia('E no meu, a voz da miña nai. Volvín aprender a letra enteira.', 'riso'),
          brais('No meu, o conto do libro da parroquia de Vilar de Ortelle, que xa ten final. Mañá mesmo o levo á biblioteca.', 'riso'),
          iago('O meu vai subir máis rápido ca ningún! E sen dar voltas.', 'riso'),
          ramiro('E no meu vai un perdón que chega con douscentos anos de retraso.', 'pena'),
          X('Chegou, Pedro. E eu rachei o que era de todos, así que quedamos en paz.', 'riso'),
          nuno('Quietos, dous segundos... Esta placa si que se vai ensinar.', 'riso'),
          sabela('Falta o teu, filla da xacia.'),
          X('Iso berráronmo dúas veces. As dúas, para botarme.', 'pena'),
          sabela('Pois hoxe dicímoscho para que quedes. Sóltao ti primeiro, e nós imos detrás.', 'riso'),
          X('Eu cría que gardaba o río soa. E mentres durmía, gardábao unha vila enteira.', 'riso')] },
        { t: 'farol', label: 'Solta o teu farol' },
      ],
      outro: [] },
  ];
}

/* ---------- marcadores ---------- */
function xhMarker() {
  if (XH.marker) return XH.marker;
  const m = new THREE.Mesh(new THREE.OctahedronGeometry(0.45, 0), new THREE.MeshBasicMaterial({ color: 0xffd54a }));
  m.frustumCulled = false; G.scene.add(m); XH.marker = m; return m;
}
function xhItem(pt, color) {
  const g = new THREE.Group();
  g.add(new THREE.Mesh(new THREE.SphereGeometry(0.45, 10, 8), new THREE.MeshBasicMaterial({ color })));
  g.add(new THREE.Mesh(new THREE.SphereGeometry(0.85, 10, 8), new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.25, depthWrite: false })));
  g.position.set(...pt); g.userData.y = pt[1]; G.scene.add(g); return g;
}
function xhBoss() {
  // no medio do río, augas arriba da Ponte Vella
  const q = RIVER.reduce((a, m) => Math.hypot(m[0] + 120, m[1] - 110) < Math.hypot(a[0] + 120, a[1] - 110) ? m : a), c = [q[0], q[1]], g = new THREE.Group(), dark = new THREE.MeshStandardMaterial({ color: 0x14100c, emissive: 0x160504, roughness: 1, transparent: true, opacity: 0.96, flatShading: true });
  const body = new THREE.Group();
  for (let i = 0; i < 9; i++) { const s = new THREE.Mesh(new THREE.IcosahedronGeometry(4.2 - i * 0.28, 1), dark); s.position.set(Math.sin(i * 1.3) * 2.2, 1.5 + i * 1.7, Math.cos(i * 1.7) * 2.2); body.add(s); }
  body.position.set(c[0], -1, c[1]); g.add(body);
  const eyes = [4, 6, 8, 7, 9].map((h, i) => { const a = i / 5 * Math.PI * 2; return xhItem([c[0] + Math.cos(a) * 11, h, c[1] + Math.sin(a) * 11], 0xff3b30); });
  G.scene.add(g);
  return { g, body, eyes, c };
}

/* ---------- motor de capítulos ---------- */
function xhClear(X) {
  for (const m of X.items) G.scene.remove(m);
  X.items = [];
  if (XH.boss) { G.scene.remove(XH.boss.g); for (const e of XH.boss.eyes) G.scene.remove(e); XH.boss = null; }
  if (XH.marker) XH.marker.visible = false;
  if (XA.ringMesh) XA.ringMesh.visible = false; if (XA.ringLuz) XA.ringLuz.visible = false; sinalQuita(); sinalGuia();
  G.curTarget = null; xaHud(null);
}
function xaStartMission(i, paso) {   // paso: obxectivo no que quedou a partida gardada
  const L = xaMissions(), M = L[i];
  if (!M) { xaEnd(); return; }
  if (XA.mission) xhClear(XA.mission);
  const s0 = M.steps[paso] ? paso : 0; save.xacia.step = i; save.xacia.s = s0; save.xacia.v = XAH_V; persist();
  G.hour = M.hour; envTimer = 0; lastEnvHour = -99;
  const X = XA.mission = { i, def: M, s: s0, t: 0, ring: 0, items: [], done: false, started: false, ready: false };
  const segue = () => { if (XA.mission !== X) return; if (s0) X.started = true; else xaSay(M.intro, () => { X.started = true; }); };
  if (!cineComezo(i, s0, segue)) escCapitulo(i, L.length, M, segue);     // a cinemática, só a primeira vez; se non, a presentación curta
}
function xhNextStep() {
  const X = XA.mission; xhClear(X); X.s++; X.ready = false; X.ring = 0; X.t = 0; X.pista = '';
  G.sfx.ding(); xamFesta(); { const m = $('mission'); m.classList.remove('feito'); void m.offsetWidth; m.classList.add('feito'); }
  if (X.s >= X.def.steps.length) xaFinishMission(); else { save.xacia.s = X.s; persist(); }
}
function xaFinishMission() {
  const X = XA.mission; if (!X || X.done) return; X.done = true; xhClear(X);
  const segue = () => { if (XA.mission !== X) return; xaSay(X.def.outro, () => { XA.mission = null; save.xacia.step = X.i + 1; save.xacia.s = 0; persist(); ESC.espera = { t: 1, f: () => xaStartMission(X.i + 1) }; }); };
  if (cineFinal(X.i, segue)) return;
  if (ESC_CAP[X.i].anaco) escAnaco(X.i, segue); else { G.sfx.win(); xamFesta(3); bigMsg('CAPÍTULO SUPERADO', X.def.name); ESC.espera = { t: 1.6, f: segue }; }
}
function xaEnd() {
  save.xacia.step = 99; save.xacia.festa = 1; save.xacia.v = XAH_V; persist(); xaHud(null); gardaSitio(true);
  if (!EPI.filme) bigMsg('A XACIA DO CABE', 'Fin · o río segue a correr');
  toast('Podes seguir cabalgando ondas por Monforte canto queiras. Os farois volverán cada noite.', 7);
}
const xhNear = (p, t, d, dy) => Math.hypot(p.x - t.x, p.z - t.z) < d && Math.abs(p.y - (t.y || 0)) < dy;
/* quen chega voando (ou alcanza a Uxío) pode quedar enriba del: antes de falar, un paso atrás */
function xhAparta(p) {
  const n = NPCS.find(({ p: t }) => Math.hypot(p.x - t.x, p.z - t.z) < 1.3 && Math.abs(p.y - t.y) < 2); if (!n) return;
  const t = n.p, d = Math.hypot(p.x - t.x, p.z - t.z), a = d > 0.05 ? Math.atan2(p.x - t.x, p.z - t.z) : t.yaw;
  for (const g of [0, 0.7, -0.7, 1.5, -1.5]) { const x = t.x + Math.sin(a + g) * 1.4, z = t.z + Math.cos(a + g) * 1.4; if (vLibre(x, z, t.y)) { p.x = x; p.z = z; p.y = xaFloor(x, z, p.y + 0.5); return; } }
}
function updateXaciaMission(dt) {
  const X = XA.mission;
  if (!X || !X.started || X.done || G.dialog || ESC.on) { if (XH.marker) XH.marker.visible = false; sinalGuia(); return; }
  const p = G.player.ped, S = X.def.steps[X.s]; if (!S) { xaFinishMission(); return; }
  X.t += dt;
  const hud = extra => xaHud(trad(S.label) + (extra || ''));
  if (!X.ready) {   // preparar o paso
    X.ready = true;
    if (S.t === 'rings') X.rings = typeof S.rings === 'function' ? S.rings() : S.rings;
    if (S.t === 'items') X.items = S.pts().map((pt, i) => S.manchas ? lixoMancha(pt, i) : xhItem(pt, S.color));
    if (S.t === 'boss') { XH.boss = xhBoss(); X.hits = 0; toast(S.label, 3); escSecano(XH.boss); return; }
    if (S.t !== 'noite') toast(S.aviso || S.label, S.aviso ? 5 : 3);
  }
  const mk = xhMarker(); mk.visible = false;
  const target = (x, y, z) => { G.curTarget = { x, y, z }; mk.visible = true; mk.position.set(x, y + Math.sin(XA.t * 3) * 0.25, z); mk.rotation.y = XA.t * 2; };

  if (S.dest && S.t !== 'rings') { const D = S.dest(); if (D) { sinalPon(D[0], D[2] - 2, D[1], D[3]); sinalGuia(D[0], SINAL.cy || D[2] + 30, D[1]); } }
  if (S.chega && !X.chegou && XA.st === 'ground' && inPoly(p.x, p.z, S.chega.zona())) {   // só no chan: se vén polo aire, agarda a que pouse
    X.chegou = true; X.started = false; XA.vx = XA.vz = 0; xhAparta(p); mk.visible = false; xaHud(null);
    xaSay(S.chega.lines, () => { X.started = true; }); return;
  }
  if (S.t === 'noite' || S.t === 'farol') epiPaso(X, S, dt, target, hud);
  else if (S.t === 'rings') {
    if (X.ring >= X.rings.length) { xhNextStep(); return; }
    const [rx, rz, tag] = X.rings[X.ring], ry = xaRingY(rx, rz, tag), ring = xaRingMesh();
    ring.visible = true; ring.position.set(rx, ry, rz); ring.rotation.y = XA.t * 1.2; ring.material.opacity = 0.65 + Math.sin(XA.t * 5) * 0.2;
    G.curTarget = { x: rx, y: ry, z: rz }; hud(` · aro ${X.ring + 1}/${X.rings.length}`);
    // arriba sen as cinco: nada se perde, só se lembra o que falta e se marca o aro cunha columna de luz
    if (S.dest) { const f = S.dest(), q = f[2]; X.falta = Math.max(0, (X.falta || 0) - dt); if (!X.falta && XA.st === 'ground' && Math.hypot(p.x - f[0], p.z - f[1]) < 12 && p.y > q - 7) { X.falta = 16; const n = X.rings.length - X.ring; toast(n > 1 ? trad('A Xacia: «Aínda non me chegan as forzas. Fáltanme {0} pingotas: vou polo aro que brilla.»', n) : 'A Xacia: «Aínda non me chegan as forzas. Fáltame unha pingota: vou polo aro que brilla.»', 6); } }
    xaRingLuz(S.senMapa ? X.falta > 0 ? 1 : 0.5 : 0, rx, ry, rz); if (S.senMapa) sinalGuia(rx, ry, rz);
    if (Math.hypot(p.x - rx, p.y + 1 - ry, p.z - rz) < 4.6 || (tag === 'torre' && Math.hypot(p.x - rx, p.z - rz) < 8 && p.y > ry - 6)) {
      X.ring++; G.sfx.ding(); X.falta = 0; if (S.forzas) { G.sfx.voz('pinga', null, 1); toast(trad('Esperta unha pingota · {0} de {1}', X.ring, X.rings.length), 2.4); }
      for (let i = 0; i < 18; i++) world.smoke.emit(rx, ry, rz, (Math.random() - 0.5) * 6, (Math.random() - 0.5) * 6, (Math.random() - 0.5) * 6, 0.3, 0.8, 0x9be8ff, 0.8);
    }
  } else if (S.t === 'sinal') {
    const [x, z, y] = S.dest(); G.curTarget = { x, y, z }; hud();
    if (Math.hypot(p.x - x, p.y + 1 - y, p.z - z) < 4.6 || (Math.hypot(p.x - x, p.z - z) < 8 && p.y > y - 6)) {
      if (XA.st !== 'ground') { p.x = x - 1.5; p.z = z + 1; p.y = xaFloor(p.x, p.z, 999); Object.assign(XA, { st: 'ground', vx: 0, vy: 0, vz: 0, onda: null, wall: null, glide: false, salto: false }); }      // quen chega agarrada ao muro remata arriba, coma na escena, e non colgada
      xhNextStep();
    }
  } else if (S.t === 'talk') {
    const t = xhNPC(S.npc); if (!t) { xhNextStep(); return; }
    target(t.x, (t.y || 0) + 3, t.z); hud();
    if (xhNear(p, t, S.npc === 'iago' ? 6 : 3.4, 3) && XA.st === 'ground') {
      XA.vx = XA.vz = 0;
      xhAparta(p);
      p.yaw = Math.atan2(t.x - p.x, t.z - p.z);
      X.started = false; xaHud(null); mk.visible = false;
      xaSay(S.lines, () => { X.started = true; xhNextStep(); });
    }
  } else if (S.t === 'chase') {
    const n = npcDe(S.npc), t = n && n.p, F = n && n.fuga; if (!t) { xhNextStep(); return; }
    target(t.x, (t.y || 0) + 3, t.z); hud(F ? ` · ${F.treito}/${FUGA_T.length}` : '');
    if (F && F.para) xhNextStep();
  } else if (S.t === 'items') {
    const rest = X.items.filter(m => m.parent);
    if (!rest.length) { xhNextStep(); return; }
    for (const m of rest) {
      if (S.manchas) lixoAboia(m); else m.position.y = m.userData.y + Math.sin(XA.t * 2 + m.position.x) * 0.12;
      if (Math.hypot(p.x - m.position.x, p.z - m.position.z) < (S.manchas ? 3 : 2.4) && (m.userData.fondo ? p.y - m.userData.y < 2.2 : Math.abs(p.y + 0.8 - m.userData.y) < 2.6)) { G.scene.remove(m); if (S.manchas) lixoLimpa(m, p, rest); G.sfx.ding(); xaSplash({ x: m.position.x, z: m.position.z }, 0); }
    }
    if (S.manchas) { lixoGuia(X, rest, p, dt, hud, S.n); return; }
    const n = rest.reduce((a, m) => Math.hypot(m.position.x - p.x, m.position.z - p.z) < Math.hypot(a.position.x - p.x, a.position.z - p.z) ? m : a);
    target(n.position.x, n.userData.y + 2.2, n.position.z);
    if (S.n > 1) hud(` · ${S.n - rest.length}/${S.n}`); else hud();
  } else if (S.t === 'boss') {
    const B = XH.boss; B.body.rotation.y += dt * 0.4;
    const k = 1 - X.hits * 0.14; B.body.scale.set(k, k + Math.sin(XA.t * 2) * 0.04, k);
    if (Math.random() < 0.6) world.smoke.emit(B.c[0] + (Math.random() - 0.5) * 10, Math.random() * 14, B.c[1] + (Math.random() - 0.5) * 10, 0, 1, 0, 0.8, 2.5, 0x111111, 0.6);
    const rest = B.eyes.filter(m => m.parent);
    for (const m of rest) {
      m.scale.setScalar(1.3 + Math.sin(XA.t * 6 + m.position.x) * 0.2);
      if (Math.hypot(p.x - m.position.x, p.y + 0.9 - m.position.y, p.z - m.position.z) < 4.5) {
        G.scene.remove(m); X.hits++; if (S.voces) toast(S.voces[X.hits - 1], 2.4); xamAttack(); G.sfx.ding(); G.shake = 0.6;
        for (let i = 0; i < 40; i++) world.smoke.emit(m.position.x, m.position.y, m.position.z, (Math.random() - 0.5) * 10, (Math.random() - 0.5) * 10, (Math.random() - 0.5) * 10, 0.4, 1.2, 0x9be8ff, 0.9);
      }
    }
    const left = B.eyes.filter(m => m.parent);
    if (!left.length) { xhNextStep(); return; }
    const n = left.reduce((a, m) => Math.hypot(m.position.x - p.x, m.position.z - p.z) < Math.hypot(a.position.x - p.x, a.position.z - p.z) ? m : a);
    target(n.position.x, n.position.y + 2.4, n.position.z); hud(` · ${X.hits}/5`);
  }
}
