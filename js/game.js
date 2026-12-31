/* ===== 1. Settings: change numbers here to rebalance the game ===== */
const {Engine,Bodies,Body,Composite,Constraint,Query,Events}=Matter;
const M=40, GAP=440;      // M: pixels per metre, GAP: room each island gets
/* Match settings the player (or the room's host) can change */
const OPT={time:[30,60,90,120,180,240],max:[15,20,30,40],rounds:[1,3,5],sky:['mix',0,1,2,3,4,5,6],ev:[1,0],kit:['std','max','off'],up:[1,0],form:['match','cup'],n:[2,3,4,5,6],lv:['easy','mid','hard']};
const OPT0={time:90,max:20,rounds:3,sky:'mix',ev:1,kit:'std',up:1,form:'match',n:2,lv:'mid',teams:false};
const PCOL=['#8fc0ae','#c98f9b','#86a9c8','#ab9cc8','#cdb988','#b0b8bc'];        // player colours
const COINS={start:100,win:30,lose:10,duo:15,match:50,ad:40,gold:3,step:2,perfect:1};
/* cost: build budget per piece. d: density. st: grip. snd: impact sound. lid/iris: eye colours. cond: attracts lightning. price: shop coins (none = free) */
const MATS={
  wood:  {n:['Eiche','Oak','بلوط'],  cost:5, rho:700,cl:'w',st:.9, snd:'wood',lid:'#9a7447',iris:0,t:['Günstig und leicht','Cheap and light','رخيص وخفيف']},
  walnut:{n:['Nussbaum','Walnut','جوز'],   cost:6, rho:640,cl:'w',st:1,  snd:'wood',lid:'#4a2f22',iris:1,t:['Etwas leichter als Eiche, guter Halt','A little lighter than oak, good grip','أخف شوي من البلوط وقبضته منيحة']},
  stone: {n:['Fels','Rock','صخر'],   cost:10,rho:2700,cl:'s',st:.9, snd:'stone',lid:'#4a556b',iris:0,t:['Stabil','Stable','ثابت']},
  iron:  {n:['Eisen','Iron','حديد'],  cost:11, rho:7870,cl:'m',st:.8, snd:'steel',lid:'#4a4f59',iris:2,cond:1,t:['Schwer und günstig, zieht aber Blitze an','Heavy and cheap, but attracts lightning','ثقيل ورخيص، بس بيجذب البرق']},
  rubber:{n:['Gummi','Rubber','مطاط'],  cost:8, rho:1200,cl:'c',st:5,  snd:'rubber',lid:'#2c2c2e',iris:1,t:['Rutscht nicht und isoliert gegen Blitze','Never slips and insulates against lightning','ما بينزلق، وبيعزل البرق']},
  bamboo:{n:['Bambus','Bamboo','بامبو'], cost:4, rho:400,cl:'w',st:1.3,snd:'wood',lid:'#7c8a3e',iris:1,price:60,t:['Leichtestes Material, perfekt für die Spitze','The lightest material, perfect for the top','أخف مادة وأرخص خشب، ممتاز للقمة']},
  glass: {n:['Glas','Glass','زجاج'],  cost:4, rho:2500,cl:'g',st:.9, snd:'glass',lid:'#4fb8cc',iris:0,brk:5.5,price:100,t:['Am günstigsten, zerbricht aber bei harten Treffern','The cheapest, but shatters on hard hits','الأرخص، بس بينكسر من الضربة القوية']},
  marble:{n:['Marmor','Marble','رخام أسود'],cost:10,rho:2750,cl:'s',st:1.1,snd:'stone',lid:'#23232c',iris:3,price:120,t:['Etwas schwerer und griffiger als Fels','A bit heavier and grippier than rock','أثقل شوي من الصخر وقبضته أحسن']},
  steel: {n:['Stahl','Steel','فولاذ'], cost:13,rho:7850,cl:'m',st:1.6,snd:'steel',lid:'#8b9bb0',iris:0,cond:1,price:150,t:['Sehr schwer und griffig, zieht aber Blitze an','Very heavy with strong grip, but attracts lightning','ثقيل جداً وقبضته قوية، بس بيجذب البرق']},
  copper:{n:['Kupfer','Copper','نحاس معتّق'],cost:11,rho:8960,cl:'m',st:2.2,snd:'gold',lid:'#2f8f80',iris:3,cond:1,price:180,t:['Raue Patina, rutscht kaum','Rough patina that hardly slips','سطحه خشن وما بينزلق بسهولة']},
  carbon:{n:['Carbon','Carbon','كربون'], cost:7, rho:1600,cl:'c',st:2.6,snd:'wood',lid:'#1c1f27',iris:2,price:220,t:['Sehr leicht und griffig, für hohe Türme','Very light and grippy, for tall towers','خفيف كثير وماسك، للأبراج العالية']},
  titan: {n:['Titan','Titanium','تيتانيوم'],cost:11,rho:4500,cl:'m',st:3,snd:'steel',lid:'#5b57c9',iris:0,price:280,t:['Stark und griffig, zieht keine Blitze an','Strong and grippy, does not attract lightning','قوي وماسك، وما بيجذب البرق']},
  crystal:{n:['Kristall','Crystal','كريستال'],cost:9,rho:2650,cl:'g',st:1,  snd:'glass',lid:'#6a35c9',iris:1,brk:9,pts:3,price:320,t:['Jedes stehende Teil bringt 3 Extrapunkte. Zerbricht bei sehr harten Treffern','Each piece left standing gives 3 extra points. Shatters on very hard hits','كل قطعة بتصمد: 3 نقاط زيادة. بينكسر من ضربة قوية جداً']},
  gold:  {n:['Gold','Gold','ذهب'],   cost:16,rho:19300,cl:'m', st:1.2,snd:'gold',lid:'#b8860b',iris:2,cond:1,pts:4,price:400,t:['Jedes stehende Teil bringt 4 Extrapunkte und 3 Münzen','Each piece left standing gives 4 extra points and 3 coins','كل قطعة بتصمد: 4 نقاط و3 عملات زيادة']},
  ahorn:  {n:['Ahorn','Maple','قيقب'],cost:5,rho:650,cl:'w',st:1.1,snd:'wood',lid:'#c9a878',iris:0,price:70,t:['Helles Holz mit gutem Halt','Pale wood with good grip','خشب فاتح وقبضته منيحة']},
  ebenholz:{n:['Ebenholz','Ebony','أبنوس'],cost:7,rho:1120,cl:'w',st:1.4,snd:'wood',lid:'#2a2422',iris:2,price:160,t:['Das schwerste Holz, geht im Wasser unter','The heaviest wood, it sinks in water','أثقل خشب، بيغرق بالمي']},
  beton:  {n:['Beton','Concrete','باطون'],cost:8,rho:2400,cl:'s',st:1.2,snd:'stone',lid:'#7d8186',iris:0,price:90,t:['Günstiges, schweres Fundament','A cheap, heavy foundation','أساس ثقيل ورخيص']},
  ziegel: {n:['Ziegel','Brick','طوب'],cost:7,rho:1900,cl:'s',st:1.5,snd:'stone',lid:'#7a3a36',iris:1,price:80,t:['Raue Oberfläche, hält gut','Rough surface, holds well','سطحه خشن وبيمسك منيح']},
  sandstein:{n:['Sandstein','Sandstone','حجر رملي'],cost:7,rho:2200,cl:'s',st:1.7,snd:'stone',lid:'#a8916a',iris:2,price:110,t:['Leichter als Fels und sehr griffig','Lighter than rock and very grippy','أخف من الصخر وماسك كثير']},
  jade:   {n:['Jade','Jade','يشم'],cost:11,rho:3300,cl:'g',st:1.1,snd:'stone',lid:'#1f6b4a',iris:1,pts:2,price:260,t:['Zäher Edelstein, 2 Extrapunkte pro Teil','A tough gemstone, 2 extra points each','حجر كريم متين، نقطتين زيادة لكل قطعة']},
  obsidian:{n:['Obsidian','Obsidian','أوبسيديان'],cost:6,rho:2400,cl:'g',st:.9,snd:'glass',lid:'#17141f',iris:3,brk:7,price:140,t:['Vulkanglas: günstig und schwer, aber spröde','Volcanic glass: cheap and heavy but brittle','زجاج بركاني: رخيص وثقيل بس بينكسر']},
  rubin:  {n:['Rubin','Ruby','ياقوت'],cost:13,rho:4000,cl:'g',st:1,snd:'glass',lid:'#8c0f2e',iris:1,brk:11,pts:5,price:450,t:['5 Extrapunkte pro stehendem Teil','5 extra points per standing piece','5 نقاط زيادة لكل قطعة بتصمد']},
  eis:    {n:['Eis','Ice','جليد'],cost:2,rho:917,cl:'g',st:.6,fr:.16,snd:'glass',lid:'#a7dcf2',iris:0,brk:6,price:60,t:['Fast geschenkt, aber rutschig und zerbrechlich','Almost free, but slippery and fragile','تقريباً ببلاش، بس بيزحلق وبينكسر']},
  alu:    {n:['Aluminium','Aluminium','ألمنيوم'],cost:7,rho:2700,cl:'m',st:1.5,cond:1,snd:'steel',lid:'#aeb6c0',iris:0,price:130,t:['Leichtes Metall, so schwer wie Fels','A light metal, as heavy as rock','معدن خفيف، وزنه مثل الصخر']},
  bronze: {n:['Bronze','Bronze','برونز'],cost:11,rho:8700,cl:'m',st:1.9,cond:1,snd:'gold',lid:'#5f4a2c',iris:2,price:190,t:['Schwer und griffig','Heavy and grippy','ثقيل وماسك']},
  blei:   {n:['Blei','Lead','رصاص'],cost:10,rho:11340,cl:'m',st:1.3,snd:'stone',lid:'#454b57',iris:3,price:240,t:['Extrem schwer für wenig Budget, leitet Blitze kaum','Extremely heavy for little budget, barely conducts','ثقيل جداً بميزانية قليلة، وما بيجذب البرق']},
  silber: {n:['Silber','Silver','فضة'],cost:13,rho:10490,cl:'m',st:1.2,cond:1,pts:3,snd:'gold',lid:'#9aa3b2',iris:0,price:300,t:['3 Extrapunkte pro stehendem Teil','3 extra points per standing piece','3 نقاط زيادة لكل قطعة بتصمد']},
  platin: {n:['Platin','Platinum','بلاتين'],cost:20,rho:21450,cl:'m',st:1.5,pts:6,snd:'gold',lid:'#8f99a8',iris:3,price:600,t:['Das schwerste Material: 6 Extrapunkte','The heaviest material: 6 extra points','أثقل مادة: 6 نقاط زيادة']},
  kork:   {n:['Kork','Cork','فلين'],cost:3,rho:240,cl:'w',st:2.4,snd:'rubber',lid:'#8f6f4c',iris:1,price:70,t:['Federleicht und sehr griffig','Light as a feather and very grippy','خفيف مثل الريشة وماسك كثير']},
  mahagoni:{n:['Mahagoni','Mahogany','ماهوجني'],cost:6,rho:600,cl:'w',st:1.3,snd:'wood',lid:'#5a2f26',iris:2,price:150,t:['Edles rotbraunes Holz mit gutem Halt','Noble red-brown wood with good grip','خشب فخم بني محمر وقبضته منيحة']},
  eisenholz:{n:['Eisenholz','Ironwood','خشب الحديد'],cost:8,rho:1250,cl:'w',st:1.7,snd:'wood',lid:'#4b3d30',iris:0,price:230,t:['Das härteste und schwerste Holz','The hardest and heaviest wood','أقسى وأثقل خشب']},
  granit: {n:['Granit','Granite','غرانيت'],cost:10,rho:2700,cl:'s',st:1.4,snd:'stone',lid:'#77706e',iris:0,price:130,t:['Körniger Stein mit festem Halt','Speckled stone with a firm hold','حجر محبب وثباته قوي']},
  basalt: {n:['Basalt','Basalt','بازلت'],cost:10,rho:3000,cl:'s',st:1.3,snd:'stone',lid:'#33363a',iris:3,price:170,t:['Dichtes Lavagestein','Dense lava rock','صخر بركاني كثيف']},
  schiefer:{n:['Schiefer','Slate','أردواز'],cost:9,rho:2800,cl:'s',st:1.9,snd:'stone',lid:'#434b52',iris:0,price:200,t:['Raue Schichten, rutscht kaum','Rough layers that hardly slip','طبقات خشنة وما بتزحلق']},
  keramik:{n:['Keramik','Ceramic','سيراميك'],cost:5,rho:2400,cl:'g',st:.8,snd:'glass',lid:'#c9c4ba',iris:0,brk:6.5,price:120,t:['Glatt, günstig, aber zerbrechlich','Smooth, cheap, but fragile','ناعم ورخيص بس بينكسر']},
  smaragd:{n:['Smaragd','Emerald','زمرد'],cost:11,rho:2760,cl:'g',st:1.1,snd:'glass',lid:'#1c5a43',iris:1,brk:10,pts:4,price:380,t:['4 Extrapunkte pro stehendem Teil','4 extra points per standing piece','4 نقاط زيادة لكل قطعة بتصمد']},
  lapis:  {n:['Lapislazuli','Lapis lazuli','لازورد'],cost:10,rho:2800,cl:'s',st:1.3,pts:2,snd:'stone',lid:'#27406e',iris:2,price:290,t:['Tiefblau mit Goldsprenkeln, 2 Extrapunkte','Deep blue with gold flecks, 2 extra points','أزرق غامق بنقاط ذهب، نقطتين زيادة']},
  messing:{n:['Messing','Brass','نحاس أصفر'],cost:11,rho:8500,cl:'m',st:1.6,cond:1,snd:'gold',lid:'#8a713a',iris:2,price:210,t:['Schweres, warm glänzendes Metall','A heavy metal with a warm shine','معدن ثقيل بلمعة دافية']},
  chrom:  {n:['Chrom','Chrome','كروم'],cost:12,rho:7190,cl:'m',st:.9,cond:1,pts:2,snd:'steel',lid:'#a9b0b5',iris:0,price:270,t:['Spiegelglatt, 2 Extrapunkte','Mirror smooth, 2 extra points','ناعم مثل المراية، نقطتين زيادة']},
  wolfram:{n:['Wolfram','Tungsten','تنغستن'],cost:15,rho:19250,cl:'m',st:1.8,snd:'steel',lid:'#565b60',iris:3,price:480,t:['So schwer wie Gold, viel mehr Halt','As heavy as gold with far more grip','ثقيل مثل الذهب وثباته أقوى']}};
/* Real densities in kg per cubic metre drive both the physics and the weights shown on screen */
/* Weights on screen are exact. In the solver the extremes are squeezed a little (power .75), or 35 t of platinum would crush its supports numerically */
for(const k in MATS)MATS[k].d=.0008*Math.pow(MATS[k].rho/700,.75);
const CLS={w:['Holz','Wood','خشب'],s:['Stein','Stone','حجر'],m:['Metall','Metal','معدن'],g:['Kristall und Glas','Crystal and glass','كريستال وزجاج'],c:['Gummi und Carbon','Rubber and carbon','مطاط وكربون']};
const arc=[];for(let i=0;i<=14;i++){const a=Math.PI*i/14;arc.push([33*Math.cos(a),31-46*Math.sin(a)])}
const SHAPES={
  beam:  {n:['Balken','Beam','لوح'],  p:[[-60,-10],[60,-10],[60,10],[-60,10]]},
  pillar:{n:['Säule','Pillar','عمود'], p:[[-12,-40],[12,-40],[12,40],[-12,40]],up:1},
  block: {n:['Würfel','Cube','مكعب'], p:[[-23,-23],[23,-23],[23,23],[-23,23]]},
  roof:  {n:['Dreieck','Triangle','مثلث'], p:[[-42,17],[0,-33],[42,17]]},
  tall:  {n:['Riesensäule','Giant pillar','عمود عملاق'],p:[[-13,-65],[13,-65],[13,65],[-13,65]],up:1,cs:1.6,price:80,t:['3,2 m in einem Stück','3.2 m in one piece','3.2 م بقطعة وحدة']},
  long:  {n:['Langer Balken','Long beam','لوح طويل'],p:[[-90,-9],[90,-9],[90,9],[-90,9]],cs:1.3,price:80,t:['Verbindet weit entfernte Säulen','Bridges pillars that are far apart','بيوصل بين أعمدة بعيدة عن بعض']},
  arch:  {n:['Bogen','Arch','قوس'],  p:[[-55,31],[-55,-31],[55,-31],[55,31],...arc],eye:[0,-23],cs:1.6,price:150,t:['Ein ganzes Tor in einem Stück','A whole gate in one piece','بوابة كاملة بقطعة وحدة'],
          parts:[[0,-22,110,18],[-44,9,22,44],[44,9,22,44]]},
  mini:  {n:['Mini-Würfel','Mini cube','مكعب صغير'],p:[[-15,-15],[15,-15],[15,15],[-15,15]],cs:.6,price:40,t:['Klein und günstig, füllt Lücken','Small and cheap, fills gaps','صغير ورخيص، بيعبي الفراغات']},
  mega:  {n:['Mega-Würfel','Mega cube','مكعب عملاق'],p:[[-33,-33],[33,-33],[33,33],[-33,33]],cs:1.8,price:120,t:['Doppelt so schwer wie ein Würfel','Twice as heavy as a cube','ثقيل ضعف المكعب العادي']},
  rampe: {n:['Rampe','Ramp','رمبة'],p:[[-42,21],[42,-21],[42,21]],price:60,t:['Schräge, an der Treffer abgleiten','A slope that lets hits slide off','ميلان بيخلي الضربات تزحلق']},
  trapez:{n:['Trapez','Trapezoid','شبه منحرف'],p:[[-48,20],[-26,-20],[26,-20],[48,20]],cs:1.3,price:90,t:['Breiter Fuß, sehr standfest','A wide foot, very steady','قاعدة عريضة وثابت كثير']},
  hexa:  {n:['Sechseck','Hexagon','مسدس'],p:[0,1,2,3,4,5].map(i=>[28*Math.cos(i*Math.PI/3),28*Math.sin(i*Math.PI/3)]),price:70,t:['Passt wie eine Bienenwabe zusammen','Fits together like honeycomb','بيركب مثل خلية النحل']},
  rad:   {n:['Walze','Roller','أسطوانة'],p:Array.from({length:18},(_x,i)=>[25*Math.cos(i*Math.PI/9),25*Math.sin(i*Math.PI/9)]),price:50,t:['Rollt! Nur für Könner','It rolls! For experts only','بتتدحرج! للمحترفين بس']},
  ell:   {n:['L-Stück','L piece','قطعة L'],p:[[-30,38],[-30,-38],[-8,-38],[-8,16],[30,16],[30,38]],parts:[[-19,0,22,76],[11,27,38,22]],eye:[-19,-12],cs:1.3,price:100,t:['Stützt Ecken ab','Supports corners','بيسند الزوايا']},
  tee:   {n:['T-Stück','T piece','قطعة T'],p:[[-48,-35],[48,-35],[48,-15],[12,-15],[12,35],[-12,35],[-12,-15],[-48,-15]],parts:[[0,-25,96,20],[0,10,24,50]],eye:[0,-25],cs:1.4,price:110,t:['Säule und Balken in einem','Pillar and beam in one','عمود ولوح بقطعة وحدة']},
  uu:    {n:['U-Stück','U piece','قطعة U'],p:[[-50,-30],[-30,-30],[-30,10],[30,10],[30,-30],[50,-30],[50,30],[-50,30]],parts:[[-40,-10,20,40],[40,-10,20,40],[0,20,100,20]],eye:[0,20],cs:1.6,price:130,t:['Hält Teile wie eine Schale','Holds pieces like a bowl','بيمسك القطع مثل الصحن']},
  stufe: {n:['Treppe','Stairs','درج'],p:[[-45,30],[-45,10],[-15,10],[-15,-10],[15,-10],[15,-30],[45,-30],[45,30]],parts:[[-30,20,30,20],[0,10,30,40],[30,0,30,60]],eye:[14,12],cs:1.5,price:140,t:['Drei Stufen, viel Auflage','Three steps, lots of support','3 درجات وسند كبير']}};
const HITS={
  quake: {n:['Erdbeben','Earthquake','زلزال'],  t:['Rüttelt am Boden','Shakes the ground','بيهز الأرض تحت البرج']},
  wind:  {n:['Sturm','Storm','عاصفة'],  t:['Weht Leichtes weg','Blows light pieces away','بتطيّر الخفيف والعالي']},
  cow:   {n:['Kuh','Cow','بقرة'],   t:['Fällt vom Himmel','Drops from the sky','بتنزل عالراس']},
  ball:  {n:['Abrissbirne','Wrecking ball','كرة هدم'],t:['Trifft die Mitte','Hits the middle','بتضرب نص البرج'],price:150},
  bolt:  {n:['Blitz','Lightning','برق'],    t:['3 Einschläge oben','3 strikes on top','3 صواعق عالقمة'],price:250},
  meteor:{n:['Meteor','Meteor','نيزك'],   t:['Explosion mit Wucht','A mighty explosion','انفجار بيرمي القطع'],price:400},
  rocks: {n:['Steinschlag','Rockfall','انهيار صخور'],t:['10 Felsbrocken von oben','10 boulders from above','10 صخور من فوق'],price:180},
  cannon:{n:['Kanone','Cannon','مدفع'],t:['3 schwere Schüsse','3 heavy shots','3 طلقات ثقيلة'],price:220},
  tornado:{n:['Tornado','Tornado','إعصار'],t:['Saugt Leichtes nach oben','Sucks up light pieces','بيسحب الخفيف لفوق'],price:300},
  magnet:{n:['Riesenmagnet','Giant magnet','مغناطيس عملاق'],t:['Reißt Metall heraus','Rips out metal','بيقلع المعادن'],price:280},
  ufo:   {n:['UFO','UFO','صحن طائر'],t:['Entführt die Spitze','Abducts the top','بيخطف القمة'],price:500}};
/* Tools the player uses while building. max: uses per round */
const TOOLS={
  glue:  {n:['Kleber','Glue','صمغ'],  price:15,max:3,t:['Das nächste Teil klebt an dem darunter','The next piece sticks to the one below','القطعة الجاية بتلزق باللي تحتها']},
  shield:{n:['Schild','Shield','درع'],  price:40,max:1,t:['Halbiert die Wucht der Katastrophe','Halves the force of the disaster','بيخفف قوة الكارثة عن برجك للنص']},
  time:  {n:['\u200e+20 s','\u200e+20 s','\u200e+20 ث'],price:20,max:1,t:['20 Sekunden mehr in dieser Runde','20 more seconds this round','20 ثانية زيادة بهالجولة']},
  cash:  {n:'\u200e+30',  price:25,max:1,t:['30 mehr Baubudget in dieser Runde','30 more building budget this round','ميزانية بناء زيادة بهالجولة']},
  anker: {n:['Anker','Anchor','مرساة'],price:30,max:1,t:['Schraubt alle Teile am Boden fest','Bolts every piece on the ground down','بيثبت كل القطع اللي عالأرض']},
  rod:   {n:['Blitzableiter','Lightning rod','مانعة صواعق'],price:35,max:1,t:['Blitze richten in dieser Runde nichts an','Lightning does nothing this round','البرق ما بيأثر بهالجولة']},
  feder: {n:['Dämpfer','Damper','ممتص هزات'],price:35,max:1,t:['Fängt den Großteil von Erdbeben ab','Absorbs most of an earthquake','بيمتص معظم الزلزال']}};
/* Cosmetics: eye styles and landing effects */
const EYES={normal:{n:['Lebendig','Lifelike','طبيعية'],t:['Die klassischen Augen','The classic eyes','العيون العادية']},
  katze:{n:['Katzenaugen','Cat eyes','عيون قطة'],t:['Schmale Schlitzpupillen','Narrow slit pupils','بؤبؤ رفيع'],price:80},robo:{n:['Roboter','Robot','روبوت'],t:['Leuchtende Ringe','Glowing rings','حلقات مضوية'],price:150},
  stern:{n:['Sternenblick','Starry eyes','عيون نجوم'],t:['Pupillen wie Sterne','Pupils like stars','بؤبؤ نجمة'],price:120},herz:{n:['Verliebt','In love','عاشقة'],t:['Herzförmige Pupillen','Heart-shaped pupils','بؤبؤ قلب'],price:120},
  galaxie:{n:['Galaxie','Galaxy','مجرة'],t:['Ein ganzer Sternennebel im Auge','A whole nebula in each eye','سديم كامل بالعين'],price:250}};
const LANDS={staub:{n:['Staub','Dust','غبار'],t:['Der normale Aufprall','The normal impact','الهبوط العادي']},
  funken:{n:['Funken','Sparks','شرار'],t:['Glühende Funken beim Aufsetzen','Glowing sparks on landing','شرار مضوي عند الهبوط'],price:90,c:['#ffd447','#fff2b0','#ff5a7a']},bluete:{n:['Blüten','Blossoms','زهر'],t:['Kirschblüten wirbeln auf','Cherry petals swirl up','بتلات كرز بتطير'],price:90,c:['#ffb3d1','#ff8ab8','#fff0f6']},
  frost:{n:['Frost','Frost','صقيع'],t:['Eissplitter und Kältenebel','Ice shards and cold mist','شظايا جليد وضباب بارد'],price:120,c:['#dff6ff','#9fe2ff','#ffffff']},neon:{n:['Neonwelle','Neon wave','موجة نيون'],t:['Bunte Lichtteilchen','Colourful light particles','جزيئات ضو ملونة'],price:160,c:['#c8f135','#ff4d9d','#2fd3f5','#a07bff']}};
/* Upgrades are permanent and cost pink diamonds. max: levels, cost: price of the next level */
const UPS={
  w:{cl:1,max:5},s:{cl:1,max:5},m:{cl:1,max:5},g:{cl:1,max:5},c:{cl:1,max:5},
  budget:{n:['Größeres Budget','Bigger budget','ميزانية أكبر'],t:['+6 Baubudget pro Runde','+6 building budget per round','+6 ميزانية بكل جولة'],max:5},
  zeit:  {n:['Mehr Zeit','More time','وقت أكثر'],t:['+5 Sekunden Bauzeit','+5 seconds of build time','+5 ثواني بناء'],max:5},
  wucht: {n:['Wucht','Power','قوة الضربة'],t:['Deine Angriffe treffen 6 % härter','Your attacks hit 6% harder','ضرباتك أقوى بـ6%'],max:5},
  panzer:{n:['Panzerung','Armour','تصفيح'],t:['Katastrophen treffen dich 5 % schwächer','Disasters hit you 5% softer','الكوارث أضعف عليك بـ5%'],max:5},
  praez: {n:['Präzision','Precision','دقة'],t:['Teile rasten leichter mittig ein','Pieces snap to the centre more easily','القطع بتركب بالنص أسهل'],max:3},
  gurt:  {n:['Werkzeuggürtel','Tool belt','حزام أدوات'],t:['+1 Kleber pro Runde erlaubt','+1 glue allowed per round','+1 صمغ مسموح بالجولة'],max:3},
  muenz: {n:['Münzbonus','Coin bonus','بونص عملات'],t:['+10 % Münzen nach jeder Runde','+10% coins after each round','+10% عملات بعد كل جولة'],max:5},
  rabatt:{n:['Händlerfreund','Haggler','صاحب التاجر'],t:['4 % Rabatt im Shop','4% off in the shop','خصم 4% بالمتجر'],max:5},
  glueck:{n:['Diamantenglück','Diamond luck','حظ الألماس'],t:['Chance auf 1 Extradiamant pro Sieg: +15 %','+15% chance of an extra diamond per win','+15% فرصة لألماسة زيادة مع كل فوز'],max:4},
  gross: {n:['Großbauer','Big builder','بنّاء كبير'],t:['+1 Teil pro Turm erlaubt','+1 piece allowed per tower','+1 قطعة مسموحة بالبرج'],max:5,ic:'cash'},
  boden: {n:['Fester Grund','Firm ground','أرض ثابتة'],t:['Deine Insel hält Teile 12 % besser','Your island grips pieces 12% better','جزيرتك بتمسك القطع 12% أحسن'],max:5,ic:'anker'},
  kleber:{n:['Superkleber','Super glue','صمغ قوي'],t:['Ein Kleber reicht für 1 Teil mehr','One glue lasts for 1 more piece','الصمغ بيكفي قطعة زيادة'],max:3,ic:'glue'},
  schild:{n:['Schildkern','Shield core','قلب الدرع'],t:['Dein Schild blockt 5 % mehr','Your shield blocks 5% more','درعك بيصد 5% أكثر'],max:5,ic:'shield'},
  rett:  {n:['Bergung','Salvage','استرجاع'],t:['Abgestürzte Teile bringen 20 % Budget zurück','Fallen pieces refund 20% of their budget','القطع اللي بتوقع بترجّع 20% من ميزانيتها'],max:5,ic:'cash'},
  halt:  {n:['Standprämie','Steady bonus','بونص الثبات'],t:['+2 Punkte, wenn der Turm voll stehen bleibt','+2 points if the whole tower survives','+2 نقاط إذا صمد البرج كله'],max:5,ic:'feder'},
  perf:  {n:['Augenmaß','Good eye','عين دقيقة'],t:['+1 Münze pro perfekt gesetztem Teil','+1 coin per perfectly placed piece','+1 عملة لكل قطعة مظبوطة'],max:3,ic:'praez'},
  regen: {n:['Goldrausch','Gold rush','حمى الذهب'],t:['Münzen aus dem Goldregen sind +1 wert','Gold rain coins are worth +1','عملات مطر الذهب بتسوى +1'],max:3,ic:'muenz'},
  tag:   {n:['Stammgast','Regular','زبون دايم'],t:['+20 % auf die tägliche Belohnung','+20% on the daily reward','+20% عالهدية اليومية'],max:5,ic:'glueck'},
  lern:  {n:['Schneller Lerner','Fast learner','متعلم سريع'],t:['+10 % Erfahrung nach jeder Runde','+10% experience after each round','+10% خبرة بعد كل جولة'],max:5,ic:'time'}};
/* Player rank: experience comes from every round, titles from the level */
const RANKS=[[1,['Lehrling','Apprentice','متدرب']],[4,['Geselle','Journeyman','عامل بناء']],[8,['Maurer','Mason','معمار']],[13,['Polier','Foreman','مراقب ورشة']],[19,['Baumeister','Master builder','معلم بناء']],[26,['Architekt','Architect','مهندس معماري']],[35,['Legende','Legend','أسطورة']]];
const levelOf=x=>Math.floor(Math.sqrt(x/90))+1,xpFor=l=>(l-1)*(l-1)*90,titleOf=l=>_(...RANKS.filter(r=>r[0]<=l).pop()[1]);
for(const k in CLS){UPS[k].n=CLS[k];UPS[k].t=['+8 % Halt und +10 % Bruchfestigkeit','+8% grip and +10% break resistance','+8% ثبات و+10% مقاومة كسر']}
const upCost=k=>[2,4,7,11,16][save.up[k]||0];
/* Upgrade level that applies to this tower: yours, unless the match is played without upgrades */
const lvl=(w,k)=>!w||!G.o.up?0:G.mode==='local'||w.i===G.me?save.up[k]||0:0;
/* One of these can happen in any round */
const EVENTS={
  rain:  {n:['Goldregen','Gold rain','مطر ذهب'],     t:['Münzen fallen vom Himmel, tippe sie an!','Coins fall from the sky, tap them!','عملات بتنزل من السما، المسها بسرعة!']},
  moon:  {n:['Mondgravitation','Moon gravity','جاذبية القمر'],t:['Alles ist leichter und schwebt','Everything is lighter and floaty','كل إشي أخف، والقطع بتطير']},
  double:{n:['Doppelte Münzen','Double coins','عملات دبل'],   t:['Alle Münzen zählen doppelt','All coins count twice','كل العملات بهالجولة ×2']},
  sale:  {n:['Rabatt','Sale','تخفيضات'],     t:['Jedes Teil kostet 2 weniger','Every piece costs 2 less','كل قطعة أرخص بـ2']},
  tremor:{n:['Unruhiger Boden','Restless ground','أرض مش هادية'],t:['Beim Bauen kommt ein kleines Beben','A small quake comes while you build','هزة صغيرة رح تيجي وإنت بتبني']}};
/* Island looks. a/b: dark and light rock, turf/blade: ground cover, vein: glowing cracks, fall: what pours off the edge, tree: what grows there */
const SKINS={
  wald:    {n:['Waldinsel','Forest isle','جزيرة الغابة'],t:['Moos, Tannen und ein Wasserfall','Moss, pines and a waterfall','طحالب وصنوبر وشلال'],a:'#2b2a2c',b:'#8d857a',turf:'#475a2c',blade:'#7f9450',fall:'#bfe6ff',tree:'pine'},
  eis:     {n:['Eisgipfel','Ice peak','قمة الجليد'],t:['Gefrorener Fels mit Eiszapfen','Frozen rock with ice spikes','صخر متجمد وأشواك جليد'],price:120,a:'#29475e',b:'#a9d3e8',turf:'#e4f1fa',blade:'#ffffff',tree:'spike',col:'#9fe2ff',wet:1},
  sakura:  {n:['Kirschgarten','Cherry garden','حديقة الكرز'],t:['Blühende Kirschbäume und Quellwasser','Cherry trees in bloom and spring water','أشجار كرز مزهرة ومي نبع'],price:200,a:'#3a2e36',b:'#a08d92',turf:'#56643a',blade:'#d9a9b6',fall:'#cfeaff',tree:'cherry'},
  lava:    {n:['Vulkan','Volcano','البركان'],t:['Verkohlter Fels mit glühenden Rissen','Charred rock with glowing cracks','صخر محروق وشقوق متوهجة'],price:250,a:'#0f0d11',b:'#4a4148',turf:'#241d22',blade:'#5a2430',vein:'#e0402c',fall:'#e8543a',tree:'spike',col:'#2a2026'},
  kristall:{n:['Kristallhöhle','Crystal cave','كهف الكريستال'],t:['Leuchtende Amethyste im dunklen Stein','Glowing amethysts in dark stone','جمشت مضوي بصخر غامق'],price:350,a:'#16122a',b:'#5e5488',turf:'#2a4a5e',blade:'#7fb5ac',vein:'#7a5cc0',fall:'#b7a8dc',tree:'gem',col:'#8a6cc4'},
  gold:    {n:['Goldtempel','Golden temple','المعبد الذهبي'],t:['Goldadern und alte Tempelsäulen','Veins of gold and ancient columns','عروق ذهب وأعمدة معبد قديم'],price:500,a:'#3b3226',b:'#c9b488',turf:'#8d8a3c',blade:'#d8c65a',vein:'#ffc021',fall:'#ffe08a',tree:'column'},
  dschungel:{n:['Dschungel','Jungle','الأدغال'],t:['Dichtes Grün und kräftige Wasserfälle','Dense green and mighty waterfalls','خضار كثيف وشلالات قوية'],price:180,a:'#1d2a1f',b:'#6f7a5c',turf:'#38592c',blade:'#88a852',fall:'#c8f4ff',tree:'cherry',leaf:'#2c8a34'},
  mond:    {n:['Mondgestein','Moon rock','صخرة القمر'],t:['Grauer Staub und leuchtendes Blau','Grey dust and glowing blue','غبار رمادي وأزرق مضوي'],price:300,a:'#26282e',b:'#a4a7ae',turf:'#8b8e96',blade:'#5b5e66',vein:'#2fa8ff',tree:'gem',col:'#3fb4ff'},
  ruine:   {n:['Alte Ruine','Ancient ruin','الأطلال القديمة'],t:['Helle Marmorsäulen über Efeu','Pale marble columns over ivy','أعمدة رخام فاتحة فوق اللبلاب'],price:380,a:'#3c3d3a',b:'#cfcabb',turf:'#4f7044',blade:'#8db46a',fall:'#d6f0ff',tree:'column',mat:'sandstein'}};
/* Scenes: light, sky and weather. The index is the "time" the renderer uses */
const SKIES=[{id:'day',n:['Tag','Day','نهار']},{id:'dusk',n:['Abend','Dusk','مغرب']},{id:'night',n:['Nacht','Night','ليل']},
  {id:'storm',n:['Gewitter','Thunderstorm','عاصفة رعدية'],t:['Dunkle Wolken, Regen und Blitze','Dark clouds, rain and lightning','غيوم غامقة ومطر وبرق'],price:120},{id:'snow',n:['Winter','Winter','شتاء'],t:['Verschneite Berge und Schneefall','Snowy mountains and falling snow','جبال مثلجة وثلج نازل'],price:120},
  {id:'fog',n:['Nebelmorgen','Misty morning','صباح ضبابي'],t:['Weiches Licht und Nebelbänke','Soft light and banks of mist','ضو ناعم وضباب'],price:140},{id:'blood',n:['Blutmond','Blood moon','قمر الدم'],t:['Eine tiefrote, unheimliche Nacht','A deep red, eerie night','ليلة حمرا مخيفة'],price:260}];

const GOALS={
  h6: {t:['Ein 6-m-Turm übersteht die Katastrophe','A 6 m tower survives the disaster','برج 6 م يصمد بعد الكارثة'],c:40},
  mix:{t:['Ein stabiler Turm aus 3 Materialien','A steady tower made of 3 materials','برج صامد فيه 3 مواد مختلفة'],c:50},
  win:{t:['Gewinne ein Spiel gegen Bots','Win a match against bots','افوز بمباراة ضد البوتات'],c:60},
  low:{t:['Bring einen Bot-Turm unter 2 m','Bring a bot tower below 2 m','خلّي برج بوت أقل من 2 م'],c:60},
  h10:{t:['Ein 10-m-Turm übersteht die Katastrophe','A 10 m tower survives the disaster','برج 10 م يصمد بعد الكارثة'],c:80},
  pro:{t:['Gewinne ein Spiel auf Schwer','Win a match on Hard','افوز بمباراة على المستوى الصعب'],c:200},
  kg: {t:['Ein stehender Turm mit 100 t Gewicht','A standing tower weighing 100 t','برج صامد وزنه 100 طن'],c:90},
  h15:{t:['Ein 15-m-Turm übersteht die Katastrophe','A 15 m tower survives the disaster','برج 15 م يصمد بعد الكارثة'],c:150},
  net:{t:['Gewinne ein Online-Spiel','Win an online match','افوز بمباراة أونلاين'],c:120},
  mob:{t:['Gewinne gegen mindestens 3 Gegner','Win against at least 3 rivals','افوز على 3 خصوم أو أكثر'],c:100},
  up5:{t:['Bring ein Upgrade auf die höchste Stufe','Bring any upgrade to its top level','وصّل تطوير لأعلى مستوى'],c:100}};
const LEVELS={easy:{n:['Leicht','Easy','سهل'],lv:[['wood','wood','wood'],['walnut','wood','wood']],j:9,gap:5},
  mid:{n:['Mittel','Medium','وسط'],lv:[['stone','wood','wood','wood'],['iron','walnut','wood','wood']],j:5,gap:4},
  hard:{n:['Schwer','Hard','صعب'],lv:[['stone','stone','rubber','wood','wood'],['iron','stone','rubber','wood','wood']],j:1.5,gap:2.8}};
/* Languages: 0 German (default), 1 English, 2 Arabic. Texts are written as [de, en, ar] or _(de, en, ar) */
let LI=0;const _=(...a)=>a[LI];
for(const set of[MATS,SHAPES,HITS,TOOLS,EVENTS,SKINS,SKIES,GOALS,LEVELS,EYES,LANDS,UPS])for(const k in set)for(const f of['n','t']){const v=set[k][f];if(Array.isArray(v))Object.defineProperty(set[k],f,{get:()=>v[LI],enumerable:true})}
function cleanOpt(o){const r={...OPT0};if(o&&typeof o==='object'){for(const k in OPT)if(OPT[k].includes(o[k]))r[k]=o[k];r.teams=!!o.teams}return r}
const SKY_ON=()=>G.skies||SKIES.map((_x,k)=>k).filter(k=>!SKIES[k].price||save.own[SKIES[k].id]);
function setLang(l){LI=l;const h=document.documentElement;h.lang=['de','en','ar'][l];h.dir=l===2?'rtl':'ltr';
  document.querySelectorAll('[data-i]').forEach(e=>{const v=e.dataset.i.split('|')[l];if(e.dataset.a)e.setAttribute('aria-label',v);else e.textContent=v});
  document.querySelectorAll('#langs button').forEach((b,i)=>b.setAttribute('aria-checked',i===l));statics()}

const $=i=>document.getElementById(i), cv=$('cv');
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const rnd=(a,b)=>a+Math.random()*(b-a), clamp=(v,a,b)=>Math.max(a,Math.min(b,v)), mix=(a,b,t)=>a+(b-a)*t;

/* ===== 2. Save data: this browser first, then the player's private cloud save ===== */
const KIT=()=>({glue:2,shield:1,time:1,cash:1});           // free starter tools
const save={n:0,coins:COINS.start,own:{},done:{},ad:0,kit:KIT(),nick:'',lang:0,skin:'wald',opt:{...OPT0},gems:5,xp:0,adv:{},cups:0,day:'',streak:0,up:{},eye:'normal',land:'staub'};
let cloud=null;
const adopt=d=>{if(d&&typeof d.coins==='number'&&d.n>save.n)Object.assign(save,JSON.parse(JSON.stringify({n:d.n,coins:d.coins,own:d.own||{},done:d.done||{},ad:d.ad||0,kit:d.kit||KIT(),nick:String(d.nick||'').slice(0,12),lang:[0,1,2].includes(d.lang)?d.lang:0,skin:SKINS[d.skin]?d.skin:'wald',opt:cleanOpt(d.opt),gems:Number.isFinite(d.gems)?d.gems:5,up:d.up||{},xp:Number.isFinite(d.xp)?d.xp:0,adv:d.adv||{},cups:d.cups|0,day:String(d.day||''),streak:d.streak|0,eye:EYES[d.eye]?d.eye:'normal',land:LANDS[d.land]?d.land:'staub'})))};
try{adopt(JSON.parse(localStorage.getItem('osmod')))}catch(e){}
let saveT;function store(){save.n++;try{localStorage.setItem('osmod',JSON.stringify(save))}catch(e){}purse();
  clearTimeout(saveT);saveT=setTimeout(()=>cloud?.set({...save}).catch(()=>{}),1500)}
async function linkCloud(){try{const [db,user]=await Promise.all([claude.use('db'),claude.use('user')]);if(!db||!user)return;
  const ref=db.doc('data/users/'+await user.id()+'/save'),s=await ref.get();if(s.metadata?.fromCache&&!s.exists)return;
  const l=save.lang;if(s.exists)adopt(s.data());cloud=ref;if(G.ph==='menu'){G.o=save.opt;if(save.lang!==l)setLang(save.lang)}purse()}catch(e){}}

const has=(set,k)=>!set[k].price||!!save.own[k];
const cost=(k,sh)=>Math.max(1,Math.round((MATS[k].cost-(G.ev==='sale'?2:0))*(SHAPES[sh]?.cs||1)));
const priceOf=o=>Math.ceil(o.price*(1-.04*(save.up.rabatt||0)));
/* Weight in kg: visible area x a depth of 1.1 m x real density */
const kilos=b=>b.area/(M*M)*1.1*MATS[b.mat].rho;
const kgText=v=>v>=1000?(v/1000).toFixed(v<1e5?1:0).replace('.',LI?'.':',')+(LI===2?' طن':' t'):Math.round(v)+(LI===2?' كغ':' kg');
const weight=w=>w.remote?w.kg||0:pieces(w).reduce((a,b)=>a+(b.position.y<10?kilos(b):0),0);
function earn(n){if(G.ev==='double'&&G.ph!=='menu')n*=2;save.coins+=n;if(G.ph!=='menu')G.got+=n;store();const e=$('wallet');e.classList.remove('bump');void e.offsetWidth;e.classList.add('bump');return n}
function purse(){$('purse').firstElementChild.textContent=save.coins;$('bal').textContent=save.coins;$('wallet').firstElementChild.textContent=save.coins;$('wallet').lastElementChild.textContent=G.got?'\u200e+'+G.got:'';document.querySelectorAll('.gems').forEach(e=>e.textContent=save.gems);if(G.ph==='build')kitUI();if(!$('shop').hidden)goods()}

/* ===== 3. Sound: synthesised impacts for each material, no music ===== */
let ac=null,out=null,echo=null,nbuf=null,muted=false,lastThud=0;
function audio(){try{
  if(!ac){ac=new AudioContext();const c=ac.createDynamicsCompressor();out=ac.createGain();out.connect(c);c.connect(ac.destination);
    const sr=ac.sampleRate,ir=ac.createBuffer(2,sr*2,sr);for(let k=0;k<2;k++){const a=ir.getChannelData(k);let l=0;for(let i=0;i<a.length;i++){l+=((Math.random()*2-1)-l)*.25;a[i]=l*Math.pow(1-i/a.length,3)}}
    echo=ac.createConvolver();echo.buffer=ir;const g=ac.createGain();g.gain.value=.5;echo.connect(g);g.connect(out);
    nbuf=ac.createBuffer(1,sr*3,sr);const n=nbuf.getChannelData(0);for(let i=0;i<n.length;i++)n[i]=Math.random()*2-1;
    const w=ac.createBufferSource(),f=ac.createBiquadFilter(),v=ac.createGain(),o=ac.createOscillator(),og=ac.createGain();   // valley air
    w.buffer=nbuf;w.loop=true;f.type='lowpass';f.frequency.value=340;v.gain.value=.05;o.frequency.value=.11;og.gain.value=.025;o.connect(og);og.connect(v.gain);w.connect(f);f.connect(v);v.connect(out);w.start();o.start()}
  if(ac.state==='suspended')ac.resume();out.gain.value=muted?0:1}catch(e){ac=null}return ac}
function env(v,d,t,wet){const g=ac.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.003);g.gain.exponentialRampToValueAtTime(.0004,t+d);g.connect(out);if(wet)g.connect(echo);return g}
function tone(type,f1,f2,d,v,at=0,wet=0){if(!ac||muted)return;const o=ac.createOscillator(),t=ac.currentTime+at;o.type=type;o.frequency.setValueAtTime(f1,t);o.frequency.exponentialRampToValueAtTime(f2,t+d);o.connect(env(v,d,t,wet));o.start(t);o.stop(t+d+.02)}
function noise(type,f1,f2,d,v,at=0,wet=0,q=.8){if(!ac||muted)return;const s=ac.createBufferSource(),f=ac.createBiquadFilter(),t=ac.currentTime+at;s.buffer=nbuf;s.loop=true;f.type=type;f.Q.value=q;f.frequency.setValueAtTime(f1,t);f.frequency.exponentialRampToValueAtTime(f2,t+d);s.connect(f);f.connect(env(v,d,t,wet));s.start(t,Math.random()*2);s.stop(t+d+.02)}
/* modes: [frequency, decay, level] rung together, like a struck object */
const RING={wood:[[210,.11,1],[540,.07,.6],[980,.04,.35]],stone:[[95,.13,1],[260,.07,.6],[610,.03,.4]],rubber:[[62,.16,1],[105,.1,.5]],
  steel:[[330,.9,.5],[874,.7,.4],[1590,.5,.3],[2740,.3,.18]],glass:[[1870,.4,.35],[3120,.3,.3],[4680,.2,.2]],gold:[[480,.7,.5],[1215,.5,.35],[2130,.35,.2]]};
const GRIT={wood:[1100,.035],stone:[700,.07],rubber:[180,.05],steel:[2600,.03],glass:[5200,.03],gold:[2200,.03]};
function thud(mat,sp,mass=3){if(!ac||muted)return;const n=performance.now();if(n-lastThud<38)return;lastThud=n;mat=MATS[mat]?.snd||'stone';
  const v=clamp(sp*.045,.03,.42),k=rnd(.92,1.08)*clamp(Math.pow(3/Math.max(1,mass),.13),.62,1.12);if(mass>12)tone('sine',62,34,.22,Math.min(.5,v*1.5),0,1);for(const [f,d,l] of RING[mat])tone('sine',f*k,f*k*.96,d*(.8+v),v*l,0,v>.12);const g=GRIT[mat];noise('bandpass',g[0]*k,g[0]*.6,g[1]+v*.06,v*.9)}
const SFX={
  click:()=>tone('triangle',700,520,.05,.12), spin:()=>noise('bandpass',900,1900,.09,.18),
  tick:()=>noise('bandpass',2400,2300,.025,.3), coin:()=>{for(const [a,f] of [[0,1980],[.07,2637]]){tone('sine',f,f*.995,.35,.12,a);tone('sine',f*2.76,f*2.75,.16,.04,a)}},
  roar:()=>{noise('lowpass',260,70,1.9,1.5,0,1,3);tone('sawtooth',74,38,1.7,.4,0,1);tone('sawtooth',79,41,1.6,.3,.06,1);noise('bandpass',420,150,1.3,.8,.1,1,4)},
  moo:()=>{if(!ac||muted)return;const o=ac.createOscillator(),t=ac.currentTime,g=env(.9,1.5,t,1);o.type='sawtooth';[[0,118],[.3,178],[.9,165],[1.45,96]].forEach(([a,f])=>a?o.frequency.linearRampToValueAtTime(f,t+a):o.frequency.setValueAtTime(f,t));
    for(const [f,q] of [[330,5],[760,7]]){const b=ac.createBiquadFilter();b.type='bandpass';b.frequency.value=f;b.Q.value=q;o.connect(b);b.connect(g)}o.start();o.stop(t+1.55)},
  quake:()=>{noise('lowpass',70,130,5,1.6,0,1);for(let i=0;i<26;i++)noise('bandpass',rnd(200,700),180,.12,rnd(.1,.35),rnd(.5,4.6))},
  wind:()=>{noise('bandpass',260,820,2.6,.7,0,1,1.6);noise('bandpass',900,340,3,.6,2,1,1.6);noise('bandpass',1500,2300,3.4,.12,.8,0,6)},
  swing:()=>{noise('bandpass',180,620,1,.6,.2);for(let i=0;i<9;i++)tone('square',rnd(900,1700),800,.04,.03,i*.11)},
  thunder:()=>{noise('highpass',2200,900,.16,.9,0,1);noise('lowpass',900,60,2.4,1.5,.03,1);for(let i=0;i<5;i++)noise('lowpass',260,60,.7,.7,.25+i*rnd(.18,.34),1)},
  boom:()=>{tone('sine',120,28,1,1,0,1);noise('lowpass',1800,70,1.5,1.4,0,1);for(let i=0;i<12;i++)noise('bandpass',rnd(400,1500),300,.06,.2,rnd(.15,1))},
  fall:()=>noise('bandpass',500,2600,.9,.5,0,1,3),
  shatter:()=>{noise('highpass',4200,6000,.3,.5,0,1);for(let i=0;i<14;i++){const f=rnd(2300,7800);tone('sine',f,f*.98,rnd(.05,.3),.07,rnd(0,.28),1)}},
  glue:()=>{noise('bandpass',300,1400,.22,.5,0,0,4);tone('sine',190,420,.2,.18)}, power:()=>{noise('bandpass',400,3200,.6,.3,0,1,2);tone('sine',240,720,.45,.14,0,1)},
  hum:()=>{tone('sawtooth',52,61,1.1,.12,0,1);tone('sine',104,122,1.1,.2)}, beam:()=>{tone('sine',880,320,1,.09,0,1);tone('sine',892,330,1,.09,0,1);tone('triangle',140,190,1,.12)},
  gem:()=>{for(const [a,f] of [[0,1568],[.08,2093],[.16,3136]]){tone('sine',f,f*.998,.5,.1,a,1)}},
  good:()=>{SFX.coin();noise('bandpass',700,2600,.5,.25,0,1)}, bad:()=>{thud('wood',9);noise('lowpass',400,90,.6,.7,.05,1)}};
const play=k=>{if(ac)SFX[k]()};
setInterval(()=>{if(ac&&!muted&&!document.hidden&&G.ph!=='test'&&Math.random()<.6){if(tod===2){for(let i=0;i<8;i++)tone('sine',4300,4250,.035,.014,i*.075+(i>3?.35:0),1);return}const f=rnd(2300,3600);for(let i=0;i<rnd(2,5);i++)tone('sine',f,f*rnd(1.1,1.35),.07,.022,i*.13,1)}},4500);

/* ===== 4. Worlds: each side has its own physics world, platform top is y=0 ===== */
function newWorld(i){
  const eng=Engine.create({positionIterations:22,velocityIterations:20});
  const isl=Bodies.rectangle(0,30,300,60,{isStatic:true,friction:.8,frictionStatic:.9});
  Composite.add(eng.world,isl);
  if(G.ev==='moon')eng.gravity.scale*=.55;
  const w={i,eng,isl,pw:0,skin:G.P[i]?.sk||'wald',used:{},glue:0,shield:0,trem:0,rain:[],cash:G.o.max*6+6*lvl({i},'budget'),ex:[],solids:[],egg:null,stars:[],ox:0,oy:0,H:0,fxn:0,fall:[],cow:null,done:false,left:0,plan:null,crack:new Set(),mile:0,perf:0,shake:0,view:null};w.view=newView(i,w.skin);if(scene)w.view.g.userData.w=w;
  isl.friction*=1+.12*lvl(w,'boden');isl.frictionStatic*=1+.12*lvl(w,'boden');
  Events.on(eng,'collisionStart',e=>{for(const p of e.pairs){
    const A=p.bodyA.parent,B=p.bodyB.parent,dvx=A.velocity.x-B.velocity.x,dvy=A.velocity.y-B.velocity.y,sp=Math.hypot(dvx,dvy);
    if(w.quiet)continue;
    if(sp>1.4){thud(A.mat||B.mat,sp,Math.max(A.mat?A.mass:0,B.mat?B.mass:0));if(sp>3)w.jolt=Math.max(w.jolt||0,Math.min(1,(A.isStatic?0:A.mass)*sp/900+(B.isStatic?0:B.mass)*sp/900));if(A.mat&&B.mat&&A.mat!==B.mat&&sp>4)thud(B.mat,sp);
      const c=p.collision.supports[0]||A.position;if(sp>3.5)puff(w,c.x,c.y,2,'#cfc4b2',14);if(sp>6)chips(w,c.x,c.y,4,A.mat||B.mat)}
    for(const b of[A,B])if(MATS[b.mat]?.brk*(1+.1*lvl(w,MATS[b.mat]?.cl))<sp)w.crack.add(b);
    const cow=A.cow?A:B.cow?B:null;
    if(cow){const o=cow===A?B:A;if(o.mat==='rubber'&&!cow.soft){cow.soft=1;Body.setVelocity(cow,{x:cow.velocity.x*.3,y:cow.velocity.y*.3})}}
    if(A.meteor||B.meteor)w.boom=(A.meteor?A:B);if((A.egg||B.egg)&&sp>3.4&&G.ph==='test')w.eggHit=1;
  }});
  return w}
const pieces=w=>w.eng.world.bodies.filter(b=>b.mat);
const offs={};
function makePiece(sh,mat,rot,w){
  const m=MATS[mat],S=SHAPES[sh],g=1+.08*lvl(w,m.cl),o={density:m.d,friction:(m.fr||.7)*g,frictionStatic:m.st*g,restitution:0,slop:.04};
  const b=S.parts?Body.create({parts:S.parts.map(([x,y,w,h])=>Bodies.rectangle(x,y,w,h,o)),friction:(m.fr||.7)*g,frictionStatic:m.st*g,restitution:0,slop:.04})
    :Bodies.fromVertices(0,0,[S.p.map(([x,y])=>({x,y}))],o);
  if(!offs[sh]){const c=S.parts?b.position:Matter.Vertices.centre(S.p.map(([x,y])=>({x,y})));offs[sh]=[-c.x,-c.y]}
  b.sh=sh;b.mat=mat;b.rot=rot;Body.setAngle(b,rot*Math.PI/2);return b}
const hits=(w,b)=>Query.collides(b,[w.isl,...w.solids,...(w.egg?[w.egg]:[]),...pieces(w)]).some(c=>c.depth>.6);
/* Find where a held piece would come to rest: lift it out of any overlap, then slide it down */
function landing(w,b,x,y){
  Body.setPosition(b,{x,y});let n=0;
  while(hits(w,b)&&n++<300){y-=4;Body.setPosition(b,{x,y})}
  const top=y;n=0;
  while(n++<500&&y<60){Body.setPosition(b,{x,y:y+4});if(hits(w,b)){for(let k=0;k<4;k++){Body.setPosition(b,{x,y:y+1});if(hits(w,b))break;y++}return{x,y,top,ok:true}}y+=4}
  return{x,y:top,top,ok:false}}
function height(w){if(w.remote)return w.H;let t=0;for(const b of pieces(w))if(b.position.y<10&&Math.abs(b.position.x)<190)t=Math.max(t,-b.bounds.min.y);return t}
function addPiece(w,s,x,y){const b=makePiece(s.sh,s.mat,s.rot,w),l=landing(w,b,x,y);Body.setPosition(b,{x:l.x,y:l.ok?l.y:y});Body.setVelocity(b,{x:0,y:0});Composite.add(w.eng.world,b);if(s.glue)stick(w,b);return b}
/* Glue: two pins at every contact hold the new piece to its neighbours */
function stick(w,b){for(const o of[w.isl,...w.solids,...pieces(w)]){if(o===b)continue;const l=Math.max(o.bounds.min.x,b.bounds.min.x),q=Math.min(o.bounds.max.x,b.bounds.max.x),gap=Math.abs(o.bounds.min.y-b.bounds.max.y);if(gap>5||q-l<4)continue;
  for(const x of[l+3,q-3])Composite.add(w.eng.world,Constraint.create({bodyA:o,bodyB:b,pointA:{x:x-o.position.x,y:o.bounds.min.y-o.position.y},pointB:{x:x-b.position.x,y:b.bounds.max.y-b.position.y},length:gap,stiffness:.7,damping:.1,label:'glue'}))}}
function unstick(w,b){for(const c of w.eng.world.constraints.slice())if(c.label==='glue'&&(c.bodyA===b||c.bodyB===b))Composite.remove(w.eng.world,c)}
function step(w){
  if(w.hit)strike(w);if(w.hit==='walk')walkCow(w);
  if(w.egg&&(w.eggHit||w.egg.position.y>120)){Composite.remove(w.eng.world,w.egg);const p=w.egg.position;w.egg=null;chips(w,p.x,p.y,20,'gold');chips(w,p.x,p.y,10,'keramik');puff(w,p.x,p.y,4,'#f0dca0',22);play('shatter')}
  if(w.trem>0){w.trem-=1/60;Body.setPosition(w.isl,{x:w.trem>0?Math.sin(w.trem*24)*3.4:0,y:30},true);w.shake=w.trem>0?.35:0}
  /* two half steps keep heavy pieces steady on light ones; forces must act in both */
  const bs=w.eng.world.bodies,F=w.hit?bs.map(b=>[b.force.x,b.force.y,b.torque]):null;Engine.update(w.eng,1000/120);if(F)bs.forEach((b,i)=>{if(F[i]){b.force.x=F[i][0];b.force.y=F[i][1];b.torque=F[i][2]}});Engine.update(w.eng,1000/120);
  if(w.boom){const m=w.boom;w.boom=null;if(m===w.rock){Composite.remove(w.eng.world,m);w.rock=null;blast(w,m.position.x,m.position.y,210,17);fire(w,m.position.x,m.position.y);fxSend(w,'m',m.position.x,m.position.y);w.shake=1.6;if(!w.quiet)play('boom')}}
  if(w.crack.size){for(const b of w.crack){if(!w.eng.world.bodies.includes(b))continue;unstick(w,b);Composite.remove(w.eng.world,b);chips(w,b.position.x,b.position.y,16,b.mat);fxSend(w,'g',b.position.x,b.position.y)}w.crack.clear();if(!w.quiet)play('shatter')}
  for(const b of pieces(w))if(b.position.y>620){const q=lvl(w,'rett');if(q&&G.ph==='build'){const n=Math.round(cost(b.mat,b.sh)*.2*q);if(n){w.cash+=n;if(w===W[G.cur])setTimeout(trayUI,0)}}unstick(w,b);Composite.remove(w.eng.world,b)}
  if(w.cow&&w.cow.position.y>700){Composite.remove(w.eng.world,w.cow);w.cow=null}
  if(w.rock&&w.rock.position.y>800){Composite.remove(w.eng.world,w.rock);w.rock=null}}

/* ===== 5. Disasters ===== */
function blast(w,x,y,R,p){p*=(w.shield?.5-.05*lvl(w,'schild'):1)*(1+.06*(w.pw||0))*(1-.05*lvl(w,'panzer'));for(const b of pieces(w)){const dx=b.position.x-x,dy=b.position.y-y,d=Math.hypot(dx,dy)||1;if(d>R)continue;
  const f=p*(1-d/R)*Math.pow(1.9/b.mass,.6);Body.setVelocity(b,{x:b.velocity.x+dx/d*f,y:b.velocity.y+dy/d*f*.8-f*.25});Body.setAngularVelocity(b,b.angularVelocity+rnd(-.02,.02)*f);if(MATS[b.mat].brk&&d<R*(b.mat==='glass'?.7:.3))w.crack.add(b)}}
function strike(w){
  const t=(w.ht+=1/60),H=w.before,S=(w.shield?.5-.05*lvl(w,'schild'):1)*(1+.06*(w.pw||0))*(1-.05*lvl(w,'panzer')),gr=G.ev==='moon'?.55:1;w.shake=0;
  if(w.hit==='quake'){const e=t<5?Math.min(1,t/2.5)*Math.min(1,(5-t)/.5):0;
    const qx=Math.sin(t*20)*8.5*e*(w.shield?.6:Math.sqrt(S))*(w.used.feder?.4:1)*(gr<1?.8:1);Body.setPosition(w.isl,{x:qx,y:30},true);for(const q of w.solids){q.x0??=q.position.x;Body.setPosition(q,{x:q.x0+qx,y:q.position.y},true)}w.shake=e;if(e>.3&&Math.random()<.25)puff(w,rnd(-150,150),rnd(2,20),1,'#b9ab95',18)}
  if(w.hit==='wind'&&t<5){const g=Math.sin(Math.PI*t/5)*(1+.35*Math.sin(t*7))*w.dir;w.shake=Math.abs(g)*.25;
    for(const b of pieces(w)){const h=b.bounds.max.y-b.bounds.min.y,alt=1+Math.max(0,-b.position.y)/500;
      Body.applyForce(b,b.position,{x:g*h*4.6e-6*alt*S*gr,y:0})}
    if(Math.random()<.7)leaf(w,g)}
  if(w.hit==='cow'){
    if(!w.sent&&t>.3){w.sent=1;const ps=pieces(w).sort((a,b)=>a.position.y-b.position.y),x=ps.length?ps[0].position.x:0;
      w.cow=Bodies.rectangle(clamp(x,-120,120)+rnd(-26,26),-height(w)-520,92,58,{density:.0032*S,friction:.6,restitution:.1,chamfer:{radius:14}});
      w.cow.cow=1;Body.setAngularVelocity(w.cow,rnd(-.012,.012));Composite.add(w.eng.world,w.cow);if(!w.quiet)play('moo')}
    if(w.cow&&t>5){puff(w,w.cow.position.x,w.cow.position.y,8,'#ffffff',34);Composite.remove(w.eng.world,w.cow);w.cow=null}}
  if(w.hit==='ball'){
    if(!w.sent){w.sent=1;const y=-Math.max(70,H*.6),L=235,s=w.ox>0?1:-1,a=1.2;w.piv={x:0,y:y-L};
      w.ball=Bodies.circle(s*Math.sin(a)*L,w.piv.y+Math.cos(a)*L,32,{density:.0042*S,friction:.4,restitution:.1});
      w.rope=Constraint.create({pointA:w.piv,bodyB:w.ball,length:L,stiffness:.9});Composite.add(w.eng.world,[w.ball,w.rope]);if(!w.quiet)play('swing')}
    if(w.ball&&t>5.2){Composite.remove(w.eng.world,[w.ball,w.rope]);puff(w,w.ball.position.x,w.ball.position.y,6,'#d8d2c6',30);w.ball=null}}
  if(['rocks','cannon','tornado','magnet','ufo'].includes(w.hit))strikeMore(w,t,H,S,w.ox>0?1:-1);
  if(w.hit==='bolt'&&(w.sent||0)<3&&t>.6+(w.sent||0)*1.3){w.sent=(w.sent||0)+1;
    const ps=pieces(w).filter(b=>b.position.y<10).sort((a,b)=>a.bounds.min.y-b.bounds.min.y),q=ps.find(b=>MATS[b.mat].cond)||ps[0];
    const x=q?q.position.x:0,y=q?q.bounds.min.y:0;zap(w,x,y);fxSend(w,'z',x,y);if(!w.quiet)play('thunder');
    if(w.used.rod)say(w,x,y-30,_('Abgeleitet!','Grounded!','تفرّغ البرق!'));else if(q&&q.mat==='rubber')say(w,x,y-30,_('Gummi isoliert!','Rubber insulates!','المطاط عزل!'));else blast(w,x+rnd(-14,14),y+26,135,10)}
  if(w.hit==='meteor'){
    if(!w.sent&&t>.2){w.sent=1;const s=w.ox>0?1:-1,h=Math.max(60,H*.72);w.rock=Bodies.circle(s*200,-h-620,24,{density:.004});w.rock.meteor=1;w.rock.frictionAir=0;
      Composite.add(w.eng.world,w.rock);Body.setVelocity(w.rock,{x:-s*200/50,y:620/50-7});if(!w.quiet)play('fall')}
    if(w.rock){const p=w.rock.position;fire(w,p.x,p.y,1)}}}
const fxSend=(w,k,x,y)=>{w.fx=[++w.fxn,k,Math.round(x),Math.round(y)]};
/* Extra props for the shop disasters. Each entry is {k: kind, b: physics body} or {k, x, y, a}; other players get their positions */
const KEX=['stone','shot','magnet','ufo','tor'];
function strikeMore(w,t,H,S,s){
  const add=(k,b)=>{Composite.add(w.eng.world,b);w.ex.push({k,b})},end=()=>{for(const e of w.ex)if(e.b){Composite.remove(w.eng.world,e.b);puff(w,e.b.position.x,e.b.position.y,2,'#aeb7cc',18)}w.ex=[]};
  if(w.hit==='rocks'){if(t<4&&w.sent<10&&t>.3+w.sent*.3){w.sent++;const R=rnd(11,18),b=Bodies.circle(rnd(-105,105),-H-460,R,{density:.0045*S,friction:.6,restitution:.15});Body.setVelocity(b,{x:rnd(-1,1),y:4});Body.setAngularVelocity(b,rnd(-.1,.1));add('stone',b);if(w.sent%3===1&&!w.quiet)play('fall')}if(t>5.4)end()}
  if(w.hit==='cannon'){if(w.sent<3&&t>.6+w.sent*1.2){const y=-Math.max(40,H*[.82,.55,.3][w.sent]);w.sent++;const b=Bodies.circle(s*212,y-16,13,{density:.02*S,friction:.4});b.frictionAir=0;Body.setVelocity(b,{x:-s*17,y:-2.6});add('shot',b);puff(w,s*212,y-16,8,'#c9cedb',30);if(!w.quiet)play('boom')}if(t>5.4)end()}
  if(w.hit==='tornado'){if(t<5){const e=Math.sin(Math.PI*t/5),x=Math.sin(t*1.25)*95;w.ex=[{k:'tor',x,y:0,a:0}];w.shake=e*.25;
      for(const b of pieces(w)){const d=b.position.x-x,f=Math.exp(-d*d/9000),h=(b.bounds.max.y-b.bounds.min.y)*e*S*f;Body.applyForce(b,b.position,{x:(-clamp(d/40,-1,1)*.5+Math.sin(t*8+b.position.y*.02)*.8)*h*1.9e-5,y:-h*2.4e-5});b.torque+=h*Math.sin(t*5)*4e-5}}else w.ex=[]}
  if(w.hit==='magnet'){if(t<5.2){const y=-H-120,x=s*Math.max(0,110-t*60)+Math.sin(t*2)*30,on=t>1&&(t%1.6)<1.15&&t<5;w.ex=[{k:'magnet',x,y,a:on?1:0}];
      if(on)for(const b of pieces(w)){const dx=x-b.position.x,dy=y-b.position.y,d=Math.hypot(dx,dy)||1,m=MATS[b.mat].cl==='m'?.00175:.00030,f=b.mass*m*S*clamp(1.25-d/900,.25,1);Body.applyForce(b,b.position,{x:dx/d*f,y:dy/d*f})}
      if(on&&!w.hum){w.hum=1;if(!w.quiet)play('hum')}if(!on)w.hum=0}else w.ex=[]}
  if(w.hit==='ufo'){if(t<5.4){const y=-H-150,x=Math.sin(t*1.7)*24;w.ex=[{k:'ufo',x,y,a:0}];const n=Math.floor((t-.8)/1.1);
      if(t>.8&&n<4&&n!==w.sent-1){w.sent=n+1;w.prey=pieces(w).filter(b=>b.position.y<10).sort((a,b)=>a.position.y-b.position.y)[0];if(!w.quiet)play('beam')}
      const q=w.prey,u=(t-.8)%1.1;if(q&&t>.8&&t<5.2){if(u<.85){unstick(w,q);Body.setVelocity(q,{x:(x-q.position.x)*.06,y:-3.4*Math.sqrt(S)});Body.setAngularVelocity(q,.05)}else if(u<.92)Body.setVelocity(q,{x:s*13,y:-3})}}else w.ex=[]}}
function arm(w,h){w.ex=[];w.prey=null;w.hit=h;w.ht=0;w.sent=0;w.dir=Math.random()<.5?-1:1;w.before=height(w)}

/* ===== 6. Computer player ===== */
function plan(lv){const L=LEVELS[lv],p=[],q=L.lv[Math.random()*L.lv.length|0],n=Math.min(Math.floor((G.o.max-1)/3),Math.max(2,Math.round(q.length*G.o.max/20)));let y=0;
  for(let i=0;i<n;i++){const m=q[Math.floor(i/n*q.length)],s=46;p.push({sh:'pillar',mat:m,rot:0,x:-s,y:y-40},{sh:'pillar',mat:m,rot:0,x:s,y:y-40},{sh:'beam',mat:m,rot:0,x:0,y:y-90});y-=100}
  p.push({sh:'block',mat:'wood',rot:0,x:0,y:y-23});return p.map(q=>({...q,x:q.x+rnd(-L.j,L.j)}))}
const botGap=()=>Math.max(.6,LEVELS[G.lv].gap*G.o.time/90*20/G.o.max)*rnd(.8,1.2);
function aiMove(w){
  const q=w.plan.shift();if(!q||w.cash<cost(q.mat))return true;
  const l=landing(w,makePiece(q.sh,q.mat,q.rot),q.x,q.y-14);
  if(!l.ok||Math.abs(l.y-q.y)>26)return true;            // tower fell: stop with what is standing
  w.cash-=cost(q.mat);w.fall.push({s:q,x:q.x,y:q.y-150,ty:l.y});return !w.plan.length}
function aiPick(){const k=Object.keys(HITS);return G.lv==='hard'?k[Math.random()*k.length|0]:G.lv==='mid'?k[Math.random()*4|0]:k[Math.random()*3|0]}

/* ===== 7. Procedural materials: every texture is computed here, no image files ===== */
const T3=THREE;let R3,scene,camera,bgScene,bgCam,bgMat,sun,env3,LOW=false;
const col=h=>new T3.Color(h);
const lat=new Float32Array(65536);for(let i=0;i<65536;i++)lat[i]=Math.random();
function vn(x,y,px,py,s){const xi=Math.floor(x),yi=Math.floor(y),fx=x-xi,fy=y-yi,u=fx*fx*(3-2*fx),v=fy*fy*(3-2*fy);
  const g=(a,b)=>lat[(((a%px+px)%px)*157+((b%py+py)%py)*2531+s*7919)&65535];
  return mix(mix(g(xi,yi),g(xi+1,yi),u),mix(g(xi,yi+1),g(xi+1,yi+1),u),v)}
function fb(x,y,fx,fy,o,s){let a=.5,r=0,n=0;for(let i=0;i<o;i++){r+=a*vn(x*fx,y*fy,fx,fy,s+i);n+=a;a*=.5;fx*=2;fy*=2}return r/n}
const lerp3=(a,b,t)=>[mix(a[0],b[0],t),mix(a[1],b[1],t),mix(a[2],b[2],t)];
/* f(u,v) returns [r,g,b, height 0..1, roughness 0..1, metalness 0..1]; k is how deep the relief looks */
function bake(n,f,k=2){const mk=()=>{const c=document.createElement('canvas');c.width=c.height=n;return c},C=[mk(),mk(),mk()],X=C.map(c=>c.getContext('2d')),D=X.map(x=>x.createImageData(n,n)),H=new Float32Array(n*n);
  for(let y=0,i=0;y<n;y++)for(let x=0;x<n;x++,i++){const q=f(x/n,y/n),j=i*4;H[i]=q[3];for(let c=0;c<3;c++)D[0].data[j+c]=q[c];D[1].data[j+1]=q[4]*255;D[1].data[j+2]=(q[5]??1)*255;D[0].data[j+3]=D[1].data[j+3]=D[2].data[j+3]=255}
  for(let y=0,i=0;y<n;y++)for(let x=0;x<n;x++,i++){const dx=(H[y*n+(x+n-1)%n]-H[y*n+(x+1)%n])*k*n/256,dy=(H[((y+1)%n)*n+x]-H[((y+n-1)%n)*n+x])*k*n/256,l=1/Math.hypot(dx,dy,1),j=i*4;D[2].data[j]=(dx*l*.5+.5)*255;D[2].data[j+1]=(dy*l*.5+.5)*255;D[2].data[j+2]=(l*.5+.5)*255}
  X.forEach((x,i)=>x.putImageData(D[i],0,0));
  const t=(c,s)=>{const x=new T3.CanvasTexture(c);x.wrapS=x.wrapT=T3.RepeatWrapping;x.anisotropy=8;if(s)x.colorSpace=T3.SRGBColorSpace;return x};return{map:t(C[0],1),aux:t(C[1]),nrm:t(C[2]),url:C[0].toDataURL('image/jpeg',.85)}}
/* soft cells: distance to the nearest two points, tiled */
function cells(u,v,n,s){let a=9,b=9,id=0;const x=u*n,y=v*n,xi=Math.floor(x),yi=Math.floor(y);for(let i=-1;i<2;i++)for(let j=-1;j<2;j++){const cx=((xi+i)%n+n)%n,cy=((yi+j)%n+n)%n,k=(cx*157+cy*2531+s*7919)&65535,d=Math.hypot(xi+i+.15+.7*lat[k]-x,yi+j+.15+.7*lat[(k+97)&65535]-y);if(d<a){b=a;a=d;id=lat[(k+31)&65535]}else if(d<b)b=d}return[a,b,id]}
const ss=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)};
const timber=(A,B,C,rg,seed)=>(u,v)=>{const w=fb(u,v,2,3,3,seed),fib=fb(u,v,5,190,2,seed+9),k=[[.27,.3],[.74,.7]].reduce((m,[a,b])=>Math.min(m,Math.hypot((u-a)*2.4,(v-b)*7)),9),kn=ss(.36,.12,k),f=((v*11+w*4.6+kn*2.4)%1),late=ss(.35,.97,f)*ss(1,.985,f),pore=fb(u,v,24,230,1,seed+20)<.2?1:0;
  let c=lerp3(A,B,clamp(late*.72+(fib-.5)*.55+(w-.5)*.5,0,1));c=lerp3(c,C,clamp(kn*.8+pore*.38,0,1));return[...c,.6-late*.2+fib*.25-pore*.3-kn*.1,rg+fib*.16+pore*.2,0]};
const RECIPE={
  wood:[512,timber([222,190,142],[156,112,68],[70,44,26],.4,1),2.2],
  walnut:[512,timber([122,80,56],[54,31,23],[20,11,9],.28,41),1.8],
  bamboo:[512,(u,v)=>{const s=v*5,i=Math.floor(s),f=s-i,e=ss(0,.09,f)*ss(1,.91,f),nd=Math.abs(((u*2+i*.37)%1)-.5),ring=ss(.03,.012,nd),fib=fb(u,v,4,200,2,3),t=lat[i*97&65535];let c=lerp3([116,132,58],[206,208,128],e*.75+fib*.3);c=lerp3(c,[150,168,78],t*.35);c=lerp3(c,[84,78,38],ring*.7);return[...c,e*.8+ring*.25+fib*.08,.3+fib*.12,0]},4],
  stone:[512,(u,v)=>{const q=u+(fb(u,v,5,5,3,3)-.5)*.08,p=v+(fb(u,v,5,5,3,8)-.5)*.08,[a,b,id]=cells(q,p,4,4),e=ss(.02,.16,b-a),n=fb(u,v,9,9,5,21),g=fb(u,v,70,70,2,31),t=.7+id*.4+(n-.5)*.7+(g-.5)*.24;let c=lerp3([26,30,40],[98,112,138],e);if(g>.72)c=lerp3(c,[190,205,230],.4);return[clamp(c[0]*t,0,255),clamp(c[1]*t,0,255),clamp(c[2]*t,0,255),e*.6+n*.45,.62+g*.25-e*.08,0]},4.5],
  marble:[512,(u,v)=>{const w=fb(u,v,2,2,5,5),z=fb(u,v,4,4,5,15),a=Math.abs(((u+v)*2+w*3.2)%1-.5),b=Math.abs(((u-v+2)*3+z*2.6)%1-.5),v1=ss(.05,.0,a)*ss(.35,.6,z),v2=ss(.022,0,b)*.8,cl=fb(u,v,3,3,5,60);let c=lerp3([11,12,18],[44,46,62],cl*cl*1.2);c=lerp3(c,[236,214,160],v1);c=lerp3(c,[200,206,224],v2*.7);return[...c,.5,.08+v1*.12,v1*.7]},.2],
  rubber:[256,(u,v)=>{const x=(u*7)%1-.5,y=(v*7)%1-.5,d=Math.hypot(x,y),h=ss(.42,.27,d),n=fb(u,v,40,40,2,5);return[...lerp3([20,20,21],[58,57,58],h*.7+n*.3),h+n*.06,.62-h*.3+n*.1,0]},5],
  iron:[512,(u,v)=>{const [a,b,id]=cells(u,v,9,14),h=ss(.0,.5,a),n=fb(u,v,6,6,5,7),sc=ss(.008,0,Math.abs(fb(u,v,5,3,3,60)-.5)),q=62+n*52+id*14-h*8+sc*60;return[q*.94,q,q*1.1,.7-h*.5+n*.12,.3+n*.22+h*.08,1]},3.2],
  steel:[512,(u,v)=>{const g=fb(u,v,2,210,2,7),b=fb(u,v,3,3,4,17),sc=ss(.006,0,Math.abs(fb(u,v,4,2,3,60)-.5)),q=176+g*46+b*18-sc*30;return[q*.95,q*.99,q*1.05,.5+g*.3-sc*.5,.13+g*.17+b*.08,1]},.7],
  copper:[512,(u,v)=>{const n=fb(u,v,3,3,6,5),g=fb(u,v,24,24,3,19),dr=fb(u,v,14,2,3,44),p=ss(.40,.62,n*.7+dr*.38);let c=lerp3([112,66,58],[54,158,142],p);c=lerp3(c,[150,224,200],ss(.6,.85,g)*p*.6);c=lerp3(c,[34,40,44],ss(.4,.25,g)*.45);return[...c,.4+p*.4+g*.25,.28+p*.45+g*.12,1-p*.8]},3],
  titan:[512,(u,v)=>{const w=fb(u,v,2,2,4,9),g=fb(u,v,2,160,2,7),h=((u+v)+w*2.2)%1*6.283,q=.84+g*.24;return[(158+34*Math.sin(h))*q,(156+22*Math.sin(h+2.3))*q,(176+26*Math.sin(h+4.4))*q,.5+g*.25,.13+g*.14,1]},.6],
  carbon:[256,(u,v)=>{const N=16,x=u*N,y=v*N,xi=Math.floor(x),yi=Math.floor(y),k=((xi+yi)%4+4)%4<2,f=k?x-xi:y-yi,th=k?(y*5)%1:(x*5)%1,h=Math.sin(f*Math.PI),q=(k?50:26)+h*24+(th>.5?6:0);return[q*.95,q,q*1.12,.4+h*.3,.3,.35]},1.2],
  glass:[256,(u,v)=>{const [a,,id]=cells(u,v,8,6),q=id>.5?ss(.16,.1,a)-ss(.09,.04,a)*.8:0;return[mix(96,250,q),mix(206,255,q),mix(230,255,q),.5+q*.3,.03,0]},1],
  crystal:[512,(u,v)=>{const [a,b,id]=cells(u,v,5,33),e=ss(.0,.06,b-a),n=fb(u,v,4,4,4,8),t=.55+id*.75;let c=lerp3([222,208,232],[(112+n*56)*t,(78+n*46)*t,(168+n*40)*t],e);return[...c.map(z=>Math.min(255,z)),id*.7+a*.9,.05+id*.1,0]},3.4],
  gold:[256,(u,v)=>{const x=Math.abs((u*6+v*6)%1-.5),y=Math.abs((u*6-v*6+6)%1-.5),h=ss(0,.36,Math.min(.5-x,.5-y)),b=fb(u,v,4,4,4,31);return[255,mix(168,214,h)+b*10,mix(38,96,h),h,.12+b*.16,1]},2.4],
  slab:[512,(u,v)=>{const [a,b]=cells(u,v,3,12),e=ss(.0,.03,b-a),n=fb(u,v,5,5,5,5),g=fb(u,v,90,90,2,2),q=.75+n*.5+(g-.5)*.2;return[...lerp3([18,21,30],[64,71,92],e).map(z=>z*q),e*.8+n*.15,.3+n*.3+(1-e)*.3,.15]},2],
  ahorn:[512,timber([240,218,180],[200,166,120],[126,92,62],.34,51),1.8],
  ebenholz:[512,timber([66,56,54],[26,21,22],[8,6,7],.2,61),1.5],
  beton:[512,(u,v)=>{const n=fb(u,v,4,4,6,5),g=fb(u,v,80,80,2,9),h=vn(u*34,v*34,34,34,17)>.9?.6:1,q=(118+n*70+g*26)*h;return[q*1.01,q,q*.98,(n*.4+g*.35+.25)*h,.84,0]},2.4],
  ziegel:[512,(u,v)=>{const R=6,y=v*R,ro=Math.floor(y),x=u*3+(ro%2)*.5,ci=((Math.floor(x)%3)+3)%3,fx=x-Math.floor(x),fy=y-ro,m=Math.min(ss(0,.045,fx)*ss(1,.955,fx),ss(0,.11,fy)*ss(1,.89,fy)),t=.78+lat[(ro*31+ci*97)&65535]*.45,n=fb(u,v,24,24,3,8);const c=lerp3([148,144,142],[142*t,76*t,68*t],m);return[...c.map(z=>z*(.75+n*.5)),m*.7+n*.3,.88,0]},5],
  sandstein:[512,(u,v)=>{const w=fb(u,v,2,3,4,4),l=.5+.5*Math.sin((v*9+w*2.4)*6.283),g=fb(u,v,90,90,2,7),q=.86+g*.28;return[...lerp3([232,210,166],[184,152,110],l*.7+w*.3).map(z=>Math.min(255,z*q)),.4+l*.25+g*.3,.88,0]},2.6],
  jade:[512,(u,v)=>{const a=fb(u,v,2,3,5,3),b=fb(u,v,5,5,4,9),k=Math.abs(((u+v)*1+a*2.6)%1-.5)*2;let c=lerp3([18,96,66],[92,186,132],k*.6+b*.4);c=lerp3(c,[214,240,220],ss(.72,.95,b)*.6);return[...c,.5,.1+b*.06,0]},.3],
  obsidian:[512,(u,v)=>{const [a,b,id]=cells(u,v,4,51),w=Math.sin(a*26)*.5+.5,sh=fb(u,v,2,4,4,6);let c=lerp3([10,8,16],[44,30,66],id*.6+sh*.5);c=lerp3(c,[120,90,170],ss(.86,1,w)*.22);return[...c,a*.8+w*.05,.05+id*.05,0]},2.6],
  rubin:[512,(u,v)=>{const [a,b,id]=cells(u,v,5,83),e=ss(.0,.06,b-a),t=.5+id*.8;let c=lerp3([255,190,205],[168*t+16,18*t,40*t],e);return[...c.map(z=>Math.min(255,z)),id*.7+a*.9,.05+id*.1,0]},3.4],
  eis:[512,(u,v)=>{const n=fb(u,v,3,3,5,5),k=1-Math.abs(fb(u,v,4,4,5,17)*2-1),cr=ss(.965,1,k),c=lerp3([120,188,224],[206,236,250],n*.8+.1);return[...lerp3(c,[255,255,255],cr*.9),.5+n*.3-cr*.3,.08+n*.12,0]},1.4],
  alu:[512,(u,v)=>{const g=fb(u,v,160,3,2,7),b=fb(u,v,4,4,3,17),q=196+g*36+b*14;return[q*.985,q,q*1.02,.5+g*.3,.3+g*.16,1]},.7],
  bronze:[512,(u,v)=>{const n=fb(u,v,3,3,5,5),g=fb(u,v,30,30,3,19),[a]=cells(u,v,8,44);let c=lerp3([92,70,42],[186,148,92],n*.75+a*.4);c=lerp3(c,[70,104,86],ss(.6,.85,g)*.35);return[...c,.6-a*.4+g*.2,.24+n*.2+g*.1,1]},2.2],
  blei:[512,(u,v)=>{const n=fb(u,v,3,3,5,25),g=fb(u,v,40,40,2,9),d=Math.abs(fb(u,v,5,5,3,61)-.5)<.012?1:0,q=70+n*46+g*12-d*18;return[q*.95,q,q*1.13,.5+n*.4-d*.3,.52+n*.2,.85]},1.8],
  silber:[512,(u,v)=>{const [a,b]=cells(u,v,11,24),h=ss(.55,0,a),n=fb(u,v,4,4,4,7),q=206+h*34+n*16;return[q*.99,q,q*1.02,h*.8,.12+n*.14,1]},2.2],
  platin:[512,(u,v)=>{const x=Math.abs((u*8)%1-.5),y=Math.abs((v*8)%1-.5),l=ss(.5,.465,Math.max(x,y)),n=fb(u,v,3,3,4,7),q=214+n*30;return[q,q*.985,q*.965,l*.8,.07+n*.12+(1-l)*.25,1]},1.6],
  kork:[512,(u,v)=>{const [a,b,id]=cells(u,v,16,71),n=fb(u,v,9,9,4,3),h=vn(u*22,v*22,22,22,19)>.88?.45:1,q=(.72+id*.34+n*.2)*h;return[204*q,164*q,118*q,(ss(0,.12,b-a)*.5+n*.4)*h,.92,0]},4],
  mahagoni:[512,timber([150,84,66],[84,40,34],[36,17,15],.24,91),1.6],
  eisenholz:[512,timber([112,92,72],[60,48,38],[26,20,16],.32,101),2],
  granit:[512,(u,v)=>{const [a,,id]=cells(u,v,34,37),g=fb(u,v,60,60,3,9),n=fb(u,v,4,4,4,5),c=id<.24?[52,50,52]:id<.55?[176,166,162]:id<.8?[206,200,196]:[152,120,112],q=.8+g*.3+n*.14;return[...c.map(z=>Math.min(255,z*q)),.5+g*.3,.3+g*.2,0]},1.1],
  basalt:[512,(u,v)=>{const n=fb(u,v,5,5,6,15),g=fb(u,v,70,70,2,3),h=vn(u*46,v*46,46,46,23)>.86?.35:1,q=(44+n*46+g*16)*(h<1?.6:1);return[q,q*1.02,q*1.05,(n*.5+g*.2+.3)*h,.8,0]},4],
  schiefer:[512,(u,v)=>{const w=fb(u,v,3,4,4,6),l=(v*13+w*3.2)%1,e=ss(0,.1,l)*ss(1,.9,l),n=fb(u,v,5,18,4,28),q=58+n*48+e*12;return[q*.95,q*1.02,q*1.1,e*.6+n*.5,.62+n*.2,0]},5],
  keramik:[512,(u,v)=>{const n=fb(u,v,3,3,4,5),k=1-Math.abs(fb(u,v,7,7,4,47)*2-1),cr=ss(.985,1,k),c=lerp3([226,221,210],[240,237,230],n);return[...lerp3(c,[150,140,126],cr*.7),.5-cr*.3,.1+n*.06,0]},.8],
  smaragd:[512,(u,v)=>{const [a,b,id]=cells(u,v,5,133),e=ss(.0,.05,b-a),n=fb(u,v,4,4,4,8),t=.5+id*.7;return[...lerp3([190,224,208],[(20+n*26)*t,(112+n*44)*t,(78+n*34)*t],e),id*.7+a*.9,.05+id*.08,0]},3.2],
  lapis:[512,(u,v)=>{const n=fb(u,v,4,4,6,5),w=fb(u,v,3,3,4,25),g=vn(u*70,v*70,70,70,31)*fb(u,v,6,6,2,7)>.62?1:0;let c=lerp3([24,42,92],[62,94,156],n);c=lerp3(c,[196,200,206],ss(.62,.76,w)*.5);if(g)c=[206,176,104];return[...c,.5+n*.1,.24+n*.12,g*.9]},.5],
  messing:[512,(u,v)=>{const g=fb(u,v,2,190,2,7),b=fb(u,v,4,4,4,17),d=fb(u,v,6,6,4,57);let c=lerp3([176,142,74],[222,190,116],g*.6+b*.4);c=lerp3(c,[104,82,48],ss(.58,.8,d)*.5);return[...c,.5+g*.25,.18+g*.14+ss(.5,.8,d)*.25,1]},.8],
  chrom:[256,(u,v)=>{const n=fb(u,v,4,4,4,5);return[206+n*14,210+n*14,214+n*14,.5,.03+n*.07,1]},.1],
  wolfram:[512,(u,v)=>{const g=fb(u,v,150,4,2,7),n=fb(u,v,4,4,5,17),q=92+g*26+n*28;return[q*.99,q,q*1.03,.5+g*.35,.34+g*.16+n*.1,1]},1],
  turf:[256,(u,v)=>{const n=fb(u,v,40,40,3,5),b=fb(u,v,5,5,3,9),q=130+n*130+b*50-70;return[q,q,q,n,.95,0]},5],
  veins:[256,(u,v)=>{const q=u+(fb(u,v,6,6,3,3)-.5)*.16,p=v+(fb(u,v,6,6,3,8)-.5)*.16,[a,b]=cells(q,p,4,24),e=ss(.075,.0,b-a)*ss(.25,.6,fb(u,v,3,3,3,40)+.15);return[e*255,e*255,e*255,.5,1,0]},1],
  rock:[512,(u,v)=>{const w=fb(u,v,3,3,4,8),n=fb(u,v,10,14,6,28),r1=1-Math.abs(fb(u,v,6,9,5,60)*2-1),l=(v*9+w*3)%1,b=ss(0,.2,l)*ss(1,.75,l),g=fb(u,v,120,120,1,3),h=n*.55+r1*.35+b*.2,q=70+h*150+(g-.5)*34;return[q*1.02,q,q*.97,h,.86-r1*.1,0]},6]};
const TEX={},MAT={};
/* A material is baked the first time something needs it, so the game starts quickly */
const LOOK={wood:{envMapIntensity:.7},walnut:{phys:1,clearcoat:.8,clearcoatRoughness:.14},bamboo:{phys:1,clearcoat:.5,clearcoatRoughness:.2},stone:{},marble:{phys:1,clearcoat:1,clearcoatRoughness:.04},rubber:{},iron:{},steel:{envMapIntensity:1.2},copper:{},
  titan:{phys:1,clearcoat:.6,clearcoatRoughness:.05,iridescence:.35,iridescenceIOR:1.5,envMapIntensity:1.3},carbon:{phys:1,clearcoat:1,clearcoatRoughness:.03},
  glass:{phys:1,clearcoat:1,transparent:true,opacity:.6,envMapIntensity:2,side:2,depthWrite:false,emissive:'#0b6c86',emissiveIntensity:.3},
  crystal:{phys:1,clearcoat:1,clearcoatRoughness:.02,transparent:true,opacity:.9,emissive:'#5b3a8c',emissiveIntensity:.22,envMapIntensity:1.6},gold:{envMapIntensity:1.35,emissive:'#8a5a00',emissiveIntensity:.22},slab:{phys:1,clearcoat:.55,clearcoatRoughness:.2},turf:{},rock:{},ahorn:{phys:1,clearcoat:.35,clearcoatRoughness:.25},ebenholz:{phys:1,clearcoat:1,clearcoatRoughness:.08},beton:{},ziegel:{},sandstein:{},jade:{phys:1,clearcoat:1,clearcoatRoughness:.05},obsidian:{phys:1,clearcoat:1,clearcoatRoughness:.02,envMapIntensity:1.6},
  rubin:{phys:1,clearcoat:1,clearcoatRoughness:.02,transparent:true,opacity:.92,emissive:'#8c0a22',emissiveIntensity:.25,envMapIntensity:1.6},eis:{phys:1,clearcoat:1,clearcoatRoughness:.06,transparent:true,opacity:.8,envMapIntensity:1.5,emissive:'#0b5a86',emissiveIntensity:.18},alu:{},bronze:{},blei:{envMapIntensity:.8},silber:{envMapIntensity:1.3},platin:{envMapIntensity:1.4},kork:{},mahagoni:{phys:1,clearcoat:.9,clearcoatRoughness:.1},eisenholz:{phys:1,clearcoat:.4,clearcoatRoughness:.25},granit:{phys:1,clearcoat:.7,clearcoatRoughness:.12},basalt:{},schiefer:{},keramik:{phys:1,clearcoat:1,clearcoatRoughness:.05},smaragd:{phys:1,clearcoat:1,clearcoatRoughness:.02,transparent:true,opacity:.94,emissive:'#0b4a34',emissiveIntensity:.25,envMapIntensity:1.6},lapis:{phys:1,clearcoat:.8,clearcoatRoughness:.08},messing:{},chrom:{envMapIntensity:1.35},wolfram:{}};
function tex(k){if(TEX[k])return TEX[k];const t=TEX[k]=bake(...RECIPE[k]);for(const x of[t.map,t.aux,t.nrm])x.repeat.setScalar(k==='rock'||k==='turf'?1:k==='veins'?1.4:k==='slab'?1/190:1/120);return t}
/* Every surface gets large-scale stains and uneven gloss, so no two pieces look like the same tile */
let grime=null;function weather3(m,amt){if(!grime){grime=bake(256,(u,v)=>{const a=fb(u,v,3,3,6,111),b=fb(u,v,8,2,4,131),q=a*170+b*85;return[q,q,q,.5,a]},0).map;grime.colorSpace=T3.NoColorSpace}
  const old=m.onBeforeCompile;m.onBeforeCompile=(s,q)=>{old?.call(m,s,q);s.uniforms.gm={value:grime};s.uniforms.ga={value:amt};s.fragmentShader='uniform sampler2D gm;uniform float ga;float gv;\n'+s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\ngv=texture2D(gm,vMapUv*.31+.17).g;float gf=texture2D(gm,vMapUv*2.7).g;diffuseColor.rgb*=mix(1.,.52+gv*.82,ga)*mix(1.,.86+gf*.27,ga);').replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=clamp(roughnessFactor+(gv-.5)*.34*ga,.03,1.);')};
  const key=m.customProgramCacheKey?.()||'';m.customProgramCacheKey=()=>'grime'+(old?key:'');return m}
function getMat(k){if(MAT[k])return MAT[k];const t=tex(k),{phys,...o}=LOOK[k],K=phys?T3.MeshPhysicalMaterial:T3.MeshStandardMaterial;return MAT[k]=weather3(new K({map:t.map,normalMap:t.nrm,roughnessMap:t.aux,metalnessMap:t.aux,roughness:1,metalness:1,...o}),['glass','eis','crystal','rubin'].includes(k)?.3:k==='platin'||k==='gold'||k==='chrom'?.45:.8)}
function buildMats(){const S=o=>new T3.MeshStandardMaterial(o);
  MAT.ghost=new T3.MeshBasicMaterial({color:'#ffffff',transparent:true,opacity:.3,depthWrite:false});MAT.bad=new T3.MeshBasicMaterial({color:'#ff2d4f',transparent:true,opacity:.5,depthWrite:false});MAT.line=new T3.LineBasicMaterial({color:'#ffffff'});
  MAT.leaf=S({color:'#1f7a5c',roughness:.75});MAT.bulb=S({color:'#ffffff',emissive:'#dfe8ff',emissiveIntensity:0});MAT.goo=S({color:'#7dff5a',roughness:.1,emissive:'#2fae1e',emissiveIntensity:.5});MAT.riv=S({color:'#eef5ff',metalness:1,roughness:.16});MAT.iron2=S({color:'#2a2f3d',metalness:.85,roughness:.35});
  MAT.dome=new T3.MeshPhysicalMaterial({color:'#4fe0ff',transparent:true,opacity:.2,roughness:.05,emissive:'#18a6e8',emissiveIntensity:.35,side:T3.DoubleSide,depthWrite:false});
  MAT.eye=[0,1,2,3].map(i=>new T3.MeshPhysicalMaterial({map:iris(i),roughness:.22,clearcoat:1,clearcoatRoughness:.02,envMapIntensity:1.1,emissive:'#ffffff',emissiveMap:iris(i),emissiveIntensity:.14}));MAT.lid=S({roughness:.45});MAT.rim=S({color:'#0a0b10',roughness:.6})}
/* A painted eyeball: soft veins, a dark ring, fibres in the iris, a deep pupil */
const irisT={};function iris(i,st=save.eye){const key=i+st;if(irisT[key])return irisT[key];const c=document.createElement('canvas');c.width=512;c.height=256;const x=c.getContext('2d'),[A,B,C]=[['#0d4f9e','#38c6ff','#c9f6ff'],['#0f6b3a','#5fe07a','#eaffb0'],['#6b4a10','#e0b13a','#fff3b0'],['#4a1a9a','#b06bff','#f3d6ff']][i],X=128,Y=128;
  let g=x.createRadialGradient(X,Y,40,X,Y,128);g.addColorStop(0,'#ffffff');g.addColorStop(.6,'#f3f3f8');g.addColorStop(1,'#d9c9d2');x.fillStyle=g;x.fillRect(0,0,512,256);
  x.save();x.translate(X,Y);const R=60;x.shadowColor='#000a';x.shadowBlur=8;x.fillStyle=A;x.beginPath();x.arc(0,0,R,0,7);x.fill();x.shadowBlur=0;
  g=x.createRadialGradient(0,8,10,0,0,R);g.addColorStop(0,C);g.addColorStop(.45,B);g.addColorStop(1,A);x.fillStyle=g;x.beginPath();x.arc(0,0,R-3,0,7);x.fill();
  for(let k=0;k<90;k++){const a=k/90*6.283+Math.random()*.05,l=30+Math.random()*25;x.strokeStyle=k%2?C+'88':A+'99';x.lineWidth=1+Math.random();x.beginPath();x.moveTo(Math.cos(a)*28,Math.sin(a)*28);x.lineTo(Math.cos(a)*l,Math.sin(a)*l);x.stroke()}
  x.strokeStyle='#05060c';x.lineWidth=4;x.beginPath();x.arc(0,0,R-1,0,7);x.stroke();
  if(st==='galaxie'){for(let k=0;k<160;k++){const a=Math.random()*6.3,q=Math.random()*56;x.fillStyle=['#ffffff','#ff8ae0','#8ad8ff','#b48aff'][k%4]+(k%3?'aa':'ff');x.beginPath();x.arc(Math.cos(a+q*.05)*q,Math.sin(a+q*.05)*q*.8,Math.random()*2.4,0,7);x.fill()}}
  x.fillStyle='#05060c';x.beginPath();
  if(st==='katze')x.ellipse(0,0,11,48,0,0,7);else if(st==='stern')for(let k=0;k<11;k++){const a=k*Math.PI/5-Math.PI/2,q=k%2?17:40;x.lineTo(Math.cos(a)*q,Math.sin(a)*q)}else if(st==='herz'){x.moveTo(0,36);x.bezierCurveTo(-58,-6,-32,-46,0,-18);x.bezierCurveTo(32,-46,58,-6,0,36);x.fillStyle='#e0124e'}else x.arc(0,0,st==='galaxie'?20:31,0,7);x.fill();
  if(st==='robo'){x.beginPath();x.arc(0,0,58,0,7);x.fill();for(const [q,w,c] of [[46,7,B],[30,5,C],[12,12,'#ffffff']]){x.strokeStyle=c;x.lineWidth=w;x.beginPath();x.arc(0,0,q,0,7);x.stroke()}}
  x.fillStyle='#fff';x.beginPath();x.ellipse(-13,-16,9,11,.4,0,7);x.fill();x.globalAlpha=.75;x.beginPath();x.arc(14,15,4.5,0,7);x.fill();x.restore();
  const t=new T3.CanvasTexture(c);t.colorSpace=T3.SRGBColorSpace;t.anisotropy=8;return irisT[key]=t}
const setEyes=()=>MAT.eye?.forEach((m,i)=>{m.map=m.emissiveMap=iris(i);m.emissiveIntensity=save.eye==='robo'?1.1:save.eye==='galaxie'?.55:.14;m.needsUpdate=true});

/* ===== 8. Geometry ===== */
const GEO={},EDGE={};
function geo(sh,v=0){const k=sh+v;if(GEO[k])return GEO[k];if(!offs[sh])makePiece(sh,'wood',0);
  const S=SHAPES[sh],s=new T3.Shape(S.p.map(([x,y])=>new T3.Vector2(x,-y))),D=S.up?40:46;
  const g=new T3.ExtrudeGeometry(s,{depth:D-8,bevelEnabled:true,bevelThickness:4,bevelSize:4,bevelOffset:-4,bevelSegments:5,curveSegments:4});
  g.translate(offs[sh][0],-offs[sh][1],-(D-8)/2);const u=g.attributes.uv,n=g.attributes.normal,o=[v*37.3+sh.length*11,v*61.7+sh.length*23];
  for(let i=0;i<u.count;i++){let a=u.getX(i),b=u.getY(i);if(S.up&&Math.abs(n.getZ(i))>.6)[a,b]=[b,a];u.setXY(i,a+o[0],b+o[1])}
  if(!v)EDGE[sh]=new T3.EdgesGeometry(g,40);return GEO[k]=g}
let rivG;
function rivets(m,sh){rivG=rivG||new T3.SphereGeometry(2.3,10,8);const P=SHAPES[sh].p.slice(0,sh==='arch'?4:9),z=SHAPES[sh].up?20:23,n=new T3.InstancedMesh(rivG,MAT.riv,P.length),d=new T3.Object3D();const c=P.reduce((a,q)=>[a[0]+q[0]/P.length,a[1]+q[1]/P.length],[0,0]);
  P.forEach(([x,y],i)=>{const dx=Math.sign(Math.round(c[0]-x)),dy=Math.sign(Math.round(c[1]-y));d.position.set(x+dx*(sh==='roof'&&dx?15:7)+offs[sh][0],-(y+dy*(sh==='roof'&&!dx?13:6.500)+offs[sh][1]),z);d.scale.set(1,1,.6);d.updateMatrix();n.setMatrixAt(i,d.matrix)});m.add(n)}
function mesh(sh,mat,v=0){geo(sh);const m=new T3.Mesh(geo(sh,v),getMat(mat));m.castShadow=mat!=='glass';m.receiveShadow=true;if(['steel','iron','alu'].includes(mat)&&['beam','pillar','block','long','tall','mega','mini'].includes(sh))rivets(m,sh);return m}
/* ----- Floating islands: each skin is rock, ground cover, growth and something pouring off the edge ----- */
const SG={};                                                   // shared geometry, built once
const SM={};                                                   // shared materials per skin
const vary=(g,f)=>{const p=g.attributes.position,v=new T3.Vector3();for(let k=0;k<p.count;k++){v.fromBufferAttribute(p,k);f(v,k);p.setXYZ(k,v.x,v.y,v.z)}g.computeVertexNormals();return g};
const n3=(x,y,z)=>.5+.5*Math.sin(x*3.1+Math.sin(y*2.7+z)*1.6)*Math.cos(y*3.7+Math.sin(z*2.3+x)*1.4)*Math.sin(z*2.9+x*1.3);
function shapes3(){if(SG.rock)return;
  /* rock: wide shoulders, ledges, then a rounded point; darker in the cracks and toward the tip */
  const mk=seed=>{const g=new T3.CylinderGeometry(1,1,1,128,64,true),u=g.attributes.uv,c=new Float32Array(g.attributes.position.count*3);
    vary(g,(v,k)=>{const a=u.getX(k),t=clamp(.5-v.y,0,1),n=fb(a,t,8,5,6,seed),r=1-Math.abs(fb(a,t,5,4,4,seed+30)*2-1),lg=Math.sin(t*22+n*7)*.5+.5,R=(150*Math.pow(1-t,.62)+((n-.5)*76+(r-.5)*34+lg*7)*Math.min(1,.2+t*7)*(1-t*.75))*(t>.985?.2:1),g2=Math.atan2(v.z,v.x),q=Math.max(1,R);
      v.set(Math.cos(g2)*q*1.04,-t*172-(n-.5)*26*t,Math.sin(g2)*q*.66);u.setXY(k,a*5,t*2.2);const s=clamp(.25+n*.75+(r-.4)*.5+lg*.12-t*.32,0,1);c[k*3]=s;c[k*3+1]=t;c[k*3+2]=0});g.setAttribute('sh',new T3.BufferAttribute(c,3));return g};
  SG.rock=mk(33);SG.rock2=mk(77);
  /* ground cover: a soft cushion whose edge hangs over the rock */
  const tg=new T3.CylinderGeometry(1,1,1,160,8,false),tu=tg.attributes.uv,tn=tg.attributes.normal.clone();
  SG.turf=vary(tg,(v,k)=>{const g=Math.atan2(v.z,v.x),a=(g/6.28318+1)%1,cap=Math.abs(tn.getY(k))>.9,rad=Math.hypot(v.x,v.z),t=.5-v.y,dr=fb(a,.5,26,2,3,12),R=158+(fb(a,.2,9,2,3,5)-.5)*18;
    if(cap){const up=tn.getY(k)>0;v.set(v.x*R*1.04,up?-9.500:-20,v.z*R*.655);if(!up){v.x*=.7;v.z*=.7}}else{const q=R+Math.sin(t*2.6)*7-t*t*13;v.set(Math.cos(g)*q*1.04,-9.5-t*(7+Math.pow(clamp((dr-.36)*2.4,0,1),1.6)*44),Math.sin(g)*q*.655)}tu.setXY(k,v.x/60+(cap?0:g*.2),v.z/60+v.y/34)});
  SG.blade=new T3.ConeGeometry(1.5,13,5);SG.blade.translate(0,6,0);
  SG.stone=vary(new T3.IcosahedronGeometry(1,4),v=>{const f=.72+.5*n3(v.x*1.3,v.y*1.3,v.z*1.3);v.multiplyScalar(f);v.y*=.8});
  SG.puff=vary(new T3.SphereGeometry(1,26,18),v=>{v.multiplyScalar(.8+.28*n3(v.x*3,v.y*3,v.z*3))});
  SG.cone=vary(new T3.ConeGeometry(1,1,26,8),v=>{const f=1+.22*Math.sin(Math.atan2(v.z,v.x)*9+v.y*7);v.x*=f;v.z*=f;v.y+=.05*Math.sin(Math.atan2(v.z,v.x)*9)});
  SG.trunk=vary(new T3.CylinderGeometry(.7,1.25,1,12,10),v=>{v.x+=Math.sin(v.y*4)*.7});SG.gem=new T3.CylinderGeometry(.55,1,1,6,1);SG.tip=new T3.ConeGeometry(.55,.5,6);SG.spike=vary(new T3.ConeGeometry(1,1,7,5),v=>{v.x+=Math.sin(v.y*5)*.12;v.z+=Math.cos(v.y*6)*.1});
  SG.column=new T3.CylinderGeometry(6.4,7.2,62,24);SG.col2=new T3.CylinderGeometry(9.5,9.5,5,24);
  const f=new T3.PlaneGeometry(1,1,8,24),fc=new Float32Array(f.attributes.position.count*4);vary(f,(v,k)=>{const t=.5-v.y,x=v.x;fc.set([1,1,1,Math.min(1,t*14)*Math.pow(1-t,1.1)*(1-Math.pow(Math.abs(x)*2,4))],k*4);v.set(x*(24+t*14),-t*170,Math.sin(Math.min(1,t*3.2)*1.57)*13+x*x*-12)});f.setAttribute('color',new T3.BufferAttribute(fc,4));SG.fall=f}
let fallTex=null;
function skinMats(k){if(SM[k])return SM[k];const S=SKINS[k],t=tex('rock'),m={};
  /* rock shading mixes the two skin colours by height and crevice, on top of the detailed grey texture */
  m.rock=new T3.MeshStandardMaterial({map:t.map,normalMap:t.nrm,roughnessMap:t.aux,roughness:S.wet?.35:1,metalness:0,normalScale:new T3.Vector2(1.5,1.5)});
  if(S.vein){m.rock.emissive=col(S.vein);m.rock.emissiveMap=tex('veins').map;m.rock.emissiveIntensity=k==='gold'?.7:2}
  m.rock.onBeforeCompile=s=>{s.uniforms.cA={value:col(S.a)};s.uniforms.cB={value:col(S.b)};s.uniforms.cT={value:col(S.turf)};
    s.vertexShader='attribute vec3 sh;varying vec3 vSh;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvSh=sh;');
    s.fragmentShader='varying vec3 vSh;uniform vec3 cA,cB,cT;\n'+s.fragmentShader.replace('#include <map_fragment>','vec3 tx=texture2D(map,vMapUv).rgb;float lum=tx.g*1.7;vec3 rk=mix(cA,cB,smoothstep(.15,.9,vSh.x))*(.35+lum*1.15);rk=mix(rk,cT*(.4+lum),smoothstep(.30,.04,vSh.y+(.5-tx.g)*.25)*.75);diffuseColor.rgb=rk;')};
  m.rock.customProgramCacheKey=()=>'isle'+(S.vein?1:0);
  const g=tex('turf');m.turf=new T3.MeshStandardMaterial({color:col(S.turf).multiplyScalar(1.7),map:g.map,normalMap:g.nrm,normalScale:new T3.Vector2(1.6,1.6),roughness:S.wet?.5:.95,metalness:0});m.blade=new T3.MeshStandardMaterial({color:'#ffffff',roughness:.8,side:T3.DoubleSide});
  m.bark=new T3.MeshStandardMaterial({color:'#4a3428',roughness:.95,normalMap:t.nrm});m.leaf=new T3.MeshStandardMaterial({color:S.leaf||(k==='sakura'?'#d99fb0':'#2c4a30'),roughness:.85,normalMap:g.nrm,normalScale:new T3.Vector2(2,2)});
  m.spec=S.tree==='gem'?new T3.MeshPhysicalMaterial({color:S.col,emissive:S.vein,emissiveIntensity:1.4,roughness:.06,clearcoat:1,flatShading:true}):S.tree==='column'?getMat(S.mat||'gold'):new T3.MeshPhysicalMaterial({color:S.col||'#888',roughness:S.wet?.06:.8,clearcoat:S.wet?1:0,transparent:!!S.wet,opacity:S.wet?.82:1,flatShading:true});
  if(S.fall){if(!fallTex){const c=document.createElement('canvas');c.width=128;c.height=256;const x=c.getContext('2d'),I=x.createImageData(128,256);for(let i=0,j=0;j<256;j++)for(let q=0;q<128;q++,i+=4){const f=fb(q/128,j/256,18,4,4,7);I.data[i]=I.data[i+1]=I.data[i+2]=255;I.data[i+3]=255*ss(.3,.75,f)}x.putImageData(I,0,0);fallTex=new T3.CanvasTexture(c);fallTex.wrapS=fallTex.wrapT=T3.RepeatWrapping}
    const hot=S.vein&&k!=='gold';m.fall=new T3.MeshBasicMaterial({map:fallTex,color:col(S.fall).multiplyScalar(hot?1.9:.9),transparent:true,vertexColors:true,depthWrite:false,side:T3.DoubleSide})}
  return SM[k]=m}
function islandMesh(k,i=0){shapes3();const S=SKINS[k],m=skinMats(k),g=new T3.Group(),R=seedRnd(k.length*97+i*31+5),add=(geo,mat,x,y,z,a=1,b=a,c=a,ry=0,rz=0,rx=0)=>{const q=new T3.Mesh(geo,mat);q.position.set(x,y,z);q.scale.set(a,b,c);q.rotation.set(rx,ry,rz);q.receiveShadow=true;g.add(q);return q};
  add(SG.rock,m.rock,0,-16,0,1,1,1);add(SG.rock2,m.rock,-66,-62,6,.4,.66,.5,1);add(SG.rock2,m.rock,70,-56,4,.36,.58,.46,3);add(SG.rock,m.rock,14,-92,-6,.42,.72,.5,2);
  add(SG.turf,m.turf,0,0,0).castShadow=true;
  /* blades of grass, frost or ember along the rim */
  const N=300,b=new T3.InstancedMesh(SG.blade,m.blade,N),d=new T3.Object3D(),c1=col(S.blade),c2=col(S.turf);for(let q=0;q<N;q++){const a=R()*6.283,r=.93+R()*.075,h=.6+R()*.9;d.position.set(Math.cos(a)*163*r,-10.500,Math.sin(a)*103*r);d.rotation.set((R()-.5)*.7+Math.sin(a)*.25,R()*3,(R()-.5)*.7-Math.cos(a)*.25);d.scale.set(1,h,1);d.updateMatrix();b.setMatrixAt(q,d.matrix);b.setColorAt(q,c1.clone().lerp(c2,R()*.8))}b.receiveShadow=true;g.add(b);
  const sh=q=>(q.castShadow=true,q);
  for(const s of[-1,1]){const x=s*156,z=-46;
    if(S.tree==='pine')for(const [dx,dz,k2] of [[0,0,1],[-s*15,-24,.72]]){sh(add(SG.trunk,m.bark,x+dx,2*k2,z+dz,3.2*k2,30*k2,3.2*k2));for(let l=0;l<5;l++)sh(add(SG.cone,m.leaf,x+dx,(20+l*13.5)*k2,z+dz,(20-l*3.6)*k2,24*k2,(20-l*3.6)*k2,l))}
    if(S.tree==='cherry'){sh(add(SG.trunk,m.bark,x,14,z,4.5,52,4.5,s));for(const [a,b2,c,r] of [[0,52,0,22],[-15,44,6,16],[14,46,-4,17],[4,62,6,15],[-8,58,-8,14]])sh(add(SG.puff,m.leaf,x+a*.9,b2,z+c,r,r*.78,r,a))}
    if(S.tree==='spike')for(const [a,h,r,t] of [[0,64,9,0],[-11,42,7,.22],[11,46,7,-.2],[3,28,6,-.4],[-18,22,5,.5]])sh(add(SG.spike,m.spec,x+a,-10+h/2,z+(a%3)*4,r,h,r,a,t));
    if(S.tree==='gem')for(const [a,h,r,t] of [[0,52,8,0],[-12,34,6,.35],[12,38,6.500,-.32],[5,22,5,-.6]]){const q=new T3.Group();q.position.set(x+a,-10,z+a*.5);q.rotation.z=t;const e=new T3.Mesh(SG.gem,m.spec),f=new T3.Mesh(SG.tip,m.spec);e.scale.set(r,h,r);e.position.y=h/2;f.scale.set(r,r*2.4,r);f.position.y=h+r*.6;e.castShadow=true;q.add(e,f);g.add(q)}
    if(S.tree==='column'){sh(add(SG.column,m.spec,x,22,z,1,s<0?1:.62,1));add(SG.col2,m.spec,x,-7,z);if(s<0)add(SG.col2,m.spec,x,55,z);sh(add(SG.puff,m.turf,x-s*12,-5,z+16,10,8,10))}
    for(let q=0;q<3;q++)sh(add(SG.stone,m.rock2||(m.rock2=new T3.MeshStandardMaterial({color:S.b,map:tex('rock').map,normalMap:tex('rock').nrm,roughness:.95})),s*(150+R()*14),-10,-30+q*32+R()*10,5+R()*6,5+R()*5,5+R()*6,q))}
  if(m.fall){add(SG.fall,m.fall,102,-14,82,1,1,1,.35);add(SG.fall,m.fall,-116,-14,74,.7,.8,1,-.4)}
  const bob=[];for(const [x,y,z,r] of [[-182,-74,10,13],[-160,-118,30,8],[178,-92,-6,15],[188,-50,24,7]])bob.push(add(SG.stone,m.rock2,x,y,z,r,r,r,x));
  g.live=t=>{bob.forEach((q,n)=>{q.position.y=[-74,-118,-92,-50][n]+(calm?0:Math.sin(t*.8+n*2)*4);q.rotation.y=t*.12+n})};return g}
const seedRnd=s=>()=>(s=(s*16807)%2147483647)/2147483647;
function newView(i,skin='wald'){if(!scene)return{};const c0=PCOL[i%6],g=new T3.Group(),p=new T3.Group();
  const slab=new T3.Mesh(new T3.BoxGeometry(300,10,112),getMat('slab')),uv=slab.geometry.attributes.uv,ps=slab.geometry.attributes.position,nr=slab.geometry.attributes.normal;
  for(let k=0;k<uv.count;k++)uv.setXY(k,Math.abs(nr.getX(k))>.5?ps.getZ(k):ps.getX(k),Math.abs(nr.getY(k))>.5?ps.getZ(k):ps.getY(k));
  slab.position.y=-5;slab.receiveShadow=slab.castShadow=true;
  const neon=new T3.Mesh(new T3.BoxGeometry(301.6,2.6,113.6),new T3.MeshStandardMaterial({color:c0,emissive:c0,emissiveIntensity:.35,metalness:.6,roughness:.35}));neon.position.y=-5;p.add(slab,neon);
  for(const x of[-140,140]){const q=new T3.Mesh(new T3.CylinderGeometry(1.8,3,54,12),MAT.iron2);q.position.set(x,27,-46);const b=new T3.Mesh(new T3.SphereGeometry(6.5,18,14),MAT.bulb);b.position.set(x,60,-46);const r=new T3.Mesh(new T3.TorusGeometry(8,1.1,8,24),MAT.iron2);r.position.set(x,60,-46);q.castShadow=true;p.add(q,b,r)}
  const c=islandMesh(skin,i);g.add(p,c);g.cliff=c;const dome=new T3.Mesh(new T3.SphereGeometry(1,40,24),MAT.dome);dome.visible=false;g.add(dome);g.dome=dome;scene.add(g);return{g,p,m:new Map(),pool:{},live:c.live}}
const tidy=m=>m.traverse(o=>{if(o.isInstancedMesh)o.dispose()});
function dropView(w){const v=w?.view;if(!v?.g)return;scene.remove(v.g);tidy(v.g);for(const m of v.m.values())tidy(m);for(const o of[...v.p.children,v.g.dome])if(!o.keep)o.geometry.dispose()}
let cowM,ballM,rockM,linkG;
/* Per-island extras (cow, ball, coins, glue) are made once and reused */
function pool(v,k,i,make){const a=v.pool[k]=v.pool[k]||[];if(!a[i]){a[i]=make();v.g.add(a[i])}a[i].on=a[i].visible=true;return a[i]}
function props(){
  const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');x.fillStyle='#fffaf2';x.fillRect(0,0,256,256);x.fillStyle='#7a3d1c';for(const [a,b,r,s] of [[40,110,34,24],[110,90,26,36],[170,130,38,26],[225,100,24,30],[80,170,22,16]]){x.beginPath();x.ellipse(a,b,r,s,a,0,7);x.fill();x.beginPath();x.ellipse(a+r*.6,b+s*.4,r*.6,s*.6,b,0,7);x.fill()}
  const t=new T3.CanvasTexture(c);t.colorSpace=T3.SRGBColorSpace;const hide=new T3.MeshStandardMaterial({map:t,roughness:.85}),white=new T3.MeshStandardMaterial({color:'#efe9df',roughness:.85}),pink=new T3.MeshStandardMaterial({color:'#ff9fb0',roughness:.6}),dark=new T3.MeshStandardMaterial({color:'#1c1512',roughness:.35}),horn=new T3.MeshStandardMaterial({color:'#d9c7a0',roughness:.5}),brown=new T3.MeshStandardMaterial({color:'#7a3d1c',roughness:.85});
  cowM=new T3.Group();const S=new T3.SphereGeometry(1,32,24),add=(m,x,y,z,a,b,d,r=0)=>{const q=new T3.Mesh(S,m);q.position.set(x,y,z);q.scale.set(a,b,d);q.rotation.z=r;q.castShadow=true;cowM.add(q);return q};
  add(hide,-6,6,0,37,17,16);add(hide,-24,7,0,17,17,15);add(hide,14,8,0,17,16,14);add(hide,27,14,0,14,10,8,.7);
  add(brown,39,20,0,11,9,8,-.45);add(white,43,17,0,8,7,6.4,-.5);add(pink,48,13,0,6,5,6);for(const s of[-1,1]){const ey=add(MAT.eye[2],41,25,s*5.4+3,5.2,5.6,4.4);ey.rotation.y=.35;;add(dark,53,14,s*2.4,.9,1,.9);add(brown,31,25,s*10,3,2.4,6,.3);
    const h=new T3.Mesh(new T3.ConeGeometry(1.8,9,12),horn);h.position.set(34,31,s*5);h.rotation.x=s*.5;cowM.add(h);
    for(const lx of[-30,14]){const l=new T3.Mesh(new T3.CapsuleGeometry(4,24,6,12),white);l.position.set(lx,-13,s*8);l.castShadow=true;cowM.add(l);const f=new T3.Mesh(new T3.CylinderGeometry(4.4,5,5,14),dark);f.position.set(lx,-27,s*8);cowM.add(f)}}
  add(pink,-14,-9,0,8,5,6);const tail=new T3.Mesh(new T3.CapsuleGeometry(1.3,24,4,8),white);tail.position.set(-42,2,0);tail.rotation.z=-.2;cowM.add(tail);add(brown,-45,-12,0,2.6,5,2.6);
  ballM=new T3.Mesh(new T3.SphereGeometry(32,40,28),new T3.MeshStandardMaterial({color:'#3b3d40',metalness:.85,roughness:.5,normalMap:tex('iron').nrm}));ballM.castShadow=true;
  linkG=new T3.TorusGeometry(6.4,1.9,10,20);
  const rg=new T3.IcosahedronGeometry(25,5),p=rg.attributes.position;for(let k=0;k<p.count;k++){const a=p.getX(k),b=p.getY(k),d=p.getZ(k),f=.82+.36*fb((a+b*.7)/90+.5,(d+b*.4)/90+.5,6,6,3,11);p.setXYZ(k,a*f,b*f,d*f)}rg.computeVertexNormals();
  rockM=new T3.Mesh(rg,new T3.MeshStandardMaterial({color:'#2b2138',roughness:.8,emissive:'#c01cff',emissiveIntensity:1.5,emissiveMap:tex('marble').map}))}

/* ===== 9. Particles: smoke sprites, solid chips, lightning ===== */
let soft,smoke=[],chipsM,parts=[],bolts=[],flash;const chipCol={wood:'#e8953f',stone:'#8fa3cf',rubber:'#ff4f92',steel:'#a9cbea',gold:'#ffc21a',glass:'#8fefff',leaf:'#6cc832'};
function fxInit(){const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d'),I=x.createImageData(128,128);for(let i=0;i<128;i++)for(let j=0;j<128;j++){const d=Math.hypot(i-64,j-64)/64,n=fb(i/128,j/128,5,5,4,3),k=(i*128+j)*4;I.data[k]=I.data[k+1]=I.data[k+2]=255;I.data[k+3]=255*clamp((1-d)*1.7*n+(.5-d)*.6,0,1)*(d<1?1:0)}x.putImageData(I,0,0);soft=new T3.CanvasTexture(c);
  for(let i=0;i<70;i++){const s=new T3.Sprite(new T3.SpriteMaterial({map:soft,transparent:true,depthWrite:false}));s.visible=false;scene.add(s);smoke.push(s)}
  chipsM=new T3.InstancedMesh(new T3.BoxGeometry(1,1,1),new T3.MeshStandardMaterial({roughness:.6}),180);chipsM.frustumCulled=false;chipsM.castShadow=true;chipsM.setColorAt(0,col('#fff'));scene.add(chipsM);
  flash=new T3.PointLight('#cfe0ff',0,0,0);scene.add(flash);
  for(let i=0;i<7;i++){const s=new T3.Sprite(new T3.SpriteMaterial({map:soft,transparent:true,depthWrite:false,opacity:.5,color:'#dfe8ee'}));s.scale.set(620,230,1);s.mist=[i*190-640,-rnd(230,330),-160-i*30];scene.add(s);mist.push(s)}}
const mist=[];
const P=(w,o)=>{if(!w.quiet&&parts.length<230)parts.push({z:rnd(-20,20),vx:0,vy:0,vz:0,l:1,k:1,g:0,...o,w,a:rnd(0,6),va:rnd(-.2,.2)})};
function puff(w,x,y,n,c,r){for(let i=0;i<n;i++)P(w,{s:1,x:x+rnd(-8,8),y,vx:rnd(-1,1),vy:rnd(-.7,.1),z:rnd(0,34),r:r*rnd(.7,1.4),c,k:.02,o:.55})}
function chips(w,x,y,n,m){for(let i=0;i<n;i++)P(w,{x:x+rnd(-14,14),y:y+rnd(-14,14),vx:rnd(-3.5,3.5),vy:rnd(-5,1),vz:rnd(-2,3),r:rnd(2,m==='glass'?9:6),c:MATS[m]?.lid||chipCol[m]||'#999',k:.011,g:.27,flat:m==='glass'})}
function leaf(w,g){P(w,{x:-Math.sign(g)*rnd(180,260),y:rnd(-w.before-120,20),vx:g*rnd(7,13),vy:rnd(-1,1),z:rnd(-60,90),r:rnd(3,6),c:chipCol.leaf,k:.014,flat:1});if(Math.random()<.3)P(w,{s:1,x:-Math.sign(g)*220,y:rnd(-w.before,20),vx:g*9,r:46,c:'#ffffff',k:.018,o:.2})}
function fire(w,x,y,trail){for(let i=0;i<(trail?2:16);i++)P(w,{s:1,fire:1,x:x+rnd(-8,8),y:y+rnd(-8,8),vx:trail?rnd(-.5,.5):rnd(-5,5),vy:trail?rnd(-1,.4):rnd(-6,2),r:trail?rnd(16,28):rnd(30,64),c:i%2?'#ff5ad0':'#8a2bff',k:trail?.05:.035,o:.9});if(!trail){puff(w,x,y,12,'#3b3531',60);chips(w,x,y,26,'stone');if(!calm){flash.color.set('#d06bff');flash.position.set(x+w.ox,w.oy-y,90);flash.t=1}}}
function zap(w,x,y){if(w.quiet)return;const pts=[];let px=x+rnd(-90,90),n=14,y0=y-900;for(let i=0;i<=n;i++){const t=i/n;pts.push(new T3.Vector3(mix(px,x,t)+(i<n&&i?rnd(-26,26):0)+w.ox,w.oy-mix(y0,y,t),i<n?rnd(-10,10):0))}
  const path=new T3.CurvePath();for(let i=0;i<n;i++)path.add(new T3.LineCurve3(pts[i],pts[i+1]));const g=new T3.Group();for(const [r,o] of [[2.2,1],[7,.25]])g.add(new T3.Mesh(new T3.TubeGeometry(path,n*4,r,6),new T3.MeshBasicMaterial({color:o===1?col('#ffffff').multiplyScalar(6):col('#9fb8ff').multiplyScalar(2),transparent:true,opacity:o,toneMapped:false})));
  g.l=1;scene.add(g);bolts.push(g);if(!calm){flash.color.set('#cfe0ff');flash.position.set(x+w.ox,w.oy-y+60,130);flash.t=1}puff(w,x,y,5,'#6b6560',26);chips(w,x,y,9,'wood');w.shake=1}
function confetti(w){for(let i=0;i<80;i++)P(w,{x:rnd(-150,150),y:-height(w)-rnd(80,260),vx:rnd(-1.5,1.5),vy:rnd(-1,2),z:rnd(-50,80),r:rnd(4,8),c:PCOL[i%6],k:.006,g:.03,flat:1})}
function moveParts(){for(const p of parts){p.x+=p.vx;p.y+=p.vy;p.z+=p.vz;p.vy+=p.g;p.a+=p.va;p.l-=p.k;if(p.s){p.vx*=.97;p.vy*=.97;p.r*=1.012}}parts=parts.filter(p=>p.l>0)}
const D3=typeof THREE!=='undefined'?new THREE.Object3D():null;
function drawParts(){let i=0,j=0;for(const p of parts){if(p.s){const s=smoke[i++];if(!s)continue;s.visible=true;s.position.set(p.x+p.w.ox,p.w.oy-p.y,p.z);s.scale.setScalar(p.r*2);s.material.rotation=p.a;s.material.color.set(p.c);s.material.opacity=p.l*p.o;s.material.blending=p.fire?T3.AdditiveBlending:T3.NormalBlending}
    else if(j<180){D3.position.set(p.x+p.w.ox,p.w.oy-p.y,p.z);D3.rotation.set(p.a,p.a*1.7,p.a*.6);D3.scale.set(p.r,p.flat?.8:p.r*.7,p.r);D3.updateMatrix();chipsM.setMatrixAt(j,D3.matrix);chipsM.setColorAt(j++,col(p.c))}}
  for(;i<smoke.length;i++)smoke[i].visible=false;chipsM.count=j;chipsM.instanceMatrix.needsUpdate=true;chipsM.instanceColor.needsUpdate=true}

/* ===== 10. Scenery: mountains are ray-marched once into a picture, then shown softly out of focus ===== */
const VALLEY=`precision highp float;uniform vec2 res;uniform float eq;
#define NIGHT ((tod>1.5&&tod<2.5)||tod>5.5)
#define DUSK (tod>.5&&tod<1.5)
#define STORM (tod>2.5&&tod<3.5)
#define SNOW (tod>3.5&&tod<4.5)
#define FOG (tod>4.5&&tod<5.5)
#define BLOOD (tod>5.5)
float h1(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.y*37.);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,r=0.;for(int i=0;i<5;i++){r+=a*n2(p);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}return r;}
float ter(vec2 p,int o){float a=.55,r=0.,w=1.;vec2 q=p*.34+vec2(7.3,2.1);for(int i=0;i<9;i++){if(i>=o)break;float n=1.-abs(n2(q)*2.-1.);n*=n;r+=a*n*w;w=clamp(n*1.5,0.,1.);q=mat2(1.6,1.2,-1.2,1.6)*q;a*=.47;}
 float v=smoothstep(.2,5.5,abs(p.x+sin(p.y*.35)*.9));float far=smoothstep(-9.,-20.,p.y);return r*(mix(v,1.,far*.85))*3.1;}
uniform float tod;
vec3 grade(vec3 c){float l=dot(c,vec3(.3,.55,.15));if(STORM)return mix(vec3(l),c,.45)*vec3(.40,.47,.56);if(SNOW)return mix(mix(vec3(l),c,.55)*vec3(.98,1.02,1.08),vec3(.70,.78,.87),.24);if(FOG)return mix(mix(vec3(l),c,.5),vec3(.72,.80,.80),.34);if(BLOOD)return mix(vec3(l),c,.45)*vec3(1.45,.52,.52)+vec3(.035,.0,.006);return mix(vec3(l),c,.9);}
vec3 pick(vec3 a,vec3 b,vec3 c){return DUSK?b:NIGHT?c:a;}
vec3 sunD;
vec3 haze(){return pick(vec3(.62,.74,.82),vec3(.74,.56,.62),vec3(.12,.19,.30));}
vec3 sky(vec3 d){float y=max(d.y,0.);vec3 c=mix(haze(),pick(vec3(.10,.25,.47),vec3(.16,.16,.31),vec3(.010,.018,.055)),pow(y,.6)*1.5);
 if(DUSK)c=mix(c,vec3(.88,.52,.52),smoothstep(.0,.16,y)*smoothstep(.42,.14,y)*.6);
 vec3 o=normalize(vec3(.2,DUSK?.17:.45,-1.));float a=acos(clamp(dot(d,o),-1.,1.));
 float R=NIGHT?.045:.052;c+=pick(vec3(.40,.40,.34),vec3(.42,.24,.22),vec3(.12,.16,.24))*exp(-a*9.);
 vec3 disc=pick(vec3(1.,.97,.86),vec3(1.,.86,.80),vec3(.95,.97,1.));if(NIGHT){vec2 q=(d.xy-o.xy)*22.;disc*=1.-.13*smoothstep(.5,.35,length(q-vec2(.3,.2)))-.12*smoothstep(.32,.2,length(q+vec2(.35,.3)));}
 if(!STORM)c=mix(c,disc,smoothstep(R,R-.003,a));
 if(NIGHT){vec2 g=d.xy/-d.z*46.;vec2 i=floor(g);float h=h1(i+3.);vec2 p=fract(g)-.5-(vec2(h1(i+9.),h1(i+17.))-.5)*.7;c+=vec3(.9,.95,1.)*step(.74,h)*smoothstep(.10*(h-.4)*2.,.0,length(p))*smoothstep(.04,.2,y);}
 if(NIGHT){vec2 z=d.xy/-d.z;float w=fbm(vec2(z.x*2.6,3.)),b=z.y-.16-w*.42;float cur=smoothstep(0.,.05,b)*exp(-max(b,0.)*5.5)*(.55+.45*n2(vec2(z.x*34.,1.)));c+=mix(vec3(.10,.70,.50),vec3(.34,.28,.66),smoothstep(.0,.34,b))*cur*.62;}
 vec2 q=d.xy/-d.z*vec2(1.7,3.1);float f=fbm(q*1.5+vec2(4.,1.)),sh0=STORM?.24:SNOW?.10:0.,k=smoothstep(.55-sh0,.62-sh0*.7,f+.06*n2(q*9.)+.03*n2(q*22.))*smoothstep(.05,.14,d.y);
 float lit=smoothstep(.55,.72,f)*.65+.35*smoothstep(-.05,.06,f-fbm(q*1.5+vec2(4.,1.12)));
 vec3 cl=mix(pick(vec3(.36,.54,.76),vec3(.42,.32,.42),vec3(.06,.08,.15)),pick(vec3(.92,.97,1.),vec3(1.,.80,.76),vec3(.20,.25,.36)),clamp(lit,0.,1.));return mix(c,cl,k*(NIGHT?.45:.95));}
void main(){sunD=normalize(DUSK?vec3(-.8,.3,.4):NIGHT?vec3(-.45,.6,.5):vec3(-.5,.75,.45));
 vec2 uv=(gl_FragCoord.xy*2.-res)/res.y;vec3 ro=vec3(.4,2.25,1.5),rd=normalize(vec3(uv.x,uv.y+.04,-1.75));
 if(eq>.5){vec2 q=(gl_FragCoord.xy/res-.5)*vec2(6.28318,3.14159);rd=vec3(cos(q.x)*cos(q.y),sin(q.y),sin(q.x)*cos(q.y));}
 vec3 c;float t=.3,hit=0.;for(int i=0;i<150;i++){vec3 p=ro+rd*t;float d=p.y-ter(p.xz,4);if(d<.0015*t){hit=1.;break;}t+=max(d*.4,.004*t);if(t>46.)break;}
 if(hit>.5){vec3 p=ro+rd*t;float e=.0035*t;vec3 n=normalize(vec3(ter(p.xz-vec2(e,0),7)-ter(p.xz+vec2(e,0),7),2.*e,ter(p.xz-vec2(0,e),7)-ter(p.xz+vec2(0,e),7)));
  float sh=1.,q=.08;for(int i=0;i<22;i++){vec3 r=p+sunD*q;float d=r.y-ter(r.xz,4);sh=min(sh,9.*d/q);q+=max(.06,d*.6);if(sh<0.||q>7.)break;}sh=smoothstep(0.,1.,clamp(sh,0.,1.));
  float m=fbm(p.xz*3.+fbm(p.xz*14.)*.35);vec3 g=mix(vec3(.13,.21,.085),vec3(.36,.38,.18),smoothstep(.35,.65,m));
  float tr=smoothstep(.52,.56,fbm(p.xz*2.3+9.)+.10*n2(p.xz*38.)-.05);g=mix(g,mix(vec3(.022,.075,.042),vec3(.07,.145,.068),n2(p.xz*24.)),tr);
  vec3 k=mix(vec3(.23,.215,.20),vec3(.50,.475,.445),smoothstep(.3,.7,fbm(vec2(p.x+p.z,p.y*5.)*2.)));vec3 a=mix(k,g,smoothstep(.60,.72,n.y)*smoothstep(1.75,1.4,p.y+m*.3));
  a*=.72+.56*fbm(p.xz*21.);a=mix(a,vec3(.93,.96,1.),max(smoothstep(1.62,1.74,p.y+m*.55)*smoothstep(.36,.5,n.y),SNOW?smoothstep(.42,.72,n.y+m*.2)*.96:0.));
  float df=smoothstep(-.05,.75,dot(n,sunD))*sh;vec3 li=pick(vec3(1.,.96,.84),vec3(1.,.68,.62),vec3(.32,.42,.62)),am=pick(vec3(.42,.56,.78),vec3(.40,.36,.48),vec3(.09,.12,.22));
  c=a*(df*li*.86+am*(.7+.3*n.y));
  if(NIGHT){vec2 v=p.xz*7.;vec2 i=floor(v);float w=step(.965,h1(i+5.))*smoothstep(.16,.0,length(fract(v)-.5))*smoothstep(1.2,.7,p.y);c+=vec3(.55,.95,1.)*w*1.4;}
  float fg=1.-exp(-pow(t*(FOG?.10:.043),1.5)-max(0.,(FOG?1.2:.45)-p.y)*t*(FOG?.16:.035));c=mix(c,haze(),clamp(fg,0.,1.));}else c=sky(rd);
 c=grade(c);if(eq>.5){c=pow(max(c,0.),vec3(2.2));float d=max(dot(rd,sunD),0.);if(!STORM)c+=pick(vec3(1.,.95,.86),vec3(1.,.55,.66),vec3(.55,.68,1.))*(pow(d,900.)*60.+pow(d,24.)*(NIGHT?.5:.9));else c+=vec3(.5,.6,.72)*pow(max(rd.y,0.),2.)*.7;
  /* reflections: calm the ground colour and add a large soft light in front, like a photo studio */
  float l=dot(c,vec3(.3,.55,.15));c=mix(vec3(l),c,rd.y<0.?.22:.6);if(rd.y<0.)c=c*.8+vec3(.10,.105,.12);c+=vec3(1.,.98,.95)*(smoothstep(.55,.95,dot(rd,normalize(vec3(.25,.45,1.))))*(NIGHT?.55:.8)+smoothstep(.8,.97,dot(rd,normalize(vec3(-.7,-.1,.7))))*.35);}
 gl_FragColor=vec4(c,1.);}`;
let bgRT=null,tod=0,hemi,rim,fill;
/* Light for each time of day: sun colour and strength, sky fill, ground fill, rim, lantern strength */
const LIGHT=[['#fff1da',3.5,'#b7cde0','#5a5a4c',.7,'#dfe9f2',1.2,0,.42],['#ffc3ab',3.1,'#9d9cc4','#50444e',.75,'#e8b9b4',1.7,.7,.5],['#bccbe6',2.6,'#7888ad','#2a2e3c',.95,'#9cc3c8',1.7,1.3,.8],['#cad4dc',1.6,'#8d9ba8','#383d41',1.25,'#c4d2dc',1.4,.9,.58],['#fff6ee',2.7,'#d3dfe8','#8e979f',1.05,'#e9f1f6',1.6,.2,.52],['#fff1da',2.2,'#cfd9d6','#747d78',1.2,'#e6efeb',1.3,.4,.56],['#f0a59c',2.4,'#8f4a50','#341a1e',1,'#d8686c',1.9,1.1,.85]];
const envs=[];
function setTime(k){tod=k;const [a,b,c,d,e,f,g,l,z]=LIGHT[k];sun.color.set(a);sun.intensity=b;hemi.color.set(c);hemi.groundColor.set(d);hemi.intensity=e;rim.color.set(f);rim.intensity=g;fill.intensity=z;MAT.bulb.emissiveIntensity=.25+l;
  scene.environment=env3=envs[k]=envs[k]||envMap(k);for(const s of mist)s.material.color.set(['#c3d0d8','#a88a94','#38465c','#5d6870','#e6edf2','#dfe6e4','#4d2228'][k]);valley();setWeather(k)}
function valley(){if(!Wd)return;const k=Math.min(1,1000/Math.max(Wd,Hd)),w=Math.round(Wd*k*1.06),h=Math.round(Hd*k*1.06);bgRT?.dispose();bgRT=new T3.WebGLRenderTarget(w,h,{depthBuffer:false});
  const m=new T3.ShaderMaterial({uniforms:{res:{value:new T3.Vector2(w,h)},tod:{value:tod},eq:{value:0}},vertexShader:'void main(){gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:VALLEY,depthTest:false,toneMapped:false}),s=new T3.Scene();s.add(new T3.Mesh(new T3.PlaneGeometry(2,2),m));
  R3.setRenderTarget(bgRT);R3.render(s,bgCam);R3.setRenderTarget(null);m.dispose();bgMat.uniforms.t.value=bgRT.texture;bgMat.uniforms.px.value.set(1.3/w,1.3/h)}
/* Reflections come from the real scene: the valley is rendered all around once per scene and used to light every material */
function envMap(k){const rt=new T3.WebGLRenderTarget(512,256,{depthBuffer:false,type:T3.HalfFloatType}),m=new T3.ShaderMaterial({uniforms:{res:{value:new T3.Vector2(512,256)},tod:{value:k},eq:{value:1}},vertexShader:'void main(){gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:VALLEY,depthTest:false,toneMapped:false}),s=new T3.Scene();s.add(new T3.Mesh(new T3.PlaneGeometry(2,2),m));
  R3.setRenderTarget(rt);R3.render(s,bgCam);R3.setRenderTarget(null);m.dispose();rt.texture.mapping=T3.EquirectangularReflectionMapping;const p=new T3.PMREMGenerator(R3),r=p.fromEquirectangular(rt.texture).texture;p.dispose();rt.dispose();return r}
/* Weather: rain, snow, petals, fireflies and drifting pollen, moved entirely on the graphics chip */
let rainM,dotM,bolt=0;
const WX=[{n:90,s:3,v:[14,5],w:26,c:'#fff3c9',a:.5},{n:130,s:6,v:[-30,26],w:44,c:'#e9b9c2',a:.7},{n:90,s:5,v:[8,-6],w:60,c:'#d8dc8c',a:.9,tw:1},{n:50,s:3,v:[-60,60],w:20,c:'#c9dcea',a:.3},{n:420,s:6.5,v:[-26,70],w:36,c:'#ffffff',a:.95},{n:120,s:9,v:[16,3],w:70,c:'#f4fff8',a:.35},{n:130,s:5,v:[10,-14],w:50,c:'#ff4a5e',a:1,tw:1}];
function weatherInit(){const box=`uniform vec3 c,b;uniform float t;vec3 place(vec3 s,vec2 v,float w){vec3 p;p.x=(fract(s.x+v.x*t*(.6+s.z*.8)/b.x+sin(t*.7+s.y*40.)*w/b.x)-.5)*b.x;p.y=(fract(s.y-v.y*t*(.6+s.z*.8)/b.y+cos(t*.5+s.x*30.)*w*.4/b.y)-.5)*b.y;p.z=(s.z-.35)*b.z;return p+c;}`,U=()=>({c:{value:new T3.Vector3()},b:{value:new T3.Vector3(900,900,520)},t:{value:0},v:{value:new T3.Vector2()},w:{value:0},s:{value:1},col:{value:col('#fff')},a:{value:1},tw:{value:0}});
  const sd=(n,k)=>{const f=new Float32Array(n*3);for(let i=0;i<n;i++)if(k===2&&i%2){f[i*3]=f[i*3-3];f[i*3+1]=f[i*3-2];f[i*3+2]=f[i*3-1]}else for(let j=0;j<3;j++)f[i*3+j]=Math.random();return new T3.BufferAttribute(f,3)};
  let g=new T3.BufferGeometry();g.setAttribute('position',sd(420));
  dotM=new T3.Points(g,new T3.ShaderMaterial({uniforms:U(),transparent:true,depthWrite:false,vertexShader:box+'uniform vec2 v;uniform float w,s,tw;varying float o;void main(){vec3 p=place(position,v,w);o=(tw>.5?pow(.5+.5*sin(t*1.8+position.x*60.),3.):1.)*(.45+.55*position.z);gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);gl_PointSize=s*(.6+position.z);}',fragmentShader:'uniform vec3 col;uniform float a;varying float o;void main(){float d=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(col,smoothstep(1.,.25,d)*a*o);}'}));dotM.frustumCulled=false;
  g=new T3.BufferGeometry();g.setAttribute('position',sd(1100,2));const e=new Float32Array(1100);for(let i=1;i<1100;i+=2)e[i]=1;g.setAttribute('e',new T3.BufferAttribute(e,1));
  rainM=new T3.LineSegments(g,new T3.ShaderMaterial({uniforms:U(),transparent:true,depthWrite:false,vertexShader:box+'attribute float e;varying float o;void main(){vec3 p=place(position,vec2(-150.,1150.),0.);p+=vec3(4.,-34.,0.)*e*(.6+position.z);o=e;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}',fragmentShader:'varying float o;void main(){gl_FragColor=vec4(.78,.88,1.,o*.42);}'}));rainM.frustumCulled=false;rainM.visible=false;scene.add(dotM,rainM)}
function setWeather(k){if(!dotM)return;const p=WX[k],u=dotM.material.uniforms;dotM.geometry.setDrawRange(0,LOW?p.n>>1:p.n);u.v.value.set(...p.v);u.w.value=p.w;u.col.value.set(p.c);u.a.value=p.a;u.tw.value=p.tw||0;dotM.k=p.s;rainM.visible=k===3&&!calm;dotM.visible=!calm;dotM.material.blending=p.tw?T3.AdditiveBlending:T3.NormalBlending;
  if(p.tw)u.col.value.multiplyScalar(3)}
function weather(t){const px=R3.getPixelRatio();for(const m of[dotM,rainM]){const u=m.material.uniforms;u.t.value=t%3600;u.b.value.set(Wd/cam.s*1.25,Hd/cam.s*1.2,520);u.c.value.set(cam.x,(cam.by-Hd/2)/cam.s,40)}dotM.material.uniforms.s.value=dotM.k*px*clamp(cam.s*1.5,.7,1.6);
  if(tod===3&&!calm&&Math.random()<.0016){bolt=1;if(ac&&!muted){noise('lowpass',300,50,2.8,.5,.5,1);noise('lowpass',120,40,3.4,.5,.9,1)}}bolt=Math.max(0,bolt-.035);bgMat.uniforms.dim.value=1+bolt*.8;sun.intensity=LIGHT[tod][1]*(1+bolt*1.6);if(fallTex&&!calm)fallTex.offset.y=t*.55%1}
/* Camera finish: bright parts glow softly, then the whole picture is graded like film */
let RS=null,RA,RB,RO,RP,mAO,fxQ,fxS,mBright,mBlur,mEnd;
function postInit(){const v='varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',S=(f,un,o)=>new T3.ShaderMaterial({uniforms:un,vertexShader:v,fragmentShader:'varying vec2 u;'+f,depthTest:false,depthWrite:false,...o});
  mBright=S('uniform sampler2D s;void main(){vec4 c=texture2D(s,u);float l=max(c.r,max(c.g,c.b));gl_FragColor=vec4(min(c.rgb,vec3(9.))*smoothstep(1.05,2.6,l),1.);}',{s:{value:null}},{toneMapped:false});
  mBlur=S('uniform sampler2D s;uniform vec2 d;void main(){vec3 c=texture2D(s,u).rgb*.227;c+=(texture2D(s,u+d*1.38).rgb+texture2D(s,u-d*1.38).rgb)*.316;c+=(texture2D(s,u+d*3.23).rgb+texture2D(s,u-d*3.23).rgb)*.0703;gl_FragColor=vec4(c,1.);}',{s:{value:null},d:{value:new T3.Vector2()}},{toneMapped:false});
  /* soft contact shadows: how much of the space around each point is blocked, measured from the depth picture */
  mAO=S(`uniform sampler2D d;uniform mat4 P,I;vec3 vp(vec2 q){vec4 p=I*vec4(q*2.-1.,texture2D(d,q).x*2.-1.,1.);return p.xyz/p.w;}
   void main(){if(texture2D(d,u).x>.99999){gl_FragColor=vec4(1.);return;}vec3 p=vp(u),n=normalize(cross(dFdx(p),dFdy(p)));float R=34.,a=fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))))*6.283,o=0.;vec2 k=vec2(P[0][0],P[1][1])*.5/-p.z*R;
   for(int i=0;i<12;i++){float q=(float(i)+.5)/12.;a+=2.4;vec3 v=vp(u+vec2(cos(a),sin(a))*q*k)-p;float l=dot(v,v);o+=max(0.,dot(v,n)-.5)/(l+14.)*smoothstep(R*R*2.2,0.,l);}
   gl_FragColor=vec4(vec3(clamp(1.-o*2.1,.12,1.)),1.);}`,{d:{value:null},P:{value:new T3.Matrix4()},I:{value:new T3.Matrix4()}},{toneMapped:false});
  mEnd=S('uniform sampler2D s,g,o;uniform float t;void main(){vec4 c=texture2D(s,u);c.rgb*=mix(1.,texture2D(o,u).r,.9);vec3 b=texture2D(g,u).rgb;float a=clamp(c.a,0.,1.);gl_FragColor=vec4(a>.002?c.rgb/a:vec3(0.),1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\nfloat l=dot(gl_FragColor.rgb,vec3(.3,.59,.11));vec3 f=mix(vec3(l),gl_FragColor.rgb,.9);f+=(fract(sin(dot(gl_FragCoord.xy+t,vec2(12.9898,78.233)))*43758.5453)-.5)*.028;\ngl_FragColor=vec4(f*a+b/(b+1.)*.42,a);}',{o:{value:null},t:{value:0},s:{value:null},g:{value:null}},{transparent:true,blending:T3.CustomBlending,blendSrc:T3.OneFactor,blendDst:T3.OneMinusSrcAlphaFactor,blendEquation:T3.AddEquation});
  fxS=new T3.Scene();fxQ=new T3.Mesh(new T3.PlaneGeometry(2,2),mEnd);fxQ.frustumCulled=false;fxS.add(fxQ)}
function pass(m,to){fxQ.material=m;R3.setRenderTarget(to);R3.render(fxS,bgCam)}
function present(){if(LOW){R3.render(scene,camera);return}
  const pr=R3.getPixelRatio(),w=Math.round(Wd*pr),h=Math.round(Hd*pr);
  if(!RS||RS.width!==w||RS.height!==h){for(const r of[RS,RA,RB,RO,RP])r?.dispose();const H=T3.HalfFloatType;RS=new T3.WebGLRenderTarget(w,h,{type:H,samples:4});RS.depthTexture=new T3.DepthTexture(w,h);RO=new T3.WebGLRenderTarget(w>>1,h>>1,{depthBuffer:false});RP=RO.clone();RA=new T3.WebGLRenderTarget(w>>2,h>>2,{type:H,depthBuffer:false});RB=RA.clone()}
  R3.setRenderTarget(RS);R3.setClearColor(0,0);R3.clear();R3.render(scene,camera);mBright.uniforms.s.value=RS.texture;pass(mBright,RA);
  mAO.uniforms.d.value=RS.depthTexture;mAO.uniforms.P.value.copy(camera.projectionMatrix);mAO.uniforms.I.value.copy(camera.projectionMatrixInverse);pass(mAO,RO);
  mBlur.uniforms.s.value=RO.texture;mBlur.uniforms.d.value.set(.8/RO.width,0);pass(mBlur,RP);mBlur.uniforms.s.value=RP.texture;mBlur.uniforms.d.value.set(0,.8/RO.height);pass(mBlur,RO);mEnd.uniforms.o.value=RO.texture;mEnd.uniforms.t.value=calm?0:prev*.06%97;
  for(const k of[1,2.6]){mBlur.uniforms.s.value=RA.texture;mBlur.uniforms.d.value.set(k/RA.width,0);pass(mBlur,RB);mBlur.uniforms.s.value=RB.texture;mBlur.uniforms.d.value.set(0,k/RA.height);pass(mBlur,RA)}
  mEnd.uniforms.s.value=RS.texture;mEnd.uniforms.g.value=RA.texture;pass(mEnd,null)}

const wait=()=>new Promise(r=>setTimeout(r,0));
async function boot(){
  const bar=$('load').querySelector('i'),go=async v=>{bar.style.width=v+'%';await wait()};
  try{R3=new THREE.WebGLRenderer({canvas:cv,antialias:true,alpha:true,powerPreference:'high-performance'})}catch(e){$('load').querySelector('p').textContent=_('Dein Browser kann keine 3D-Grafik anzeigen. Probiere einen anderen oder aktualisiere ihn.','Your browser cannot show 3D graphics. Try another one or update it.','المتصفح ما قدر يشغّل رسوم 3D. جرّب متصفح ثاني أو حدّث المتصفح.');throw e}
  R3.outputColorSpace=T3.SRGBColorSpace;R3.toneMapping=T3.ACESFilmicToneMapping;R3.toneMappingExposure=.92;R3.shadowMap.enabled=true;R3.shadowMap.type=T3.PCFSoftShadowMap;R3.autoClear=false;
  let k=0;for(const n of['wood','walnut','stone','iron','rubber','marble','slab','turf','rock',...Object.keys(MATS).filter(m=>save.own[m])]){tex(n);await go(Math.min(80,++k*9))}
  scene=new T3.Scene();camera=new T3.PerspectiveCamera();camera.matrixAutoUpdate=true;bgScene=new T3.Scene();bgCam=new T3.OrthographicCamera(-1,1,1,-1,0,1);
  bgMat=new T3.ShaderMaterial({uniforms:{t:{value:null},px:{value:new T3.Vector2()},o:{value:new T3.Vector2()},dim:{value:1}},depthTest:false,depthWrite:false,toneMapped:false,
    vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader:'varying vec2 v;uniform sampler2D t;uniform vec2 px,o;uniform float dim;void main(){vec2 u=v*.945+.0275+o;vec3 c=vec3(0.);for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++)c+=texture2D(t,u+vec2(x,y)*px).rgb;c/=9.;vec2 q=v-.5;gl_FragColor=vec4(c*dim*(1.-dot(q,q)*.16),1.);}'});
  bgScene.add(new T3.Mesh(new T3.PlaneGeometry(2,2),bgMat));
  sun=new T3.DirectionalLight('#fff0d6',3.1);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.bias=-.0006;sun.shadow.normalBias=1.2;sun.shadow.radius=4;hemi=new T3.HemisphereLight();rim=new T3.DirectionalLight();rim.position.set(500,500,-700);scene.add(sun,sun.target,hemi,rim);fill=new T3.DirectionalLight('#ffffff',1);scene.add(fill,fill.target);
  buildMats();eyesInit();props();fxInit();weatherInit();postInit();setTime(2);await go(85);
  resize();await go(100);$('load').hidden=true;$('tools').hidden=false;const hot=window.claude?.hot;hot?.ready?hot.ready(start):start(hot?.data)}

/* Small product shots for the tray and the shop, rendered from the real pieces */
const shots={};let shotS,shotC;
function shot(sh,mat){const k=sh+mat;if(shots[k])return shots[k];
  if(!shotS){shotS=new T3.Scene();shotS.environment=envs[0]=envs[0]||envMap(0);shotS.add(new T3.HemisphereLight('#cfeaff','#ffcf9a',1));const l=new T3.DirectionalLight('#fff0d6',3);l.position.set(-60,90,80);shotS.add(l);shotC=new T3.PerspectiveCamera(20,1,1,2000)}
  const m=mesh(sh,mat);m.castShadow=m.receiveShadow=false;shotS.add(m);const g=geo(sh);g.computeBoundingSphere();const r=Math.max(38,g.boundingSphere.radius)*5.7;shotC.position.set(-r*.22,r*.2,r*.96);shotC.lookAt(0,0,0);
  const pr=R3.getPixelRatio();R3.setPixelRatio(1);R3.setSize(180,180,false);R3.setClearColor(0,0);R3.clear();R3.render(shotS,shotC);shots[k]=cv.toDataURL('image/png');shotS.remove(m);R3.setPixelRatio(pr);R3.setSize(Wd,Hd,false);draw(prev/1000);return shots[k]}

function shotIsland(k){const id='isl'+k;if(shots[id])return shots[id];shot('block','wood');const g=islandMesh(k,0),keep=LOW;shotS.add(g);shotC.position.set(-230,170,1180);shotC.lookAt(0,-52,0);
  const pr=R3.getPixelRatio();R3.setPixelRatio(1);R3.setSize(240,240,false);R3.setClearColor(0,0);R3.clear();R3.render(shotS,shotC);shots[id]=cv.toDataURL('image/png');shotS.remove(g);tidy(g);R3.setPixelRatio(pr);R3.setSize(Wd,Hd,false);draw(prev/1000);return shots[id]}
function shotSky(k){const id='sky'+k;if(shots[id])return shots[id];const n=176,rt=new T3.WebGLRenderTarget(n,n,{depthBuffer:false}),m=new T3.ShaderMaterial({uniforms:{res:{value:new T3.Vector2(n,n)},tod:{value:k},eq:{value:0}},vertexShader:'void main(){gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:VALLEY,depthTest:false,toneMapped:false}),s=new T3.Scene();s.add(new T3.Mesh(new T3.PlaneGeometry(2,2),m));
  R3.setRenderTarget(rt);R3.render(s,bgCam);const p=new Uint8Array(n*n*4);R3.readRenderTargetPixels(rt,0,0,n,n,p);R3.setRenderTarget(null);rt.dispose();m.dispose();const c=document.createElement('canvas');c.width=c.height=n;const x=c.getContext('2d'),I=x.createImageData(n,n);for(let y=0;y<n;y++)I.data.set(p.subarray((n-1-y)*n*4,(n-y)*n*4),y*n*4);x.putImageData(I,0,0);return shots[id]=c.toDataURL('image/jpeg',.85)}

/* ===== 11. Players, rounds and scoring ===== */
/* G.P lists the players in seat order: {n: name, k: 'me' | 'bot' | 'local' | 'net'}. World i belongs to player i. */
let W=[];
const G={ph:'load',mode:'solo',o:save.opt,get lv(){return this.o.lv},get n(){return this.o.n},teams:false,P:[],me:0,round:1,wins:[],pts:[],cur:0,t:90,hits:[],got:0,ev:null};
let held=null,mat='wood',rot=0,slow=0,T=0,hintDone=false;
const BOTS=[['Tiger','Tiger','نمر'],['Falke','Falcon','صقر'],['Wolf','Wolf','ذيب'],['Luchs','Lynx','فهد'],['Adler','Eagle','نسر']];
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const name=i=>esc(G.P[i]?.n||_('Spieler','Player','لاعب')), who=i=>`<span class="who" style="--c:${PCOL[i%6]}">${name(i)}</span>`;
const team=i=>G.teams?i%2:i, units=()=>G.teams?[0,1]:G.P.map((_,i)=>i), members=u=>G.P.map((_,i)=>i).filter(i=>team(i)===u);
const unitName=u=>G.teams?members(u).map(name).join(_(' & ',' & ',' و')):name(u);
/* Everyone hits exactly one rival and takes exactly one hit; the pairing changes every round */
const target=i=>{const n=G.P.length,k=G.teams?1+2*((G.round-1)%(n/2)):1+(G.round-1)%(n-1);return(i+k)%n};
const solo=()=>G.mode==='solo',mine=i=>G.mode==='local'||i===G.me;
function worlds(){RPL=null;REC=[];$('cine').hidden=true;W.forEach(dropView);W=G.P.map((p,i)=>{const w=newWorld(i);if(p.k==='net'){w.remote=true;w.tgt=new Map()}return w});cam=null;grid(1)}
function demo(){G.P=[{n:'',k:'bot',sk:save.skin},{n:'',k:'bot',sk:save.skin==='sakura'?'kristall':'sakura'}];G.teams=false;worlds();
  const A=[['pillar','marble',-46],['pillar','marble',46],['beam','steel',0],['pillar','gold',-46],['pillar','gold',46],['beam','walnut',0],['block','crystal',-36],['block','crystal',36],['beam','carbon',0],['arch','titan',0],['roof','walnut',0]],B=[['pillar','iron',-46],['pillar','iron',46],['beam','walnut',0],['block','rubber',-34],['block','rubber',34],['beam','wood',0],['pillar','stone',-46],['pillar','stone',46],['beam','copper',0],['pillar','bamboo',0],['block','glass',0]];
  W.forEach((w,i)=>{w.quiet=1;for(const [sh,m,x] of i?B:A){addPiece(w,{sh,mat:m,rot:0},x,-height(w)-90);for(let k=0;k<14;k++)Engine.update(w.eng,1000/60)}})}
function menu(){G.ph='menu';G.o=save.opt;G.cup=null;if(G.mode==='adv')G.mode='solo';$('adv').hidden=true;G.ev=null;G.got=0;held=null;card();demo();ui()}
/* Match settings: the same rows are used before a bot game, a one-device game and in your own online room */
const optVals=k=>k==='sky'?OPT.sky.filter(v=>v==='mix'||!SKIES[v].price||save.own[SKIES[v].id]):OPT[k];
const mmss=s=>s<60?s+' s':(s%60?Math.floor(s/60)+':'+s%60:s/60)+' min';
function optText(k,o){const v=o[k];if(k==='time')return LI===2?(v<60?v+' ث':(v%60?Math.floor(v/60)+':'+v%60:v/60)+' د'):mmss(v);if(k==='sky')return v==='mix'?_('Wechselnd','Changing','بتتغير'):SKIES[v].n;if(k==='form')return v==='cup'?_('Turnier','Cup','بطولة'):_('Einzelspiel','Match','مباراة');if(k==='ev'||k==='up')return v?_('An','On','شغالة'):_('Aus','Off','مطفية');
  if(k==='kit')return{std:_('Normal','Normal','عادي'),max:_('Doppelt','Double','دبل'),off:_('Aus','Off','بدون')}[v];if(k==='lv')return LEVELS[v].n;if(k==='teams')return v?_('Teams','Teams','فرق'):_('Jeder für sich','Free for all','كل واحد لحاله');return v}
const optName=k=>({n:_('Spieler','Players','اللاعبين'),lv:_('Schwierigkeit','Difficulty','الصعوبة'),teams:_('Modus','Mode','المود'),time:_('Bauzeit','Build time','وقت البناء'),max:_('Teile pro Turm','Pieces per tower','قطع البرج'),rounds:_('Runden','Rounds','الجولات'),sky:_('Welt','Scene','الأجواء'),ev:_('Ereignisse','Events','الإيفنتات'),kit:_('Tools','Tools','الأدوات'),up:_('Upgrades','Upgrades','التطويرات'),form:_('Wettbewerb','Format','نوع اللعب')})[k];
const optRows=(ks,o)=>`<div class="opts">${ks.map(k=>`<div><span>${optName(k)}</span><button data-st="${k}:-1" aria-label="${optName(k)}: −">‹</button><b>${optText(k,o)}</b><button data-st="${k}:1" aria-label="${optName(k)}: +">›</button></div>`).join('')}</div>`;
function stepOpt(s){const [k,d]=s.split(':'),o=save.opt;play('click');if(k==='teams')o.teams=!o.teams;else{const v=optVals(k),i=v.indexOf(o[k]);o[k]=v[(i+ +d+v.length)%v.length]}G.o=o;if(k==='sky')setTime(o.sky==='mix'?2:o.sky);store();
  if(G.ph==='lobby')Net.set({o:{...o}});else setup(G.mode)}
function setup(mode){G.mode=mode;const o=G.o=save.opt,even=o.n===4||o.n===6,y=$('card').scrollTop;$('menu').hidden=true;G.teams=even&&o.teams&&o.form!=='cup';
  card(`<h2>${mode==='solo'?_('Gegen Bots','Against bots','ضد البوتات'):_('Ein Gerät','One device','على نفس الجهاز')}</h2>${optRows(['n',...(mode==='solo'?['lv']:[]),...(o.n>2?['form']:[]),...(even&&o.form!=='cup'?['teams']:[]),'time','max','rounds','sky','ev','kit','up'],o)}
  <div class="two stick"><button class="go" data-do="play">${_('Los geht’s','Play','يلا نلعب')}</button><button class="soft" data-do="menu">${_('Zurück','Back','رجوع')}</button></div>`);$('card').scrollTop=y}
function newGame(mode){const o=G.o=save.opt,n=o.n,sk=Object.keys(SKINS);G.cup=o.form==='cup'&&n>2?{tp:Array(n).fill(0),pts:Array(n).fill(0),fin:null}:null;G.teams=(n===4||n===6)&&o.teams&&!G.cup;G.P=Array.from({length:n},(_x,i)=>mode==='solo'?(i?{n:_('Bot ','Bot ','بوت ')+_(...BOTS[i-1]),k:'bot',sk:sk[(sk.indexOf(save.skin)+i)%sk.length]}:{n:save.nick||_('Du','You','إنت'),k:'me',sk:save.skin}):{n:_('Spieler ','Player ','لاعب ')+(i+1),k:'local',sk:i?sk[(sk.indexOf(save.skin)+i)%sk.length]:save.skin});
  Object.assign(G,{mode,me:0,round:1,wins:G.P.map(()=>0),pts:G.P.map(()=>0),got:0,t0:Math.random()*3|0});round()}
const today=()=>{const d=new Date();return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate()};
function rankUI(){const l=levelOf(save.xp),a=xpFor(l),b=xpFor(l+1);$('rank').innerHTML=`<span>${_('Stufe','Level','مستوى')} ${l} · ${titleOf(l)}${save.cups?' · '+save.cups+' '+_(save.cups>1?'Pokale':'Pokal',save.cups>1?'cups':'cup','كأس'):''}</span><div><i style="width:${(save.xp-a)/(b-a)*100}%"></i></div><span>${save.xp-a}/${b-a}</span>`;
  const g=$('gift');g.hidden=save.day===today();g.textContent=_('Tägliche Belohnung abholen','Collect daily reward','خذ هديتك اليومية')}
/* Daily reward: grows for seven days in a row, then stays at the top */
$('gift').onclick=()=>{if(save.day===today())return;const y=new Date();y.setDate(y.getDate()-1);const yd=y.getFullYear()+'-'+(y.getMonth()+1)+'-'+y.getDate();save.streak=save.day===yd?Math.min(7,save.streak+1):1;save.day=today();const c=Math.round((20+15*save.streak)*(1+.2*(save.up.tag||0))),g=save.streak>=7?4:save.streak>=4?2:1;save.gems+=g;save.coins+=c;audio();play('gem');play('coin');store();rankUI();resize();toast(_('Tag','Day','يوم')+' '+save.streak+': \u200e+'+c+' '+_('Münzen','coins','عملة')+', \u200e+'+g+' '+_(g>1?'Diamanten':'Diamant',g>1?'diamonds':'diamond','ألماس'),3200)};
function banner(a,b){$('banner')?.remove();const e=document.createElement('div');e.id='banner';e.innerHTML=`<b>${a}</b><span>${b}</span>`;$('app').append(e);setTimeout(()=>e.remove(),3000)}
const rollEvent=(r,old)=>{if(!G.o.ev)return null;const k=Object.keys(EVENTS).filter(x=>x!==old);return Math.random()<(r===1?.5:.85)?k[Math.random()*k.length|0]:null};
function round(ev=rollEvent(G.round,G.ev)){G.ev=ev;setTime(G.o.sky==='mix'?SKY_ON()[(G.t0+G.round-1)%SKY_ON().length]:G.o.sky);worlds();slow=0;G.hits=[];
  W.forEach((w,i)=>{if(G.P[i].k==='bot'){w.plan=plan(G.lv);w.ai=rnd(1,3);if(G.lv==='hard'&&Math.random()<.4)w.shield=1}});
  if(G.me<0)watch();else build(G.mode==='net'?G.me:0);const e=EVENTS[G.ev];banner(`${G.cup?.fin?_('Finale','Final','النهائي'):_('Runde','Round','الجولة')+' '+G.round}: ${SKIES[tod].n}`,e?`${e.n}: ${e.t}`:_('Normale Runde, zeig was du kannst','A normal round, show your skills','جولة عادية، ورجينا شطارتك'));play('power')}
/* Final without you: watch both finalists build and fall */
function watch(){G.ph='watch';G.cur=0;G.t=G.o.time;held=null;card();ui();toast(_('Du schaust dem Finale zu','You are watching the final','إنت عم تتفرج عالنهائي'),2600)}
function build(i){G.ph='build';G.cur=i;G.t=G.o.time+5*lvl(W[G.cur],'zeit');held=null;mat=avail(MATS,mat)?mat:advLv()?.m[0]||'wood';rot=0;card();ui();if(!hintDone)setTimeout(()=>{if(G.ph==='build'&&!hintDone)toast(_('Zieh ein Teil von unten auf die Insel','Drag a piece from below onto the island','اسحب قطعة من تحت وحطها عالجزيرة'),4000)},3000)}
function endBuild(){
  if(G.ph!=='build')return;const w=W[G.cur];held=null;w.rain=[];flush(w);w.done=true;w.left=Math.max(0,G.t);play('click');
  if(G.mode==='adv'){if(G.wave===0)G.left0=w.left;return advWave()}
  if(G.mode==='net'){G.ph='wait';ui();Net.say({done:1});return waitCard(_('Fertig gebaut!','Tower finished!','خلصت البناء!'),_('Wir warten, bis alle fertig sind.','Waiting for the others to finish.','بنستنى الباقيين يخلصوا.'))}
  if(solo()){W.forEach((o,i)=>{if(G.P[i].k!=='bot'||o.done)return;o.done=true;flush(o);while(o.plan.length&&!aiMove(o)){flush(o);for(let k=0;k<14;k++)step(o)}flush(o);o.left=Math.max(0,G.t-10)});return pick(0)}
  if(G.cur<G.P.length-1){G.ph='wait';ui();const n=G.cur+1;return card(`<h2>${_('Als Nächstes: ','Next up: ','الدور على: ')}${who(n)}</h2><p>${_('Gib das Gerät weiter. Höhe bisher: ','Pass the device on. Height so far: ','أعطِ الجهاز لصاحبك. الطول لهلأ: ')}${mt(height(w))} ${_('m','m','م')}.</p><button class="go" data-do="b1">${_('Bereit, los geht’s','Ready, start building','جاهز، ابدأ البناء')}</button>`)}
  pick(0)}
const waitCard=(a,b)=>card(`<h2>${a}</h2><p>${b}</p>`);
function pick(i){G.ph='pick';G.cur=i;ui();
  card(`<h2>${G.mode==='local'?name(i)+': ':''}${_('Angriff auf','Attack','اضرب')} <mark style="--c:${PCOL[target(i)]}">${name(target(i))}</mark></h2><div class="hits">${Object.entries(HITS).map(([k,h])=>has(HITS,k)?`<button data-hit="${k}">${ICON[k]}<b>${h.n}</b>${h.t}</button>`:`<button data-lock="${k}" class="lock">${ICON[k]}<b>${h.n}</b><span class="coin">${priceOf(h)}</span></button>`).join('')}</div>`)}
function chosen(k){play('click');G.hits[target(G.cur)]=k;
  if(G.mode==='net'){G.ph='wait';ui();Net.say({pick:k,pw:G.o.up?save.up.wucht||0:0});return waitCard(_('Dein Angriff steht','Your attack is set','ضربتك جاهزة'),_('Wir warten auf die anderen.','Waiting for the others to choose.','بنستنى الباقيين يختاروا.'))}
  if(G.mode==='local'&&G.cur<G.P.length-1)return pick(G.cur+1);
  if(solo())for(let i=1;i<G.P.length;i++)G.hits[target(i)]=aiPick();if(G.o.up){const p=save.up.wucht||0;W.forEach(w=>w.pw=0);if(solo())W[target(0)].pw=p;else W.forEach(w=>w.pw=p)}test()}
function test(){G.ph='test';REC=[];$('toast').classList.remove('on');T=0;G.slowed=false;G.sent=false;$('tags').textContent='';card();ui();W.forEach((w,i)=>{arm(w,G.hits[i]||'quake')});
  if(G.hits.includes('quake'))play('quake');if(G.hits.includes('wind'))play('wind')}
/* Points: 10 per metre left standing, up to 30 for stability, up to 30 for speed, plus precious pieces */
function score(w){const h=height(w),st=w.before>20?clamp(h/w.before,0,1):0,ps=pieces(w).filter(b=>b.position.y<10);
  return{h:Math.round(h),st:Math.round(st*100),g:ps.filter(b=>b.mat==='gold').length,tot:Math.round(h/M*10)+Math.round(st*30)+(st>=.5?Math.round(w.left/3):0)+ps.reduce((a,b)=>a+(MATS[b.mat].pts||0),0)+(st>.97?2*lvl(w,'halt'):0)}}
function result(r=W.map(score)){
  const C=G.cup,fin=!!C?.fin,R0=r[G.me]||{h:0,st:0,g:0,tot:0},spec=G.me<0;if(C&&!fin){cupPlace(r);r.forEach((o,i)=>C.pts[i]+=o.tot)}
  const sum=(a,u)=>members(u).reduce((s,i)=>s+a[i],0),U=units(),best=(f)=>{const v=U.map(f),m=Math.max(...v),k=v.filter(x=>x===m).length;return k>1?-1:U[v.indexOf(m)]};
  const win=best(u=>sum(r.map(o=>o.tot),u));if(win>=0)for(const i of members(win))G.wins[i]++;r.forEach((o,i)=>G.pts[i]+=o.tot);
  const last=C?fin:G.round>=G.o.rounds||(U.length===2&&Math.max(...G.wins)>G.o.rounds/2),my=team(G.me),alone=G.mode!=='local';
  let f=-1;if(last)f=U.length===2&&G.wins[members(0)[0]]!==G.wins[members(1)[0]]?(G.wins[members(0)[0]]>G.wins[members(1)[0]]?0:1):best(u=>sum(G.pts,u));
  if(fin&&f<0)f=C.tp[C.fin[0]]>=C.tp[C.fin[1]]?0:1;const ce=fin?cupEnd(f,G.mode==='local'?-1:C.P.findIndex(p=>p.k==='me')):null;
  let c=alone?(!spec&&win===my?COINS.win:COINS.lose):COINS.duo;c+=R0.g*COINS.gold;if(last&&alone&&f===my)c+=COINS.match;
  c=Math.round(c*(1+.1*(save.up.muenz||0)));
  const wonR=win>=0&&(alone?win===my:true),wonM=last&&f>=0&&(alone?f===my:true);let gm=0;if(wonR)gm+=alone?(G.mode==='net'?3:{easy:1,mid:2,hard:3}[G.lv]):1;if(wonM)gm+=alone?(G.mode==='net'?6:{easy:2,mid:4,hard:7}[G.lv])+Math.max(0,G.P.length-2):2;if(ce&&ce.place>=0){c+=[100,50,30][ce.place];gm+=[8,4,2][ce.place];if(!ce.place)save.cups++}if(gm&&Math.random()<.15*(save.up.glueck||0))gm++;
  const goal=k=>{if(save.done[k])return;save.done[k]=1;c+=GOALS[k].c;gm+=3;fresh.push(GOALS[k].t)};
  const fresh=[];if(alone&&!spec&&R0.st>=60&&weight(W[G.me])>=1e5)goal('kg');if(alone&&R0.h>=15*M)goal('h15');if(alone&&wonM&&G.mode==='net')goal('net');if(alone&&wonM&&G.P.length>=4&&!G.teams)goal('mob');if(solo()&&!spec&&G.P[0].k==='me'){const kinds=new Set(pieces(W[0]).map(b=>b.mat)).size,ok={h6:r[0].h>=6*M,h10:r[0].h>=10*M,mix:kinds>=3&&r[0].st>=80,low:r.some((o,i)=>i&&o.h<2*M&&W[i].before>2*M),win:last&&f===my,pro:last&&f===my&&G.lv==='hard'};
    for(const k in GOALS)if(ok[k])goal(k)}
  const L0=levelOf(save.xp);save.xp+=Math.round((R0.tot+(wonR?40:15)+(wonM?80:0))*(1+.1*(save.up.lern||0)));const L1=levelOf(save.xp);if(L1>L0){c+=25*(L1-L0);gm+=2*(L1-L0);setTimeout(()=>toast(_('Stufe','Level','مستوى')+' '+L1+': '+titleOf(L1),3200),900)}
  save.gems+=gm;if(gm)setTimeout(()=>play('gem'),500);
  c=earn(c);G.ph='result';G.last=last;ui();const sad=alone&&win>=0&&win!==my;if(win>=0&&!sad)members(win).forEach(i=>confetti(W[i]));play(sad?'bad':'good');
  const z=last?f:win,you=alone&&z===my,head=z<0?(last?_('Unentschieden!','It is a draw!','تعادل بالنهاية!'):_('Unentschieden!','Draw!','تعادل!')):last?(you?_('Du gewinnst das Spiel!','You win the match!','فزت بالمباراة!'):`${unitName(z)}${_(' gewinnt das Spiel',' wins the match',': فوز بالمباراة')}`):(you?_('Du gewinnst die Runde!','You win the round!','الجولة إلك!'):`${_('Runde für ','Round goes to ','الجولة لـ ')}${unitName(z)}`);
  const toFin=C&&!fin&&G.round>=G.o.rounds;G.nextDo=last?'again':toFin?'final':'next';const ord=C&&!fin?cupRank():G.P.map((_,i)=>i).sort((a,b)=>r[b].tot-r[a].tot),host=G.mode!=='net'||Net.host();
  card(`<h2>${ce?_(`${ce.name} holt den Pokal!`,`${ce.name} wins the cup!`,`${ce.name} أخذ الكأس!`):head}</h2>${ce?ce.html:''}<div class="res"><small></small><small>${_('Höhe','Height','الطول')}</small><small>${_('Halt','Held','الثبات')}</small><small>${_('Runde','Round','الجولة')}</small><small>${C&&!fin?_('Tabelle','Table','الترتيب'):_('Gesamt','Total','المجموع')}</small>${ord.map(i=>`${who(i)}<span>${mt(r[i].h)}</span><span>${r[i].st}%</span><span class="num">${r[i].tot}</span><span class="num">${C&&!fin?C.tp[i]:G.pts[i]}</span>`).join('')}</div>
  ${toFin?`<p class="goal">${_('Finale','Final','النهائي')}: ${cupRank().slice(0,2).map(who).join(' – ')}</p>`:''}
  <div class="earn"><span>${fresh.length?_('Ziel erreicht: ','Goal reached: ','مهمة تحققت: ')+fresh.join(_(', ',', ','، ')):_('Verdient','Earned','ربحت')}</span><span><span class="coin">\u200e+${c}</span>${gm?` <span class="gem">\u200e+${gm}</span>`:''}</span></div>
  ${!host?`<p id="hw">${last?_('Der Host bringt euch zurück in den Raum.','The host will take you back to the room.','صاحب الغرفة بيرجعكم للغرفة.'):_('Der Host startet die nächste Runde.','The host starts the next round.','بنستنى صاحب الغرفة يبدأ الجولة الجاية.')}</p>`:last?`<div class="two"><button class="go" data-do="again">${G.mode==='net'?_('Zurück zum Raum','Back to the room','رجوع للغرفة'):_('Neues Spiel','New match','مباراة جديدة')}</button><button class="soft" data-do="${G.mode==='net'?'shop':'menu'}">${G.mode==='net'?_('Shop','Shop','المتجر'):_('Menü','Menu','القائمة')}</button></div>`:`<div class="two"><button class="go" data-do="${G.nextDo}">${toFin?_('Zum Finale','To the final','عالنهائي'):_('Nächste Runde','Next round','الجولة الجاية')}</button><button class="soft" data-do="shop">Shop</button></div>`}`)}
const mt=h=>(h/M).toFixed(1).replace('.',LI?'.':',');
function flush(w){for(const f of w.fall)addPiece(w,f.s,f.x,f.ty);w.fall=[]}
/* Small rewards while building: a coin for a centred piece, more for every 2 m of height */
function reward(w,b){const under=pieces(w).filter(o=>o!==b&&Math.abs(o.bounds.min.y-b.bounds.max.y)<4&&o.bounds.max.x>b.bounds.min.x&&o.bounds.min.x<b.bounds.max.x);
  if(under.length&&w.perf<5+2*lvl(w,'praez')&&Math.abs(under.reduce((a,o)=>a+o.position.x,0)/under.length-b.position.x)<3.2){w.perf++;const q=earn(COINS.perfect+lvl(w,'perf'));say(w,b.position.x,b.bounds.min.y-18,_('Perfekt!','Perfect!','مظبوطة!')+' \u200e+'+q);play('coin')}}
/* Tools: spend one you own, or buy it on the spot with the price shown on the button */
const toolMax=k=>TOOLS[k].max*(G.o.kit==='max'?2:1)+(k==='glue'?lvl(W[G.cur],'gurt'):0);
function useTool(k){const w=W[G.cur],o=TOOLS[k];if(G.ph!=='build'||G.o.kit==='off'||(w.used[k]||0)>=toolMax(k)||(k==='shield'&&w.shield)||(k==='glue'&&w.glue))return;
  if(save.kit[k]>0)save.kit[k]--;else if(save.coins>=priceOf(o))save.coins-=priceOf(o);else return toast(_('Dir fehlen Münzen: ','Coins needed: ','العملات المطلوبة: ')+o.price);
  if(k==='anker'&&!pieces(w).some(b=>Math.abs(b.bounds.max.y)<6)){save.kit[k]=(save.kit[k]||0)+1;return toast(_('Baue zuerst etwas!','Build something first!','ابنِ إشي بالأول!'))}w.used[k]=(w.used[k]||0)+1;if(k==='glue'){w.glue=1+lvl(w,'kleber');play('glue');toast(_('Das nächste Teil klebt','The next piece will stick','القطعة الجاية رح تلزق'))}else{play('power');if(k==='shield'){w.shield=1;toast(_('Schild aktiv','Shield active','الدرع اشتغل'))}if(k==='time')G.t+=20;if(k==='cash')w.cash+=30;if(k==='anker'){for(const b of pieces(w)){if(Math.abs(b.bounds.max.y)<6)for(const x of[b.bounds.min.x+3,b.bounds.max.x-3])Composite.add(w.eng.world,Constraint.create({bodyA:w.isl,bodyB:b,pointA:{x:x-w.isl.position.x,y:-30},pointB:{x:x-b.position.x,y:b.bounds.max.y-b.position.y},length:1,stiffness:.8,damping:.1,label:'glue'}))}toast(_('Bodenteile verankert','Ground pieces anchored','تثبتت قطع الأرض'))}}store();trayUI()}
function kitUI(){const w=W[G.cur];if(!w)return;$('kit').innerHTML=Object.entries(TOOLS).map(([k,o])=>{const n=save.kit[k]||0,out=(w.used[k]||0)>=toolMax(k),on=k==='glue'&&w.glue||k==='shield'&&w.shield||['rod','feder','anker'].includes(k)&&w.used[k];return`<button data-k="${k}" class="${on?'on':''}" ${out||on?'disabled':''} aria-label="${o.n}: ${o.t}">${TICON[k]}${on||out?'':n?'\u200e×'+n:`<span class="coin">${priceOf(o)}</span>`}</button>`}).join('')}
$('kit').onclick=e=>{const b=e.target.closest('button');if(b){audio();useTool(b.dataset.k)}};
/* Gold rain: tap the coins as they fall */
function catchCoin(px,py){const w=W[G.cur],c=w.rain.find(c=>{const p=toS(w,c.x,c.y);return Math.hypot(p.x-px,p.y-py)<34});if(!c)return false;w.rain.splice(w.rain.indexOf(c),1);const q=earn(1+lvl(w,'regen'));say(w,c.x,c.y,'\u200e+'+q);chips(w,c.x,c.y,8,'gold');play('coin');return true}
function miles(w){const n=Math.floor(height(w)/M/2);if(n>w.mile&&pieces(w).every(b=>b.speed<.6)){w.mile=n;earn(COINS.step);say(w,0,-height(w)-34,`${n*2} ${_('m','m','م')}! \u200e+${COINS.step}`);play('coin')}}

/* ===== 12. Interface ===== */
const UICON={
 praez:'<svg viewBox="0 0 32 32" fill="none" stroke-width="3" stroke-linecap="round"><circle cx="16" cy="16" r="10" stroke="#7fa898"/><circle cx="16" cy="16" r="3" fill="#a3c9ba"/><path d="M16 2v6M16 24v6M2 16h6M24 16h6" stroke="#fff"/></svg>',
 muenz:'<svg viewBox="0 0 32 32"><ellipse cx="13" cy="24" rx="9" ry="4" fill="#4f6d62"/><ellipse cx="13" cy="20" rx="9" ry="4" fill="#a3c9ba"/><ellipse cx="13" cy="16" rx="9" ry="4" fill="#4f6d62"/><ellipse cx="13" cy="12" rx="9" ry="4" fill="#a3c9ba"/><path d="M26 6v10M21 11h10" stroke="#a3c9ba" stroke-width="3" stroke-linecap="round"/></svg>',
 rabatt:'<svg viewBox="0 0 32 32"><path d="M3 15L15 3h12v12L15 28z" fill="#a3c9ba"/><circle cx="22" cy="8" r="2.500" fill="#3c3e3e"/><path d="M11 20l8-8" stroke="#fff" stroke-width="2.500" stroke-linecap="round"/><circle cx="12" cy="13" r="2" fill="#fff"/><circle cx="18" cy="19" r="2" fill="#fff"/></svg>',
 glueck:'<svg viewBox="0 0 32 32"><path d="M9 4h14l7 9-14 16L2 13z" fill="#a3c9ba"/><path d="M9 4l7 9 7-9zM2 13h14L9 4z" fill="#a3c9ba"/><path d="M16 13h14L16 29z" fill="#7fa898"/></svg>'};
const eyeShot=k=>{iris(2,k);const c=document.createElement('canvas');c.width=c.height=140;const x=c.getContext('2d');x.beginPath();x.arc(70,70,66,0,7);x.clip();x.drawImage(iris(2,k).image,58,58,140,140,0,0,140,140);return c.toDataURL()};
const landIcon=k=>{const c=LANDS[k].c||['#aeb7cc','#8a94aa','#c9cfdd'];return`<svg viewBox="0 0 64 56"><rect x="18" y="6" width="28" height="26" rx="4" fill="#8d9ab8"/><path d="M6 46h52" stroke="#fff" stroke-width="3" stroke-linecap="round"/>${[[8,34],[15,24],[14,40],[50,24],[56,34],[50,40],[24,40],[40,41]].map(([x,y],i)=>`<circle cx="${x}" cy="${y}" r="${3+i%3}" fill="${c[i%c.length]}"/>`).join('')}</svg>`};
const TICON={
 anker:'<svg viewBox="0 0 32 32" fill="none" stroke="#7fa898" stroke-width="3.500" stroke-linecap="round"><circle cx="16" cy="6" r="3"/><path d="M16 9v19M9 14h14M4 19q2 9 12 9t12-9"/></svg>',
 rod:'<svg viewBox="0 0 32 32"><path d="M16 2v26M8 29h16" stroke="#a3c9ba" stroke-width="3.500" stroke-linecap="round"/><path d="M26 3l-6 9h5l-3 8 8-11h-5z" fill="#a3c9ba"/><path d="M6 3l6 9H7l3 8L2 9h5z" fill="#a3c9ba"/></svg>',
 feder:'<svg viewBox="0 0 32 32" fill="none" stroke-width="3.500" stroke-linecap="round" stroke-linejoin="round"><path d="M5 4h22M5 28h22" stroke="#fff"/><path d="M8 8l16 4-16 4 16 4-16 4" stroke="#a3c9ba"/></svg>',
 glue:'<svg viewBox="0 0 32 32"><path d="M12 3h8v6l3 4v13a3 3 0 0 1-3 3h-8a3 3 0 0 1-3-3V13l3-4z" fill="#7fa898"/><path d="M12 3h8v5h-8z" fill="#7fa898"/><rect x="11" y="16" width="10" height="8" rx="2" fill="#fff"/></svg>',
 shield:'<svg viewBox="0 0 32 32"><path d="M16 3l11 4v8c0 7-5 12-11 14C10 27 5 22 5 15V7z" fill="#7fa898"/><path d="M16 3v26C10 27 5 22 5 15V7z" fill="#a3c9ba"/></svg>',
 time:'<svg viewBox="0 0 32 32"><circle cx="16" cy="18" r="11" fill="#a3c9ba"/><circle cx="16" cy="18" r="7.500" fill="#fff"/><path d="M16 13v5l3 2" stroke="#3c3e3e" stroke-width="2.500" fill="none" stroke-linecap="round"/><path d="M12 3h8M16 3v4" stroke="#a3c9ba" stroke-width="3" stroke-linecap="round"/></svg>',
 cash:'<svg viewBox="0 0 32 32"><rect x="4" y="17" width="11" height="9" rx="2" fill="#7fa898"/><rect x="17" y="17" width="11" height="9" rx="2" fill="#7fa898"/><rect x="10" y="6" width="12" height="9" rx="2" fill="#a3c9ba"/></svg>'};
const ICON={
 rocks:'<svg viewBox="0 0 64 56"><path d="M8 6l12-3 8 8-3 10-13 2-7-8z" fill="#a4aaaa"/><path d="M38 14l11-6 9 8-1 12-12 4-9-8z" fill="#8c9191"/><path d="M18 32l12-4 9 8-4 12-13 3-9-9z" fill="#bfc5c5"/></svg>',
 cannon:'<svg viewBox="0 0 64 56"><path d="M4 32L38 14l7 13L12 46z" fill="#9ea3a3"/><circle cx="18" cy="42" r="10" fill="#626666"/><circle cx="18" cy="42" r="4" fill="#7fa898"/><circle cx="55" cy="12" r="6" fill="#a3c9ba"/><path d="M44 8l-3-5M50 24l5 5M41 11l-6-2" stroke="#a3c9ba" stroke-width="3" stroke-linecap="round"/></svg>',
 tornado:'<svg viewBox="0 0 64 56" fill="none" stroke-width="6" stroke-linecap="round"><path d="M8 8h48" stroke="#fff"/><path d="M14 20h36" stroke="#a3c9ba"/><path d="M22 32h24" stroke="#a3c9ba"/><path d="M28 43h12" stroke="#8a8f8f"/><path d="M33 52h2" stroke="#8a8f8f"/></svg>',
 magnet:'<svg viewBox="0 0 64 56" fill="none" stroke-width="12"><path d="M18 40V26a14 14 0 0 1 28 0v14" stroke="#7fa898"/><path d="M18 40v10M46 40v10" stroke="#fff"/></svg>',
 ufo:'<svg viewBox="0 0 64 56"><path d="M24 26h16l12 28H12z" fill="#a3c9ba" opacity=".55"/><path d="M20 16a12 12 0 0 1 24 0z" fill="#a3c9ba"/><ellipse cx="32" cy="20" rx="26" ry="8" fill="#a8aeae"/><circle cx="16" cy="20" r="2.500" fill="#7fa898"/><circle cx="32" cy="23" r="2.500" fill="#7fa898"/><circle cx="48" cy="20" r="2.500" fill="#7fa898"/></svg>',
 quake:'<svg viewBox="0 0 64 56" fill="none" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"><path d="M4 42h20l6-10 6 16 6-6h18" stroke="#a3c9ba"/><path d="M20 24l4-18h16l4 18" stroke="#fff"/><path d="M8 14v12M56 14v12" stroke="#7fa898"/></svg>',
 wind:'<svg viewBox="0 0 64 56" fill="none" stroke-width="5" stroke-linecap="round"><path d="M4 20h34a8 8 0 1 0-8-8" stroke="#fff"/><path d="M4 31h48a8 8 0 1 1-8 8" stroke="#a3c9ba"/><path d="M4 42h24a6 6 0 1 1-6 6" stroke="#fff"/></svg>',
 cow:'<svg viewBox="0 0 64 56"><rect x="6" y="16" width="42" height="24" rx="9" fill="#fff"/><path d="M14 16h13q2 11-8 12-8-3-5-12z" fill="#4f6d62"/><path d="M12 38v12M20 38v12M35 38v12M43 38v12" stroke="#fff" stroke-width="5"/><rect x="42" y="8" width="18" height="21" rx="7" fill="#fff"/><rect x="43" y="20" width="17" height="10" rx="5" fill="#a3c9ba"/><circle cx="48" cy="15" r="2" fill="#3c3e3e"/><circle cx="55" cy="15" r="2" fill="#3c3e3e"/></svg>',
 ball:'<svg viewBox="0 0 64 56" fill="none"><path d="M50 3L30 27" stroke="#fff" stroke-width="4" stroke-dasharray="6 4"/><circle cx="22" cy="36" r="16" fill="#a0a5a5"/><path d="M13 32a10 10 0 0 1 8-6" stroke="#fff" stroke-width="3.500" stroke-linecap="round"/><path d="M46 34l10-4M47 43l11 2" stroke="#7fa898" stroke-width="4" stroke-linecap="round"/></svg>',
 bolt:'<svg viewBox="0 0 64 56"><path d="M16 22a11 11 0 0 1 4-20q8-3 14 3a10 10 0 0 1 14 17z" fill="#fff"/><path d="M34 18L20 38h11l-5 16 18-23H33l7-13z" fill="#a3c9ba"/></svg>',
 meteor:'<svg viewBox="0 0 64 56"><path d="M60 2Q38 8 25 21L41 41Q52 24 60 2z" fill="#7fa898"/><path d="M54 8Q40 14 31 25l8 10Q48 24 54 8z" fill="#a3c9ba"/><circle cx="24" cy="36" r="16" fill="#646868"/><circle cx="18" cy="32" r="4" fill="#4f6d62"/><circle cx="28" cy="43" r="3" fill="#4f6d62"/></svg>'};

function statics(){
  $('mats').innerHTML=Object.entries(MATS).map(([k,m])=>`<button data-m="${k}">${m.n}<br><span></span></button>`).join('');
  $('shapes').innerHTML=Object.entries(SHAPES).map(([k,s])=>`<button class="sh" data-s="${k}" aria-label="${s.n}"><img alt=""><span></span></button>`).join('');
  $('rot').setAttribute('aria-label',_('Drehen','Rotate','لف القطعة'));$('rot').innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M20 12a8 8 0 1 1-2.6-5.9M20 3v5h-5"/></svg>';
  $('rot').onpointerdown=e=>{e.preventDefault();turn()};$('rot').onclick=e=>{if(!e.detail)turn()};
  $('tabs').innerHTML=Object.entries(TABS).map(([k,t])=>`<button role="tab" data-t="${k}">${_(...t[0])}</button>`).join('')}
let toastT;function toast(s,ms=1800){const e=$('toast');e.textContent=s;e.classList.add('on');clearTimeout(toastT);toastT=setTimeout(()=>e.classList.remove('on'),ms)}
function say(w,x,y,s){if(!cam)return;const e=document.createElement('div');e.className='pop';e.textContent=s;const p=toS(w,x,y);e.style.left=clamp(p.x,60,Wd-60)+'px';e.style.top=Math.max(130,p.y)+'px';$('app').append(e);setTimeout(()=>e.remove(),1100)}
function card(h){$('veil').hidden=!h;$('card').innerHTML=h||'';if(h)$('card').scrollTop=0}
const proto={},PROTO=(s,m)=>proto[s+m]=proto[s+m]||makePiece(s,m,0);
function trayUI(){const w=W[G.cur],c=MATS[mat];let n=1;
  document.querySelectorAll('#mats button').forEach(b=>{const k=b.dataset.m;b.hidden=!avail(MATS,k);if(b.hidden)return;b.lastElementChild.textContent=cost(k);b.setAttribute('aria-pressed',k===mat);if(!b.style.backgroundImage)b.style.backgroundImage=`linear-gradient(#0b0e1000 10%,#0b0e10d9),url(${tex(k).url})`});
  document.querySelectorAll('.sh').forEach(b=>{const s=b.dataset.s;b.hidden=!avail(SHAPES,s);if(b.hidden)return;n++;b.disabled=w.cash<cost(mat,s)&&!held;const i=b.firstElementChild;i.src=shot(s,mat);i.style.transform=`rotate(${rot*90}deg)`;b.lastElementChild.textContent=kgText(kilos(PROTO(s,mat)))});
  $('cash').firstElementChild.textContent=_('Budget: ','Budget: ','الميزانية: ')+w.cash+'  ·  '+(pieces(w).length+w.fall.length)+'/'+pmax(w)+' '+_('Teile','pieces','قطعة')+'  ·  '+kgText(weight(w));$('cash').querySelector('i').style.width=Math.min(100,w.cash/(G.mode==='adv'?G.o.max*9:G.o.max*6)*100)+'%'}
function ui(){const m=G.ph==='menu',b=G.ph==='build';$('menu').hidden=!m;$('purse').hidden=!m;$('hud').hidden=$('quit').hidden=$('tools').hidden=m||G.ph==='replay';if(m)$('tools').hidden=false;$('tray').hidden=!b;$('kit').hidden=!b||G.o.kit==='off';const ev=$('ev');ev.hidden=!G.ev;if(G.ev)ev.textContent=EVENTS[G.ev].n;$('clock').hidden=!b&&G.ph!=='watch';if(G.mode==='adv'&&!m){ev.hidden=false}$('advS').textContent=advSum()?advSum()+'/90':'';
  $('veil').className=G.ph==='wait'?'mid':'';
  $('mute').setAttribute('aria-pressed',muted);$('mute').innerHTML=`<svg viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9h4l5-4v14l-5-4H4z"/><path fill="none" d="${muted?'M17 9l5 6M22 9l-5 6':'M17 8.500q3 3.500 0 7'}"/></svg>`;
  const n=G.P.length;$('chips').style.maxWidth=n*250+'px';$('chips').style.gridTemplateColumns=`repeat(${n>4&&Wd<700?3:n},minmax(0,1fr))`;
  $('chips').innerHTML=G.P.map((p,i)=>`<div class="chip ${b&&G.mode==='local'&&i===G.cur||G.mode!=='local'&&i===G.me?'on':''}" style="--c:${PCOL[i%6]}"><b>${name(i)}</b><span><em></em>${units().length===2?Array.from({length:G.o.rounds>1?Math.ceil(G.o.rounds/2):0},(_x,k)=>`<i class="${G.wins[i]>k?'on':''}"></i>`).join(''):G.mode==='adv'?stars3(save.adv[G.adv]||0):(G.cup&&!G.cup.fin?G.cup.tp[i]:G.pts[i]||0)+_(' P',' pts',' ن')}</span></div>`).join('');
  if(m)rankUI();$('quip').hidden=!(G.mode==='net'&&['wait','pick','test','result'].includes(G.ph));if($('quip').hidden)$('quips').hidden=true;if(b)trayUI();purse();if(W.length)hud();resize()}
function hud(){if(G.mode==='adv'&&W[0]&&G.ph!=='replay'){const q=advState(W[0]);$('ev').textContent=q.text;$('ev').style.background=q.ok?'':'var(--panel)';$('ev').style.color=q.ok?'':'var(--tx)'}else{$('ev').style.background=$('ev').style.color=''}
  document.querySelectorAll('.chip em').forEach((e,i)=>{const h=mt(height(W[i]))+_(' m',' m',' م');if(e.textContent!==h)e.textContent=h});
  const s=Math.max(0,Math.ceil(G.t));$('clock').textContent=s;$('clock').className='num'+(s<=10?' low':'')}
$('mats').onclick=e=>{const b=e.target.closest('button');if(b){mat=b.dataset.m;audio();thud(mat,5);trayUI()}};
function turn(){rot=(rot+1)%4;if(held){held.rot=(held.rot+1)%4;aim()}play('spin');trayUI()}
$('done').onclick=()=>{const w=W[G.cur];if(!pieces(w).length&&!w.fall.length)return toast(_('Baue zuerst etwas!','Build something first!','ابنِ إشي بالأول!'));endBuild()};
$('solo').onclick=()=>{audio();setup('solo')};$('duo').onclick=()=>{audio();setup('local')};$('net').onclick=()=>{audio();Net.open()};
$('quit').onclick=()=>{Net.leave();menu()};
$('mute').onclick=()=>{muted=!muted;audio();ui()};
$('card').onclick=e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;if(d.hit)return chosen(d.hit);if(d.lock)return openShop('hit');
  if(d.st)return stepOpt(d.st);if(d.adv)return advStart(+d.adv);if(d.lvi)return advIntro(+d.lvi);
  ({play:()=>newGame(G.mode),b1:()=>build(G.cur+1),next:()=>{if(G.mode==='net')return Net.start(G.round+1);G.round++;round()},final:()=>{const f=cupRank().slice(0,2);if(G.mode==='net')return Net.start(G.round+1,f);if(solo()&&f[1]===0)f.reverse();cupFinal(f);G.round++;round()},advmap:()=>{card();worldsIdle();advMap()},again:()=>G.mode==='net'?Net.set({ph:'lobby'}):newGame(G.mode),menu:()=>{Net.leave();menu()},shop:()=>openShop('hit'),
    make:()=>Net.enter(),join:()=>Net.enter($('codeIn').value),copy:()=>Net.copy(),go:()=>Net.start(1)})[d.do]?.()};

/* ===== 13. Shop, missions, rewarded ads ===== */
let tab='hit';const TABS={up:[['Upgrades','Upgrades','تطويرات'],UPS],mat:[['Material','Materials','مواد'],MATS],sh:[['Formen','Shapes','أشكال'],SHAPES],hit:[['Sabotage','Sabotage','تخريب'],HITS],tool:[['Tools','Tools','أدوات'],TOOLS],isl:[['Welten','Worlds','عوالم'],SKINS],look:[['Stil','Style','ستايل'],EYES],goal:[['Ziele','Goals','مهمات']]};
function openShop(t){tab=t;audio();$('shop').hidden=false;goods()}
let gT;function goods(){clearTimeout(gT);document.querySelector('#tabs [aria-selected=true]')?.dataset.t!==tab&&setTimeout(()=>document.querySelector('#tabs [aria-selected=true]')?.scrollIntoView({block:'nearest',inline:'center'}),0);document.querySelectorAll('#tabs button').forEach(b=>b.setAttribute('aria-selected',b.dataset.t===tab));let S=TABS[tab][1];if(tab==='look')S={...EYES,...LANDS};if(tab==='isl')S={...SKINS,...Object.fromEntries(SKIES.filter(k=>k.price).map(k=>[k.id,k]))};
  const left=Math.ceil((save.ad+45000-Date.now())/1000);$('watch').textContent=left>0?_('Nächste Werbung in Kürze','Next ad soon','الإعلان الجاي بعد شوي'):_('Werbung ansehen: +','Watch an ad: +','شاهد إعلان واربح ')+COINS.ad+_(' Münzen',' coins',' عملة');
  if(!S){$('goods').innerHTML=Object.entries(GOALS).map(([k,g])=>`<div class="item miss"><b>${g.t}</b>${save.done[k]?`<span class="own">${_('Geschafft','Done','تمّت')}</span>`:`<span class="own"><span class="coin">${g.c}</span> <span class="gem">3</span></span>`}</div>`).join('');return}
  if(tab==='up'){const ic={budget:TICON.cash,zeit:TICON.time,wucht:ICON.ball,panzer:TICON.shield,praez:UICON.praez,gurt:TICON.glue,muenz:UICON.muenz,rabatt:UICON.rabatt,glueck:UICON.glueck},icon=k=>ic[k]||TICON[UPS[k].ic]||UICON[UPS[k].ic],rep={w:'wood',s:'stone',m:'steel',g:'crystal',c:'rubber'};
    $('goods').innerHTML=`<p class="group">${_('Material verstärken','Strengthen materials','قوّي المواد')}</p>`+Object.entries(UPS).map(([k,o])=>{const n=save.up[k]||0,full=n>=o.max;return(k==='budget'?`<p class="group">${_('Fähigkeiten','Skills','المهارات')}</p>`:'')+`<div class="item"><div class="pic">${o.cl?`<img alt="" data-shot="block ${rep[k]}">`:icon(k)}</div><div><b>${o.n}</b><p>${o.t}</p><div class="pips">${Array.from({length:o.max},(_x,i)=>`<i class="${i<n?'on':''}"></i>`).join('')}</div></div>${full?`<span class="own">Max</span>`:`<button class="go gembtn gem" data-up="${k}" ${save.gems<upCost(k)?'disabled':''} aria-label="${o.n}: ${_('Stufe','level','مستوى')} ${n+1}">${upCost(k)}</button>`}</div>`}).join('')}
  else $('goods').innerHTML=Object.entries(S).filter(([,o])=>o.price||tab==='isl'||tab==='look').map(([k,o])=>{const look=tab==='look',own=!o.price||save.own[k],skin=look||SKINS[k]&&tab==='isl',cur=look?(EYES[k]?save.eye:save.land):save.skin;return`<div class="item ${tab==='isl'?'big':''}"><div class="pic">${tab==='hit'?ICON[k]:tab==='tool'?TICON[k]:look?(EYES[k]?`<img alt="" src="${eyeShot(k)}">`:landIcon(k)):`<img alt="" data-shot="${tab==='isl'?(skin?'isl '+k:'sky '+SKIES.findIndex(x=>x.id===k)):tab==='mat'?'block '+k:k+' wood'}">`}</div><div><b>${o.n}</b><p>${o.t}${tab==='mat'?`. ${_('Budget','Budget','الميزانية')} ${o.cost} · ${o.rho.toLocaleString(['de','en','en'][LI])} kg/m³`:''}</p>${tab==='tool'?`<b>${_('Du hast','You have','معك')} ${save.kit[k]||0}</b>`:''}</div>${own&&tab!=='tool'?(skin?(cur===k?`<span class="own">${_('Aktiv','Active','مستخدمة')}</span>`:`<button class="alt" data-skin="${k}">${_('Nutzen','Use','استخدم')}</button>`):`<span class="own">${_('Gekauft','Owned','معك')}</span>`):`<button class="go coin" data-buy="${k}" ${save.coins<priceOf(o)?'disabled':''}>${priceOf(o)}</button>`}</div>`}).join('');
  const next=()=>{const i=$('goods').querySelector('img[data-shot]:not([src])');if(!i||$('shop').hidden)return;const a=i.dataset.shot.split(' ');i.src=a[0]==='isl'?shotIsland(a[1]):a[0]==='sky'?shotSky(+a[1]):shot(...a);gT=setTimeout(next,10)};gT=setTimeout(next,0)}
$('tabs').onclick=e=>{const b=e.target.closest('button');if(b){tab=b.dataset.t;play('click');goods();$('goods').scrollTop=0}};
$('goods').onclick=e=>{const c=e.target.closest('[data-skin]');const u=e.target.closest('[data-up]');if(u){const k=u.dataset.up,p=upCost(k);if(save.gems<p||(save.up[k]||0)>=UPS[k].max)return;save.gems-=p;save.up[k]=(save.up[k]||0)+1;if(save.up[k]>=UPS[k].max&&!save.done.up5){save.done.up5=1;save.coins+=GOALS.up5.c;save.gems+=3}play('power');play('gem');store();toast(UPS[k].n+' '+_('Stufe','level','مستوى')+' '+save.up[k]);return}
  if(c&&tab==='look'){const k=c.dataset.skin;if(EYES[k]){save.eye=k;setEyes()}else save.land=k;play('power');store();return}
  if(c){save.skin=c.dataset.skin;play('power');store();goods();if(G.ph==='menu')demo();return}
  const b=e.target.closest('[data-buy]');if(!b)return;const k=b.dataset.buy,o=tab==='isl'?SKINS[k]||SKIES.find(x=>x.id===k):tab==='look'?EYES[k]||LANDS[k]:TABS[tab][1][k],tl=tab==='tool';if((!tl&&save.own[k])||save.coins<priceOf(o))return;save.coins-=priceOf(o);if(tl)save.kit[k]=(save.kit[k]||0)+1;else {save.own[k]=1;if(tab==='look'){if(EYES[k]){save.eye=k;setEyes()}else save.land=k}if(tab==='isl'&&SKINS[k]){save.skin=k;if(G.ph==='menu')demo()}}play('good');store();toast(_('Gekauft: ','Bought: ','صار معك: ')+o.n)};
document.querySelectorAll('#langs button').forEach((b,i)=>b.onclick=()=>{save.lang=i;audio();play('click');setLang(i);store();ui()});
const worldsIdle=()=>{menu();$('menu').hidden=true};
$('toAdv').onclick=()=>{audio();advMap()};$('advX').onclick=()=>{$('adv').hidden=true;menu()};$('advList').onclick=e=>{const b=e.target.closest('[data-lv]');if(b){play('click');advIntro(+b.dataset.lv)}};
$('toShop').onclick=$('purse').onclick=()=>openShop('up');
$('shut').onclick=()=>{$('shop').hidden=true;if(G.ph==='pick')pick(G.cur)};
/* Swap the body of this function for a real ad network's rewarded ad when the game has its own site.
   It must resolve to true only if the player watched to the end. */
function showRewardedAd(){return new Promise(res=>{let n=5;$('adn').textContent=n;$('adpic').innerHTML=ICON.meteor.replace(/<\/?svg[^>]*>/g,'');$('ad').hidden=false;const t=setInterval(()=>{if(document.hidden)return;$('adn').textContent=--n;if(n<=0){clearInterval(t);$('ad').hidden=true;res(true)}},1000)})}
$('watch').onclick=async()=>{if(Date.now()-save.ad<45000)return toast(_('Warte kurz bis zur nächsten Werbung','Wait a moment before the next ad','استنى شوي قبل الإعلان الجاي'));if(!$('ad').hidden)return;if(await showRewardedAd()){save.ad=Date.now();earn(COINS.ad);play('coin');toast('\u200e+'+COINS.ad+_(' Münzen',' coins',' عملة'))}};

/* ===== 13b. Adventure: 30 levels in five worlds, each ending with a boss =====
   k: goal type  h: height in metres  kg: tonnes  s: star points [x, y] in pixels  b: bridge height in pixels
   w: waves of danger ('walk' is the cow crossing your bridge)  t: seconds  max: pieces  par: pieces for the third star */
const CHAPS=[{n:['Der stille Wald','The quiet forest','الغابة الهادية'],sk:'wald',sky:0},{n:['Das grüne Dickicht','The green thicket','الأدغال الخضرا'],sk:'dschungel',sky:5},{n:['Ewiges Eis','Eternal ice','الجليد الأبدي'],sk:'eis',sky:4},{n:['Im Feuerland','Land of fire','أرض النار'],sk:'lava',sky:6},{n:['Dunkle Seite des Monds','Dark side of the moon','الجهة المظلمة من القمر'],sk:'mond',sky:2}];
const LV=[
 {n:['Erste Schritte','First steps','أول خطوة'],k:'h',h:3,w:[],t:75,max:12,par:4,m:['wood','walnut']},
 {n:['Gegenwind','Headwind','هوا قوي'],k:'h',h:4,w:['wind'],t:80,max:14,par:9,m:['wood','walnut','stone']},
 {n:['Griff nach dem Stern','Reach for the star','وصّل النجمة'],k:'star',s:[[0,-215]],w:[],t:75,max:10,par:5,m:['wood','stone']},
 {n:['Das goldene Ei','The golden egg','البيضة الذهبية'],k:'egg',w:['rocks'],t:80,max:12,par:5,m:['wood','walnut','stone'],x:['long']},
 {n:['Die Kuh muss rüber','The cow must cross','البقرة لازم تقطع'],k:'bridge',b:84,w:['walk'],t:90,max:12,par:4,m:['wood','walnut','stone'],x:['long']},
 {n:['Kuhkönigin Berta','Queen Berta the cow','الملكة بيرتا'],k:'h',h:6,w:['cow','cow','cow'],t:90,max:18,par:12,m:['wood','walnut','stone','iron'],boss:'queen'},
 {n:['Leicht wie eine Feder','Light as a feather','خفيف مثل الريشة'],k:'light',h:8,kg:9,w:[],t:90,max:18,par:12,m:['wood','bamboo','stone','iron']},
 {n:['Zwei Sterne','Two stars','نجمتين'],k:'star',s:[[-80,-120],[80,-120]],w:['wind'],t:90,max:14,par:6,m:['wood','stone','ziegel']},
 {n:['Unebener Boden','Uneven ground','أرض معوجة'],k:'h',h:4,w:['quake'],t:100,max:16,par:9,m:['wood','stone','rubber'],x:['long','trapez'],g:[[-90,0,70,24],[90,0,70,48]]},
 {n:['Hohe Schlucht','The tall gorge','الوادي العالي'],k:'bridge',b:164,w:['walk'],t:110,max:16,par:6,m:['wood','stone','bamboo'],x:['long']},
 {n:['Schutzdach','Safe roof','سقف الأمان'],k:'egg',w:['cow','rocks'],t:100,max:16,par:7,m:['wood','stone','rubber'],x:['long','arch'],rep:20},
 {n:['Der Sturmgeist','The storm spirit','روح العاصفة'],k:'h',h:4,w:['wind','tornado','bolt'],t:110,max:20,par:12,m:['wood','stone','rubber','iron'],boss:'storm',rep:20},
 {n:['Rutschpartie','Slippery business','زحليقة'],k:'h',h:4,w:['wind'],t:100,max:16,par:10,m:['eis','stone','bamboo']},
 {n:['Schwergewicht','Heavyweight','الوزن الثقيل'],k:'kg',kg:60,w:['quake'],t:90,max:14,par:7,m:['stone','iron','beton','wood']},
 {n:['Weit hinaus','Far out','لبعيد'],k:'star',s:[[150,-190]],w:[],t:110,max:14,par:6,m:['wood','iron','stone'],x:['long']},
 {n:['Ei auf dem Sockel','Egg on a pedestal','بيضة عالقاعدة'],k:'egg',g:[[0,0,60,60]],w:['cannon'],t:110,max:16,par:7,m:['stone','iron','wood'],x:['long']},
 {n:['Sparbrücke','Budget bridge','جسر التوفير'],k:'bridge',b:84,w:['quake','walk'],t:100,max:8,par:4,m:['walnut','rubber','stone'],x:['long']},
 {n:['Der Frostriese','The frost giant','عملاق الصقيع'],k:'h',h:4.5,w:['rocks','quake','rocks'],t:120,max:22,par:14,m:['stone','iron','wood','rubber'],x:['trapez'],boss:'frost',rep:20},
 {n:['Feuerregen','Rain of fire','مطر النار'],k:'h',h:5,w:['meteor'],t:110,max:20,par:14,m:['stone','iron','basalt','wood'],x:['trapez','mega']},
 {n:['Hoch und leicht','Tall and light','عالي وخفيف'],k:'light',h:11,kg:16,w:[],t:110,max:22,par:17,m:['bamboo','wood','carbon','stone']},
 {n:['Lavaboden','Lava floor','أرض بركانية'],k:'h',h:3,w:['ball'],t:120,max:20,par:10,m:['iron','stone','wood'],x:['long','trapez'],g:[[0,0,90,36]]},
 {n:['Sternenkette','Chain of stars','سلسلة نجوم'],k:'star',s:[[-110,-60],[0,-220],[110,-60]],w:['wind'],t:120,max:18,par:9,m:['stone','iron','rubber'],x:['tall','long']},
 {n:['Kanonenhagel','Cannon hail','وابل مدافع'],k:'egg',w:['cannon','cannon'],t:120,max:20,par:10,m:['iron','stone','beton'],x:['long','mega'],rep:25},
 {n:['Der Lavagolem','The lava golem','غوليم الحمم'],k:'h',h:4.5,w:['meteor','cannon','meteor'],t:130,max:26,par:18,m:['iron','steel','stone','basalt'],x:['trapez','mega'],boss:'golem',rep:25},
 {n:['Kleiner Sprung','One small step','خطوة صغيرة'],k:'h',h:12,w:['ufo'],t:130,max:26,par:20,m:['titan','carbon','alu','stone'],moon:1},
 {n:['Himmelsbrücke','Sky bridge','جسر السما'],k:'bridge',b:244,w:['walk'],t:140,max:22,par:9,m:['alu','titan','stone'],x:['long','tall'],moon:1},
 {n:['Anziehungskraft','Attraction','جاذبية'],k:'kg',kg:55,w:['magnet'],t:120,max:18,par:10,m:['stone','iron','marble','blei'],x:['mega','trapez']},
 {n:['Über dem Abgrund','Over the edge','فوق الهاوية'],k:'star',s:[[-150,-112],[150,-112]],w:['bolt'],t:130,max:18,par:9,m:['titan','rubber','stone'],x:['long','mega']},
 {n:['Letzte Zuflucht','Last refuge','آخر ملجأ'],k:'egg',w:['meteor','rocks','ball'],t:130,max:22,par:12,m:['steel','iron','stone','beton'],x:['long','mega','trapez'],rep:25},
 {n:['Das Mutterschiff','The mothership','السفينة الأم'],k:'h',h:5,w:['ufo','magnet','bolt','meteor'],t:150,max:32,par:14,m:['titan','stone','marble','rubber','iron'],x:['trapez','mega','tall'],boss:'ship',rep:25}];
const BOSS_T={queen:['Sie lässt dreimal Kühe regnen','She rains cows three times','بتنزّل بقر 3 مرات'],storm:['Wind, Tornado und Blitz','Wind, tornado and lightning','هوا وإعصار وبرق'],frost:['Fels und Beben im Wechsel','Boulders and quakes in turn','صخور وزلازل بالدور'],golem:['Meteore und Kanonen','Meteors and cannons','نيازك ومدافع'],ship:['Vier Angriffe, der härteste Kampf','Four attacks, the hardest fight','4 هجمات، أصعب معركة']};
const advLv=()=>G.mode==='adv'?LV[G.adv]:null,tn=v=>String(v).replace('.',LI?'.':',');
/* In the adventure each level lends its own materials and shapes */
const avail=(set,k)=>{const L=advLv();return !L?has(set,k):set===MATS?L.m.includes(k):!SHAPES[k].price||!!L.x?.includes(k)};
function goalText(L){const m=LI===2?'م':'m',t=LI===2?'طن':'t';return{h:_(`Bau einen Turm, der ${tn(L.h)} ${m} hoch stehen bleibt`,`Build a tower that is still ${L.h} ${m} tall at the end`,`ابنِ برج يضل طوله ${L.h} ${m} بالنهاية`),
  light:_(`Erreiche ${tn(L.h)} ${m} mit höchstens ${L.kg} ${t}`,`Reach ${L.h} ${m} with at most ${L.kg} ${t}`,`وصّل ${L.h} ${m} بوزن أقصاه ${L.kg} ${t}`),kg:_(`Mindestens ${L.kg} ${t} müssen stehen bleiben`,`At least ${L.kg} ${t} must stay standing`,`لازم يضل واقف ${L.kg} ${t} عالأقل`),
  star:L.s?.length>1?_('Berühre alle Sterne mit deinem Bau','Touch every star with your build','خلّي بناءك يلمس كل النجوم'):_('Berühre den Stern mit deinem Bau','Touch the star with your build','خلّي بناءك يلمس النجمة'),egg:_('Bau einen Schutz, damit das Ei heil bleibt','Build a shelter so the egg survives','ابنِ حماية عشان البيضة ما تنكسر'),
  bridge:_('Bau eine Brücke, über die die Kuh laufen kann','Build a bridge the cow can walk across','ابنِ جسر تقدر البقرة تمشي عليه')}[L.k]}
const starText=L=>[_('Ziel geschafft','Goal reached','حققت الهدف'),L.k==='h'||L.k==='light'?_(`${tn(L.h+1)} m geschafft`,`Reach ${L.h+1} m`,`وصلت ${L.h+1} م`):_('Ein Viertel der Zeit übrig','A quarter of the time left','ضل ربع الوقت'),_(`Höchstens ${L.par} Teile gesetzt`,`At most ${L.par} pieces placed`,`${L.par} قطع أو أقل`)];
const advOpen=i=>i===0||(save.adv[i-1]||0)>0,advSum=()=>Object.values(save.adv).reduce((a,b)=>a+b,0);
const STAR='<svg viewBox="0 0 24 24"><path d="M12 2l3 6.600 7.200.8-5.400 4.900 1.500 7.100L12 17.800 5.700 21.400l1.500-7.100L1.800 9.400 9 8.600z"/></svg>';
const stars3=n=>`<span class="stars" aria-label="${n}/3">${[0,1,2].map(i=>`<i class="${i<n?'on':''}">${STAR}</i>`).join('')}</span>`;
function advMap(){$('adv').hidden=false;$('advN').textContent=advSum()+'/'+LV.length*3;
  $('advList').innerHTML=CHAPS.map((c,q)=>`<section><div class="chap"><img alt="" data-shot="sky ${c.sky}"><img alt="" class="isl" data-shot="isl ${c.sk}"><h3>${_(...c.n)}</h3></div><div class="lvls">${LV.slice(q*6,q*6+6).map((L,j)=>{const i=q*6+j,o=advOpen(i);return`<button data-lv="${i}" class="${L.boss?'boss':''}" ${o?'':'disabled'}><b>${i+1}</b><span>${_(...L.n)}</span>${o?stars3(save.adv[i]||0):`<small>${_('Gesperrt','Locked','مقفول')}</small>`}</button>`}).join('')}</div></section>`).join('');
  const next=()=>{const i=$('advList').querySelector('img[data-shot]:not([src])');if(!i||$('adv').hidden)return;const [a,b]=i.dataset.shot.split(' ');i.src=a==='isl'?shotIsland(b):shotSky(+b);setTimeout(next,10)};setTimeout(next,0);
  const cur=LV.findIndex((_x,i)=>advOpen(i)&&!save.adv[i]);if(cur>5)$('advList').querySelector(`[data-lv="${cur}"]`)?.scrollIntoView({block:'center'})}
function advIntro(i){const L=LV[i];$('adv').hidden=true;$('menu').hidden=true;G.ph='setup';const hz=L.w.filter(k=>HITS[k]);
  card(`<h2>${i+1}. ${_(...L.n)}</h2><p class="goal">${goalText(L)}</p>${L.boss?`<p>${_(...BOSS_T[L.boss])}. ${_('Zwischen den Angriffen kannst du reparieren.','You can repair between attacks.','بتقدر تصلّح بين الهجمات.')}</p>`:''}
  ${hz.length?`<div class="danger">${hz.map(k=>`<div>${ICON[k]}<span>${HITS[k].n}</span></div>`).join('')}</div>`:''}
  <div class="sum"><span>${_('Zeit','Time','الوقت')}: <b>${L.t} s</b></span><span>${_('Teile','Pieces','القطع')}: <b>${L.max}</b></span><span>${_('Material','Materials','المواد')}: <b>${L.m.map(k=>MATS[k].n).join(', ')}</b></span></div>
  <div class="three">${starText(L).map(s=>`<div><i>${STAR}</i>${s}</div>`).join('')}</div>
  <div class="two stick"><button class="go" data-adv="${i}">${_('Los geht’s','Play','يلا')}</button><button class="soft" data-do="advmap">${_('Zurück','Back','رجوع')}</button></div>`);resize()}
function advStart(i){const L=LV[i],c=CHAPS[i/6|0];Object.assign(G,{mode:'adv',adv:i,wave:0,put:0,cup:null,teams:false,me:0,cur:0,round:1,wins:[0],pts:[0],got:0,ev:L.moon?'moon':null,o:{...OPT0,time:L.t,max:L.max,rounds:1,n:1}});G.P=[{n:save.nick||_('Du','You','إنت'),k:'me',sk:c.sk}];
  setTime(c.sky);mat=L.m[0];worlds();const w=W[0];w.cash=Math.round(L.max*9)+6*lvl(w,'budget');advSetup(w,L);build(0);banner(`${i+1}. ${_(...L.n)}`,goalText(L));play('power');if(L.boss)setTimeout(()=>G.adv===i&&play('roar'),900)}
/* Fixed scenery of a level: plinths, bridge towers, the egg and the stars */
function advSetup(w,L){const box=(x,y,a,h,m='granit')=>{const b=Bodies.rectangle(x,y,a,h,{isStatic:true,friction:.8,frictionStatic:1});b.solid=1;Composite.add(w.eng.world,b);w.solids.push(b);if(!scene)return;const k='sol'+a+'x'+h;
      if(!GEO[k]){const s=new T3.Shape([[-a/2,-h/2],[a/2,-h/2],[a/2,h/2],[-a/2,h/2]].map(p=>new T3.Vector2(...p)));GEO[k]=new T3.ExtrudeGeometry(s,{depth:58,bevelEnabled:true,bevelThickness:3,bevelSize:3,bevelOffset:-3,bevelSegments:4});GEO[k].translate(0,0,-29)}
      const q=new T3.Mesh(GEO[k],getMat(m));q.castShadow=q.receiveShadow=true;q.position.set(x,-y,0);w.view.p.add(q);q.geometry.shared=1;q.keep=1};
  for(const [x,y,a,h] of L.g||[])box(x,-y-h/2,a,h);
  if(L.k==='bridge')for(const x of[-129,129])box(x,-L.b/2,42,L.b,'ziegel');
  if(L.k==='egg'){const h=L.g?L.g[0][3]:0;w.egg=Bodies.fromVertices(0,-h-17,[Array.from({length:18},(_x,i)=>{const a=i/18*6.283;return{x:Math.sin(a)*(12.5-Math.cos(a)*1.5),y:-Math.cos(a)*16}})],{density:.0011,friction:.9,frictionStatic:2,frictionAir:.02});w.egg.egg=1;Composite.add(w.eng.world,w.egg)}
  w.stars=(L.s||[]).map(([x,y])=>({x,y,on:0}))}
const covered=(w,s)=>Query.point(pieces(w),s).length>0;
function advState(w){const L=advLv(),h=height(w)/M,t=weight(w)/1000,m=_(' m',' m',' م'),kg=LI===2?' طن':' t';
  if(L.k==='h')return{ok:h>=L.h-.02,text:`${mt(h*M)} / ${tn(L.h)}${m}`};if(L.k==='light')return{ok:h>=L.h-.02&&t<=L.kg,text:`${mt(h*M)} / ${tn(L.h)}${m} · ${tn(t.toFixed(1))} / ${L.kg}${kg}`};if(L.k==='kg')return{ok:t>=L.kg,text:`${tn(t.toFixed(0))} / ${L.kg}${kg}`};
  if(L.k==='star'){let n=0;for(const s of w.stars){s.on=covered(w,s);n+=s.on?1:0}return{ok:n===w.stars.length,text:`${n} / ${w.stars.length} ${_('Sterne','stars','نجوم')}`}}
  if(L.k==='egg')return{ok:!!w.egg,text:w.egg?_('Ei heil','Egg safe','البيضة سليمة'):_('Ei zerbrochen','Egg broken','البيضة انكسرت')};return{ok:!!w.crossed,text:w.crossed?_('Drüben!','Across!','قطعت!'):_('Brücke bauen','Build the bridge','ابنِ الجسر')}}
/* The cow walks from the left tower to the right one. She hops over small steps, but not over gaps */
function walkCow(w){const L=advLv();if(!w.walk){w.walk=w.cow=Bodies.rectangle(-130,-L.b-34,66,56,{density:.0012,friction:.05,frictionStatic:.05,inertia:Infinity,chamfer:{radius:9}});w.walk.lx=-130;w.walk.n=0;Composite.add(w.eng.world,w.cow);play('moo');return}
  const c=w.walk,p=c.position,gr=Math.abs(c.velocity.y)<.7;if(w.crossed||w.lost)return;if(w.ht<.6)return;Body.setVelocity(c,{x:gr?1.9:1.6,y:c.velocity.y});
  if(++c.n%16===0){if(gr&&p.x-c.lx<9)Body.setVelocity(c,{x:1.9,y:G.ev==='moon'?-3.7:-4.7});c.lx=p.x}
  if(p.x>120&&p.y<-L.b){w.crossed=1;Body.setVelocity(c,{x:0,y:0});play('good')}else if(p.y>-L.b+45||w.ht>15){w.lost=1;play('moo')}}
function advWave(){const L=advLv(),w=W[0],k=L.w[G.wave];G.ph='test';T=0;G.slowed=false;$('tags').textContent='';card();ui();w.before=height(w);w.ht=0;w.hit=k||'calm';w.lost=0;if(HITS[k]){arm(w,k);w.pw=0;if(k==='quake'||k==='wind')play(k);if(L.boss){w.lunge=1;play('roar')}}}
function advEnd(){const L=advLv(),w=W[0];T=0;const more=G.wave<L.w.length-1&&!(L.k==='egg'&&!w.egg);w.hit=null;w.ex=[];w.shake=0;Body.setPosition(w.isl,{x:0,y:30});
  if(more){G.wave++;const k=L.w[G.wave];if(k==='walk')return advWave();G.ph='build';G.t=L.rep||15;w.done=false;w.cash+=30;held=null;card();ui();banner(`${_('Angriff','Attack','هجوم')} ${G.wave+1}/${L.w.length}: ${HITS[k].n}`,_('Schnell reparieren!','Quick, repair!','بسرعة صلّح!'));return}
  const s=advState(w);let n=0;if(s.ok){n=1;const h=height(w)/M;if(L.k==='h'||L.k==='light'?h>=L.h+.98:(G.left0||0)>=L.t/4)n++;if(G.put<=L.par)n++}
  const go=()=>advCard(L,w,s,n);if(RPL===null&&startReplay(go))return;go()}
function advCard(L,w,s,n){const i=G.adv,old=save.adv[i]||0,plus=Math.max(0,n-old);let c=n?10+plus*15:3,gm=plus;if(L.boss&&n&&!old){c+=100;gm+=5}
  save.adv[i]=Math.max(old,n);const L0=levelOf(save.xp);save.xp+=Math.round((n?40+20*n:10)*(1+.1*(save.up.lern||0)));const L1=levelOf(save.xp);if(L1>L0){c+=25*(L1-L0);gm+=2*(L1-L0)}save.gems+=gm;c=earn(Math.round(c*(1+.1*(save.up.muenz||0))));
  G.ph='result';ui();if(n){confetti(w);play('good');if(L.boss)w.beaten=1}else play('bad');if(gm)setTimeout(()=>play('gem'),500);
  const st=starText(L);card(`<h2>${n?(L.boss?_('Boss besiegt!','Boss defeated!','هزمت الزعيم!'):_('Geschafft!','You did it!','نجحت!')):_('Nicht ganz!','Not quite!','قربت!')}</h2>${`<div class="big3">${stars3(n)}</div>`}<p>${s.text}</p>${n?'':`<p class="goal">${goalText(L)}</p>`}
  <div class="three">${st.map((q,k)=>{const h=height(w)/M,ok=n&&(k===0||k===1&&(L.k==='h'||L.k==='light'?h>=L.h+.98:(G.left0||0)>=L.t/4)||k===2&&G.put<=L.par);return`<div class="${ok?'ok':''}"><i>${STAR}</i>${q}</div>`}).join('')}</div>
  <div class="earn"><span>${_('Verdient','Earned','ربحت')}${L1>L0?` · ${_('Stufe','Level','مستوى')} ${L1}`:''}</span><span><span class="coin">\u200e+${c}</span>${gm?` <span class="gem">\u200e+${gm}</span>`:''}</span></div>
  <div class="two">${n&&LV[i+1]?`<button class="go" data-lvi="${i+1}">${_('Nächstes Level','Next level','المرحلة الجاية')}</button>`:`<button class="go" data-adv="${i}">${_('Nochmal','Try again','كمان مرة')}</button>`}<button class="soft" data-do="advmap">${_('Karte','Map','الخريطة')}</button></div>`)}
/* ----- Bosses: huge figures behind the island with the same living eyes ----- */
function bossMesh(k){const g=new T3.Group(),S=o=>new T3.MeshStandardMaterial(o),add=(geo,m,x,y,z,a,b=a,c=a,r=0)=>{const q=new T3.Mesh(geo,m);q.position.set(x,y,z);q.scale.set(a,b,c);q.rotation.z=r;q.castShadow=q.receiveShadow=true;g.add(q);return q},E3=[];shapes3();
  const eye=(x,y,z,R,i,lid)=>{const s=new T3.SphereGeometry(1,32,24),b=add(s,MAT.eye[i],x,y,z,R),l=add(new T3.SphereGeometry(1.08,28,14,0,Math.PI*2,0,Math.PI/2),S({color:lid,roughness:.6}),x,y,z,R);add(s,MAT.rim,x,y,z-R*.3,R*1.14);E3.push([b,l])};
  if(k==='queen'){const c=cowM.clone();c.visible=true;c.scale.setScalar(4.4);c.rotation.y=-.95;g.add(c);const gd=getMat('gold');add(new T3.CylinderGeometry(1,1,1,28,1,true),gd,82,168,96,34,20,34).material.side=T3.DoubleSide;for(let i=0;i<7;i++){const a=i/7*6.283;add(SG.spike,gd,82+Math.cos(a)*33,188,96+Math.sin(a)*33,7,26,7);add(new T3.SphereGeometry(1,14,10),MAT.eye[1],82+Math.cos(a)*34,203,96+Math.sin(a)*34,4)}}
  if(k==='storm'){const m=S({color:'#59636f',roughness:1}),d=S({color:'#3c444e',roughness:1});for(const [x,y,r] of [[0,60,96],[-84,40,66],[88,44,70],[-46,112,58],[52,116,60],[0,-6,74],[-60,-30,46],[58,-34,48],[0,-70,38],[10,-112,24]])add(SG.puff,y<-20?d:m,x,y,-20,r,r*.8,r*.7);eye(-36,66,52,21,0,'#59636f');eye(36,66,52,21,0,'#59636f');add(new T3.TorusGeometry(24,5,10,30,Math.PI),S({color:'#1a1e24'}),0,6,52,1,.7,1)}
  if(k==='frost'||k==='golem'){const ice=k==='frost',hd=vary(new T3.IcosahedronGeometry(1,5),v=>v.multiplyScalar(.82+.34*n3(v.x*2.1,v.y*2.3,v.z*1.9))),m=ice?new T3.MeshPhysicalMaterial({color:'#a9cfe2',normalMap:tex('rock').nrm,roughness:.22,clearcoat:1}):S({color:'#3a3034',map:tex('rock').map,normalMap:tex('rock').nrm,roughness:.9,emissive:'#ff4a24',emissiveMap:tex('veins').map,emissiveIntensity:2.2}),n=ice?S({color:'#eef6fb',roughness:.9}):m;
    add(hd,m,0,40,-10,112,120,82);add(hd,m,-128,-52,0,48,44,44,.4);add(hd,m,128,-52,0,48,44,44,-.4);add(hd,m,0,84,48,78,16,26);eye(-36,56,72,19,ice?0:2,ice?'#8fb9cf':'#4a3a3c');eye(36,56,72,19,ice?0:2,ice?'#8fb9cf':'#4a3a3c');
    if(ice)for(let i=0;i<11;i++)add(SG.spike,m,(i-5)*15,-46-Math.abs(5-i)*-5,58-Math.abs(i-5)*4,9,74-Math.abs(i-5)*8,9,Math.PI);else for(let i=0;i<9;i++)add(SG.spike,m,(i-4)*24,146-Math.abs(i-4)*13,-10,13,62-Math.abs(i-4)*5,13,-(i-4)*.13);add(SG.puff,n,0,ice?150:-60,-20,ice?86:50,ice?34:24,60)}
  if(k==='ship'){const u=XGmake().ufo();u.scale.setScalar(3.5);u.children[3].visible=false;g.add(u);eye(0,58,46,34,3,'#59647a')}
  g.eyes=E3;return g}
function drawAdv(w,v,t){const L=advLv();if(!L)return;
  if(L.boss&&!v.boss){v.boss=bossMesh(L.boss);v.g.add(v.boss);v.bk=0}
  if(v.boss){v.bk+=((w.beaten?-.6:1)-v.bk)*.025;w.lunge=(w.lunge||0)*.96;const b=v.boss,z=L.boss==='ship'?300:150;b.position.set(calm?0:Math.sin(t*.45)*42,-430+(z+430)*v.bk+(calm?0:Math.sin(t*1.1)*9)+height(w)*.28,-270+w.lunge*110);b.rotation.z=(calm?0:Math.sin(t*.7)*.035)+(w.beaten?.5:0);b.rotation.x=w.lunge*.22;
    const h=height(w)*.5;for(const [e,l] of b.eyes){const dy=(h-b.position.y-e.position.y)/300;e.rotation.set(clamp(-dy*.6,-.5,.6),clamp(-(b.position.x+e.position.x)/260,-.5,.5),0);const q=(t%5.1)<.14;l.rotation.x=q?.6:w.beaten?.35:-.42+w.lunge*.35;l.rotation.z=(e.position.x>0?1:-1)*(L.boss==='ship'?0:.24)}}
  if(w.egg){const m=pool(v,'egg',0,()=>{const g=new T3.SphereGeometry(1,28,22),q=new T3.Mesh(g,new T3.MeshPhysicalMaterial({color:'#f3d98a',roughness:.28,clearcoat:.8,metalness:.35,normalMap:tex('turf').nrm,normalScale:new T3.Vector2(.25,.25)}));q.castShadow=true;return q});m.position.set(w.egg.position.x,-w.egg.position.y,0);m.rotation.z=-w.egg.angle;m.scale.set(13,16.500,13)}
  w.stars.forEach((s,i)=>{const m=pool(v,'star',i,()=>{const p=[];for(let k=0;k<10;k++){const a=k*Math.PI/5+Math.PI/2,r=k%2?6:14;p.push(new T3.Vector2(Math.cos(a)*r,Math.sin(a)*r))}const q=new T3.Mesh(new T3.ExtrudeGeometry(new T3.Shape(p),{depth:4,bevelEnabled:true,bevelSize:1.2,bevelThickness:1.2,bevelSegments:2}),new T3.MeshStandardMaterial({metalness:.8,roughness:.25}));return q});m.position.set(s.x,-s.y,32);m.rotation.y=calm?0:t*1.4;m.material.color.set(s.on?'#8fe0b8':'#e8c667');m.material.emissive.set(s.on?'#2f9a68':'#8a6416');m.material.emissiveIntensity=s.on?1.6:.9});
  if(L.k==='h'||L.k==='light'){const m=pool(v,'line',0,()=>new T3.Mesh(new T3.BoxGeometry(320,1.6,1.6),new T3.MeshBasicMaterial({transparent:true,opacity:.75})));m.position.set(0,L.h*M,26);m.material.color.set(height(w)>=L.h*M?'#8fe0b8':'#f2f4f4')}}

/* ===== 13c. Slow-motion replay: the test is recorded, then its biggest collapse is shown up close ===== */
let REC=[],RPL=null;
const posed=o=>o&&{x:o.position.x,y:o.position.y,a:o.angle};
function record(){REC.push(W.map(w=>({b:w.eng.world.bodies.filter(b=>b.mat).map(b=>[b,b.position.x,b.position.y,b.angle]),i:w.isl.position.x,cow:posed(w.cow),ball:posed(w.ball),rock:posed(w.rock),piv:w.piv,ex:w.ex.map(e=>({k:e.k,x:e.b?e.b.position.x:e.x,y:e.b?e.b.position.y:e.y,a:e.b?e.b.angle*100:e.a,r:e.b?.circleRadius})),fx:w.fx})))}
function startReplay(cb){const N=REC.length;if(calm||N<40){REC=[];return false}let top={e:0};
  W.forEach((w,i)=>{for(let f=0;f<N-16;f+=2){const m=new Map(REC[f+16][i].b.map(q=>[q[0],q]));let e=0,x=0,y=0;for(const q of REC[f][i].b){const p=m.get(q[0]),d=p?Math.max(0,p[2]-q[2]):60;if(d<6)continue;const v=Math.min(d,160);e+=v;x+=v*q[1];y+=v*q[2]}if(e>top.e)top={e,i,f,x:x/e,y:y/e}}});
  if(top.e<130){REC=[];return false}
  const last=REC[N-1].map(w=>w.b);RPL={cb,i:top.i,x:clamp(top.x,-120,120),y:top.y,f:Math.max(0,top.f-9),end:Math.min(N-1,top.f+30),last,side:Math.random()<.5?-1:1,t:0,fx:-1};G.ph='replay';card();ui();$('cine').hidden=false;$('cineT').textContent=(G.mode==='adv'?'':name2(top.i)+' · ')+_('Zeitlupe','Slow motion','إعادة بطيئة');if(ac){noise('lowpass',420,90,2.6,.55,0,1);noise('lowpass',160,60,2.4,.8,1.2,1)}return true}
function playReplay(dt){const R=RPL;R.t+=dt;R.f+=dt*20*.36;const f=Math.min(R.f,R.end-.001),a=Math.floor(f),k=f-a,A=REC[a],B=REC[a+1]||A;
  W.forEach((w,i)=>{const p=A[i],q=new Map(B[i].b.map(x=>[x[0],x]));w.show=p.b.map(([b,x,y,r])=>{const n=q.get(b)||[b,x,y,r];b.position.x=mix(x,n[1],k);b.position.y=mix(y,n[2],k);b.speed=Math.hypot(n[1]-x,n[2]-y)/3;b.angle=mix(r,n[3],k);return b});w.isl.position.x=mix(p.i,B[i].i,k);
    for(const z of['cow','ball','rock']){const u=p[z],n=B[i][z]||u;w[z]=u?{position:{x:mix(u.x,n.x,k),y:mix(u.y,n.y,k)},angle:mix(u.a,n.a,k)}:null}w.piv=p.piv;w.ex=p.ex;
    if(a!==R.fx&&p.fx&&p.fx!==(REC[Math.max(0,a-1)][i].fx)){const [,z,x,y]=p.fx;if(z==='z')zap(w,x,y);if(z==='m')fire(w,x,y)}});R.fx=a;
  if(R.f>=R.end)endReplay()}
function endReplay(){const R=RPL;if(!R)return;RPL=null;REC=[];$('cine').hidden=true;W.forEach((w,i)=>{w.show=null;w.cow=w.ball=w.rock=null;w.ex=[];for(const [b,x,y,a] of R.last[i]){b.position.x=x;b.position.y=y;b.angle=a;b.speed=0}if(!w.remote)w.isl.position.x=0});R.cb()}
$('cine').onclick=()=>endReplay();

/* ===== 13d. Cup: a league table over the group rounds, then the top two play one final ===== */
const cupOn=()=>!!G.cup;
function cupPlace(r){const n=G.P.length,o=G.P.map((_x,i)=>i).sort((a,b)=>r[b].tot-r[a].tot);o.forEach((i,q)=>{const same=o.findIndex(j=>r[j].tot===r[i].tot);G.cup.tp[i]+=n-1-same})}
const cupRank=()=>G.cup.tp.map((_x,i)=>i).sort((a,b)=>G.cup.tp[b]-G.cup.tp[a]||G.cup.pts[b]-G.cup.pts[a]);
function cupFinal(f){const C=G.cup;C.fin=f;C.P=C.P||G.P;G.P=f.map(i=>C.P[i]);const me=C.P.findIndex(p=>p.k==='me');G.me=G.mode==='local'?0:f.indexOf(me);G.wins=[0,0];G.pts=[0,0]}
const CUPI='<svg viewBox="0 0 64 56"><path d="M18 4h28v14a14 14 0 0 1-28 0z" fill="#d9bd74"/><path d="M18 8H8q0 14 12 15M46 8h10q0 14-12 15" fill="none" stroke="#d9bd74" stroke-width="4"/><path d="M29 30h6v10h-6z" fill="#b09552"/><path d="M20 40h24l3 10H17z" fill="#d9bd74"/><path d="M24 8v9a8 8 0 0 0 4 6" stroke="#fff6da" stroke-width="3" fill="none" stroke-linecap="round"/></svg>';
function cupEnd(win,me){const C=G.cup,f=C.fin,o=cupRank().filter(i=>!f.includes(i)),pod=[f[win],f[1-win],o[0]],nm=i=>esc(C.P[i].n),place=me<0?-1:pod.indexOf(me);
  return{place,name:nm(f[win]),html:`<div class="podium">${[1,0,2].map(k=>pod[k]===undefined?'':`<div class="p${k+1}">${k===0?CUPI:''}<b>${nm(pod[k])}</b><i style="background:${PCOL[pod[k]%6]}">${k+1}</i></div>`).join('')}</div>`}}

/* ===== 14. Dragging pieces: pointer, touch and keyboard ===== */
const toW=(px,py)=>{const w=W[G.cur];return{x:(px-Wd/2)/cam.s+cam.x-w.ox,y:(py-cam.by)/cam.s+w.oy}};
const toS=(w,x,y)=>({x:(x+w.ox-cam.x)*cam.s+Wd/2,y:(y-w.oy)*cam.s+cam.by});
function aim(){if(!held)return;held.x=clamp(held.x,-190,190);held.b=makePiece(held.sh,held.mat,held.rot);held.l=landing(W[G.cur],held.b,Math.round(held.x/3)*3,held.y);
  /* Precision upgrade: gently pull the piece to the middle of what is below it */
  const p=lvl(W[G.cur],'praez');if(p&&held.l.ok){const b=held.b,y=held.l.y,q=pieces(W[G.cur]).filter(o=>Math.abs(o.bounds.min.y-(y+b.bounds.max.y-b.position.y))<5&&o.bounds.max.x>b.bounds.min.x&&o.bounds.min.x<b.bounds.max.x);if(q.length){const m=q.reduce((a,o)=>a+o.position.x,0)/q.length;if(Math.abs(m-held.l.x)<2+p*4){const l=landing(W[G.cur],b,m,held.y);if(l.ok)held.l=l}}}}
function hold(s,x,y,pid){held={sh:s.sh,mat:s.mat,rot:s.rot,x,y,pid};aim();trayUI()}
const pmax=w=>G.o.max+lvl(w,'gross');
const full=w=>pieces(w).length+w.fall.length>=pmax(w)&&(toast(_('Maximale Teile erreicht: ','Piece limit reached: ','وصلت أكبر عدد قطع: ')+pmax(w)),true);
function drop(){const w=W[G.cur],h=held;held=null;
  if(h.l.ok&&w.cash>=cost(h.mat,h.sh)&&!full(w)){w.cash-=cost(h.mat,h.sh);h.glue=w.glue;w.glue=Math.max(0,w.glue-1);kitUI();G.put=(G.put||0)+1;w.fall.push({s:h,x:h.l.x,y:h.l.top,ty:h.l.y,mine:1});hintDone=true}
  else if(!h.l.ok)toast(_('Teil zurückgelegt, Budget erstattet','Piece returned, budget refunded','رجعت القطعة ومصاريها'));trayUI()}
$('shapes').addEventListener('pointerdown',e=>{const b=e.target.closest('.sh');if(!b||b.disabled||G.ph!=='build'||held&&held.pid!=null)return;e.preventDefault();audio();
  const p=toW(e.clientX,e.clientY);hold({sh:b.dataset.s,mat,rot},p.x,p.y,e.pointerId);held.px=e.clientX;held.py=e.clientY;held.fresh=true;held.lift=e.pointerType==='mouse'?0:64;held.hide=true;held.id0=e.pointerId});
$('shapes').addEventListener('wheel',e=>{if(e.deltaY){$('shapes').scrollLeft+=e.deltaY;e.preventDefault()}},{passive:false});$('mats').addEventListener('wheel',e=>{if(e.deltaY){$('mats').scrollLeft+=e.deltaY;e.preventDefault()}},{passive:false});
$('shapes').addEventListener('click',e=>{const b=e.target.closest('.sh');if(b&&!e.detail&&!held&&G.ph==='build')hold({sh:b.dataset.s,mat,rot},0,-height(W[G.cur])-90,null)});
let grab=null;
cv.addEventListener('pointerdown',e=>{if(G.ph!=='build')return;e.preventDefault();audio();const p=toW(e.clientX,e.clientY),w=W[G.cur],lift=e.pointerType==='mouse'?0:64;
  if(!held&&w.rain.length&&catchCoin(e.clientX,e.clientY))return;
  if(held){if(held.pid!=null)return;held.pid=e.pointerId;held.lift=lift;move(e);return}
  const b=Query.point(pieces(w),p)[0];if(!b)return;
  grab={b,px:e.clientX,py:e.clientY,pid:e.pointerId,lift}});
function move(e){const p=toW(e.clientX,e.clientY-held.lift);held.x=p.x;held.y=p.y;held.hide=false;aim()}
addEventListener('pointermove',e=>{if(G.ph!=='build')return;
  if(grab&&grab.pid===e.pointerId&&Math.hypot(e.clientX-grab.px,e.clientY-grab.py)>8){const b=grab.b,w=W[G.cur],l=grab.lift;grab=null;if(!pieces(w).includes(b))return;Composite.remove(w.eng.world,b);unstick(w,b);w.cash+=cost(b.mat,b.sh);
    const r=((Math.round(b.angle/(Math.PI/2))%4)+4)%4;hold({sh:b.sh,mat:b.mat,rot:r},b.position.x,b.position.y,e.pointerId);held.lift=l}
  if(!held||held.pid!==e.pointerId)return;
  if(held.fresh&&Math.hypot(e.clientX-held.px,e.clientY-held.py)<8)return;held.fresh=false;move(e)});
function up(e){if(grab&&grab.pid===e.pointerId)grab=null;if(!held||held.pid!==e.pointerId)return;
  if(held.fresh&&e.type==='pointercancel'){held=null;return trayUI()}          // the finger was scrolling the row
  if(held.fresh){held.fresh=false;held.pid=null;held.hide=false;held.x=0;held.y=-height(W[G.cur])-90;aim();return toast(_('Tippe ins Feld und bewege das Teil','Touch the field and move the piece','المس الساحة وحرّك القطعة'))}
  const r=$('tray').getBoundingClientRect();if(e.type==='pointercancel'||e.clientY>r.top){held=null;toast(_('Teil zurückgelegt, Budget erstattet','Piece returned, budget refunded','رجعت القطعة ومصاريها'));return trayUI()}drop()}
addEventListener('pointerup',up);addEventListener('pointercancel',up);
addEventListener('contextmenu',e=>e.preventDefault());
addEventListener('keydown',e=>{if(e.target.tagName==='INPUT'){if(e.key==='Enter')$('card').querySelector('[data-do=join]')?.click();return}if(G.ph!=='build'||!$('shop').hidden)return;if(e.code==='KeyR')return turn();if(!held)return;
  const d={ArrowLeft:[-6,0],ArrowRight:[6,0],ArrowUp:[0,-12],ArrowDown:[0,12]}[e.key];
  if(d){e.preventDefault();held.x+=d[0];held.y+=d[1];aim()}else if((e.key==='Enter'||e.key===' ')&&held.pid==null){e.preventDefault();drop()}});
cv.addEventListener('wheel',()=>{if(held)turn()},{passive:true});

/* ===== 15. Camera and drawing. The camera shifts like an architect's lens, so screen and physics stay aligned at z=0 ===== */
let Wd=0,Hd=0,cam=null,box={t:0,b:0},gr={c:1,r:1,h:0};
function resize(){if(!R3||!env3)return;const r=$('app').getBoundingClientRect(),q=e=>e.getBoundingClientRect().height;
  if(r.width&&(r.width!==Wd||r.height!==Hd)){Wd=r.width;Hd=r.height;R3.setPixelRatio(Math.min(LOW?1.2:1.8,devicePixelRatio||1));R3.setSize(Wd,Hd,false);valley();cam=null}
  const ph=G.ph,hd=$('hud').hidden?0:q($('hud'));$('app').style.setProperty('--tray',q($('tray'))+'px');$('app').style.setProperty('--hud',(hd?hd+4:14)+'px');box.t=ph==='menu'?q($('menu').firstElementChild)+4:hd+8;
  const c=$('card'),mid=$('veil').className==='mid';box.b=ph==='menu'&&!$('menu').hidden?q($('menu').lastElementChild):ph==='build'?q($('tray'))+(G.o.kit==='off'?0:58):!$('veil').hidden&&!mid?Math.min(q(c)+12,Hd*.62):0}
/* Islands sit in a grid: side by side on a wide screen, two columns on a phone */
function grid(k){const n=W.length,wide=Wd>Hd*1.05,c=n<=2?n:wide?(n<=4?n:3):2,r=Math.ceil(n/c),H=Math.max(...W.map(height));gr={c,r,H,h:r>1?Math.max(430,H+300):0};
  W.forEach((w,i)=>{const row=Math.floor(i/c),inRow=row===r-1?n-c*row:c,x=((inRow-1)/2-i%c)*GAP*(LI===2?1:-1),y=(r-1-row)*gr.h;w.ox=x;w.oy+=(y-w.oy)*k})}
const focused=()=>(G.ph==='build'||G.ph==='wait')&&!(W.length===2&&G.mode!=='local'&&Wd>=900);
let sway=0;
const advTop=()=>{const L=advLv();return!L||!W[0]||G.ph==='menu'?0:L.k==='h'||L.k==='light'?L.h*M+(L.boss?150:20):L.k==='star'?Math.max(...L.s.map(q=>-q[1]))+30:L.k==='bridge'?L.b+70:L.boss?200:80};
function layout(t){grid(.12);const one=focused(),b=G.ph==='build',H=Math.max(advTop(),one?height(W[G.cur]):gr.H),o=one?W[G.cur]:null;
  let need=G.ph==='menu'?H+24:Math.max(b?360:260,H+(b?170:90)),top=Math.max(120,Hd-box.t-box.b),s=Math.min(Wd/(one?370:gr.c*GAP-50),top/(need+(one?0:(gr.r-1)*gr.h)+70),1.8),x=o?o.ox:0,f=o?o.oy:0,base=Hd-box.b-(G.ph==='test'||G.ph==='wait'?150:74)*s;
  if(RPL){const w=W[RPL.i];s=Math.min(Wd/330,Hd/520,2.4);x=w.ox+RPL.x*.6;f=w.oy;base=Hd*.56-RPL.y*s}
  if(!cam)cam={s,x,f,base};else for(const [k,v] of [['s',s],['x',x],['f',f],['base',base]])cam[k]+=(v-cam[k])*(calm?1:.09);cam.by=cam.base+cam.f*cam.s;
  const e=calm?0:Math.max(...W.map(w=>(w.jolt=(w.jolt||0)*.86,(w.shake||0)+w.jolt)))*(W.length>2?.6:1),jx=e*rnd(-3,3),jy=e*rnd(-3,3),mid=(cam.by-Hd/2)/cam.s,ex=cam.x+(calm?0:Math.sin(t*.35)*46)+(sway+=((RPL?RPL.side*(420-RPL.t*150):0)-sway)*.08),ey=mid+150,D=1500,n=60,k=n/D;
  camera.position.set(ex,ey,D);camera.updateMatrixWorld();
  const l=-Wd/2/cam.s+cam.x-ex+jx,r=Wd/2/cam.s+cam.x-ex+jx,tp=cam.by/cam.s-ey+jy,bt=(cam.by-Hd)/cam.s-ey+jy;
  camera.projectionMatrix.makePerspective(l*k,r*k,tp*k,bt*k,n,5200);camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
  bgMat.uniforms.o.value.set((ex*.00004+jx*.0004),jy*.0004);
  const c=sun.shadow.camera,hh=Hd/2/cam.s+180,q=Wd/2/cam.s+120;sun.target.position.set(cam.x,mid,0);sun.position.set(cam.x-520,mid+760,620);fill.target.position.set(cam.x,mid,0);fill.position.set(cam.x+260,mid+240,900);if(Math.abs(c.right-q)>30||Math.abs(c.top-hh)>40){c.left=-q;c.right=q;c.top=hh;c.bottom=-hh;c.near=100;c.far=3200;c.updateProjectionMatrix()}}
function sync(m,b,z=0){m.position.set(b.position.x,-b.position.y,z);m.rotation.z=-b.angle}
/* Living eyes: real eyeballs in sockets with lids. They look around, follow what matters, blink and panic. All eyes are drawn in a few batches */
let eyeM=[],lidM,rimM,eyeN=[0,0,0,0],lidN=0;const E=new T3.Object3D(),F=new T3.Object3D();
function eyesInit(){const I=(g,m,n)=>{const q=new T3.InstancedMesh(g,m,n);q.frustumCulled=false;q.count=0;scene.add(q);return q},S=new T3.SphereGeometry(1,24,18);
  eyeM=MAT.eye.map(m=>I(S,m,560));lidM=I(new T3.SphereGeometry(1.1,22,12,0,Math.PI*2,0,Math.PI/2),MAT.lid,1100);lidM.setColorAt(0,col('#fff'));rimM=I(new T3.SphereGeometry(1.26,18,12),MAT.rim,560);F.add(E)}
const SIZE={beam:6.6,long:6.2,pillar:5.3,tall:5.8,block:9.6,roof:8,arch:7.4,mini:6.6,mega:12,rampe:6,trapez:8.6,hexa:8.6,rad:8.4,ell:4.9,tee:6,uu:6,stufe:7},lidC={};
function eyes(w,b,t,x,y,scale=1){const S=SHAPES[b.sh],m=MATS[b.mat],R=SIZE[b.sh]*scale,z=S.up?20:23,a=-b.angle,up=b.angle-b.rot*Math.PI/2,tilt=Math.abs(Math.sin(up));
  const bad=b.speed>1.4||tilt>.2||(G.ph==='test'&&w.ht<5.5),joy=G.ph==='result'&&!bad&&tilt<.1,id=(b.id||7)*1.7,tx=held&&!held.hide&&w===W[G.cur]?held:w.cow?w.cow.position:w.rock?w.rock.position:w.ball?w.ball.position:null;
  let dx=Math.sin(t*.7+id)*.5+Math.sin(t*.23+id*3)*.4,dy=Math.cos(t*.5+id*2)*.3;if(tx){dx=tx.x-b.position.x;dy=tx.y-b.position.y;const d=Math.hypot(dx,dy)||1;dx/=d;dy/=d}
  const c=Math.cos(up),s=Math.sin(up),lx=dx*c+dy*s,ly=-dx*s+dy*c,k=((t+id)%4.7),bl=!bad&&(k<.14||(k>.3&&k<.4&&id%3<1)),ex=S.eye?offs[b.sh][0]+S.eye[0]:0,ey=S.eye?-(offs[b.sh][1]+S.eye[1]):0,ca=Math.cos(a),sa=Math.sin(a);
  F.position.set(x+ex*ca-ey*sa,y+ex*sa+ey*ca,z-R*.28);F.rotation.set(0,0,-up);
  const jit=bad&&!calm?rnd(-.35,.35):0,q=m.iris,lc=lidC[b.mat]=lidC[b.mat]||col(m.lid);
  for(const h of[-1,1]){const px=h*R*1.17+jit;
    E.position.set(px,0,-R*.22);E.rotation.set(0,0,0);E.scale.set(R,R,R*.7);F.updateMatrixWorld();rimM.setMatrixAt(rimM.count++,E.matrixWorld);
    E.position.z=0;E.scale.setScalar(R*(bad?1.1:1));E.rotation.set(ly*.5,lx*.55-h*.06,0);F.updateMatrixWorld();if(eyeN[q]<560)eyeM[q].setMatrixAt(eyeN[q]++,E.matrixWorld);
    const open=bl?.62:bad?-1.3:joy?-.62:-.62+.16*Math.sin(id),lo=bl?.55:joy?.08:bad?1.4:.95+.12*Math.cos(id);
    E.rotation.set(open,0,bad?0:h*-.1);F.updateMatrixWorld();if(lidN<1098){lidM.setMatrixAt(lidN,E.matrixWorld);lidM.setColorAt(lidN++,lc)}
    E.rotation.set(lo,0,Math.PI);F.updateMatrixWorld();if(lidN<1098){lidM.setMatrixAt(lidN,E.matrixWorld);lidM.setColorAt(lidN++,lc)}}}
let gh=null,hm=null,hk='',goldG;
function draw(t){if(!W.length||!R3||!env3)return;layout(t);eyeN=[0,0,0,0];lidN=0;rimM.count=0;
  for(const w of W){const v=w.view,seen=new Set();v.g.position.set(w.ox,w.oy,0);for(const k in v.pool)for(const o of v.pool[k])o.on=false;
    if(w.remote&&!w.show)follow(w);if(G.mode==='adv'&&G.ph!=='menu')drawAdv(w,v,t);v.p.position.x=w.isl.position.x;v.g.cliff.position.x=w.isl.position.x*.5;v.live?.(t);
    for(const b of w.show||w.eng.world.bodies){if(!b.mat)continue;seen.add(b);let m=v.m.get(b);if(!m){m=mesh(b.sh,b.mat,b.id%3);v.m.set(b,m);v.g.add(m)}sync(m,b);eyes(w,b,t,b.position.x+w.ox,w.oy-b.position.y)}
    for(const f of w.fall){seen.add(f);let m=v.m.get(f);if(!m){m=mesh(f.s.sh,f.s.mat);m.rotation.z=-f.s.rot*Math.PI/2;v.m.set(f,m);v.g.add(m)}m.position.set(f.x,-f.y,0);eyes(w,{...f.s,angle:f.s.rot*Math.PI/2,speed:9,position:f,id:3},t,f.x+w.ox,w.oy-f.y)}
    for(const [b,m] of v.m)if(!seen.has(b)){v.g.remove(m);v.m.delete(b);tidy(m)}
    if(w.cow)sync(pool(v,'cow',0,()=>show(cowM.clone())),w.cow);if(w.ball)sync(pool(v,'ball',0,()=>show(ballM.clone())),w.ball);if(w.rock){const m=pool(v,'rock',0,()=>show(rockM.clone()));sync(m,w.rock);m.rotation.y=t*5}
    if(w.ball){const b=w.ball.position,p=w.piv,L=Math.hypot(b.x-p.x,b.y-p.y)||1;for(let k=0;k<13;k++){const q=pool(v,'link',k,()=>new T3.Mesh(linkG,MAT.iron2)),f=k/13*(L-30)/L;q.position.set(mix(p.x,b.x,f),-mix(p.y,b.y,f),0);q.rotation.order='ZYX';q.rotation.set(0,k%2*Math.PI/2,Math.atan2(b.x-p.x,b.y-p.y));q.scale.set(1,1.9,1)}}
    drawExtra(w,v,t);const d=v.g.dome;d.visible=!!w.shield;if(d.visible){d.scale.set(168,Math.max(110,height(w)+40),110);MAT.dome.opacity=.15+.06*Math.sin(t*2.4)}
    w.rain.forEach((c,k)=>{const m=pool(v,'coin',k,()=>{goldG=goldG||new T3.CylinderGeometry(13,13,4,28).rotateX(Math.PI/2);return new T3.Mesh(goldG,getMat('gold'))});m.position.set(c.x,-c.y,34);m.rotation.y=t*3+c.a});
    let gi=0;for(const c of w.eng.world.constraints)if(c.label==='glue'){const p=Constraint.pointBWorld(c),m=pool(v,'goo',gi++,()=>new T3.Mesh(rimM.geometry,MAT.goo));m.position.set(p.x,-p.y,21);m.scale.set(5.5,3.5,4)}
    for(const k in v.pool)for(const o of v.pool[k])o.visible=o.on}
  const on=held&&!held.hide,k=on?held.sh+held.mat+held.rot+held.l.ok:'';
  if(k!==hk){hk=k;for(const m of[hm,gh])if(m){scene.remove(m);tidy(m)}hm=gh=null;if(on){hm=held.l.ok?mesh(held.sh,held.mat):new T3.Mesh(geo(held.sh),MAT.bad);hm.rotation.z=-held.rot*Math.PI/2;scene.add(hm);if(held.l.ok){gh=new T3.Mesh(geo(held.sh),MAT.ghost);gh.add(new T3.LineSegments(EDGE[held.sh],MAT.line));gh.rotation.z=hm.rotation.z;scene.add(gh)}}}
  if(hm){const l=held.l,w=W[G.cur],x=(l.ok?l.x:held.x)+w.ox,y=w.oy-Math.min(held.y,l.top);hm.position.set(x,y,4);if(gh)gh.position.set(l.x+w.ox,w.oy-l.y,0);eyes(w,{sh:held.sh,mat:held.mat,rot:held.rot,angle:held.rot*Math.PI/2,speed:0,id:5,position:{x:0,y:0}},t,x,y)}
  eyeM.forEach((m,i)=>{m.count=eyeN[i];m.instanceMatrix.needsUpdate=true});lidM.count=lidN;lidM.instanceMatrix.needsUpdate=rimM.instanceMatrix.needsUpdate=true;if(lidM.instanceColor)lidM.instanceColor.needsUpdate=true;
  drawParts();for(const b of bolts){b.l-=.05;b.visible=calm||b.l>.6||b.l%.2>.1;if(b.l<=0){scene.remove(b);b.traverse(o=>o.geometry?.dispose())}}bolts=bolts.filter(b=>b.l>0);
  flash.t=Math.max(0,(flash.t||0)-.06);flash.intensity=flash.t*7;
  for(const s of mist){const[a,y,z]=s.mist;s.position.set(((a+(calm?0:t*9)+700)%1400)-700+cam.x,y,z)}
  weather(t);R3.setClearColor(0,1);R3.clear();R3.render(bgScene,bgCam);R3.clearDepth();present();
  const tg=G.ph==='test'&&T<2&&W.every(w=>HITS[w.hit]);if(tg||$('tags').firstChild){if(!tg)$('tags').textContent='';else{if($('tags').children.length!==W.length)$('tags').innerHTML=W.map((w,i)=>`<div class="tag" style="--c:${PCOL[i%6]}">${HITS[w.hit]?.n||''}</div>`).join('');W.forEach((w,i)=>{const p=toS(w,0,60),e=$('tags').children[i];e.style.left=clamp(p.x,56,Wd-56)+'px';e.style.top=Math.min(p.y,Hd-48)+'px'})}}}
let XG=null;
function XGmake(){if(!XG){const red=new T3.MeshPhysicalMaterial({color:'#d3163f',roughness:.25,clearcoat:1}),tip=new T3.MeshStandardMaterial({color:'#dfe6f0',metalness:1,roughness:.2});
      XG={magnet(){const g=new T3.Group(),b=new T3.Mesh(new T3.TorusGeometry(40,13,18,36,Math.PI),red);b.castShadow=true;g.add(b);for(const x of[-40,40]){const l=new T3.Mesh(new T3.CylinderGeometry(13,13,34,20),red),e=new T3.Mesh(new T3.CylinderGeometry(13.4,13.4,18,20),tip);l.position.set(x,-17,0);e.position.set(x,-42,0);g.add(l,e)}const h=new T3.Mesh(new T3.ConeGeometry(120,420,40,1,true),new T3.MeshBasicMaterial({color:col('#5aa8ff'),transparent:true,opacity:.13,depthWrite:false,side:T3.DoubleSide,blending:T3.AdditiveBlending}));h.position.y=-255;g.add(h);g.field=h;return g},
      ufo(){const g=new T3.Group(),m=new T3.MeshPhysicalMaterial({color:'#8f9bb3',metalness:1,roughness:.22,clearcoat:1}),b=new T3.Mesh(new T3.SphereGeometry(62,40,20),m);b.scale.y=.24;b.castShadow=true;const r=new T3.Mesh(new T3.TorusGeometry(60,3.4,10,48),new T3.MeshStandardMaterial({color:'#7dffb2',emissive:'#3dff92',emissiveIntensity:3}));r.rotation.x=Math.PI/2;const d=new T3.Mesh(new T3.SphereGeometry(27,30,18,0,7,0,1.6),new T3.MeshPhysicalMaterial({color:'#9ff5ff',transparent:true,opacity:.5,roughness:.03,clearcoat:1}));d.position.y=8;const h=new T3.Mesh(new T3.CylinderGeometry(18,72,330,36,1,true),new T3.MeshBasicMaterial({color:col('#7dffb2'),transparent:true,opacity:.2,depthWrite:false,side:T3.DoubleSide,blending:T3.AdditiveBlending}));h.position.y=-172;g.add(b,r,d,h);return g}}}return XG}
function drawExtra(w,v,t){if(!w.ex.length)return;XGmake();
  w.ex.forEach((e,i)=>{const x=e.b?e.b.position.x:e.x,y=e.b?e.b.position.y:e.y;
    if(e.k==='tor'){if(!calm)for(let k=0;k<4;k++){const h=Math.random()*Math.max(260,height(w)+160),a=t*9+h*.03+k*1.57,R=16+h*.17;P(w,{s:1,x:x+Math.cos(a)*R,y:-h,z:Math.sin(a)*R,vx:-Math.sin(a)*3,vy:-1.4,r:15+h*.05,c:k%2?'#aeb9cb':'#707b90',k:.045,o:.42})}return}
    if(e.k==='stone'||e.k==='shot'){const m=pool(v,e.k,i,()=>e.k==='stone'?new T3.Mesh(SG.stone,skinMats('mond').rock2||getMat('stone')):new T3.Mesh(ballM.geometry,ballM.material)),R=e.b?e.b.circleRadius:e.k==='shot'?13:15;m.castShadow=true;m.position.set(x,-y,0);m.scale.setScalar(e.k==='stone'?R*1.12:R/32);m.rotation.z=-(e.b?e.b.angle:e.a/100);return}
    const m=pool(v,e.k,0,XG[e.k]);m.position.set(x,-y,0);if(e.k==='ufo'){m.rotation.y=t*1.5;m.position.y+=Math.sin(t*4)*3}else{m.field.visible=!!e.a;m.rotation.z=Math.sin(t*2)*.08}})}
const show=o=>(o.visible=true,o);

/* ===== 16. Online rooms. Each device simulates its own tower and shares it; the first player in the room runs the clock =====
   Everything travels as presence, so an invited friend needs no edit rights. */
const SK=Object.keys(SHAPES),MK=Object.keys(MATS),B36=n=>Math.round(n).toString(36);
const pack=w=>pieces(w).slice(0,60).map(b=>[B36(b.id),B36(SK.indexOf(b.sh)*4+b.rot),B36(MK.indexOf(b.mat)),B36(b.position.x),B36(b.position.y),B36(b.angle*100)].join(' ')).join('|');
function unpack(w,s){const seen=new Set();if(typeof s!=='string'||s.length>3400)return;for(const q of s?s.split('|').slice(0,60):[]){const [id,sr,m,x,y,a]=q.split(' ').map(v=>parseInt(v,36));if(![id,sr,m,x,y,a].every(Number.isFinite)||!SK[sr>>2]||!MK[m])continue;seen.add(id);
    let b=w.tgt.get(id);if(!b){b={id,sh:SK[sr>>2],mat:MK[m],rot:sr&3,position:{x,y},angle:a/100,speed:0,bounds:{min:{x,y},max:{x,y}}};if(!offs[b.sh])makePiece(b.sh,'wood',0);w.tgt.set(id,b);w.eng.world.bodies.push(b);if(G.ph==='build')puff(w,x,y,2,'#aeb7cc',12)}
    b.to=[x,y,a/100]}
  for(const [id,b] of w.tgt)if(!seen.has(id)){w.tgt.delete(id);w.eng.world.bodies.splice(w.eng.world.bodies.indexOf(b),1)}}
function follow(w){for(const b of w.tgt.values()){const [x,y,a]=b.to,ox=b.position.x,oy=b.position.y;b.position.x+=(x-ox)*.3;b.position.y+=(y-oy)*.3;b.angle+=(a-b.angle)*.3;b.speed=Math.hypot(b.position.x-ox,b.position.y-oy)}
  for(const k of['cow','ball','rock'])if(w[k]?.to){const o=w[k],[x,y,a]=o.to;o.position.x+=(x-o.position.x)*.35;o.position.y+=(y-o.position.y)*.35;o.angle+=((a||0)/100-o.angle)*.35}if(w.rock)fire(w,w.rock.position.x,w.rock.position.y,1)}
const num=(v,a,b)=>Number.isFinite(v)?clamp(v,a,b):0;
const Net={room:null,r:null,code:'',g:null,t:0,st:{},key:'',at:0,seq:0,
  async open(code){if(code)this.want=code;$('menu').hidden=true;G.ph='lobby0';card(`<h2>Online</h2><p>${_('Verbinde…','Connecting…','عم نتصل…')}</p>`);resize();
    if(!this.room)this.room=await Promise.race([Promise.resolve(window.claude?.use?.('room')).catch(()=>null),new Promise(r=>setTimeout(()=>r(null),15000))]);
    if(G.ph!=='lobby0')return;
    if(!this.room){card(`<h2>Online</h2><p>${_('Keine Verbindung zu den Räumen. Du musst bei Claude angemeldet sein, und der Besitzer muss dich über „Share“ per E-Mail einladen.','Could not reach the rooms. You need to be signed in to Claude, and the owner must invite you by email with the Share button.','ما قدرنا نوصلك بالغرف. لازم تكون مسجل دخول بـClaude، وصاحب اللعبة عازمك عليها بالإيميل من زر Share.')}</p><button class="soft" data-do="menu">${_('Zurück','Back','رجوع')}</button>`);return resize()}
    card(`<h2>${_('Online mit Freunden','Online with friends','أونلاين مع أصحابك')}</h2><label>${_('Dein Spielname','Your player name','اسمك باللعبة')}<input id="nick" maxlength="12" autocomplete="off" placeholder="${_('z. B. Hakim','e.g. Hakim','مثلاً: حكيم')}"></label><button class="go" data-do="make">${_('Eigenen Raum erstellen','Create your own room','اعمل غرفة جديدة')}</button><label>${_('Hast du einen Code?','Got a code?','معك كود؟')}<input id="codeIn" maxlength="4" autocomplete="off" autocapitalize="characters" dir="ltr" placeholder="ABCD"></label><div class="two"><button class="alt" data-do="join">${_('Beitreten','Join','ادخل الغرفة')}</button><button class="soft" data-do="menu">${_('Zurück','Back','رجوع')}</button></div>`);
    $('nick').value=save.nick;$('codeIn').value=this.want||'';resize()},
  async enter(code){const nick=$('nick').value.trim().slice(0,12);if(!nick){$('nick').focus();return toast(_('Gib zuerst deinen Namen ein','Enter your name first','اكتب اسمك بالأول'))}
    const fresh=code===undefined;if(fresh)code=Array.from({length:4},()=>'ABCDEFGHJKMNPQRSTUVWXYZ'[Math.random()*23|0]).join('');code=code.trim().toUpperCase();if(!/^[A-Z]{4}$/.test(code)){$('codeIn').focus();return toast(_('Der Code hat 4 Buchstaben','The code has 4 letters','الكود 4 حروف إنجليزي'))}
    save.nick=nick;store();this.code=code;card(`<h2>Online</h2><p>${_('Raum wird geöffnet…','Opening the room…','عم ندخل الغرفة…')}</p>`);
    try{this.r=await this.room.join('osmod-'+code.toLowerCase(),{create:fresh})}catch(e){const m=e.type==='full'?_('Der Raum ist voll','The room is full','الغرفة مليانة'):e.type==='peer-unavailable'?_('Raum nicht gefunden. Stimmt der Code, und hat dein Freund das Spiel offen?','Room not found. Is the code right, and does your friend have the game open?','ما لقينا الغرفة. تأكد من الكود، وإنه صاحبك فاتح اللعبة'):['timeout','closed'].includes(e.type)?_('Keine Verbindung zum Raum. Probiert es im selben WLAN oder mit mobilen Daten.','Could not reach the room. Try the same Wi-Fi or mobile data.','ما قدرنا نوصل للغرفة. جرّبوا نفس الواي فاي أو بيانات الموبايل'):_('Keine Verbindung. Prüfe dein Internet und versuch es nochmal.','No connection. Check your internet and try again.','ما في اتصال. تأكد من النت وجرّب كمان مرة');if(!fresh)this.want=code;toast(m,5000);return this.open()}if(G.ph!=='lobby0'){this.r?.leave();this.r=null;return}
    this.t=Date.now();this.g=null;this.key='';this.st={};this.seen={};G.ph='lobby';const r=this.r;
    r.onPeers(()=>{if(this.r===r)this.hear()},()=>{if(this.r===r){this.r=null;toast(_('Verbindung zum Raum verloren','Lost connection to the room','انقطع الاتصال بالغرفة'),3000);menu()}});
    r.presence({n:nick,t:this.t,sk:save.skin,lv:levelOf(save.xp),em:null}).catch(()=>{});this.lobby()},
  leave(){const r=this.r;G.o=save.opt;G.skies=null;this.r=null;this.g=null;this.key='';if(r)r.leave().catch(()=>{})},
  peers(){return this.r?this.r.peers().filter(p=>p.kind==='viewer'&&typeof p.presence.n==='string').sort((a,b)=>num(a.presence.t,0,9e15)-num(b.presence.t,0,9e15)||(a.peer<b.peer?-1:1)):[]},
  me(){return this.r?.peers().find(p=>p.sameTab)?.peer},
  live(){return !!this.g&&this.g.ph!=='lobby'},
  host(){const ps=this.peers(),o=this.live()?(this.g.all||this.g.order).find(q=>ps.some(p=>p.peer===q)):ps[0]?.peer;return !!o&&o===this.me()},
  set(patch){this.g={v:0,teams:false,ph:'lobby',order:[],names:[],...this.g,...patch};this.g.v=Math.max(this.g.v,this.top||0)+1;this.r?.presence({g:this.g}).catch(()=>{});this.apply()},
  say(o){this.st={...(this.st.k===this.rk()?this.st:{}),k:this.rk(),...o};this.r?.presence({st:this.st}).catch(()=>{})},
  rk(){return this.g?this.g.m+':'+this.g.r:''},
  start(r,fin){const g=this.g||{},first=r===1,ps=this.peers().slice(0,6);if(first&&ps.length<2)return toast(_('Mindestens 2 Spieler nötig','At least 2 players needed','لازم لاعبين على الأقل'));const n=first?ps.length:g.order.length;
    this.set({ph:'build',r,m:first?Math.random().toString(36).slice(2,7):g.m,order:first?ps.map(p=>p.peer):fin?fin.map(i=>g.all[i]):g.order,all:first?ps.map(p=>p.peer):g.all,fin:fin||null,cup:first?G.o.form==='cup'&&ps.length>2:!!g.cup,names:first?ps.map(p=>p.presence.n.slice(0,12)):g.names,t0:first?Math.random()*3|0:g.t0,ev:rollEvent(r,g.ev),sky:first?SKY_ON():g.sky,teams:!!(first?G.o.teams&&G.o.form!=='cup':g.teams)&&(n===4||n===6),o:first?cleanOpt(G.o):g.o})},
  hear(){let best=null;for(const p of this.r.peers()){const g=p.presence.g;if(g&&typeof g==='object'&&Number.isFinite(g.v)&&Array.isArray(g.order)&&Array.isArray(g.names)&&(!best||g.v>best.v))best=g}
    if(best)this.top=Math.max(this.top||0,best.v);if(best&&(!this.g||best.v>this.g.v)){this.g=JSON.parse(JSON.stringify(best));this.apply()}
    if(G.mode==='net'&&this.live())this.g.order.forEach((id,i)=>{const w=W[i];if(!w?.remote)return;const p=this.r.peers().find(q=>q.peer===id)?.presence;if(p&&Array.isArray(p.em)&&p.em[0]!==w.em){const first=w.em===undefined;w.em=p.em[0];if(!first||p.em[0]===1)shout(i,p.em[1])}if(p&&p.tk===this.rk())this.show(w,p)});
    if($('hw')&&this.host()){toast(_('Du bist jetzt der Host','You are the host now','صرت إنت صاحب الغرفة'));$('hw').outerHTML=G.nextDo==='final'?`<button class="go" data-do="final">${_('Zum Finale','To the final','عالنهائي')}</button>`:G.last?`<button class="go" data-do="again">${_('Zurück zum Raum','Back to the room',_('Zurück zum Raum','Back to the room','رجوع للغرفة'))}</button>`:`<button class="go" data-do="next">${_('Nächste Runde','Next round','الجولة الجاية')}</button>`}
    if(G.ph==='lobby')this.lobby()},
  show(w,p){unpack(w,p.tw);const x=Array.isArray(p.x)?p.x:[];w.H=num(x[0],0,3000);w.shield=!!x[1];w.isl.position.x=num(x[2],-20,20);
    const o=(k,a)=>{if(!Array.isArray(a)){w[k]=null;return}const v=a.map(n=>num(n,-3000,3000));w[k]=w[k]||{position:{x:v[0],y:v[1]},angle:v[2]/100||0};w[k].to=v;if(k==='ball')w.piv={x:v[3],y:v[4]}};o('cow',x[3]);o('ball',x[4]);o('rock',x[5]);w.ex=(Array.isArray(x[7])?x[7]:[]).slice(0,10).filter(e=>Array.isArray(e)&&KEX[e[0]]).map(e=>({k:KEX[e[0]],x:num(e[1],-900,900),y:num(e[2],-5000,900),a:num(e[3],-99999,99999)}));w.kg=num(x[8],0,1e6)*100;
    const f=x[6];if(Array.isArray(f)&&f[0]!==w.fxn){w.fxn=f[0];const a=num(f[2],-600,600),b=num(f[3],-3000,900);if(f[1]==='z'){zap(w,a,b);play('thunder')}if(f[1]==='m'){fire(w,a,b);w.shake=1;setTimeout(()=>w.shake=0,300);play('boom')}if(f[1]==='g'){chips(w,a,b,14,'glass');play('shatter')}}},
  apply(){const g=this.g;if(RPL)endReplay();if(g.ph==='lobby'){if(this.key!=='lobby'){this.key='lobby';if(G.ph!=='lobby'){G.ph='lobby';G.mode='net';G.cup=null;G.ev=null;G.got=0;demo();ui()}}return this.lobby()}
    const me=g.order.indexOf(this.me());const sp=me<0&&Array.isArray(g.fin)&&G.cup&&g.all?.includes(this.me());if(me<0&&!sp){if(G.ph==='lobby')this.lobby();return}
    const k=[g.m,g.r,g.ph].join(':');if(k===this.key)return;this.key=k;this.at=Date.now();
    if(g.ph==='build'&&g.fin){if(!G.cup)return;cupFinal(g.fin.slice(0,2).map(i=>num(i,0,5)));G.round=g.r;this.last='';$('shop').hidden=true;round(EVENTS[g.ev]?g.ev:null);return}
    if(g.ph==='build'){const n=g.order.length;if(g.r===1)G.cup=g.cup?{tp:Array(n).fill(0),pts:Array(n).fill(0),fin:null}:null;G.mode='net';G.me=me;G.teams=!!g.teams;G.o=cleanOpt(g.o);const sk=q=>{const k=this.r.peers().find(p=>p.peer===q)?.presence.sk;return SKINS[k]?k:'wald'};G.P=g.names.slice(0,6).map((x,i)=>({n:String(x).slice(0,12),k:i===me?'me':'net',sk:sk(g.order[i])}));G.skies=Array.isArray(g.sky)?g.sky.filter(k=>SKIES[k]):null;if(g.r===1){G.wins=G.P.map(()=>0);G.pts=G.P.map(()=>0);G.got=0}G.round=g.r;G.t0=num(g.t0,0,2);this.last='';$('shop').hidden=true;round(EVENTS[g.ev]?g.ev:null)}
    if(G.mode!=='net'||!W.length)return;
    if(g.ph==='pick'){if(G.ph==='build')endBuild();G.hits=[];$('shop').hidden=true;if(G.me>=0)pick(G.me)}
    if(g.ph==='test'){G.hits=g.order.map((_,i)=>HITS[g.hits?.[i]]?g.hits[i]:'quake');W.forEach((w,i)=>w.pw=G.o.up?num(g.pw?.[i],0,5):0);$('shop').hidden=true;test()}
    if(g.ph==='result'){const rs=g.order.map((_,i)=>{const o=g.res?.[i]||{};return{h:num(o.h,0,3000),st:num(o.st,0,100),g:num(o.g,0,60),tot:num(o.tot,0,2000)}});startReplay(()=>result(rs))||result(rs)}},
  lobby(){if(G.ph!=='lobby')return;const ps=this.peers(),host=this.host(),me=this.me(),n=Math.min(6,ps.length),busy=this.live(),o=host?save.opt:cleanOpt(this.g?.o),even=n===4||n===6;if(host)G.o=o;
    const k=JSON.stringify([ps.map(p=>[p.peer,p.presence.n]),host,busy,o,LI]);if(k===this.lk&&$('code'))return;this.lk=k;const y=$('card').scrollTop,keys=[...(n>2?['form']:[]),...(even&&o.form!=='cup'?['teams']:[]),'time','max','rounds','sky','ev','kit','up'];
    card(`<h2>${_('Dein Raum','Your room','غرفتك')}</h2><div id="code">${this.code}</div><button class="alt" data-do="copy">${_('Einladung kopieren','Copy invite','انسخ الدعوة لأصحابك')}</button>
    <div class="seats">${Array.from({length:6},(_x,i)=>ps[i]?`<div style="--c:${PCOL[i]}"><bdi>${esc(ps[i].presence.n.slice(0,12))}</bdi> · ${num(ps[i].presence.lv,1,999)||1}${ps[i].peer===me?_(' (du)',' (you)',' (إنت)'):''}</div>`:`<div class="no">${_('Freier Platz','Free seat','مكان فاضي')}</div>`).join('')}</div>
    ${host&&!busy?optRows(keys,o):`<div class="sum">${keys.map(q=>`<span>${optName(q)}: <b>${optText(q,o)}</b></span>`).join('')}</div>`}
    <div class="stick">${busy?`<p>${_('Gerade läuft ein Spiel. Beim nächsten bist du dabei.','A match is running. You join the next one.','في مباراة شغالة هلأ. بتدخل معهم بالمباراة الجاية.')}</p>`:host?`<button class="go" data-do="go" ${n<2?'disabled':''}>${n<2?_('Warte auf Mitspieler…','Waiting for players…','بنستنى صاحبك يدخل…'):_('Spiel starten','Start match','ابدأ المباراة')+' ('+n+')'}</button>`:`<p>${_('Der Host startet das Spiel.','The host starts the match.','بنستنى صاحب الغرفة يبدأ المباراة.')}</p>`}
    <button class="soft" data-do="menu">${_('Raum verlassen','Leave room','اطلع من الغرفة')}</button></div>`);$('card').scrollTop=y;resize()},
  async copy(){const s=`${_('Komm, spiel mit mir „Halt stand!“','Come play "Hold It!" with me','تعال العب معي "اصمد!"')}\n${location.href.split('#')[0]}#r-${this.code.toLowerCase()}\n${_('Raumcode','Room code','كود الغرفة')}: ${this.code}`;try{await navigator.clipboard.writeText(s);toast(_('Einladung kopiert, schick sie deinen Freunden','Invite copied, send it to your friends','انتسخت الدعوة، ابعثها لصاحبك'),2600)}catch(e){toast(_('Raumcode: ','Room code: ','كود الغرفة: ')+this.code,4000)}},
  /* Four times a second: the host moves the match on when everyone is ready, or when time runs out */
  tick(){const g=this.g;if(!this.r||!g||!this.live()||G.mode!=='net')return;if(!this.host())return;const all=this.r.peers();if(all.find(p=>p.sameTab)?.presence.g?.v!==g.v)this.r.presence({g}).catch(()=>{});
    const age=(Date.now()-this.at)/1000,st=g.order.map(id=>{const p=all.find(q=>q.peer===id);return p?(p.presence.st?.k===this.rk()?p.presence.st:{}):null}),every=f=>st.every(s=>s===null||f(s));
    if(g.ph==='build'&&(every(s=>s.done)||age>G.o.time+95))this.set({ph:'pick'});
    else if(g.ph==='pick'&&(every(s=>HITS[s.pick])||age>25)){const h=[],pw=[];st.forEach((s,i)=>pw[target(i)]=num(s?.pw,0,5));st.forEach((s,i)=>h[target(i)]=HITS[s?.pick]?s.pick:Object.keys(HITS)[Math.random()*3|0]);this.set({ph:'test',hits:h,pw})}
    else if(g.ph==='test'&&age>3&&(every(s=>s.res)||age>22))this.set({ph:'result',res:st.map(s=>s?.res||{h:0,st:0,g:0,tot:0})})},
  /* Share my tower about 12 times a second, only when it changed */
  send(){if(!this.r||G.mode!=='net'||!W[G.me]||!['build','wait','pick','test','result'].includes(G.ph))return;const w=W[G.me],q=b=>b&&[Math.round(b.position.x),Math.round(b.position.y),Math.round(b.angle*100)],
      x=[Math.round(height(w)),w.shield?1:0,Math.round(w.isl.position.x*10)/10,q(w.cow)||0,w.ball?[...q(w.ball),Math.round(w.piv.x),Math.round(w.piv.y)]:0,q(w.rock)||0,w.fx||0,w.ex.slice(0,10).map(e=>[KEX.indexOf(e.k),Math.round(e.b?e.b.position.x:e.x),Math.round(e.b?e.b.position.y:e.y),e.b?Math.round(e.b.angle*100):e.a]),Math.round(weight(w)/100)],tw=pack(w),k=tw+JSON.stringify(x);
    if(k===this.last)return;this.last=k;this.r.presence({tk:this.rk(),tw,x}).catch(()=>{})}};
setInterval(()=>Net.tick(),250);
const QUIPS=[['Stark gebaut!','Great build!','بناء قوي!'],['Haha!','Haha!','ههههه!'],['Oh nein!','Oh no!','يا ويلي!'],['Glück gehabt!','Lucky!','محظوظ!'],['Revanche!','Rematch!','بدي أرد!'],['Gut gespielt!','Good game!','لعبة حلوة!']];
let quipN=0,quipT=0;const shout=(i,q)=>{const w=W[i];if(w&&QUIPS[q]&&cam){say(w,0,-height(w)-60,name2(i)+': '+_(...QUIPS[q]));if(ac)play('click')}},name2=i=>G.P[i]?.n||'';
$('quip').onclick=()=>{const e=$('quips');e.hidden=!e.hidden;e.innerHTML=QUIPS.map((q,i)=>`<button data-q="${i}">${_(...q)}</button>`).join('')};
$('quips').onclick=e=>{const b=e.target.closest('button');if(!b)return;$('quips').hidden=true;if(Date.now()-quipT<1500)return;quipT=Date.now();Net.r?.presence({em:[++quipN,+b.dataset.q]}).catch(()=>{});shout(G.me,+b.dataset.q)};

/* ===== 17. Main loop: physics always runs in fixed 1/60 s steps ===== */
let prev=0,acc=0,hudT=0,lag=0,sendT=0;
function tick(now){const raw=(now-prev)/1000||0,dt=Math.min(.05,raw);prev=now;
  if($('shop').hidden||G.mode==='net')advance(G.mode==='net'?Math.min(.25,raw):dt);draw(now/1000);
  if(!document.hidden&&raw<.5){lag=lag*.97+raw*.03;if(!LOW&&now>6000&&lag>.03){LOW=true;R3.setPixelRatio(Math.min(1.2,devicePixelRatio||1));R3.setSize(Wd,Hd,false);sun.shadow.mapSize.set(1024,1024);sun.shadow.map?.dispose();sun.shadow.map=null}}   // slow phone: lighter picture
  requestAnimationFrame(tick)}
function advance(dt){
  if(G.ph==='replay'){playReplay(dt);acc+=dt*.36;while(acc>=1/60){acc-=1/60;moveParts()}return}
  const ph=G.ph,net=G.mode==='net',live=(ph==='build'?(solo()?W:[W[G.cur]]):ph==='watch'?W:ph==='wait'||ph==='pick'?[]:W).filter(w=>!w.remote);
  if(ph==='build'){const o=G.t;G.t-=dt;if(G.t<=10&&Math.ceil(G.t)<Math.ceil(o))play('tick');
    if(G.ev==='tremor'){const q=G.o.time/2;if(o>q+3&&G.t<=q+3)toast(_('Achtung, gleich bebt es!','Careful, a quake is coming!','انتبه، في هزة جاية!'),2500);if(o>q&&G.t<=q){for(const w of live)w.trem=1.4;noise('lowpass',70,120,1.4,1.4,0,1)}}
    if(G.ev==='rain'){const w=W[G.cur];if(Math.random()<dt*.9)w.rain.push({x:rnd(-150,150),y:-Math.max(380,height(w)+260),a:rnd(0,6)});for(const c of w.rain)c.y+=95*dt;w.rain=w.rain.filter(c=>c.y<90)}
    if(solo())W.forEach((w,i)=>{if(G.P[i].k!=='bot'||w.done)return;w.ai-=dt;if(w.ai<=0){w.ai=botGap();if(aiMove(w)){w.done=true;w.left=G.t;toast(G.P[i].n+_(' ist fertig!',' is done!',' خلّص!'))}}});
    if(G.t<=0)return endBuild()}
  if(ph==='watch'){G.t-=dt*(solo()?2.5:1);if(solo()){W.forEach((w,i)=>{if(w.done)return;w.ai-=dt*2.5;if(w.ai<=0){w.ai=botGap();if(aiMove(w)){w.done=true;w.left=Math.max(0,G.t)}}});if(G.t<=0||W.every(w=>w.done&&!w.fall.length)){for(const w of W){flush(w);if(!w.done){w.done=true;w.left=0}}G.hits=W.map(()=>aiPick());return test()}}}
  if(slow>0)slow-=dt;acc+=dt*(slow>0?.3:1);
  while(acc>=1/60){acc-=1/60;moveParts();
    for(const w of live){const h0=ph==='test'?height(w):0;step(w);if(ph==='test'&&!net&&!calm&&!G.slowed&&T>.6&&h0<w.before-50){G.slowed=true;slow=1.6}}
    if(ph==='test'){T+=1/60;for(const w of W)if(w.remote)w.ht=T;if(T<8.7&&Math.round(T*60)%3===0)record()}}
  for(const w of W){if(w.remote)continue;w.fall=w.fall.filter(f=>{f.v=(f.v||300)+2600*dt;f.y+=f.v*dt;if(f.y<f.ty)return true;const b=addPiece(w,f.s,f.x,f.ty);if(!w.quiet){thud(f.s.mat,6);puff(w,b.position.x,b.bounds.max.y,3,'#aeb7cc',13)}if(f.s.glue&&!w.quiet)play('glue');if(f.mine){const e=LANDS[save.land];if(e.c)for(let i=0;i<22;i++){const a=Math.random()*3.14159;P(w,{x:b.position.x+rnd(-1,1)*(b.bounds.max.x-b.bounds.min.x)/2,y:b.bounds.max.y,vx:Math.cos(a)*rnd(1,5),vy:-Math.sin(a)*rnd(1,5),vz:rnd(0,3),r:rnd(3,save.land==='bluete'?9:6),c:e.c[i%e.c.length],k:.022,g:save.land==='bluete'?.03:.14,flat:1,s:save.land==='neon'||save.land==='funken'?1:0,fire:1,o:.9})}}if(f.mine&&ph==='build')reward(w,b);return false})}
  if(held&&(hudT%6===0))aim();
  if(hudT++%8===0&&ph!=='menu'&&!ph.startsWith('lobby'))hud();
  if(ph==='build'&&hudT%30===0&&G.mode!=='adv')miles(W[G.cur]);
  if(net&&(sendT+=dt)>.08){sendT=0;Net.send()}
  if(ph==='test'&&G.mode==='adv'){const w=W[0];if(w.hit==='walk'?(w.crossed||w.lost)&&(w.endT=(w.endT||T))&&T>w.endT+1.2:T>(w.hit==='calm'?2.6:w.egg===null&&advLv().k==='egg'?Math.min(8.5,(w.endT=w.endT||T)+1.4):8.5))advEnd();return}
  if(ph==='test'&&T>8.5){if(net){if(!G.sent){G.sent=true;if(W[G.me])Net.say({res:score(W[G.me])})}}else{T=0;startReplay(()=>result())||result()}}}
/* Keep the match score if the page is updated while someone is playing */
function start(d){setLang(save.lang);menu();if(d&&d.P&&['solo','local'].includes(d.mode)&&d.ph!=='menu'&&d.ph!=='load'){Object.assign(G,{mode:d.mode,o:cleanOpt(d.o),teams:d.teams,P:d.P,wins:d.wins,pts:d.pts,round:d.round,t0:d.t0});round()}
  const m=/^#r-([a-z]{4})$/.exec(location.hash);if(m)Net.open(m[1].toUpperCase());requestAnimationFrame(tick)}
window.claude?.hot?.snapshot?.(()=>({ph:G.cup||G.ph==='result'&&G.last?'menu':G.ph,mode:G.mode,o:G.o,teams:G.teams,P:G.P,wins:G.wins,pts:G.pts,t0:G.t0,round:G.ph==='result'?G.round+1:G.round}));
const ro=new ResizeObserver(resize);[$('app'),$('tray'),$('card'),$('hud'),$('menu').lastElementChild].forEach(e=>ro.observe(e));
if(typeof THREE==='undefined'||typeof Matter==='undefined')$('load').querySelector('p').textContent=_('Spieldateien konnten nicht geladen werden. Prüfe deine Verbindung und lade neu.','Game files could not load. Check your connection and reload.','ما قدرنا نحمّل ملفات اللعبة. تأكد من النت وحدّث الصفحة.');
else{boot();if(window.claude?.use)linkCloud()}

/* ===== Web version =====
   Online rooms run directly between the players' browsers (see js/online.js). The test ad is hidden here. */
if(!window.claude){
  $('adbar').hidden=true;Net.room=typeof Peer==='undefined'?null:WebRooms;
  addEventListener('hashchange',()=>{if(/^#r-[a-z]{4}$/.test(location.hash))location.reload()});
}
