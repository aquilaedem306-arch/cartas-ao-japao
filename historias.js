// Coleção de histórias. ja = japonês que aparece no vídeo (\n = quebra de linha); pt = o que significa.
// Os versículos são cópia exata da Bíblia japonesa Kougo-yaku (1955): não alterar.
const AJUDA={ja:'つらいときは、ひとりで抱えこまないでください。相談先は「まもろうよ こころ」（厚生労働省）で検索できます。',pt:'Quando estiver difícil, não carregue tudo sozinho. Para achar ajuda, busque “まもろうよ こころ”, do Ministério da Saúde do Japão.'};
const leg=(ja,pt,ref,refPt,tags,ajuda=true)=>({
  ja:`${ja}\n\n届けたい人が思い浮かんだら、そっと送ってください。\n\n${ajuda?AJUDA.ja+'\n\n':''}出典：聖書（口語訳・1955年）${ref}\n\n${tags}`,
  pt:`${pt} Se alguém veio à sua mente, envie com carinho. ${ajuda?AJUDA.pt+' ':''}Fonte: Bíblia (tradução de 1955), ${refPt}.`});
window.HISTORIAS=[
{id:'solidao',tema:'Solidão',quem:'Paulo na prisão',capa:'lua_mar',autor:'パウロ',ref:'テモテへの第二の手紙 4:17',refPt:'2 Timóteo 4:17',
 imagens:['lua_mar','arcos','caverna','luar','arco_iris','ruinas'],efeitos:['chuva','poeira'],
 aberturas:[
  {ja:'ひとりで\n耐えている\nあなたへ。',pt:'Para você que está aguentando tudo sozinho.'},
  {ja:'本当に苦しいとき、\nひとりだと\n感じたことは\nありますか。',pt:'Nos momentos mais difíceis, você já se sentiu sozinho?'},
  {ja:'みんなが\n離れていくように\n感じる夜がある。',pt:'Há noites em que parece que todos estão indo embora.'}],
 cenas:[
  {ja:'約二千年前、\nひとりの男が\n牢につながれていた。',pt:'Há cerca de dois mil anos, um homem estava preso.'},
  {ja:'裁判の日、\n味方は\nひとりもいなかった。',pt:'No dia do julgamento, ninguém ficou do lado dele.'},
  {ja:'それでも彼は、\n若い仲間への手紙に、\n神のことを\nこう書いた。',pt:'Mesmo assim, numa carta a um jovem companheiro, ele escreveu sobre Deus:'}],
 versiculo:{ja:'主はわたしを助け、\n力づけて下さった。',pt:'O Senhor me ajudou e me fortaleceu.'},
 fim:{ja:'あなたは、\nひとりでは\nありません。',pt:'Você não está sozinho.'},
 legenda:leg('ひとりで耐えているあなたへ。','Para você que está aguentando tudo sozinho.','テモテへの第二の手紙 4章17節','2 Timóteo 4:17','#孤独 #聖書のことば #心に響く言葉')},
{id:'medo',tema:'Medo',quem:'Davi capturado',capa:'davi',foco:'40% 0',autor:'ダビデ',ref:'詩篇 56:3',refPt:'Salmo 56:3',
 imagens:['davi','gruta','trovoada','nuvens','crepusculo','caverna'],efeitos:['poeira','chuva','brasa'],
 aberturas:[
  {ja:'怖くて\n眠れない夜が、\nありますか。',pt:'Você já teve noites em que não dormiu de medo?'},
  {ja:'強い人だって、\n怖くなる\nことがある。',pt:'Até quem é forte sente medo às vezes.'},
  {ja:'不安を\n隠している\nあなたへ。',pt:'Para você que está escondendo a ansiedade.'}],
 cenas:[
  {ja:'約三千年前、\nひとりの若者が\n敵に捕らえられた。',pt:'Há cerca de três mil anos, um jovem foi capturado pelos inimigos.'},
  {ja:'彼は強がらなかった。\n涙も恐れも、\nそのまま歌にした。',pt:'Ele não se fez de forte. Transformou as lágrimas e o medo em canção.'},
  {ja:'神に向けた、\nその歌の一節。',pt:'Um trecho dessa canção, dirigida a Deus:'}],
 versiculo:{ja:'わたしが\n恐れるときは、\nあなたに\n寄り頼みます。',pt:'Quando eu tiver medo, confiarei em ti.'},
 fim:{ja:'怖いと感じるのは、\n弱さでは\nありません。',pt:'Sentir medo não é fraqueza.'},
 legenda:leg('不安を隠しているあなたへ。','Para você que está escondendo a ansiedade.','詩篇 56篇3節','Salmo 56:3','#不安 #聖書のことば #心に響く言葉')},
{id:'cansaco',tema:'Cansaço',quem:'Elias no deserto',capa:'amanhecer',autor:'エリヤの物語',ref:'列王紀上 19:7',refPt:'1 Reis 19:7',
 imagens:['tempestade','amanhecer','gruta','crepusculo','montanha','nuvens'],efeitos:['brasa','poeira'],
 aberturas:[
  {ja:'疲れきっている\nあなたへ。',pt:'Para você que está completamente exausto.'},
  {ja:'がんばりすぎて、\n動けなくなった日は\nありますか。',pt:'Você já se esforçou tanto que não conseguiu mais se mexer?'},
  {ja:'休むことは、\n負けではない。',pt:'Descansar não é derrota.'}],
 cenas:[
  {ja:'約二千九百年前、\nひとりの男が\n荒野の木の下で\n横になり、眠った。',pt:'Há cerca de 2.900 anos, um homem se deitou debaixo de uma árvore no deserto e dormiu.'},
  {ja:'心も体も、\n限界だった。',pt:'O corpo e a mente estavam no limite.'},
  {ja:'彼を責める声は\nなかった。\nそばにはパンと水。\nそして天使が言った。',pt:'Nenhuma voz o repreendeu. Ao lado, pão e água. E um anjo disse:'}],
 versiculo:{ja:'起きて食べなさい。\n道が遠くて\n耐えられない\nでしょうから',pt:'Levante-se e coma, porque o caminho é longo demais para você.'},
 fim:{ja:'今日は、\n休んでいいんです。',pt:'Hoje você pode descansar.'},
 legenda:leg('疲れきっているあなたへ。','Para você que está completamente exausto.','列王紀上 19章7節','1 Reis 19:7','#疲れた #聖書のことば #心に響く言葉')},
{id:'perda',tema:'Perda',quem:'Jó de luto',capa:'ondas',autor:'ヨブ',ref:'ヨブ記 23:10',refPt:'Jó 23:10',
 imagens:['ondas','trovoada','tempestade','mar','montanha','luar'],efeitos:['chuva','poeira'],
 aberturas:[
  {ja:'大切な人を\n失った\nあなたへ。',pt:'Para você que perdeu alguém querido.'},
  {ja:'「なぜ」と\n問いつづけたことは\nありますか。',pt:'Você já ficou se perguntando sem parar: por quê?'},
  {ja:'答えが出ない\n悲しみがある。',pt:'Há tristezas que não têm resposta.'}],
 cenas:[
  {ja:'遠い昔、\nひとりの父親が、\n一日のうちに\n子どもたちを失った。',pt:'Há muito tempo, um pai perdeu os filhos num só dia.'},
  {ja:'彼は問いつづけた。\nけれど、答えは\n返ってこなかった。',pt:'Ele continuou perguntando, mas a resposta não vinha.'},
  {ja:'それでもその父親は、\n神のことを\nこう語った。',pt:'Mesmo assim, esse pai falou de Deus assim:'}],
 versiculo:{ja:'彼はわたしの\n歩む道を\n知っておられる。',pt:'Ele conhece o caminho por onde ando.'},
 fim:{ja:'答えが\n見つからなくても、\n泣いていいんです。',pt:'Mesmo sem encontrar respostas, você pode chorar.'},
 legenda:leg('大切な人を失ったあなたへ。','Para você que perdeu alguém querido.','ヨブ記 23章10節','Jó 23:10','#悲しみ #聖書のことば #心に響く言葉')},
{id:'culpa',tema:'Culpa',quem:'Pedro arrependido',capa:'galo',foco:'50% 0',autor:'イエスからペテロへ',ref:'ルカによる福音書 22:32',refPt:'Lucas 22:32',
 imagens:['lagrimas','negacao','galo','mar','margem','amanhecer'],efeitos:['brasa','poeira'],
 aberturas:[
  {ja:'自分を\nゆるせない\nあなたへ。',pt:'Para você que não consegue se perdoar.'},
  {ja:'忘れられない\n失敗が、\nありますか。',pt:'Você tem um erro que não consegue esquecer?'},
  {ja:'大切な人のことを、\n三度も\n「知らない」と\n言った。',pt:'Três vezes ele disse que não conhecia uma pessoa querida.'}],
 cenas:[
  {ja:'約二千年前、\nひとりの漁師が、\n慕っていた師を\n「知らない」と言った。',pt:'Há cerca de dois mil anos, um pescador disse que não conhecia o mestre que amava.'},
  {ja:'夜明け前、\n鶏が鳴いた。\n彼は外に出て、\n激しく泣いた。',pt:'Antes do amanhecer, o galo cantou. Ele saiu e chorou muito.'},
  {ja:'けれどその人は、\n彼が失敗する前に、\nこう伝えていた。',pt:'Mas o mestre, antes do erro dele, já tinha dito:'}],
 versiculo:{ja:'わたしは\nあなたの信仰が\nなくならないように、\nあなたのために\n祈った。',pt:'Eu orei por você, para que a sua fé não acabasse.'},
 fim:{ja:'やり直す道は、\nまだあります。',pt:'Ainda existe um caminho para recomeçar.'},
 legenda:leg('自分をゆるせないあなたへ。','Para você que não consegue se perdoar.','ルカによる福音書 22章32節','Lucas 22:32','#後悔 #聖書のことば #心に響く言葉')}
];
window.FRASES=[
 {pt:'Para o perfil: “Das histórias de pessoas que viveram há muito tempo, para você hoje. Levamos as palavras da Bíblia.”',ja:'遠い昔を生きた人たちの物語から、今日のあなたへ。聖書のことばを届けています。'},
 {pt:'“Obrigado pelo comentário.”',ja:'コメントありがとうございます。'},
 {pt:'“Obrigado por me contar.”',ja:'話してくださって、ありがとうございます。'},
 {pt:'“Uso tradução automática. Se o japonês estiver estranho, me avise.”',ja:'自動翻訳を使っています。不自然な日本語があれば、教えてください。'},
 {pt:'Frase de ajuda, se a pessoa falar em morrer ou se machucar: “Obrigado por contar. Estou muito preocupado. Em ‘Mamorou yo Kokoro’, do Ministério da Saúde, há com quem conversar. Em perigo, ligue 119 ou 110.”',ja:'話してくださって、ありがとうございます。とても心配しています。今すぐ話せる相談先が「まもろうよ こころ」（厚生労働省）にあります。危険を感じるときは、119番か110番に電話してください。'}
];
window.CREDITOS=[
 "Sunrise — George Inness, 1887 (The Met, CC0)",
 "The Aegean Sea — Frederic Edwin Church, ca. 1877 (The Met, CC0)",
 "Arches in Ruins — Hubert Robert, s.d. (The Met, CC0)",
 "Virgil's Tomb by Moonlight, with Silius Italicus Declaiming — Joseph Wright, 1779 (The Met, CC0)",
 "Twilight in the Wilderness — Frederic Edwin Church, 1860 (Cleveland Museum of Art, CC0)",
 "David:  \"Oh, that I had wings like a Dove!  For then would I fly away, and be at rest.\" Psalm 55:6 — Frederic Leighton, 1865 (Cleveland Museum of Art, CC0)",
 "Saint Peter Repentant — Georges de La Tour, 1645 (Cleveland Museum of Art, CC0)",
 "Landscape with a Cave — Théodore Caruelle d'Aligny, s.d. (The Met, CC0)",
 "The Tears of Saint Peter — Jusepe de Ribera, ca. 1612–13 (The Met, CC0)",
 "Mother and Child by the Sea — Johan Christian Dahl, 1830 (The Met, CC0)",
 "Point Judith, Rhode Island — Martin Johnson Heade, 1867–68 (Cleveland Museum of Art, CC0)",
 "The Sea — Gustave Courbet, 1865 or later (The Met, CC0)",
 "Sunrise — Claude Lorrain, possibly 1646–47 (The Met, CC0)",
 "Sunrise on the Matterhorn — Albert Bierstadt, after 1875 (The Met, CC0)",
 "The Denial of Saint Peter — Caravaggio, 1610 (The Met, CC0)",
 "Fir Trees and Storm Clouds — Albert Bierstadt, c. 1870 (Cleveland Museum of Art, CC0)",
 "Early Morning After a Storm at Sea — Winslow Homer, 1900–1903 (Cleveland Museum of Art, CC0)",
 "Ruins in a Rocky Landscape — Salvator Rosa, c. 1640 (Cleveland Museum of Art, CC0)",
 "Storm in the Mountains — Frederic Edwin Church, 1847 (Cleveland Museum of Art, CC0)",
 "Approaching Thunder Storm — Martin Johnson Heade, 1859 (The Met, CC0)"
];
