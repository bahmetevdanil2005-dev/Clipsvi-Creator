// ClipVi Stage: видео собирается из ОРИГИНАЛЬНЫХ элементов вашей библиотеки (CSS/HTML/SVG), без перерисовки.
// Предпросмотр — живой DOM; экспорт — покадровая растеризация тех же узлов в mp4 (WebCodecs).
(function(){
"use strict";
const REF=360,cl=(x,a=0,b=1)=>x<a?a:x>b?b:x,sleep=ms=>new Promise(r=>setTimeout(r,ms));
const mulberry=a=>()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const SMALL=new Set("в во на и с со к ко о об у по из за от до не а но или что как для при без над под про же ли бы то это так".split(" "));
function subtitleDisplay(value){return String(value||'').replace(/[\p{P}\u2212]/gu,(character,index,text)=>((character==='.'||character===',')&&/\p{N}/u.test(text[index-1]||'')&&/\p{N}/u.test(text[index+1]||''))||character==='%'||character==='@'?character:'');}
const strip=s=>String(s).replace(/[^\p{L}\p{N}%-]/gu,""),wt=w=>strip(w).length+2+(/[,;:—-]$/.test(w)?6:0)+(/[.!?…]$/.test(w)?12:0);
const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
function soloAllows(solo,kind,id){return !solo||(solo.kind===kind&&solo.id===id);}

// ---------- тайминг: слова по одному, границы фраз по паузам озвучки ----------
function chunks(ws){const out=[];let i=0;while(i<ws.length){const c=[ws[i++]];if(i<ws.length&&SMALL.has(strip(c[0]).toLowerCase())&&c[0].length<=4&&!/[.!?…,;:]$/.test(c[0]))c.push(ws[i++]);if(i<ws.length&&/\p{L}/u.test(strip(c[c.length-1]))&&!/[.!?…,;:]$/.test(c[c.length-1])&&/^\d+[\p{L}\p{N}]*$/u.test(strip(ws[i])))c.push(ws[i++]);while(i<ws.length&&/^\d+[\p{L}\p{N}]*$/u.test(strip(c[c.length-1]))&&!/[.!?…,;:]$/.test(c[c.length-1])&&/^\d{3}$/u.test(strip(ws[i])))c.push(ws[i++]);if(i<ws.length&&/\d/u.test(strip(c[c.length-1]))&&!/[.!?…,;:]$/.test(c[c.length-1])&&/^(?:тысяч[аиу]?|тыс|миллион(?:а|ов)?|млн|миллиард(?:а|ов)?|млрд|триллион(?:а|ов)?|трлн)$/iu.test(strip(ws[i])))c.push(ws[i++]);out.push(c)}return out}
function analyse(buf){const d=buf.getChannelData(0),hop=Math.round(buf.sampleRate*.01),n=Math.floor(d.length/hop),e=new Float32Array(n);let pk=0;
  for(let i=0;i<n;i++){let s=0;for(let j=0;j<hop;j+=2){const v=d[i*hop+j];s+=v*v}e[i]=Math.sqrt(s/(hop/2));if(e[i]>pk)pk=e[i]}
  const th=Math.max(.004,pk*.05);let a=0,b=n-1;while(a<n&&e[a]<th)a++;while(b>a&&e[b]<th)b--;const gaps=[];let run=0;
  for(let i=a;i<=b;i++){if(e[i]<th)run++;else{if(run>=12)gaps.push((i-run/2)*.01);run=0}}return{start:a*.01,end:(b+1)*.01,gaps}}
function timeline(project,dur,sp){
  const segs=project.script.segments.map((s,i)=>{const ch=chunks(String(s.text).replace(/\s+/g," ").trim().split(" ").filter(w=>strip(w).replace(/[-%]/g, ""))).map(c=>({words:c,w:c.reduce((a,x)=>a+wt(x),0)}));return{i,seg:s,ch,w:ch.reduce((a,c)=>a+c.w,0)}});
  const tot=segs.reduce((a,s)=>a+s.w,0),t0=sp?sp.start:.1,t1=sp?sp.end:dur-.15;let acc=0;
  segs.forEach(s=>{s.a=t0+(t1-t0)*acc/tot;acc+=s.w;s.b=t0+(t1-t0)*acc/tot});
  if(sp)for(let k=0;k<segs.length-1;k++){const b=segs[k].b;let best=null;sp.gaps.forEach(g=>{if(Math.abs(g-b)<.8&&g>segs[k].a+.4&&(best===null||Math.abs(g-b)<Math.abs(best-b)))best=g});if(best!==null){segs[k].b=best;segs[k+1].a=best}}
  segs[0].a=0;segs[segs.length-1].b=Math.max(dur,segs[segs.length-1].b);
  segs.forEach(s=>{let c=s.a;const sw=s.ch.reduce((a,x)=>a+x.w,0),L=s.b-s.a;let o=0;s.ch.forEach(x=>{x.a=c;c+=L*x.w/sw;x.b=c;x.o=o;o+=x.words.length})});
  return segs;
}

// ---------- ассеты библиотеки ----------
let ASSETS=null;
function loadAssets(){return ASSETS||(ASSETS=(async()=>{
  const rules=[];for(const sh of document.styleSheets){try{for(const r of sh.cssRules)rules.push(r.cssText)}catch(_){}}
  const BLUE="#2563eb",recolor=r=>/\.kw-|\.accent-/.test(r)?r.replace(/rgba?\(\s*255,\s*255,\s*255(?:,\s*([\d.]+))?\s*\)/gi,(m,al)=>al!==undefined?"rgba(37,99,235,"+al+")":"rgb(37,99,235)").replace(/#fff(?![0-9a-f])|#ffffff|(?<![-\w])white(?![-\w])/gi,BLUE).replace(/rgb\(\s*184,\s*197,\s*216\s*\)|#b8c5d8/gi,"rgb(29,78,216)").replace(/rgb\(\s*8,\s*8,\s*8\s*\)|#080808/gi,"rgb(255,255,255)"):r;
  const pick=(re,fn)=>rules.filter(r=>re.test(r)).map(fn||(x=>x)).join("\n").replace(/:root/g,":host");
  const bgCss=pick(/\.background-stage|\.background-layer|\.background-canvas|\.background-matrix|\.bg-\d|\.s\d+[\s>{.:,]|\.layer\b|\.matrix\b|\.cell\b|@keyframes/);
  const subCss=pick(/(^|[\s,{])(:root|\.subtitle-demo|\.subtitle-line|\.subtitle-word|\.anim-|\.accent-card|\.kw-|\.accent-rays)|@keyframes/,recolor).replace(/:hover/g,".active");
  let ui={names:[],html:[],css:""};
  try{const doc=new DOMParser().parseFromString(await (await fetch("./ui-reference.html?v=ui-fix-20261220")).text(),"text/html");
    ui.css=[...doc.querySelectorAll("style")].map(s=>s.textContent).join("\n").replace(/:root/g,":host").replace(/:hover/g,".active")+"\n.stage{background:transparent!important;border:0!important;box-shadow:none!important}\n/* UI library: remove inconsistent decorative shadows without changing layout or animation. */\n*,*::before,*::after{box-shadow:none!important;text-shadow:none!important;filter:none!important}\nsvg,svg *{filter:none!important}";
    doc.querySelectorAll(".stage").forEach(st=>{const lb=st.querySelector(".label");ui.names.push(lb?lb.textContent.trim():"");if(lb)lb.remove();ui.html.push(st.outerHTML)})}catch(e){console.warn("ClipVi: UI-библиотека недоступна",e)}
  const info=null;
  let newInfo={templates:{},css:""};
  try{const [module,response]=await Promise.all([import('./src/js/components/new-infographics.js?v=video-1'),fetch('./src/styles/library.css?v=video-1')]);if(!response.ok)throw Error('Не удалось загрузить стили инфографики');newInfo.css=await response.text();const panel=module.createNewInfographics({restoreSelection:false});panel.querySelectorAll('[data-new-infographic]').forEach(card=>{const stage=card.querySelector('.percent-stage');if(stage)newInfo.templates[card.dataset.newInfographic]={html:stage.outerHTML,name:card.querySelector('.percent-name')?.textContent||'Инфографика'};});}catch(error){console.warn('ClipsVi: новая инфографика недоступна',error);}
  return{bgCss,subCss,ui,info,newInfo};
})())}

// ---------- слоты текста шаблонов: демо-тексты заменяются смыслом фразы ----------
const DESC={"До / После": "сравнение двух состояний: было и стало", "Счётчик": "большое число, которое растёт, с подписью", "Кольцо прогресса": "процент выполнения в кольце", "Столбцы роста": "столбчатая диаграмма по периодам", "Линия тренда": "линия роста или падения с процентом", "VS сравнение": "две стороны с показателями, противопоставление", "Чек-лист": "список из четырёх пунктов с галочками", "Шаги": "последовательность из трёх шагов", "Отзыв": "цитата с автором", "Рейтинг": "оценка в звёздах и число отзывов", "Горизонтальные полосы": "три показателя в процентах", "Рост %": "крупный процент роста с подписью", "Плашка с именем": "карточка человека: имя и должность", "Уведомление": "всплывающее уведомление: заголовок и текст", "Цена со скидкой": "скидка, старая и новая цена", "Таймер": "обратный отсчёт в секундах", "Знаете ли вы": "карточка с интересным фактом", "Круговая доля": "кольцевая диаграмма из двух долей", "Воронка": "воронка из четырёх этапов с числами", "Лайки": "счётчик лайков", "Таймер подробный": "обратный отсчёт: дни, часы, минуты", "Дорожная карта": "четыре этапа по порядку", "Пункты": "список из трёх пунктов", "Обозначения": "легенда из четырёх частей с процентами", "Операции": "список денежных операций", "Статус этапов": "этапы со статусами: готово, в работе, скоро", "Спидометр": "стрелочный счётчик скорости", "Поиск в браузере": "поисковый запрос и подсказки в браузере", "Запрос к AI": "диалог: запрос к нейросети и ответ", "Мессенджер": "переписка из трёх сообщений", "Плеер": "музыкальный плеер с названием трека", "Карусель по дуге": "карусель из семи карточек с заголовком", "Колода": "стопка из четырёх карточек: заголовок и описание", "Колесо выбора": "барабан из шести вариантов", "Встречные ленты": "бегущие ленты ключевых слов", "Шторка": "три факта: число, подпись, пояснение", "Колесо тарифов": "барабан тарифов с ценами", "Одометр": "цифры-барабан с подписью", "Слот-ролики": "слот-машина с итоговой фразой", "Колесо даты": "выбор даты колесом", "Круговая шторка": "три блока: заголовок и пояснение", "Диагональная шторка": "три этапа: номер, заголовок, пояснение", "Жалюзи": "три отзыва с авторами", "Сплит": "три пары: заголовок и пояснение", "Барабан": "барабан показателей: число и подпись", "Колесо этапов": "барабан из пяти этапов", "Колесо месяцев": "барабан показателей по месяцам", "Ленты отзывов": "бегущие ленты коротких отзывов", "Вертикальные ленты": "ленты показателей: число и подпись", "Слот-цифры": "слот с цифрами и итоговой подписью", "Слот-слова": "слот со словами и итоговой фразой", "Колесо времени": "выбор времени колесом", "Колесо услуг": "барабан услуг с ценами", "Колесо иконок": "барабан из шести вариантов с иконками", "Колода отзывов": "стопка из четырёх отзывов", "Колода уведомлений": "стопка из четырёх уведомлений", "01. Watch Activity Ring": "кольца активности: цели, прогресс, привычки", "02. MagSafe Battery": "зарядка, энергия, батарея", "03. Face ID Scan": "сканирование лица: безопасность, личность, доступ", "04. 3D Toggle": "переключатель вкл/выкл: настройки, VPN", "05. Siri AI Orb": "шар ИИ-ассистента: нейросети, голосовые помощники", "06. Windows Cursor": "курсор Windows: клик, выбор, интерфейс", "07. Windows Folder": "папка: файлы, данные, архив", "08. Windows 11 Window": "окно Windows: программы, компьютер", "09. MacBook": "ноутбук MacBook: работа, компьютер", "10. macOS Dock": "док macOS: приложения, сервисы", "11. Traffic Lights": "кнопки окна macOS: окна, программы", "12. AirDrop": "передача файлов по воздуху: отправка, обмен", "13. Telegram Send": "отправка сообщения в Telegram", "14. Telegram Chat": "сообщение в чате Telegram", "15. Voice Message": "голосовое сообщение: голос, аудио", "16. Reactions": "реакции и эмодзи: лайки, популярность", "17. Clock": "часы: время, сроки", "18. Windows Monitor": "монитор: экран, компьютер", "19. iPhone": "смартфон iPhone: приложения, мобильные"};
const EXCLUDE=new Set(["Платёжная карта","Колода карт","Терминал"]);
const ONLY={"Колесо даты":["Запуск проекта"],"Колесо времени":["Созвон"],"Слот-цифры":["Скидка на запуск"],"Слот-слова":["Проект от идеи до запуска"],"Одометр":["клиентов за год"],"Таймер подробный":["До запуска акции"],"Плеер":["Night Drive","Synthwave · 2026"]};
const NOEDIT=/^(VS|→|\)\)\)|─ ☐ ✕|‹ › ⟳|google\.com|[:•\s]+)$/i;
const SLOTC=new Map();
function extractSlots(name,html){
  if(SLOTC.has(name))return SLOTC.get(name);
  const doc=new DOMParser().parseFromString("<body>"+html+"</body>","text/html"),out=[],seen=new Set(),only=ONLY[name];
  const w=doc.createTreeWalker(doc.body,NodeFilter.SHOW_ELEMENT|NodeFilter.SHOW_TEXT);let n;
  while((n=w.nextNode())){
    if(n.nodeType===1){const ds=n.dataset||{};
      if(ds.to!==undefined&&!only&&!seen.has("n"+ds.to+(ds.suf||""))){seen.add("n"+ds.to+(ds.suf||""));out.push({k:"n",text:ds.to+(ds.suf||"")})}
      else if(ds.t&&!only&&!seen.has("t"+ds.t)){seen.add("t"+ds.t);out.push({k:"t",text:ds.t})}
      continue}
    const t=n.nodeValue.trim();if(!t||t.length>70||seen.has("x"+t)||n.parentElement.closest("style,script,[data-to]"))continue;
    if(only){if(!only.includes(t))continue}else if(!(/\p{L}{2,}/u.test(t)||(/\d/.test(t)&&!/^\d{1,2}$/.test(t)))||NOEDIT.test(t))continue;
    seen.add("x"+t);out.push({k:"x",text:t});
  }
  const r=out.slice(0,14);SLOTC.set(name,r);return r;
}
function applySlots(root,slots,vals){
  const m=new Map();slots.forEach((s,i)=>{const v=vals&&vals[i];if(v!=null&&String(v).trim())m.set(s.k+s.text,String(v).trim())});
  if(!m.size)return;const lim=(v,o)=>v.slice(0,Math.max(26,Math.round(o.length*1.7)));
  root.querySelectorAll("*").forEach(el=>{const ds=el.dataset;if(!ds)return;
    if(ds.to!==undefined){const key="n"+ds.to+(ds.suf||"");if(m.has(key)){const mm=/^(\D*?)(\d[\d\s.,]*)(.*)$/.exec(m.get(key));if(mm){ds.to=mm[2].replace(/\s/g,"").replace(",",".");ds.pre=mm[1];ds.suf=mm[3];if(ds.from!==undefined&&+ds.from>+ds.to)ds.from="0"}}}
    if(ds.t&&m.has("t"+ds.t))ds.t=lim(m.get("t"+ds.t),ds.t)});
  const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT),nodes=[];let n;while((n=w.nextNode()))nodes.push(n);
  nodes.forEach(n=>{const t=n.nodeValue.trim();if(t&&m.has("x"+t)&&!n.parentElement.closest("style,script")){const v=lim(m.get("x"+t),t);n.nodeValue=n.nodeValue.replace(t,()=>v)}});
}
function slotsValid(name,html,vals,pd){ // числа берём только из фразы; демо-цифры и демо-имена не оставляем
  const sl=extractSlots(name,html);if(!vals||!vals.length)return false;let need=0,got=0;
  for(let i=0;i<sl.length;i++){const s=sl[i],v=vals[i]==null?"":String(vals[i]).trim(),isNum=s.k==="n"||/\d/.test(s.text);
    if(isNum){if(!v)return false;const nums=(v.replace(/\s/g,"").match(/\d+(?:[.,]\d+)?/g)||[]).map(x=>x.replace(",","."));if(!nums.length||!nums.every(x=>pd.includes(x)))return false}
    else{need++;if(v)got++}}
  return need===0||got/need>=.7;
}
function autoVals(name,slots,plan){
  const v=slots.map(()=>null);if(name==="Знаете ли вы"){const i=slots.findIndex((s,j)=>s.k==="x"&&j>0);if(i>0)v[i]=plan.phrase.slice(0,90);return v}
  let tx=false,nm=false;slots.forEach((s,i)=>{if(s.k==="n"&&!nm&&plan.num){v[i]=plan.num+(plan.pct?"%":((s.text.match(/[^\d\s.,]+$/)||[""])[0]));nm=true}else if(s.k==="x"&&!tx){v[i]=plan.title;tx=true}});return v}
const lineOf=(name,slots)=>name+" — "+(DESC[name]||"")+(slots.length?". Слоты: "+slots.map((s,i)=>(i+1)+")"+((s.k==="n"||/\d/.test(s.text))?"#":"")+"«"+s.text+"»").join(" "):". Слотов нет");

// ---------- выбор элемента по смыслу (библиотечные имена) ----------
const RULES=[
[/безопас|защит|парол|взлом|личност|паспорт|слежк|доступ/,["u3"]],[/vpn|впн|включ|отключ|настрой|обход|блокир/,["u4"]],
[/нейросет|искусственн|ассистент|чат-бот|алгоритм|(^|[^а-я])ии([^а-я]|$)/,["u5","i:Запрос к AI"]],[/сообщен|мессенджер|переписк|чат|написал|телеграм/,["u14","i:Мессенджер","u13"]],
[/голос|аудио|подкаст|озвуч|говор|музык/,["u15","i:Плеер"]],[/лайк|реакци|соцсет|подписчик|просмотр|популярн/,["u16","i:Лайки"]],
[/программ|windows|виндовс|компьютер|ноутбук|интерфейс|сайт/,["u8","u9","i:Поиск в браузере"]],[/смартфон|телефон|приложени|айфон/,["u19","u12"]],
[/файл|документ|архив|данные|папк|баз[аы]/,["u7"]],[/батаре|заряд|энерги|аккумулятор/,["u2"]],[/цель|целей|прогресс|привычк|результат/,["u1","i:Кольцо прогресса"]],
[/срок|дедлайн|время|час|истори|год/,["u17","i:Таймер","i:Колесо даты"]],[/цен[аыуе]|стоимост|рубл|дорог|дешев|скидк/,["i:Цена со скидкой","i:Платёжная карта","i:Операции"]],
[/отзыв|оценк|рейтинг|клиент/,["i:Отзыв","i:Рейтинг","i:Колода отзывов"]],[/сравн|против|лучше|хуже|разниц/,["i:VS сравнение","i:До / После","i:Сплит"]],
[/этап|шаг|сначала|затем|потом|план|процесс/,["i:Шаги","i:Дорожная карта","i:Статус этапов"]],[/поиск|найти|гугл|яндекс|интернет/,["i:Поиск в браузере"]],
[/воронк|продаж|заявк/,["i:Воронка"]],[/уведомлен|новост|событи/,["i:Уведомление","i:Колода уведомлений"]],[/список|перечень|пункт|провер/,["i:Чек-лист","i:Пункты"]]];
const ICONKW=[[/робот|нейросет|искусственн|алгоритм/,"cog-loop"],[/космос|планет|звезд|спутник/,"star-pulsating-loop"],[/деньг|финанс|эконом|рубл|доллар|цен[аыуе]/,"briefcase-check"],[/безопас|защит|взлом|хакер|утечк/,"security"],[/закон|суд|прав[оа]/,"document-report"],[/государств|власт|политик|президент/,"home"],[/здоров|врач|медицин|любов|сердц/,"heart"],[/игр[аыуео]|геймер|весел|смех/,"emoji-grin"],[/видео|ролик|кино|фильм/,"play"],[/новост|сми|журналист|уведомлен/,"bell-alert-loop"],[/автомобил|машин|дорог|путь/,"car-light"],[/спорт|футбол|побед|успех/,"star-pulsating-loop"],[/люд|общество|пользовател/,"person"],[/почт|письм|email/,"email"],[/сообщен|чат|переписк/,"chat-round-dots"],[/звонок|телефон/,"phone-call-loop"],[/загрузк|скачива/,"download-loop"],[/облак|сервер|хранилищ/,"cloud-alt-loop"],[/файл|документ/,"document"],[/идея|мысл|придума/,"lightbulb"],[/скорост|быстр/,"speed-loop"],[/место|карта|город|страна/,"map-marker-loop"],[/погод|солнц|тепл/,"sunny-loop"],[/ночь|сон|тёмн/,"moon-loop"],[/внимани|опасн|предупрежд|угроз/,"alert-loop"]];
const ALIAS={"ютуб":"YouTube","телеграм":"Telegram","телеграмм":"Telegram","вконтакте":"VK","гугл":"Google","вайлдберриз":"Wildberries","озон":"Ozon","сбербанк":"Сбер","тинькофф":"Т-Банк","инстаграм":"Instagram","фейсбук":"Facebook","тикток":"TikTok","нетфликс":"Netflix","спотифай":"Spotify","майкрософт":"Microsoft","чатгпт":"OpenAI","ватсап":"WhatsApp","дискорд":"Discord","твич":"Twitch","нвидиа":"NVIDIA","самсунг":"Samsung"};
const COMMON=new Set(["Точка","Победа","Лента","Магнит","Контур","Купер","Полюс","Открытие","Дзен","Чемпионат"]);
function findBrands(text){
  const lib=typeof popularBrands!=="undefined"?popularBrands:[],L=text.toLowerCase(),found=[];
  const re=n=>new RegExp("(?<![\\p{L}\\p{N}])"+n.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")+"[а-яё]{0,3}(?![\\p{L}\\p{N}])","u");
  lib.forEach(b=>{const n=b[0];if(n.length<2||COMMON.has(n))return;const lat=/^[\x00-\x7f]+$/.test(n);if(lat&&n.length<4&&n!==n.toUpperCase())return;const m=lat?re(n).exec(text):re(n.toLowerCase()).exec(L);if(m)found.push({name:n,idx:m.index})});
  (window.clipviUserLogoNames||[]).forEach(n=>{if(n.length<3)return;const m=re(n.toLowerCase()).exec(L);if(m)found.push({name:n,idx:m.index})});
  Object.keys(ALIAS).forEach(k=>{const m=re(k).exec(L);if(m)found.push({name:ALIAS[k],idx:m.index})});
  const out=[];found.sort((a,b)=>a.idx-b.idx||b.name.length-a.name.length).forEach(f=>{if(!out.some(o=>o.name===f.name||o.idx===f.idx))out.push(f)});
  return out.map(f=>({name:f.name,at:text.slice(0,f.idx).split(/\s+/).length-1}));
}
const GENERIC=["Счётчик","Кольцо прогресса","Рост %","Линия тренда","Знаете ли вы","Таймер"];
const NEEDNUM=new Set(["Счётчик","Кольцо прогресса","Рост %","Линия тренда","Таймер"]);
function planEl(seg,i,used,A){
  const s=seg.text,low=s.toLowerCase(),e=seg.el||{},num=s.match(/\d[\d\s.,]*\d|\d/),pct=/%|процент/i.test(s),pd=(s.match(/\d+(?:[.,]\d+)?/g)||[]).map(x=>x.replace(",","."));
  const brands=findBrands(s);(seg.brands||[]).forEach(b=>{if(b&&b.name&&!brands.some(x=>x.name.toLowerCase()===b.name.toLowerCase()))brands.push({name:b.name,src:b.src||"",at:0})});
  const iN=A.info?A.info.templates.map(t=>t.name):[],uN=A.ui.names;
  let key=null,vals=null;const nm=String(e.name||"").split(" — ")[0].trim();
  if(e.kind==="none")key="none";else if(e.kind==="icon")key="icon";
  else if(e.kind==="infographic"&&A.newInfo?.templates[nm]){key="n:"+nm;}
   else if(e.kind==="infographic"){
    const tpl=A.info?.templates?.find(t=>t.name===nm||t.name===String(e.name||"").trim());
    if(tpl&&!EXCLUDE.has(tpl.name)){key="i:"+tpl.name;vals=Array.isArray(e.slots)?e.slots:[];}
  }else if(e.kind==="ui"){
    const ui=uN.findIndex(n=>n===nm||n.replace(/^\d+\.\s*/,"")===nm);
    if(ui>=0){key="u"+(ui+1);if(Array.isArray(e.slots)&&e.slots.length)vals=e.slots;}
  }else if(nm){const ui=uN.findIndex(n=>n===nm||n.replace(/^\d+\.\s*/,"")===nm);
    if(ui>=0){key="u"+(ui+1);if(Array.isArray(e.slots)&&e.slots.length)vals=e.slots}
    else if(iN.includes(nm)&&!EXCLUDE.has(nm)){const tpl=A.info.templates.find(t=>t.name===nm);
      if(e.html!=null){key="i:"+nm;vals=Array.isArray(e.slots)?e.slots:[]}else if(slotsValid(nm,tpl.html,e.slots,pd)){key="i:"+nm;vals=e.slots}else if(GENERIC.includes(nm)&&(!NEEDNUM.has(nm)||num))key="i:"+nm}}
  if((key==="none"||!key)&&brands.length)key="logo";
  if(!key){
    const has=c=>c[0]==="u"?uN[+c.slice(1)-1]!=null:c[0]==="i"?(iN.includes(c.slice(2))&&GENERIC.includes(c.slice(2))&&(!NEEDNUM.has(c.slice(2))||!!num)):true;
    let cands=null;const r=RULES.find(r=>r[0].test(low));if(r)cands=r[1];
    else if(num&&pct)cands=["i:Кольцо прогресса","i:Круговая доля"];else if(num&&/рост|увелич|вырос|подорож|упал/.test(low))cands=["i:Рост %","i:Линия тренда"];else if(num)cands=["i:Счётчик"];
    cands=(cands||[]).filter(has);if(!cands.length)cands=["i:Знаете ли вы","icon","u5","u17","u1","u4"].filter(has);
    key=cands.find(c=>!used.has(c))||cands[0]||"icon";
  }
  used.add(key);
  const kw=ICONKW.find(r=>r[0].test(low)),ws=s.replace(/[.!?…]+$/,"").split(/\s+/);
  return{key,vals,brands,html:e.html,player:e.player,mainLogo:key==="logo",phrase:s.replace(/[.!?…]+$/,""),pct,title:(e.title||(seg.accents&&seg.accents[0])||ws.slice(0,3).join(" ")).slice(0,28),num:num?num[0].replace(/\s/g,"").replace(",","."):"",icon:(typeof iconItems!=="undefined"&&e.icon&&iconItems.some(x=>x.name===e.icon))?e.icon:(kw?kw[1]:"star-pulsating-loop")};
}
// ---------- картинки: иконки и логотипы как data-URL (внутри SVG внешние ссылки не грузятся) ----------
const IMG={};
const toDataUrl=b=>new Promise(r=>{const f=new FileReader();f.onload=()=>r(f.result);f.onerror=()=>r(null);f.readAsDataURL(b)});
const WARM=[];
function getImg(key,loader,done){if(key in IMG)return IMG[key];IMG[key]=null;(async()=>{try{IMG[key]=await loader()||false}catch(_){IMG[key]=false}if(IMG[key]&&String(IMG[key]).startsWith("data:")){const w=new Image();w.src=IMG[key];WARM.push(w);try{await w.decode()}catch(_){}}done&&done()})();return null}
const SET=()=>typeof ICON_SET!=="undefined"?ICON_SET:"line-md";
const iconSvg=(n,done,color="#2563eb")=>getImg("s:"+n+":"+color,async()=>{const r=await fetch("https://api.iconify.design/"+SET()+"/"+encodeURIComponent(n)+".svg?color=%23"+String(color).replace("#",""));if(!r.ok)return null;const t=await r.text();return /<svg/.test(t)?t.replace(/<svg([^>]*)>/,(m,x)=>"<svg"+x.replace(/\s(width|height)="[^"]*"/g,"")+">"):null},done);
function logoUrl(name,done){return getImg("b:"+name.toLowerCase(),async()=>{
  const r=window.clipviLogoSources?await window.clipviLogoSources(name):null,list=r?(r.user?[r.user]:(r.urls||[])):[],W=typeof WORKER_URL!=="undefined"?WORKER_URL:"";
  for(const u of list){try{const res=await fetch(r.user?u:W+"/logo?u="+encodeURIComponent(u));if(!res.ok)continue;const b=await res.blob(),d=await toDataUrl(b);if(d)return d}catch(_){}}return null},done)}

// ---------- фоны: оригинальная разметка библиотеки; canvas-эффекты 12–14 — тот же код, но по кадрам ----------
function canvasBg(effect,w,h,Q,palette){
  const ink=palette?.glow||palette?.base||"#2563eb", ink2=palette?.soft||palette?.glow||"#60a5fa", inkRgb=hexRgb(ink),ink2Rgb=hexRgb(ink2);
  const cv=document.createElement("canvas");cv.className="background-canvas";cv.width=Math.round(w*Q);cv.height=Math.round(h*Q);const ctx=cv.getContext("2d");
  let rnd,stars,columns,lines,frame=-1,t=0;
  function init(){rnd=mulberry(effect*7919);frame=0;t=0;ctx.setTransform(Q,0,0,Q,0,0);ctx.clearRect(0,0,w,h);
    if(effect===12)stars=Array.from({length:250},()=>({x:(rnd()-.5)*w*2,y:(rnd()-.5)*h*2,z:rnd()*w}));
    if(effect===13){const fs=14;columns=Array.from({length:Math.floor(w/fs)},(_,i)=>({x:i*fs+fs/2,y:rnd()*h-h,speed:1.5+rnd()*2.5,chars:Array.from({length:Math.floor(rnd()*12)+6},()=>rnd()>.5?"1":"0")}))}
    if(effect===14){const gap=18;lines=Array.from({length:Math.floor(w/gap)},(_,i)=>({x:i*gap+gap/2,y:rnd()*h,speed:3+rnd()*4,length:20+rnd()*40}))}}
  function step(draw){
    if(effect!==12&&draw)ctx.clearRect(0,0,w,h);
    if(effect===11){if(!draw)return;ctx.lineWidth=2.5;ctx.lineCap="round";ctx.lineJoin="round";ctx.strokeStyle="rgba("+inkRgb+", 0.2)";const n=26;t=frame*.025;
      for(let i=0;i<n;i++){const yb=(i/(n-1))*h,ph=i*.3,amp=15+Math.sin(i*1.5)*8,fr=.006+Math.sin(i*.8)*.002;ctx.beginPath();for(let x=-20;x<=w+20;x+=5){const y=yb+Math.sin(x*fr+t+ph)*amp+Math.sin(x*.015-t*1.2+i*.5)*12;x===-20?ctx.moveTo(x,y):ctx.lineTo(x,y)}ctx.stroke()}
      ctx.globalCompositeOperation="source-atop";const s1=(t*60)%(w*2)-w,g1=ctx.createLinearGradient(s1,0,s1+w,0);g1.addColorStop(0,"rgba("+ink2Rgb+", 0)");g1.addColorStop(.5,"rgba("+ink2Rgb+", 0.85)");g1.addColorStop(1,"rgba(147, 197, 253, 0)");ctx.fillStyle=g1;ctx.fillRect(0,0,w,h);
      const s2=(-t*35)%(w*2),g2=ctx.createLinearGradient(s2,0,s2+w,0);g2.addColorStop(0,"rgba("+inkRgb+", 0)");g2.addColorStop(.5,"rgba("+inkRgb+", 0.9)");g2.addColorStop(1,"rgba("+inkRgb+", 0)");ctx.fillStyle=g2;ctx.fillRect(0,0,w,h);ctx.globalCompositeOperation="source-over"}
    else if(effect===12){if(draw){ctx.fillStyle="rgba("+hexRgb(palette?.base||"#ffffff")+", 0.35)";ctx.fillRect(0,0,w,h)}
      stars.forEach(s=>{if(draw){const x=w/2+(s.x/s.z)*100,y=h/2+(s.y/s.z)*100,px=w/2+(s.x/(s.z+6))*100,py=h/2+(s.y/(s.z+6))*100;if(x>0&&x<w&&y>0&&y<h){ctx.beginPath();ctx.moveTo(px,py);ctx.lineTo(x,y);const a=Math.max(0,1-s.z/w);ctx.strokeStyle="rgba("+inkRgb+", "+a+")";ctx.lineWidth=a*2.5;ctx.stroke()}}
        s.z-=4;if(s.z<2){s.z=w*1.2;s.x=(rnd()-.5)*w*2;s.y=(rnd()-.5)*h*2}})}
    else if(effect===13){if(draw){ctx.font="bold 14px monospace";ctx.textAlign="center";ctx.textBaseline="middle"}
      columns.forEach(c=>{if(draw)c.chars.forEach((ch,i)=>{const a=(1-i/c.chars.length)*.8;ctx.fillStyle=i===0?"rgba("+ink2Rgb+", "+(a+.2)+")":"rgba("+inkRgb+", "+a+")";ctx.fillText(ch,c.x,c.y-i*14)});
        c.y+=c.speed;if(c.y-c.chars.length*14>h){c.y=-28;c.speed=1.5+rnd()*2.5;c.chars=Array.from({length:Math.floor(rnd()*12)+6},()=>rnd()>.5?"1":"0")}
        if(rnd()<.1){const i=Math.floor(rnd()*c.chars.length);c.chars[i]=rnd()>.5?"1":"0"}})}
    else if(effect===14){if(draw){ctx.lineWidth=1.8;ctx.lineCap="round"}
      lines.forEach(l=>{if(draw){const g=ctx.createLinearGradient(l.x,l.y,l.x,l.y-l.length);g.addColorStop(0,"rgba("+inkRgb+", 0.8)");g.addColorStop(1,"rgba("+inkRgb+", 0)");ctx.strokeStyle=g;ctx.beginPath();ctx.moveTo(l.x,l.y);ctx.lineTo(l.x,l.y-l.length);ctx.stroke()}
        l.y+=l.speed;if(l.y-l.length>h){l.y=-l.length;l.speed=3+rnd()*4;l.length=20+rnd()*40}})}
    frame++;
  }
  let lastSeek=-1;return{cv,seek(n){if(n===lastSeek)return;lastSeek=n;if(frame<0||n<frame)init();if(effect===11){frame=n;step(true);return}if(n-frame>180){init();frame=Math.max(0,n-180);}while(frame<n){step(effect===12?n-frame<=6:n-frame<=1)}}};
}
function makeBg(index,WR,HR,Q,A,theme){
   const colors=theme?.palettes?.backgrounds||{},bp={base:colors.base||"#ffffff",glow:colors.glow||theme?.accent||"#438cff",soft:colors.soft||theme?.secondary||theme?.accent||"#2563eb"};
  if(index>=14&&window.ClipViMotionBackgrounds){
    const api=window.ClipViMotionBackgrounds,idx=index-14;
    api.setPalette(bp);
    const stage=document.createElement("div");stage.className="background-stage cv-motion-background";
    stage.style.cssText="width:"+WR+"px;height:"+HR+"px;aspect-ratio:auto;overflow:hidden";
    const cv=document.createElement("canvas"),scale=Math.min(1,Q);cv.width=Math.max(1,Math.round(WR*scale));cv.height=Math.max(1,Math.round(HR*scale));
    cv.style.cssText="display:block;width:100%;height:100%";stage.appendChild(cv);
    const g=cv.getContext("2d",{alpha:false});g.setTransform(scale,0,0,scale,0,0);const state=api.init(idx,WR,HR);let last=-1;
    const motion={seek(frame){const n=Math.max(0,Math.round(frame));if(n===last)return;const dt=last<0||n<last?0:Math.min(.2,(n-last)/60);last=n;api.setPalette(bp);g.fillStyle=bp.base;g.fillRect(0,0,WR,HR);api.draw(idx,g,WR,HR,n/60,dt,state);}};
    motion.seek(0);
    return{html:stage.outerHTML,node:stage,css:"",canvas:motion};
  }
  const stage=document.createElement("div");stage.className="background-stage s"+(index+1);stage.style.cssText="width:"+WR+"px;height:"+HR+"px;aspect-ratio:auto";
  if(index<6||index===9){const l=document.createElement("div");l.className="layer";stage.appendChild(l)}
  if(index===3){const svg=document.createElementNS("http://www.w3.org/2000/svg","svg");svg.setAttribute("viewBox","0 0 400 500");svg.setAttribute("preserveAspectRatio","xMidYMid meet");
    svg.innerHTML='<g fill="none" stroke="'+(bp?.glow||"#2563eb")+'" stroke-width="1.8" stroke-linecap="round">'+[0,1,2].map(n=>'<circle cx="200" cy="250" r="15"><animate attributeName="r" values="15;240" dur="3.5s" '+(n?'begin="'+(n*1.166)+'s" ':'')+'repeatCount="indefinite"/><animate attributeName="opacity" values="0;0.9;0.9;0" keyTimes="0;0.18;0.72;1" dur="3.5s" '+(n?'begin="'+(n*1.166)+'s" ':'')+'repeatCount="indefinite"/><animate attributeName="stroke-width" values="2.2;1.2" dur="3.5s" '+(n?'begin="'+(n*1.166)+'s" ':'')+'repeatCount="indefinite"/></circle>').join("")+"</g>";
    stage.querySelector(".layer").appendChild(svg)}
  if(index>=6&&index<=8){const m=document.createElement("div");m.className="matrix";const cols=index===7?16:14,rows=Math.round(cols*HR/WR);
    m.style.gridTemplateRows="repeat("+rows+",1fr)";
    for(let y=0;y<rows;y++)for(let x=0;x<cols;x++){const c=document.createElement("div");c.className="cell";
      if(index===6)c.style.animationDelay=((Math.sin(x*.55+y*.35)+Math.cos(x*.30-y*.60))*.5*1.5-1.5)+"s";
      if(index===7)c.style.animationDelay=(((Math.sin(x*.48+y*.32)+Math.cos(x*.27-y*.55)+Math.sin((x+y)*.18))/3)*1.6-1.6)+"s";
      if(index===8){const cx=(cols-1)/2,cy=(rows-1)/2,maxD=Math.hypot(cx,cy)||1,d=Math.hypot(x-cx,y-cy)/maxD;c.style.animationDelay=(-(1-d)*1.25)+"s"}
      m.appendChild(c)}stage.appendChild(m)}
  let cb=null;if(index>=10){cb=canvasBg(index+1,WR,HR,Q,bp);stage.appendChild(cb.cv)}
  const rgb=hexRgb(bp.glow),secondary=hexRgb(bp.soft);
  let bgCss=recolorBlueCss(A.bgCss,bp.glow,bp.soft);
  bgCss+=`\n.background-stage{background:${bp.base}!important}.background-stage:before,.background-stage:after{display:none!important}.s1 .layer{background-image:linear-gradient(to right,rgba(${rgb},.34) 2px,transparent 2px),linear-gradient(to bottom,rgba(${rgb},.34) 2px,transparent 2px)!important}.s2 .layer:before{background:repeating-conic-gradient(from 0deg,rgba(${rgb},.22) 0deg 1.6deg,transparent 1.6deg 8deg)!important}.s3 .layer{background-image:radial-gradient(circle,rgba(${rgb},.55) 2.4px,transparent 3.1px)!important}.s5 .layer:before{background:repeating-linear-gradient(45deg,transparent 0 22px,rgba(${rgb},.2) 22px 25px,transparent 25px 48px)!important}.s6 .layer{background:conic-gradient(from 0deg,${bp.base},${bp.glow},${bp.soft},${bp.base})!important}.s7 .cell,.s8 .cell,.s9 .cell{background:rgb(${rgb})!important;animation:none!important;will-change:auto!important;opacity:.38!important;transform:none!important}.s7 .matrix,.s8 .matrix,.s9 .matrix{animation:cv-matrix-fade 3s ease-in-out infinite alternate}.s10 .layer{background:radial-gradient(ellipse at 30% 40%,rgba(${rgb},.55),transparent 60%),radial-gradient(ellipse at 70% 60%,rgba(${secondary},.5),transparent 60%)!important}.s10 .layer:after{background:radial-gradient(ellipse at 60% 30%,rgba(${rgb},.4),transparent 60%)!important}@keyframes cv-matrix-fade{from{opacity:.35}to{opacity:.9}}`;
  return{html:stage.outerHTML,node:stage,css:bgCss,canvas:cb};
}

// ---------- узлы сцены ----------
function recolorBlueCss(css,primary,secondary){const p=hexRgb(primary),s=hexRgb(secondary);return css.replace(/#2563eb|#438cff|#60a5fa|#3b82f6/gi,primary).replace(/#1d4ed8/gi,secondary).replace(/rgba?\(\s*37\s*,\s*99\s*,\s*235\s*(,\s*[\d.]+)?\s*\)/gi,(m,a)=>a?'rgba('+p+a+')':'rgb('+p+')').replace(/rgba?\(\s*29\s*,\s*78\s*,\s*216\s*(,\s*[\d.]+)?\s*\)/gi,(m,a)=>a?'rgba('+s+a+')':'rgb('+s+')');}
function hexRgb(hex){const n=parseInt(String(hex||"#2563eb").replace("#",""),16);return (n>>16)+"," + ((n>>8)&255)+","+(n&255);}
const SHEETS=new Map();
function sheet(css){let h=SHEETS.get(css);if(h===undefined){try{h=new CSSStyleSheet();h.replaceSync(css)}catch(_){h=null}SHEETS.set(css,h)}return h}
function makeItem(css,node){
  const host=document.createElement("div");host.className="cv-item";host.style.cssText="position:absolute;left:0;top:0;transform-origin:0 0;will-change:transform";
  const sr=host.attachShadow({mode:"open"}),sh=sheet(css+"\n:host{display:block;contain:layout style}");
  if(sh&&"adoptedStyleSheets" in sr){sr.adoptedStyleSheets=[sh];sr.append(node)}else{const st=document.createElement("style");st.textContent=css+"\n:host{display:block}";sr.append(st,node)}
  return{host,sr,css,node,box:{x:0,y:0,s:1},meta:null,refresh:true};
}
function place(it,x,y,s,z){it.box={x,y,s};it.host.style.transform="translate("+x+"px,"+y+"px) scale("+s+")";it.host.style.zIndex=z}
const POP="@keyframes cvpop{from{opacity:0;transform:scale(.4)}to{opacity:1;transform:scale(1)}}";
const UNIQ="width:auto;height:auto;min-width:0;min-height:0;overflow:visible;border:0;background:transparent;box-shadow:none;padding:0;display:flex;align-items:center;justify-content:center";
function createAccentRays(card,mode){
  const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg');svg.setAttribute('viewBox','0 0 400 235');svg.setAttribute('class','accent-rays');svg.setAttribute('aria-hidden','true');
  const group=document.createElementNS(ns,'g');group.setAttribute('transform','translate(200 117)');svg.appendChild(group);
  let lines=group;if(mode===11){lines=document.createElementNS(ns,'g');const anim=document.createElementNS(ns,'animateTransform');for(const [k,v] of Object.entries({attributeName:'transform',type:'rotate',from:'0 0 0',to:'360 0 0',dur:'16s',repeatCount:'indefinite'}))anim.setAttribute(k,v);lines.appendChild(anim);group.appendChild(lines);}
  for(let i=0;i<12;i++){const line=document.createElementNS(ns,'line');for(const [k,v] of Object.entries({x1:'70',y1:'0',x2:mode===11?'108':'105',y2:'0',transform:'rotate('+(i*30)+')',stroke:'#fff','stroke-width':mode===10?'2.2':'1.5','stroke-linecap':'round'}))line.setAttribute(k,v);if(mode===10)line.setAttribute('filter','drop-shadow(0 0 3px #fff) drop-shadow(0 0 8px rgba(255,255,255,.9))');lines.appendChild(line);}card.appendChild(svg);svg.pauseAnimations?.();
}
function makeSub(words,spec,A,accSet,theme){
  const palette=theme?.palettes?.subtitles;
   const colors=palette?{accent:palette.text,secondary:palette.outline,highlight:palette.accent,font:theme.font}:{...(theme||{accent:"#080808",secondary:"#080808",highlight:"#080808"})};
  const family=String(colors.font||"Montserrat").replace(/["\\]/g,"");
  // Акцентные слова пишутся отдельным шрифтом (по умолчанию Bad Script) или тем же, если выбран единый шрифт.
  const AS=window.ClipViFonts?window.ClipViFonts.accentStyle(theme):{family,weight:900,scale:1,lower:false},accFamily=String(AS.family).replace(/["\\]/g,"");
  const accent=colors.accent||"#438cff";
  const wordColor=palette?.text||"#080808",accentColor=palette?.accent||colors.highlight||accent;
  const rgb=hex=>{const n=parseInt(String(hex).replace("#",""),16);return (n>>16)+"," + ((n>>8)&255)+","+(n&255)};
  const css=A.subCss.replace(/\.is-selected/g,'.active').replace(/#2563eb|rgb\(37,99,235\)/gi,accent).replace(/rgba\(37,99,235,/gi,"rgba("+rgb(accent)+",").replace(/rgb\(29,78,216\)/gi,colors.secondary||accent);
  const demo=document.createElement("div");demo.className="subtitle-demo anim-"+spec.preset;
  const unitMeasure=document.createElement('canvas').getContext('2d');
  const widestUnit=Math.max(1,...words.map(word=>{const display=subtitleDisplay(word).toLocaleUpperCase('ru-RU');unitMeasure.font="900 64px '"+family+"',sans-serif";const regular=unitMeasure.measureText(display).width;if(!spec.accent)return regular;unitMeasure.font=AS.weight+" "+(64*AS.scale)+"px '"+accFamily+"',sans-serif";return Math.max(regular,unitMeasure.measureText(AS.lower?display.toLocaleLowerCase('ru-RU'):display).width);})),unitFont=Math.min(64,64*300/widestUnit);
  const keepTogether=words.length>1&&words.some(w=>/\d/u.test(w));
  demo.style.cssText="width:max-content;max-width:"+(keepTogether?"none":"320px")+";height:auto;overflow:visible;padding:0;display:flex;flex-wrap:"+(keepTogether?"nowrap":"wrap")+";gap:.08em .28em;align-items:center;justify-content:center;font-family:'"+family+"',sans-serif;font-size:"+unitFont+"px;font-weight:900;line-height:1.15;white-space:nowrap;color:"+wordColor;
  const acc=[];
  words.forEach((w,i)=>{const display=subtitleDisplay(w),up=display.toLocaleUpperCase("ru-RU"),k=strip(w).toLowerCase(),isA=accSet.size?accSet.has(k):(/\d/.test(w)||(strip(w).length>=2&&strip(w)===strip(w).toUpperCase()&&/[A-ZА-ЯЁ]/.test(strip(w))));
    if(isA&&spec.accent){const card=document.createElement("article");card.className="accent-card kw-"+spec.accent;card.style.cssText=UNIQ;const sp=document.createElement("span");sp.className="kw-text subtitle-word";sp.style.cssText="font-family:'"+accFamily+"',sans-serif;font-weight:"+AS.weight+";font-size:"+AS.scale+"em;line-height:1.05;white-space:nowrap;color:"+accentColor;sp.textContent=AS.lower?display.toLocaleLowerCase("ru-RU"):up;card.appendChild(sp);
      if(spec.accent>=9&&typeof createAccentRays==="function"){createAccentRays(card,spec.accent);card.querySelectorAll("line,stop").forEach(x=>{["stroke","stop-color"].forEach(a=>{if(x.hasAttribute(a))x.setAttribute(a,colors.highlight||accent)});const f=x.getAttribute("filter");if(f)x.setAttribute("filter",f.replace(/#fff/g,colors.highlight||accent).replace(/rgba\(255,255,255,/g,"rgba("+rgb(colors.highlight||accent)+","))})}demo.appendChild(card);acc.push(card)}
    else{const sp=document.createElement("span");sp.className="subtitle-word";sp.textContent=up;sp.style.color=wordColor;demo.appendChild(sp)}
    const last=demo.lastChild;if(last&&last.style&&i>0)last.style.animationDelay=(i*.08)+"s"});
  const it=makeItem(css+"\n.accent-card.kw-2.active .kw-text{color:transparent!important}.accent-card.kw-8.active .kw-text{color:#080808!important}.anim-2 .subtitle-word{animation-timing-function:cubic-bezier(.22,1,.36,1)}@keyframes subtitle-blur-in{from{opacity:0;filter:blur(10px);transform:scale(.9)}to{opacity:1;filter:blur(0);transform:scale(1)}}@keyframes subtitle-zoom-blur{from{opacity:0;transform:scale(.75);filter:blur(5px)}to{opacity:1;transform:scale(1);filter:blur(0)}}",demo);it.acc=acc;it.local=true;return it;
}
// Text formats share the same timed DOM for preview and frame export.
function makeFormattedSub(words,format,starts,duration,theme,preset){
  const palette=theme?.palettes?.subtitles||{},family=String(theme?.font||'Montserrat').replace(/["\\]/g,''),color=palette.text||'#080808',accent=palette.accent||theme?.accent||'#438cff';
  const node=document.createElement('div');node.className='cv-formatted-text f'+format;
  const spans=words.map(word=>{const span=document.createElement('span');span.textContent=subtitleDisplay(word).toLocaleUpperCase('ru-RU');node.appendChild(span);return span;});
  const measure=document.createElement('canvas').getContext('2d');measure.font=`900 ${format===7?72.9:54}px '${family}',sans-serif`;const widest=Math.max(1,...spans.map(span=>measure.measureText(span.textContent).width));const fontSize=Math.min(54,54*410/widest);
  const css=`.cv-formatted-text{box-sizing:border-box;width:420px;min-height:110px;display:flex;flex-wrap:wrap;align-content:center;justify-content:center;gap:4px 12px;text-align:center;font:900 ${fontSize}px/1.12 '${family}',sans-serif;color:${color};text-shadow:0 1px 3px rgba(0,0,0,.4);overflow-wrap:normal;word-break:normal}.cv-formatted-text span{max-width:100%;white-space:nowrap;transition:none}.cv-formatted-text.f1 span{display:block;width:100%}.cv-formatted-text.f4 span.current{background:${accent};color:#fff;border-radius:4px;padding:0 5px}.cv-formatted-text.f5 span.spoken,.cv-formatted-text.f5 span.current{color:${accent}}.cv-formatted-text.f6 span:nth-child(n+3){color:${accent}}.cv-formatted-text.f7 span:last-child{font-size:1.35em;color:${accent}}`;
  const it=makeItem(css,node);it.local=true;it.paint=lt=>{
    let current=0;for(let i=0;i<starts.length;i++)if(lt>=starts[i])current=i;
    const progressive=format===1||format===3||format===6||format===7;
    spans.forEach((span,i)=>{
      const hidden=progressive&&i>current,elapsed=Math.max(0,lt-(progressive?starts[i]:0));
      const animationDuration=[.5,.6,.6,.5,.5,.5,.5,.4][(preset-1)%8]||.5;
      const t=Math.max(0,Math.min(1,elapsed/animationDuration)),e=1-Math.pow(1-t,3),remaining=1-e;
      let transform='',blur=0;
      switch(preset){case 1:transform=`translateY(${20*remaining}px)`;break;case 2:transform=`scale(${.5+.5*e})`;break;case 3:transform=`scale(${1-.1*remaining})`;blur=10*remaining;break;case 4:transform=`rotateX(${90*remaining}deg)`;break;case 5:transform=`translateY(${-30*remaining}px)`;break;case 6:transform=`rotateY(${90*remaining}deg)`;break;case 7:transform=`scale(${1-.25*remaining})`;blur=5*remaining;break;case 8:transform=`translateY(${-50*remaining}px) scaleY(${1+.5*remaining})`;break;}
      span.style.visibility=hidden?'hidden':'visible';span.style.transform=transform;span.style.filter=blur?`blur(${blur}px)`:'';
      span.classList.toggle('current',i===current);span.classList.toggle('spoken',i<current);
      let opacity=e;if(format===5){const next=starts[i+1]??duration,progress=Math.max(0,Math.min(1,(lt-starts[i])/Math.max(.001,next-starts[i])));opacity*=i>current?.45:i===current?.55+progress*.45:1;}span.style.opacity=String(opacity);
    });
  };return it;
}
// Движение слов вычисляется по времени, одинаково для просмотра и экспорта.
function makeMotionWords(words,style,starts,duration,theme){
  const palette=theme?.palettes?.subtitles||{},family=String(theme?.font||'Montserrat').replace(/["\\]/g,''),color=palette.text||'#080808',accent=palette.accent||theme?.accent||'#438cff';
  const node=document.createElement('div');node.className='motion-words';const row=document.createElement('div');row.className='motion-words-row';node.append(row);
  const spans=words.map(word=>{const span=document.createElement('span');span.textContent=subtitleDisplay(word).toLocaleUpperCase('ru-RU');row.append(span);return span;});
  const dot=document.createElement('i');dot.className='motion-word-dot';node.append(dot);
  const measure=document.createElement('canvas').getContext('2d');measure.font=`900 52px '${family}',sans-serif`;const total=words.reduce((n,w)=>n+measure.measureText(subtitleDisplay(w).toLocaleUpperCase('ru-RU')).width,0)+Math.max(0,words.length-1)*12;const size=Math.min(52,52*390/Math.max(1,total));
  const css=`.motion-words{position:relative;width:400px;min-height:110px;display:flex;align-items:center;justify-content:center;overflow:visible;font:900 ${size}px/1.2 '${family}',sans-serif;color:${color}}.motion-words-row{display:flex;align-items:center;justify-content:center;gap:12px;white-space:nowrap}.motion-words-row span{display:inline-block;white-space:nowrap}.motion-word-dot{position:absolute;top:3px;left:0;width:10px;height:10px;border-radius:50%;background:${accent};visibility:hidden}`;
  const it=makeItem(css,node);it.local=true;it.paint=lt=>{let current=0;for(let i=0;i<starts.length;i++)if(lt>=starts[i])current=i;const running=style==='line-left'||style==='line-right';if(running&&spans.length){const target=spans[current],previous=spans[Math.max(0,current-1)],progress=cl((lt-(starts[current]||0))/.35),smooth=progress*progress*(3-2*progress),center=el=>el.offsetLeft+el.offsetWidth/2,travel=(center(previous)+(center(target)-center(previous))*smooth)-200;row.style.transform=`translateX(${(style==='line-left'?-1:1)*travel}px)`;}else row.style.transform='';spans.forEach((span,i)=>{const a=starts[i]||0,next=starts[i+1]??duration,enter=cl((lt-a)/.25),exit=cl((lt-next)/.28),e=1-(1-enter)**3;let x=0,y=0,opacity=e;if(running){opacity=lt<a?0:1;x=(1-e)*(style==='line-left'?24:-24);span.style.filter=e<1?`blur(${(1-e)*3}px)`:'';}else if(style==='rise'){y=(1-e)*24;}else if(style==='scale'){span.style.transform=`scale(${.75+.25*e})`;}span.style.opacity=String(opacity);if(style!=='scale')span.style.transform=`translate(${x}px,${y}px)`;});
    const bouncing=style==='dot-bounce'||style==='dot-wave'||style==='dot-arc';dot.style.visibility=bouncing?'visible':'hidden';if(bouncing&&spans.length){const i=Math.min(current,spans.length-1),from=spans[i],to=spans[Math.min(i+1,spans.length-1)],a=starts[i]||0,b=starts[i+1]??duration,p=cl((lt-a)/Math.max(.001,b-a)),cx=from.offsetLeft+from.offsetWidth/2,tx=to.offsetLeft+to.offsetWidth/2;let x=cx,y=0;if(style==='dot-bounce'){y=-Math.sin(Math.PI*p)*18;}else{x=cx+(tx-cx)*p;y=-Math.sin(Math.PI*p)*(style==='dot-wave'?34:18);if(style==='dot-wave')y+=Math.sin(p*Math.PI*2)*8;}dot.style.transform=`translate(${x-5}px,${y}px)`;}
  };return it;
}
function makeInfo(tpl,A,plan,theme){
  const stage=document.createElement("div");stage.className="stage";stage.style.cssText="width:360px;height:225px;aspect-ratio:16/10;display:grid;place-items:center;overflow:visible;background:transparent;--e:cubic-bezier(.22,1.35,.36,1)";stage.style.setProperty("--h",String(tpl.h??210));stage.innerHTML=plan.html||tpl.html;
  const slots=extractSlots(tpl.name,tpl.html);applySlots(stage,slots,plan.vals||autoVals(tpl.name,slots,plan));
  const ip=theme?.palettes?.infographic;
   let infoBase=A.info.css.replace(/@font-face\s*\{[^}]*\}/gi, "");
   if(ip){infoBase=infoBase.replace(/#2563eb|#438cff|#60a5fa|#3b82f6/gi,ip.accent).replace(/#1d4ed8|#0ea5e9/gi,ip.data).replace(/#0f172a|#111827/gi,ip.surface).replace(/#ffffff|#fff\b/gi,ip.text).replace(/rgba?\(\s*37\s*,\s*99\s*,\s*235\s*(,\s*[\d.]+)?\s*\)/gi,(m,a)=>a?"rgba("+hexRgb(ip.accent)+a+")":"rgb("+hexRgb(ip.accent)+")");}
   const font=String(theme?.font||"Montserrat").replace(/["\\]/g, "");
   const infoCss=infoBase+"\n.stage,.stage *{font-family:'"+font+"',sans-serif!important}"+"\n.stage{--cv-info-surface:"+(ip?.surface||"#17243a")+";--cv-info-accent:"+(ip?.accent||"#2563eb")+";--cv-info-data:"+(ip?.data||"#28c6b7")+";width:360px!important;height:225px!important;min-width:360px!important;max-width:360px!important;aspect-ratio:16/10!important;overflow:hidden!important;background:transparent!important;display:grid!important;place-items:center!important}";
  const it=makeItem(infoCss,stage);it.local=true;it.dyn=true;return it;
}
const validInfoColor=(value,fallback)=>/^#[0-9a-f]{6}$/i.test(String(value||''))?value:fallback;
function infoRgb(hex){const n=parseInt(hex.slice(1),16);return [(n>>16)&255,(n>>8)&255,n&255];}
function infoLuminance(rgb){const linear=rgb.map(v=>{v/=255;return v<=.04045?v/12.92:Math.pow((v+.055)/1.055,2.4)});return .2126*linear[0]+.7152*linear[1]+.0722*linear[2];}
function infoContrast(a,b){const x=infoLuminance(a),y=infoLuminance(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05);}
function infoTextColor(background,preferred){const chosen=infoRgb(preferred),white=[255,255,255],black=[8,12,18];if(infoContrast(chosen,background)>=4.5)return preferred;return infoContrast(white,background)>=infoContrast(black,background)?'#ffffff':'#080c12';}
function infoSolidBackground(node,root){for(let el=node;el&&el!==root;el=el.parentElement){const color=getComputedStyle(el).backgroundColor,parts=color.match(/[\d.]+/g);if(parts?.length>=3&&(parts.length<4||Number(parts[3])>=.9))return parts.slice(0,3).map(Number);}return null;}
function makeNewInfographic(id,A,theme,plan){
  const tpl=A.newInfo?.templates[id];if(!tpl)return null;
  const holder=document.createElement('div');holder.innerHTML=plan?.html||tpl.html;const stage=holder.firstElementChild;stage.classList.add('is-playing');const palette=theme?.palettes?.infographic||{},accent=validInfoColor(palette.accent||theme?.palettes?.backgrounds?.glow||theme?.accent,'#438cff'),data=validInfoColor(palette.data,accent),surface=validInfoColor(palette.surface,'#17243a'),preferred=validInfoColor(palette.text,'#ffffff');stage.style.setProperty('--pct-accent',accent);stage.style.setProperty('--info-surface',surface);
  const font=String(theme?.font||'Montserrat').replace(/["\\]/g,'');
  let readablePages=null,readableBody=null;
  const longText=stage.classList.contains('is-auto-infographic')&&stage.querySelector('.topic-text b,.fact-box b,.fact-underline b');
  if(longText&&longText.textContent.trim().length>40){
    const text=longText.textContent.trim(),caption=stage.querySelector('.topic-text small,.fact-box small,.fact-underline small')?.textContent?.trim()||'ФАКТ';
    const measure=document.createElement('canvas').getContext('2d');measure.font="800 24px '"+font+"',sans-serif";
    const words=text.split(/\s+/u),largest=Math.max(1,...words.map(word=>measure.measureText(word).width)),size=Math.min(24,24*292/largest);measure.font="800 "+size+"px '"+font+"',sans-serif";
    const lines=[];let line='';for(const word of words){const next=line?line+' '+word:word;if(line&&measure.measureText(next).width>292){lines.push(line);line=word;}else line=next;}if(line)lines.push(line);
    readablePages=[];for(let i=0;i<lines.length;i+=3)readablePages.push(lines.slice(i,i+3).join('\n'));
    stage.classList.add('cv-auto-readable');stage.replaceChildren();const label=document.createElement('small');label.className='cv-auto-label';label.textContent=caption;readableBody=document.createElement('b');readableBody.className='cv-auto-body';readableBody.style.fontSize=size+'px';readableBody.textContent=readablePages[0]||'';stage.append(label,readableBody);
  }
  const css=A.newInfo.css.replace(/#9fb5cf|#b9c9d8|#c1d5e9/gi,data)+"\n:host{display:block;font-family:'"+font+"',sans-serif}.percent-stage{width:240px!important;height:300px!important;aspect-ratio:auto!important;margin:0!important;box-sizing:border-box!important;background:transparent!important;box-shadow:none!important}.percent-stage,.percent-stage *{font-family:'"+font+"',sans-serif!important} .percent-art{width:80%;height:65%} .is-auto-infographic .percent-description{width:88%;bottom:10%;text-align:center;line-height:1.35;white-space:normal;overflow-wrap:anywhere} .is-auto-infographic .qty-centered small{white-space:normal;overflow-wrap:anywhere;line-height:1.35;max-width:185px} .is-auto-infographic .topic-text b,.is-auto-infographic .fact-box b,.is-auto-infographic .fact-underline b{display:block;font-size:17px!important;line-height:1.25;white-space:normal;overflow-wrap:normal!important;word-break:normal!important;hyphens:none} .is-auto-infographic .topic-visual{width:90%;max-width:none}.is-auto-infographic .topic-layout-4 .topic-outline{display:block;box-sizing:border-box;width:100%;padding:14px}.is-auto-infographic .topic-layout-4 .topic-text{width:100%;min-width:0}.is-auto-infographic .topic-layout-4 .topic-icon{display:none}.is-auto-infographic .fact-box,.is-auto-infographic .fact-underline{max-width:100%;box-sizing:border-box} .percent-stage :is(.fact-box,.fact-event,.fact-split,.qty-panel,.qty-board,.topic-row,.topic-ticket,.topic-outline,.topic-stack>div,.topic-banner,.time-calendar){background:var(--info-surface)!important}";
  const readableCss=' .percent-stage.cv-auto-readable{width:320px!important;height:170px!important;display:flex!important;flex-direction:column;justify-content:center;align-items:flex-start;gap:10px;padding:12px 14px;overflow:hidden;text-align:left}.cv-auto-readable .cv-auto-label{font-size:11px;font-weight:800;letter-spacing:.08em;color:'+accent+'}.cv-auto-readable .cv-auto-body{display:block;width:100%;font-weight:800;line-height:1.2;white-space:pre-line;overflow-wrap:normal;word-break:normal}';
  const item=makeItem(css+readableCss,stage);item.local=true;item.dyn=true;item.infoPreferred=preferred;item.infoTextNodes=[...stage.querySelectorAll('*')].filter(el=>!['I','STYLE','SCRIPT'].includes(el.tagName)&&[...el.childNodes].some(n=>n.nodeType===3&&n.nodeValue.trim()));const numbers=[...stage.querySelectorAll('[data-count]')].map(node=>({node,target:Number(node.textContent.replace(/[^0-9]/g,''))||0}));if(numbers.length||readablePages)item.paint=lt=>{if(readablePages){const length=Math.max(.001,(item.trackClip?.end??1)-(item.trackClip?.start??0)),page=Math.min(readablePages.length-1,Math.floor(Math.max(0,lt)/length*readablePages.length));if(readableBody.textContent!==readablePages[page])readableBody.textContent=readablePages[page];}if(numbers.length){const progress=Math.min(1,Math.max(0,lt/1.1)),eased=1-Math.pow(1-progress,3);numbers.forEach(({node,target})=>{node.textContent=Math.round(target*eased).toLocaleString('ru-RU');});}};return item;
}
function makeUi(idx,A,plan){const w=document.createElement("div");w.className="grid";w.style.cssText="display:block;width:250px;perspective:1500px";w.innerHTML=A.ui.html[idx];
  if(plan&&plan.vals)applySlots(w,extractSlots(A.ui.names[idx],A.ui.html[idx]),plan.vals);const it=makeItem(A.ui.css,w);it.local=true;return it}
function makeIcon(name,redraw,theme){
  const d=document.createElement("div");d.className="ic";
  const it=makeItem(".ic{width:230px;height:230px;display:grid;place-items:center}.ic svg{width:200px;height:200px;overflow:visible}",d);it.local=true;
  const iconColor=theme?.palettes?.icons?.primary||"#2563eb";
   const put=()=>{const t=IMG["s:"+name+":"+iconColor];if(t&&!d.firstChild){d.innerHTML=t;it.refresh=true}};
   const t0=iconSvg(name,()=>{put();redraw&&redraw()},iconColor);if(t0)put();
  return it;
}
function makeCanvasIcon(player,theme){
  const d=document.createElement("div");d.className="ic";
  const c=document.createElement("canvas");c.width=230;c.height=230;
  const x=c.getContext("2d",{willReadFrequently:true});
  const img=document.createElement("img");img.alt="";img.draggable=false;
  img.style.cssText="display:block;width:200px;height:200px;object-fit:contain";
  d.appendChild(img);
  const it=makeItem(".ic{width:230px;height:230px;display:grid;place-items:center}.ic img{width:200px;height:200px;display:block;object-fit:contain}",d);it.local=true;
  let lastFrame="";
  it.paint=(seconds=0)=>{
    const animation=player?.dotLottie;
    if(animation){
      try{
        const fps=Number(animation.frameRate)||30,total=Number(animation.totalFrames)||Math.max(1,Math.round((Number(animation.duration)||1)*fps));
        const frame=((Math.floor(Math.max(0,seconds)*fps)%total)+total)%total;
        animation.pause?.();
        animation.setFrame?.(frame);
      }catch(_){}
    }
    const source=player?.shadowRoot?.querySelector("canvas")||animation?.canvas;
    if(!source||!source.width||!source.height)return;
    try{
      x.clearRect(0,0,c.width,c.height);x.drawImage(source,0,0,c.width,c.height);
      const frame=x.getImageData(0,0,c.width,c.height),px=frame.data;
      for(let i=0;i<px.length;i+=4){
        const r=px[i],g=px[i+1],b=px[i+2],a=px[i+3];
        if(!a)continue;
        if(g>r*1.12&&g>b*1.05&&g-r>12){
          const lum=(r+g+b)/3,shade=Math.max(.48,Math.min(1.12,lum/150));
          const tint=theme?.palettes?.icons?.primary||"#2563eb",tn=parseInt(tint.slice(1),16);px[i]=Math.round((tn>>16)*shade);px[i+1]=Math.round(((tn>>8)&255)*shade);px[i+2]=Math.round((tn&255)*shade);
        }
      }
      x.putImageData(frame,0,0);
      const frameUrl=c.toDataURL("image/png");
      if(frameUrl!==lastFrame){img.src=frameUrl;lastFrame=frameUrl;}
    }catch(error){
      // If the source canvas is not readable, retain the original frame rather than breaking export.
      try{img.src=source.toDataURL("image/png");}catch(_){}
    }
  };
  return it;
}
function logoTile(name,size,redraw,source){
  const t=document.createElement("div");t.className="lg";t.style.cssText="width:"+size+"px;height:"+size+"px";
  const img=document.createElement("img");img.alt=name;img.decoding="async";img.referrerPolicy="no-referrer";
  const cacheKey=source?"custom:"+source:"b:"+name.toLowerCase();
  const fallbackKey="b:"+name.toLowerCase();
  const setImage=value=>{if(value&&String(value).startsWith("data:")){img.src=value;img.style.visibility="visible";return true;}return false;};
  img.style.visibility="hidden";
  img.addEventListener("load",()=>{if(img.naturalWidth>0)img.style.visibility="visible";},{once:false});
  img.addEventListener("error",()=>{
    if(img.dataset.fallbackTried==="1")return;
    img.dataset.fallbackTried="1";
    if(IMG[fallbackKey]&&IMG[fallbackKey]!==false){setImage(IMG[fallbackKey]);return;}
    logoUrl(name,()=>{if(IMG[fallbackKey]&&IMG[fallbackKey]!==false)setImage(IMG[fallbackKey]);redraw&&redraw();});
  });
  const apply=()=>{const value=IMG[cacheKey];if(setImage(value))return;
    if(value===false&&source){logoUrl(name,()=>{if(IMG[fallbackKey]&&IMG[fallbackKey]!==false)setImage(IMG[fallbackKey]);redraw&&redraw();});}
  };
  if(source){
    getImg(cacheKey,async()=>{
      if(String(source).startsWith("data:"))return source;
      try{const response=await fetch(source,{mode:"cors",credentials:"omit",cache:"force-cache"});if(!response.ok)throw Error("logo HTTP "+response.status);return await toDataUrl(await response.blob());}
      catch(_){
        // Попытка получить тот же бренд из каталога логотипов, не подменяя его буквой.
        const result=await window.clipviLogoSources?.(name);
        const candidates=[...(result?.user?[result.user]:[]),...(Array.isArray(result?.urls)?result.urls:[])];
        for(const candidate of candidates){try{if(String(candidate).startsWith("data:"))return candidate;const response=await fetch(candidate,{mode:"cors",credentials:"omit",cache:"force-cache"});if(response.ok)return await toDataUrl(await response.blob());}catch(_){}}
        return null;
      }
    },()=>{apply();redraw&&redraw();});
  }else logoUrl(name,()=>{apply();redraw&&redraw();});
  t.appendChild(img);apply();return t;
}
const LOGO_CSS=".row{display:flex;gap:26px;align-items:center;justify-content:center}.lg{border-radius:22%;background:transparent;box-shadow:none;display:flex;flex-direction:column;align-items:center;justify-content:center;animation:cvpop .6s cubic-bezier(.34,1.56,.64,1) both}.lg img{width:62%;height:62%;object-fit:contain;border-radius:14%}.dot{width:42%;aspect-ratio:1;border-radius:50%;background:#e0e7ff;color:#2563eb;font:900 40px/1 Montserrat,sans-serif;display:grid;place-items:center}.nm{margin-top:8px;font:800 15px/1.1 Montserrat,sans-serif;color:#64748b;max-width:86%;text-align:center}"+POP;
function makeLogos(brands,size,redraw){const r=document.createElement("div");r.className="row";brands.forEach((b,i)=>{const t=logoTile(b.name,size,redraw,b.src);t.style.animationDelay=(i*.12)+"s";r.appendChild(t)});const it=makeItem(LOGO_CSS,r);it.local=true;it.prepare=async()=>{await Promise.all([...r.querySelectorAll('img')].map(img=>new Promise((resolve,reject)=>{if(img.complete&&img.naturalWidth)return resolve();const timer=setTimeout(()=>reject(Error('Не удалось загрузить логотип: '+img.alt)),10000);img.addEventListener('load',()=>{clearTimeout(timer);resolve()},{once:true});})));};return it}

// ---------- детерминированные «JS»-части шаблонов (копия логики библиотеки) ----------
function applyDyn(it,lt){
  const root=it.sr;if(!it._n){it._n=[...root.querySelectorAll(".n")];it._ty=[...root.querySelectorAll(".ty")]}
  it._n.forEach(e=>{const d=e.dataset;if(d.to===undefined)return;const f=+(d.from||0),t=+d.to,dec=+(d.dec||0),dur=Math.max(1,+(d.dur||1500)),p=Math.min(1,Math.max(0,lt*1000/dur)),k=d.lin?p:1-Math.pow(1-p,4),v=f+(t-f)*k,txt=d.pad?String(Math.round(v)).padStart(2,"0"):(d.pre||"")+v.toLocaleString("ru",{minimumFractionDigits:dec,maximumFractionDigits:dec})+(d.suf||"");if(e.textContent!==txt)e.textContent=txt});
  it._ty.forEach(e=>{const t=e.dataset.t||"",dl=+(e.dataset.delay||600),sp=+(e.dataset.sp||45),n=Math.max(0,Math.min(t.length,Math.floor((lt*1000-dl)/sp))),txt=t.slice(0,n);e.classList.toggle("on",lt*1000>=dl);e.classList.toggle("done",n>=t.length);if(e.textContent!==txt)e.textContent=txt});
}
function liveAnims(it){try{const a=it.host.getAnimations({subtree:true});if(a.length||!it.sr.querySelectorAll)return a}catch(_){}const out=[];it.sr.querySelectorAll("*").forEach(e=>{try{out.push(...e.getAnimations())}catch(_){}});return out}

// Движение готовых элементов зависит только от времени клипа и номера сцены.
function sceneDirection(time,clip,width,height,cameraEntry,cameraActive){
  const index=Math.max(0,Number(clip.sourceSceneIndex)||0),length=Math.max(.1,clip.end-clip.start),age=Math.max(0,time-clip.start+(cameraEntry?.5:0));
  const visual=clip.kind==='visual'||clip.kind==='logo',intro=Math.min(visual?.72:.4,length*.35),p=cl(age/Math.max(.001,intro)),ease=1-(1-p)**3;
  const out=cameraActive||!visual?1:cl((clip.end-time)/Math.min(.32,length*.22)),exit=out*out*(3-2*out);
  const directions=[[0,1],[1,.25],[0,-1],[-1,.25]],v=directions[index%4],distance=visual?.16:.022;
  const drift=visual?Math.sin(age*1.1+index*.8)*.005*height*ease:0;
  const zoom=visual?(.82+.18*ease)*(.97+.03*exit):1;
  return {x:v[0]*width*distance*(1-ease),y:v[1]*height*distance*(1-ease)+drift,scale:zoom,opacity:ease*exit,blur:visual?4*(1-ease):0};
}

// ---------- сцена ----------
async function mount(view,project,audio,playBtn,exportBtn,status){
  const fmt=project.format,[W,H]=fmt==="horizontal"?[1920,1080]:fmt==="square"?[1080,1080]:[1080,1920],S=Math.min(W,H)/REF,WR=W/S,HR=H/S;
  let ctrl=null;view._clipviPaint=(t,p)=>{ctrl&&ctrl.setTime(t,p)};
  const frameBase=/^#[0-9a-f]{6}$/i.test(project.videoTheme?.palettes?.backgrounds?.base||"")?project.videoTheme.palettes.backgrounds.base:"#0c0f14";
  view.style.cssText="position:relative;overflow:hidden;background:"+frameBase+";margin:auto;aspect-ratio:"+W+"/"+H+";width:min(100%,calc(min(72vh,820px)*"+W+"/"+H+"))";
  const world=document.createElement("div");world.className="cv-world";world.style.cssText="position:absolute;left:0;top:0;transform-origin:0 0;width:"+WR+"px;height:"+HR+"px;overflow:hidden;background:"+frameBase;view.appendChild(world);
  const fit=()=>{world.style.transform="scale("+(view.clientWidth/WR)+")"};fit();const sizeObserver=window.ResizeObserver?new ResizeObserver(fit):null;sizeObserver?.observe(view);let destroyed=false;
  const A=await loadAssets();
  try{await Promise.all((project.script.segments||[]).map(seg=>{const src=seg.photo&&seg.photo.dataUrl;if(!src)return Promise.resolve();const im=new Image();im.src=src;return im.decode().catch(()=>{});}));}catch(_){}try{
    // Шрифты видео подгружаются из репозитория только здесь, при предпросмотре и сборке.
    const fontNames=window.ClipViFonts?window.ClipViFonts.themeFontNames(project.videoTheme):[String(project.videoTheme?.font||"Montserrat")];
    if(window.ClipViFonts)await Promise.race([window.ClipViFonts.ensure(fontNames),sleep(9000)]);
  }catch(_){}
  const redraw=()=>ctrl&&ctrl.setTime(ctrl.cur?.t??0,false);
  let segs=timeline(project,Array.isArray(project.trackClips)?project.seconds||20:audio.duration>0&&isFinite(audio.duration)?audio.duration:project.seconds||20,null),sp=null;
  const used=new Set(),plans=project.script.segments.map((s,i)=>planEl(s,i,used,A));
  plans.forEach(p=>p.brands.forEach(b=>logoUrl(b.name,redraw)));
  const rnd=mulberry(project.title.length*131+7),order=[1,2,3,4,5,6,7,8].map(x=>({x,r:rnd()})).sort((a,b)=>a.r-b.r).map(o=>o.x);
  const base=Math.max(0,["Сетка вниз","Лучи из центра","Точки вниз","Пульс из центра","Диагональные полосы","Плавный градиент","Матрица-лава","Точечная лава","Волновая матрица","Аврора-поток","Волновой перелив","Гиперпрыжок","Бинарный дождь","Линейный дождь"].indexOf((project.libraryPlan||{}).background));
  const accSets=project.script.segments.map(s=>new Set((s.accents||[]).map(a=>strip(a).toLowerCase()).filter(Boolean)));
  const bgOf=k=>Number.isInteger(project.script.segments[k]?.backgroundIndex)?project.script.segments[k].backgroundIndex:(base+k*5)%14,vertical=W<=H*1.2,square=W===H;
  const mediaPool=new Map();
  async function loadMedia(clip){
    const url=URL.createObjectURL(clip.file),isVideo=clip.kind==='video';
    try{
      const source=isVideo?document.createElement('video'):new Image();
      if(isVideo){source.muted=true;source.playsInline=true;source.preload='auto';}
      await new Promise((resolve,reject)=>{let timer=setTimeout(()=>reject(Error('Не удалось загрузить файл: '+clip.name)),15000);const done=()=>{clearTimeout(timer);resolve();};source.addEventListener(isVideo?'loadeddata':'load',done,{once:true});source.addEventListener('error',()=>{clearTimeout(timer);reject(Error('Браузер не поддерживает файл: '+clip.name));},{once:true});source.src=url;if(isVideo)source.load();});
      const sw=isVideo?source.videoWidth:source.naturalWidth,sh=isVideo?source.videoHeight:source.naturalHeight;if(!sw||!sh)throw Error('Не удалось прочитать размеры: '+clip.name);
      const ratio=Math.min(1,960/Math.max(sw,sh)),canvas=document.createElement('canvas');canvas.width=Math.max(1,Math.round(sw*ratio));canvas.height=Math.max(1,Math.round(sh*ratio));canvas.style.cssText='display:block;width:240px;height:auto;max-width:none';const ctx=canvas.getContext('2d');
      const it=makeItem('',canvas);it.mediaClip=clip;it.mediaSource=source;it.mediaUrl=url;it.local=true;it.paintFrame=()=>{if(!isVideo||source.readyState>=2){ctx.clearRect(0,0,canvas.width,canvas.height);ctx.drawImage(source,0,0,canvas.width,canvas.height);it.refresh=true;}};it.paintFrame();if(isVideo)source.addEventListener('seeked',it.paintFrame);
      it.prepare=async time=>{if(!isVideo)return;source.pause();const target=Math.max(0,Math.min(Math.max(0,source.duration-.04),time-clip.start+(Number(clip.sourceOffset)||0)));if(Math.abs(source.currentTime-target)>.015){await new Promise((resolve,reject)=>{const timeout=setTimeout(()=>reject(Error('Не удалось прочитать кадр: '+clip.name)),10000);source.addEventListener('seeked',()=>{clearTimeout(timeout);resolve();},{once:true});source.currentTime=target;});}it.paintFrame();};
      it.preview=(time,playing)=>{if(!isVideo)return;const target=Math.max(0,Math.min(Math.max(0,source.duration-.04),time-clip.start+(Number(clip.sourceOffset)||0)));if(Math.abs(source.currentTime-target)>.25&&!source.seeking){try{source.currentTime=target}catch{}}if(playing&&source.paused)source.play().catch(()=>{});if(!playing&&!source.paused)source.pause();it.paintFrame();};
      it.dispose=()=>{if(isVideo){source.pause();source.removeAttribute('src');source.load();}URL.revokeObjectURL(url);};return it;
    }catch(error){URL.revokeObjectURL(url);throw error;}
  }
  await Promise.all((project.mediaClips||[]).filter(c=>c.file instanceof Blob&&!c.hidden).map(async clip=>mediaPool.set(clip.id,await loadMedia(clip))));
  let Q=Math.min(S,.75),built=0;const mounted=new Map();
  const mediaTime=t=>Array.isArray(project.trackClips)?t:t*(project.seconds||segs[segs.length-1].b)/(segs[segs.length-1].b||1);
  function zones(k){const top=k%2===0;if(!vertical){const L=top;return{el:{x:(L?.04:.52)*WR,y:.14*HR,w:.44*WR,h:.72*HR},sub:{cx:(L?.74:.26)*WR,cy:.5*HR,mw:.44*WR}}}
    const eh=square?.46:.39,ey=top?(square?.03:.06):(square?.51:.55);return{el:{x:.04*WR,y:ey*HR,w:.92*WR,h:eh*HR},sub:{cx:.5*WR,cy:(top?(square?.76:.77):(square?.24:.23))*HR,mw:.92*WR}}}
  const zonesOf=k=>{const r=zones(k);if(plans[k]&&plans[k].key==="none")r.sub={cx:.5*WR,cy:.5*HR,mw:(vertical?.92:.8)*WR};return r};
  function buildEl(k){const p=plans[k],key=p.key;let it;
    if(key==="none"||key==="logo")return null;
    if(key.slice(0,2)==="n:")it=makeNewInfographic(key.slice(2),A,project.videoTheme,p);
    else if(key[0]==="u")it=makeUi(+key.slice(1)-1,A,p);
    else if(key.slice(0,2)==="i:"&&A.info){const tpl=A.info.templates.find(t=>t.name===key.slice(2));it=tpl?makeInfo(tpl,A,p,project.videoTheme):makeIcon(p.icon,redraw,project.videoTheme)}
    else it=p.player?makeCanvasIcon(p.player,project.videoTheme):makeIcon(p.icon,redraw,project.videoTheme);
    return it}
  function makePhoto(k){
    const data=project.script.segments[k]&&project.script.segments[k].photo&&project.script.segments[k].photo.dataUrl;
    if(!data)return null;
    const node=document.createElement("div");node.style.cssText="position:relative;width:"+WR+"px;height:"+HR+"px;overflow:hidden";
    const img=document.createElement("img");img.src=data;img.alt="";img.draggable=false;img.style.cssText="display:block;width:100%;height:100%;object-fit:cover;filter:brightness(.72) saturate(.88);";
    const shade=document.createElement("div");shade.style.cssText="position:absolute;inset:0;background:linear-gradient(180deg,rgba(5,10,20,.12),rgba(5,10,20,.32))";
    node.append(img,shade);
    const it=makeItem(":host{width:"+WR+"px;height:"+HR+"px;overflow:hidden}",node);it.photo=true;return it;
  }
  function fitIn(it,z,cap){const w=it.node.offsetWidth||it.host.offsetWidth||250,h=it.node.offsetHeight||it.host.offsetHeight||250,s=Math.min(z.w/w,z.h/h,cap||1.2);place(it,z.x+(z.w-w*s)/2,z.y+(z.h-h*s)/2,s,3)}
  function ensure(key,factory,t0){let it=mounted.get(key);if(!it){built++;it=factory();it.t0=t0;it.key=key;it.host.style.visibility="hidden";world.appendChild(it.host);mounted.set(key,it)}return it}
  const useBg=i=>ensure("bg:"+i,()=>{const b=makeBg(i,WR,HR,Q,A,project.videoTheme),x=makeItem(b.css+"\n.background-stage{border-radius:0!important;box-shadow:none!important;border:0!important}",b.node);x.bg=b;return x},0);
  function fitInfoText(it){
    const stage=it.node,measure=document.createElement("canvas").getContext("2d");
    if(stage.classList.contains('cv-auto-readable'))return;
    if(stage.classList.contains('is-auto-infographic')){
      stage.querySelectorAll('.topic-text b,.fact-box b,.fact-underline b').forEach(el=>{const words=el.textContent.trim().split(/\s+/).filter(Boolean),parent=el.parentElement,width=Math.max(40,(parent?.clientWidth||180)-2),style=getComputedStyle(el),family=style.fontFamily,weight=style.fontWeight;let size=17;
        for(;size>9;size-=.5){measure.font=weight+' '+size+'px '+family;let line='',lines=1,wide=false;for(const word of words){if(measure.measureText(word).width>width){wide=true;break;}const next=line?line+' '+word:word;if(measure.measureText(next).width>width){lines++;line=word;}else line=next;}if(!wide&&lines*size*1.25<=145)break;}
        el.style.setProperty('font-size',size+'px','important');el.style.setProperty('overflow-wrap','normal','important');el.style.setProperty('word-break','normal','important');
      });return;
    }
    stage.querySelectorAll("*").forEach(el=>{
      if(el.children.length||el.closest("svg")||el.classList.contains("n"))return;
      const value=el.dataset.t||el.textContent.trim();if(!value)return;
      const style=getComputedStyle(el),parent=el.parentElement,available=Math.max(1,Math.min(320,parent?.clientWidth||320)-8);
      let size=parseFloat(style.fontSize)||12;
      measure.font=style.fontWeight+" "+size+"px "+style.fontFamily;
      const width=measure.measureText(value).width;
      if(width>available){el.style.setProperty("white-space","normal","important");el.style.setProperty("overflow-wrap","anywhere","important");
        const lines=Math.max(1,Math.ceil(width/available));const height=parent?.clientHeight||225;
        if(lines*size*1.25>height){size=Math.max(4,size*Math.sqrt(height/(lines*size*1.25)));el.style.setProperty("font-size",size+"px","important");}
      }
    });
  }
  const useEl=k=>{if(plans[k].key==="none"||plans[k].key==="logo")return null;const it=ensure("el:"+k,()=>buildEl(k),segs[k].a);if(!it.placed){if(["i:","n:"].includes(plans[k].key.slice(0,2)))fitInfoText(it);fitIn(it,zones(k).el);it.placed=true}return it};
  function useSub(k,ci){const ch=segs[k].ch[ci],g=segs.slice(0,k).reduce((a,x)=>a+x.ch.length,0)+ci;
    const segSpec=project.script.segments[k]||{},preset=Number(segSpec.subtitleOverride)||order[g%order.length],accent=Number(segSpec.subtitleAccent)||((k*3+g)%11)+1;const it=ensure("sub:"+k+":"+ci,()=>makeSub(ch.words,{preset,accent},A,accSets[k],project.videoTheme),ch.a);
    if(!it.placed){const z=zonesOf(k).sub,w=it.node.offsetWidth||200,h=it.node.offsetHeight||70,sc=Math.min(1,z.mw/w);place(it,z.cx-w*sc/2,z.cy-h*sc/2,sc,5);it.placed=true;if(it.acc&&it.acc.length){void it.host.offsetWidth;it.acc.forEach(a=>a.classList.add("active"));it.refresh=true}}
    return it}
  function pickRef(it){let r=null;for(const a of it.anims){if(a.playState!=="running")continue;if(!r)r=a;try{if(a.effect.getComputedTiming().endTime===Infinity){r=a;break}}catch(_){}}return r}
  function setAll(it,lt,play){for(const a of it.anims){try{if(play){a.currentTime=lt*1000;if(a.playState!=="running")a.play()}else{if(a.playState!=="paused")a.pause();a.currentTime=lt*1000}}catch(_){}}}
  function driveSmil(it,lt,playing,pre){
  if(!it.svgs)it.svgs=[...it.sr.querySelectorAll("svg")].filter(v=>v.pauseAnimations&&v.querySelector("animate,animateTransform,animateMotion,set"));
  for(const v of it.svgs){try{
    if(playing&&!pre){if(!it.smilRun||Math.abs(v.getCurrentTime()-lt)>.25){v.setCurrentTime(lt);v.unpauseAnimations()}}
    else{v.pauseAnimations();if(it.smilLt!==lt)v.setCurrentTime(lt)}}catch(_){}}
  it.smilRun=playing&&!pre;it.smilLt=lt;
}
function drive(it,lt,playing){
    it.lt=lt;
    if(it.refresh||(it.dyn&&(it.tick=(it.tick||0)+1)%20===0)){it.anims=liveAnims(it);it.svgs=null;it.refresh=false}
    if(it.pre){if(!it.zeroed){setAll(it,0,false);it.zeroed=true;it.running=false;driveSmil(it,0,false,true)}return}
    it.zeroed=false;
    if(playing){
      let need=!it.running;
      if(!need&&it.ref&&it.ref.playState==="running"&&Math.abs((it.ref.currentTime||0)/1000-lt)>.2)need=true;
      if(need){setAll(it,lt,true);it.running=true;it.ref=pickRef(it)}
      else if(!it.ref||it.ref.playState!=="running"){if((it.rc=(it.rc||0)+1)%30===0)it.ref=pickRef(it)}
    }else if(it.running||it.lastLt!==lt){setAll(it,lt,false);it.running=false}
    driveSmil(it,lt,playing,false);it.lastLt=lt;
    if(it.dyn)applyDyn(it,lt);
    if(it.paint)it.paint(lt,playing);
    if(it.bg&&it.bg.canvas)it.bg.canvas.seek(playing?Math.floor(lt*20)*3:Math.round(lt*60));
  }
  const infoSampleCanvas=document.createElement('canvas');infoSampleCanvas.width=12;infoSampleCanvas.height=12;const infoSampleContext=infoSampleCanvas.getContext('2d',{willReadFrequently:true});let infoContrastTime=-Infinity;
  function updateInfoContrast(time,force=false){
    const items=[...mounted.values()].filter(it=>!it.pre&&it.host.style.visibility!=='hidden'&&it.infoTextNodes?.length);if(!items.length)return;
    if(!force&&Math.abs(time-infoContrastTime)<.3&&items.every(item=>item.infoContrastSet))return;infoContrastTime=time;items.forEach(item=>{item.infoContrastSet=true;});
    const bgItems=[...mounted.values()].filter(it=>!it.pre&&it.host.style.visibility!=='hidden'&&(it.bg||it.mediaClip?.mode==='background')).sort((a,b)=>(+b.host.style.zIndex)-(+a.host.style.zIndex));
    const source=bgItems.map(it=>it.mediaClip?.mode==='background'?it.node:it.node.querySelector('canvas')).find(Boolean),base=infoRgb(validInfoColor(frameBase,'#ffffff'));let pixels=null;
    if(source){try{infoSampleContext.fillStyle=frameBase;infoSampleContext.fillRect(0,0,12,12);infoSampleContext.drawImage(source,0,0,12,12);pixels=infoSampleContext.getImageData(0,0,12,12).data;}catch(_){}}
    const viewRect=view.getBoundingClientRect();for(const item of items)for(const el of item.infoTextNodes){let background=infoSolidBackground(el,item.node);if(!background&&pixels&&viewRect.width&&viewRect.height){const r=el.getBoundingClientRect(),x=Math.max(0,Math.min(11,Math.floor(((r.left+r.right)/2-viewRect.left)/viewRect.width*12))),y=Math.max(0,Math.min(11,Math.floor(((r.top+r.bottom)/2-viewRect.top)/viewRect.height*12))),pos=(y*12+x)*4;background=[pixels[pos],pixels[pos+1],pixels[pos+2]];}background||=base;
      const color=infoTextColor(background,item.infoPreferred),outline=infoLuminance(infoRgb(color))>.3?'rgba(0,0,0,.9)':'rgba(255,255,255,.95)';el.style.setProperty(el.namespaceURI==='http://www.w3.org/2000/svg'?'fill':'color',color,'important');el.style.setProperty('text-shadow','-1px 0 '+outline+',1px 0 '+outline+',0 -1px '+outline+',0 1px '+outline,'important');
    }
  }
  function setTime(t,playing){
    t=Math.max(0,t);built=0;let k=segs.findIndex(s=>t>=s.a&&t<s.b);if(k<0)k=t<segs[0].a?0:segs.length-1;const s=segs[k],z=zonesOf(k),want=new Set();
    let ci=s.ch.findIndex(c=>t>=c.a&&t<c.b);if(ci<0)ci=t<s.a?0:s.ch.length-1;
    const fade=k>0&&t-s.a<.3,mark=(key,it,pre)=>{want.add(key);it.pre=!!pre;it.host.style.visibility=pre?"hidden":"visible";return it};
    if(Array.isArray(project.trackClips)){
      const now=mediaTime(t);
      const backgrounds=project.trackClips.filter(c=>c.kind==='background'&&!c.hidden&&project.trackStates?.background?.visible!==false).slice().sort((a,b)=>a.start-b.start);
      const cameraDirections={'camera-left':[-1,0],'camera-right':[1,0],'camera-up':[0,-1],'camera-down':[0,1],'camera-up-left':[-1,-1],'camera-up-right':[1,-1],'camera-down-left':[-1,1],'camera-down-right':[1,1],'camera-diagonal':[-1,-1]};
      const cameraNames=Object.keys(cameraDirections).filter(name=>name!=='camera-diagonal');
      const modeFor=(clip,index)=>index<1?'none':clip.transition&&clip.transition!=='auto'?clip.transition:backgrounds[index-1].backgroundIndex===clip.backgroundIndex?cameraNames[(index-1)%cameraNames.length]:['left','down','right','up'][index%4];
      const links=backgrounds.map((bg,index)=>{const prev=backgrounds[index-1],mode=modeFor(bg,index);return prev&&prev.backgroundIndex===bg.backgroundIndex&&Math.abs(prev.end-bg.start)<.06&&cameraDirections[mode]?{previous:prev,next:bg,time:bg.start,vector:cameraDirections[mode]}:null;});
      const activeCamera=links.find(link=>link&&now>=link.time-.5&&now<link.time)||null;
      for(const clip of project.trackClips){
        const bgIndex=clip.kind==='background'?backgrounds.indexOf(clip):-1,previous=bgIndex>0?backgrounds[bgIndex-1]:null;
        const mode=bgIndex<0?'none':modeFor(clip,bgIndex),isCamera=!!cameraDirections[mode],isIncoming=!!previous&&mode!=='none'&&!isCamera&&Math.abs(previous.end-clip.start)<.06&&now>=clip.start-.42&&now<clip.start;
        const incomingCamera=activeCamera&&clip.kind!=='background'&&clip.sourceSceneIndex!=null&&clip.sourceSceneIndex===activeCamera.next.sourceSceneIndex&&Math.abs(clip.start-activeCamera.time)<.08&&now<clip.start;
        if(['voice','music','effect'].includes(clip.kind)||clip.hidden||project.trackStates?.[clip.kind]?.visible===false||!soloAllows(ctrl?.solo,'track',clip.id)||(!isIncoming&&!incomingCamera&&now<clip.start)||now>=clip.end)continue;
        let chainStart=bgIndex,chainEnd=bgIndex;if(bgIndex>=0){while(chainStart>0&&links[chainStart])chainStart--;while(chainEnd+1<backgrounds.length&&links[chainEnd+1])chainEnd++;}
        let chunk=0,groups=null,chunkStart=0;
        if(clip.kind==='subtitle'){
          const units=chunks(String(clip.text||'').trim().split(/\s+/).filter(w=>strip(w)));
          const backgrounds=project.trackClips.filter(c=>c.kind==='background'&&!c.hidden).slice().sort((a,b)=>a.start-b.start);
          let backgroundIndex=backgrounds.findIndex(c=>now>=c.start&&now<c.end);if(backgroundIndex<0)backgroundIndex=Math.max(0,Number(clip.sourceSceneIndex)||0);
          clip._textFormat=backgroundIndex%8;
          const groupSize=clip.motionStyle&&clip.motionStyle!=='normal'?4:clip._textFormat===0?1:clip._textFormat===2?2:4;groups=[];
          for(let i=0;i<units.length;i+=groupSize)groups.push(units.slice(i,i+groupSize).flat());
          if(!groups.length)continue;
          const progress=Math.max(0,Math.min(.999999,(now-clip.start)/Math.max(.001,clip.end-clip.start)));
          const tokens=groups.flat().map(word=>strip(word).toLocaleUpperCase('ru-RU').replace(/[^\p{L}\p{N}]/gu,'')),timing=clip.wordTiming;
          if(timing&&Array.isArray(timing.starts)&&tokens.length===timing.starts.length&&tokens.every((word,i)=>word===timing.tokens?.[i])){let offset=0;const starts=groups.map(group=>{const at=Number(timing.starts[offset])||0;offset+=group.length;return at;});chunk=starts.reduce((found,at,i)=>progress>=at?i:found,0);chunkStart=(clip.end-clip.start)*starts[chunk];}
          else{const weights=groups.map(group=>group.reduce((sum,word)=>sum+wt(word),0)),total=weights.reduce((a,b)=>a+b,0)||1;let at=0;for(let i=0;i<groups.length;i++){if(progress>=at/total){chunk=i;chunkStart=(clip.end-clip.start)*at/total;}at+=weights[i];}}
        }
        const key='track:'+(bgIndex>=0&&chainEnd>chainStart?backgrounds[chainStart].id:clip.id)+(groups?':'+clip._textFormat+':'+chunk:'');
        const it=ensure(key,()=>{
          let item;
          if(clip.kind==='background'){const bg=makeBg(Number(clip.backgroundIndex)||0,WR,HR,Q,A,project.videoTheme);item=makeItem(bg.css+'\n.background-stage{border-radius:0!important;box-shadow:none!important;border:0!important}',bg.node);item.bg=bg;}
          else if(clip.kind==='subtitle'){
            if(clip.motionStyle&&clip.motionStyle!=='normal'){const length=Math.max(.001,clip.end-clip.start),offset=groups.slice(0,chunk).reduce((sum,g)=>sum+g.length,0),all=groups.flat(),timing=clip.wordTiming,valid=timing?.starts?.length===all.length;const starts=groups[chunk].map((_,i)=>valid?Math.max(0,(timing.starts[offset+i]||0)*length-chunkStart):i*length/Math.max(1,all.length));item=makeMotionWords(groups[chunk],clip.motionStyle,starts,Math.max(.001,length-chunkStart),project.videoTheme);}else if(!clip._textFormat)item=makeSub(groups[chunk],{preset:Number(clip.preset)||order[(project.trackClips.indexOf(clip)+chunk)%order.length],accent:0},A,new Set(),project.videoTheme);
            else{const offset=groups.slice(0,chunk).reduce((sum,g)=>sum+g.length,0),length=Math.max(.001,clip.end-clip.start),timing=clip.wordTiming,all=groups.flat().map(word=>strip(word).toLocaleUpperCase('ru-RU').replace(/[^\p{L}\p{N}]/gu,'')),valid=timing?.starts?.length===all.length&&all.every((w,i)=>w===timing.tokens?.[i]);const starts=groups[chunk].map((_,i)=>valid?Math.max(0,(timing.starts[offset+i]||0)*length-chunkStart):i*length/Math.max(1,all.length));item=makeFormattedSub(groups[chunk],clip._textFormat,starts,Math.max(.001,length-chunkStart),project.videoTheme,Number(clip.preset)||order[(project.trackClips.indexOf(clip)+chunk)%order.length]);}
          }
          else if(clip.kind==='accent'){const words=String(clip.text||'').trim().split(/\s+/).filter(Boolean);item=makeSub(words,{preset:1,accent:Number(clip.accentStyle)||1},A,new Set(words.map(w=>strip(w).toLowerCase())),project.videoTheme);}
          else if(clip.kind==='logo')item=makeLogos([{name:clip.name,src:clip.src||''}],Math.min(190,WR*.45),redraw);
          else if(clip.kind==='visual'){
            const el={kind:clip.visualType,name:clip.name,html:clip.html||undefined,player:clip._player||undefined,slots:[]};
            const plan=planEl({text:clip.text||clip.name||'элемент',el,accents:[]},0,new Set(),A);
            if(plan.key.slice(0,2)==='n:')item=makeNewInfographic(plan.key.slice(2),A,project.videoTheme,plan);
            else if(plan.key[0]==='u')item=makeUi(+plan.key.slice(1)-1,A,plan);
            else if(plan.key.slice(0,2)==='i:'&&A.info){const tpl=A.info.templates.find(x=>x.name===plan.key.slice(2));item=tpl?makeInfo(tpl,A,plan,project.videoTheme):null;}
            else item=plan.player?makeCanvasIcon(plan.player,project.videoTheme):makeIcon(plan.icon,redraw,project.videoTheme);
          }
          if(!item){const empty=document.createElement('div');item=makeItem('',empty);}
          item.trackClip=clip;item.local=true;return item;
        },0);
        it.trackClip=clip;it.localTime=Math.max(0,now-(bgIndex>=0&&chainEnd>chainStart?backgrounds[chainStart].start:clip.start)-chunkStart);mark(key,it);
        const peerKind=clip.kind==='logo'?'visual':clip.kind==='visual'?'logo':null;
        const shared=!!peerKind&&project.trackClips.some(other=>other.kind===peerKind&&!other.hidden&&project.trackStates?.[peerKind]?.visible!==false&&now>=other.start&&now<other.end);
        const logoCount=clip.kind==='logo'?project.trackClips.filter(other=>other.kind==='logo'&&!other.hidden&&now>=other.start&&now<other.end).length:0;if(peerKind&&(it.layoutShared!==shared||it.layoutLogoCount!==logoCount)){it.layoutShared=shared;it.layoutLogoCount=logoCount;it.placed=false;it.baseBox=null;it.layoutSize=null;}
        if(!it.placed){
          if(clip.kind==='background')place(it,0,0,1,2);
          else if(clip.kind==='subtitle'||clip.kind==='accent'){const z={x:WR*.04,y:HR*.57,w:WR*.92,h:HR*.27};fitIn(it,z,1.65);}
          else if(clip.kind==='logo'){const peers=project.trackClips.filter(other=>other.kind==='logo'&&!other.hidden&&now>=other.start&&now<other.end),index=peers.indexOf(clip),count=peers.length,region=shared?{x:WR*.04,y:HR*.025,w:WR*.92,h:HR*.17}:{x:WR*.04,y:HR*.08,w:WR*.92,h:HR*.42};fitIn(it,{x:region.x+region.w*index/count,y:region.y,w:region.w/count,h:region.h},1.2);}
          else {if(clip.visualType==='infographic')fitInfoText(it);let zone=shared?{x:WR*.05,y:HR*.23,w:WR*.9,h:HR*.30}:{x:WR*.05,y:HR*.08,w:WR*.9,h:HR*.44};if(!shared&&clip.visualType==='icon'&&clip.sourceSceneIndex!=null){const right=Number(clip.sourceSceneIndex)%2===1;zone={x:WR*(right?.30:.06),y:HR*.09,w:WR*.64,h:HR*.42};}fitIn(it,zone,1.35);}
          it.placed=true;if(it.acc?.length){void it.host.offsetWidth;it.acc.forEach(a=>a.classList.add("active"));it.refresh=true;}
        }
        it.baseBox??={...it.box};it.layoutSize??={width:it.node.offsetWidth||1,height:it.node.offsetHeight||1};const edit=clip.edits||{},base=it.baseBox;
        let x=base.x+(Number(edit.dx)||0)*WR,y=base.y+(Number(edit.dy)||0)*HR,scale=base.s*(Number(edit.scale)||1);
        if(clip.kind==='subtitle'||clip.kind==='accent'){
          const width=it.layoutSize.width,height=it.layoutSize.height,marginX=WR*.025,marginY=HR*.025;
          scale=Math.min(scale,(WR-2*marginX)/width,(HR-2*marginY)/height);
          x=Math.max(marginX,Math.min(WR-marginX-width*scale,x));y=Math.max(marginY,Math.min(HR-marginY-height*scale,y));
        }
        let z=clip.kind==='background'?2:(clip.kind==='subtitle'||clip.kind==='accent')?5:4;
        if(clip.kind==='background'){
          const next=backgrounds[bgIndex+1],nextMode=next?modeFor(next,bgIndex+1):'none',enter=isIncoming,leave=next&&nextMode!=='none'&&!nextMode.startsWith('camera-')&&Math.abs(clip.end-next.start)<.06&&now>=next.start-.42&&now<next.start;
          const boundary=enter?clip.start:leave?next.start:null;
          if(boundary!==null){const p=cl((now-(boundary-.42))/.42),q=p*p*(3-2*p),direction=enter?mode:nextMode,offset=(enter?1-q:-q)*.055, vectors={left:[1,0],right:[-1,0],up:[0,-1],down:[0,1],'diagonal-up':[1,1],'diagonal-down':[1,-1]},vector=vectors[direction]||[0,0];x+=offset*WR*vector[0];y+=offset*HR*vector[1];if(enter&&(direction==='zoom-in'||direction==='zoom-out')){const factor=1+(direction==='zoom-in'?.12:-.06)*(1-q);x-=WR*(factor-1)/2;y-=HR*(factor-1)/2;scale*=factor;}z=enter?3:2;it.host.style.opacity=String(enter?q:1);}else it.host.style.opacity='1';
          if(chainEnd>chainStart){let px=0,py=0,minX=0,maxX=0,minY=0,maxY=0,currentX=0,currentY=0;for(let i=chainStart+1;i<=chainEnd;i++){const link=links[i],dx=link.vector[0]*.85,dy=link.vector[1]*.85,p=cl((now-(link.time-.5))/.5),q=p*p*(3-2*p);currentX+=dx*q;currentY+=dy*q;px+=dx;py+=dy;minX=Math.min(minX,px);maxX=Math.max(maxX,px);minY=Math.min(minY,py);maxY=Math.max(maxY,py);}const zoom=1+Math.max(maxX-minX,maxY-minY)+.08;x-=WR*((zoom-1-(maxX-minX))/2-minX+currentX);y-=HR*((zoom-1-(maxY-minY))/2-minY+currentY);scale*=zoom;}else{const zoom=1.24;x-=WR*(zoom-1)/2;y-=HR*(zoom-1)/2;scale*=zoom;}
        }else if(['visual','logo','subtitle','accent'].includes(clip.kind)&&!clip.manuallyTimed&&clip.sourceSceneIndex!=null){const cameraEntry=links.find(link=>link&&clip.sourceSceneIndex===link.next.sourceSceneIndex&&Math.abs(clip.start-link.time)<.08),motion=sceneDirection(now,clip,WR,HR,cameraEntry,activeCamera);x+=motion.x;y+=motion.y;const w=it.layoutSize.width*scale,h=it.layoutSize.height*scale;x+=w*(1-motion.scale)/2;y+=h*(1-motion.scale)/2;scale*=motion.scale;it.host.style.opacity=String(motion.opacity);it.host.style.filter=motion.blur>.05?'blur('+motion.blur+'px)':'';}
        if(activeCamera&&clip.kind!=='background'&&clip.sourceSceneIndex!=null){const p=cl((now-(activeCamera.time-.5))/.5),q=p*p*(3-2*p),v=activeCamera.vector;let amount=0;if(clip.sourceSceneIndex===activeCamera.previous.sourceSceneIndex&&clip.end>=activeCamera.time-.08)amount=-q;else if(clip.sourceSceneIndex===activeCamera.next.sourceSceneIndex&&clip.start<=activeCamera.time+.08)amount=1-q;x+=v[0]*WR*amount;y+=v[1]*HR*amount;}
        if((clip.kind==='subtitle'||clip.kind==='accent')&&!activeCamera){const w=it.layoutSize.width*scale,h=it.layoutSize.height*scale,marginX=WR*.025,marginY=HR*.025;x=Math.max(marginX,Math.min(WR-marginX-w,x));y=Math.max(marginY,Math.min(HR-marginY-h,y));}
        place(it,x,y,scale,z);
        it.host.style.visibility='visible';it.editHidden=false;
      }
    }else if(!ctrl?.solo){
    if(fade&&!project.script.segments[k-1]?.backgroundHidden){const i=bgOf(k-1);mark("bg:"+i,useBg(i)).host.style.zIndex=1}
    if(!project.script.segments[k]?.backgroundHidden){const bgi=mark("bg:"+bgOf(k),useBg(bgOf(k)));bgi.host.style.zIndex=2;bgi.host.style.opacity=fade?String(cl((t-s.a)/.3)):"1";}
    const P=plans[k],photoData=project.script.segments[k]&&project.script.segments[k].photo,photoKey="photo:"+k;
    if(photoData&&photoData.dataUrl){const pi=ensure(photoKey,()=>makePhoto(k),s.a);if(pi){mark(photoKey,pi);pi.host.style.zIndex=2.5;pi.host.style.opacity=String(.72*(fade?cl((t-s.a)/.3):1));}}
    const ei=useEl(k),lastSeg=k===segs.length-1,exitF=lastSeg?1:cl((s.b-t)/.25);
    let logoT=null;if(P.brands.length){const wc=s.ch.find(c=>P.brands[0].at<c.o+c.words.length)||s.ch[0];logoT=wc.a}
    const logoOn=logoT!==null&&t>=logoT;
    if(ei){mark("el:"+k,ei);ei.host.style.opacity=String(exitF*(logoOn&&P.key.slice(0,2)!=="i:"?1-cl((t-logoT)/.25):1))}
    mark("sub:"+k+":"+ci,useSub(k,ci));
    if(logoOn){const lk="lg:"+k,n=Math.min(3,P.brands.length),withInfo=P.key.slice(0,2)==="i:",lz=withInfo?{x:WR*.76,y:HR*.04,w:WR*.2,h:HR*.13}:vertical?{x:0,y:0,w:WR,h:HR}:z.el,base=Math.min(200,lz.h*(withInfo?1:vertical&&!square?.31:.46),lz.w*.62),li=ensure(lk,()=>makeLogos(P.brands.slice(0,3),Math.round(n===1?base:n===2?base*.8:base*.62),redraw),logoT);
      if(!li.placed){const w=li.node.offsetWidth||base,h=li.node.offsetHeight||base;place(li,lz.x+(lz.w-w)/2,lz.y+(lz.h-h)/2,Math.min(1,lz.w*.9/w,lz.h*.9/h),4);li.placed=true}
      mark(lk,li);li.host.style.opacity=String(exitF)}
    // предсборка следующих узлов: разбор стилей и раскладка происходят заранее, а не в нужный кадр
    // предсборка следующих узлов по одному за кадр: тяжёлый разбор не складывается в один кадр
    const nx=ci+1<s.ch.length?[k,ci+1]:(k+1<segs.length?[k+1,0]:null);
    const keep=(key,fn)=>{if(want.has(key))return;if(mounted.has(key)||built===0){const x=fn();if(x)mark(key,x,true)}};
    if(nx)keep("sub:"+nx[0]+":"+nx[1],()=>useSub(nx[0],nx[1]));
    if(k+1<segs.length){const rest=s.b-t;
      if(rest<3.2)keep("el:"+(k+1),()=>useEl(k+1));
      if(rest<2.4){const ni=bgOf(k+1);keep("bg:"+ni,()=>{const x=useBg(ni);x.host.style.zIndex=2;return x})}}
    }
    for(const clip of project.mediaClips||[]){const it=mediaPool.get(clip.id),key='media:'+clip.id;if(!it||clip.hidden||project.trackStates?.[clip.kind]?.visible===false||!soloAllows(ctrl?.solo,'media',clip.id)||mediaTime(t)<clip.start||mediaTime(t)>=clip.end)continue;if(!mounted.has(key)){it.key=key;it.t0=clip.start;world.appendChild(it.host);mounted.set(key,it);}want.add(key);it.pre=false;it.host.style.visibility='visible';const bg=clip.mode==='background';if(it.mode!==clip.mode){it.node.style.width=bg?WR+'px':'240px';it.node.style.height=bg?HR+'px':'auto';it.node.style.objectFit=bg?'cover':'';it.placed=false;it.baseBox=null;it.mode=clip.mode;}it.node.style.borderRadius=bg?'0':Math.max(0,Math.min(50,Number(clip.radius)||0))+'%';if(!it.placed){if(bg)place(it,0,0,1,2);else fitIn(it,{x:WR*.1,y:HR*.12,w:WR*.8,h:HR*.65},2);it.placed=true;}it.baseBox??={...it.box};it.layoutSize??={width:it.node.offsetWidth||1,height:it.node.offsetHeight||1};const edit=clip.edits||{},base=it.baseBox;place(it,base.x+(Number(edit.dx)||0)*WR,base.y+(Number(edit.dy)||0)*HR,base.s*(Number(edit.scale)||1),bg?2:6);if(!ctrl?.exporting)it.preview(mediaTime(t),!!playing);}
    for(const [key,it] of [...mounted]){if(!want.has(key)){if(it.mediaSource?.pause)it.mediaSource.pause();it.host.remove();mounted.delete(key)}}
    const edits=project.script.segments[k]?.visualEdits||{};
    for(const it of mounted.values()){
      if(!it.pre&&!it.trackClip){const type=it.key.startsWith('sub:'+k+':')?'subtitle':it.key==='el:'+k?'visual':it.key==='lg:'+k?'logo':null;
        if(type){it.baseBox??={...it.box};const edit=edits[type]||{},base=it.baseBox;place(it,base.x+(Number(edit.dx)||0)*WR,base.y+(Number(edit.dy)||0)*HR,base.s*(Number(edit.scale)||1),it.host.style.zIndex);it.host.style.visibility=edit.hidden?'hidden':'visible';it.editHidden=!!edit.hidden;}}
      drive(it,it.pre?0:(it.trackClip?it.localTime:(it.local?Math.max(0,t-it.t0):t)),!!playing);
    }
    updateInfoContrast(t);ctrl.cur={t,k,ci,items:[...mounted.values()].filter(i=>!i.pre&&!i.editHidden)};
  }
  ctrl={setTime,debugSvgs(t){setTime(t);return ctrl.cur.items.map(it=>{it.fonts=!it.bg;return [it.key,snap(it,ctrl,'')]})},async renderFrame(t){setTime(t);await Promise.all(ctrl.cur.items.filter(it=>it.prepare).map(it=>it.prepare(mediaTime(t))));updateInfoContrast(t,true);const c=document.createElement('canvas');c.width=W;c.height=H;await renderFrame(ctrl,await fontCss(themeFonts(project.videoTheme)),c.getContext('2d'));return c},refresh(){setTime(audio.currentTime||0,!audio.paused&&!audio.ended)},W,H,S,WR,HR,world,A,mounted,frameBase,
    async prepareMedia(t){await Promise.all(ctrl.cur.items.filter(it=>it.prepare).map(it=>it.prepare(mediaTime(t))));updateInfoContrast(t,true);},destroy(){destroyed=true;sizeObserver?.disconnect();audio.removeEventListener('loadedmetadata',rebuild);audio.removeEventListener('durationchange',rebuild);audio.removeEventListener('play',markPlaying);audio.removeEventListener('pause',markPaused);audio.removeEventListener('ended',markPaused);audio.removeEventListener('ended',onAudioEnded);mediaPool.forEach(it=>it.dispose?.());mediaPool.clear();mounted.forEach(it=>it.host.remove());mounted.clear();},get segs(){return segs},setQ(q){Q=q;mounted.forEach(it=>it.host.remove());mounted.clear()},getQ:()=>Q,cur:null};
  const rebuild=()=>{const d=audio.duration;if(isFinite(d)&&d>0){segs=timeline(project,Array.isArray(project.trackClips)?project.seconds:d,sp);ctrl.refresh()}};
  audio.addEventListener("loadedmetadata",rebuild);audio.addEventListener("durationchange",rebuild);
  if(project.hasVoice!==false){(async()=>{try{const ab=await project.audioBlob.arrayBuffer(),buf=await new (window.OfflineAudioContext||window.webkitOfflineAudioContext)(1,1,24000).decodeAudioData(ab);if(destroyed)return;sp=analyse(buf);segs=timeline(project,Array.isArray(project.trackClips)?project.seconds:buf.duration,sp);ctrl.refresh()}catch(e){console.warn("ClipVi: озвучка не разобрана",e)}})()}
  if(!document.getElementById("cv-play-style")){const st=document.createElement("style");st.id="cv-play-style";st.textContent=".cv-playing .glass,.cv-playing .island{-webkit-backdrop-filter:none!important;backdrop-filter:none!important}";document.head.appendChild(st)}
  const markPlaying=()=>document.documentElement.classList.add("cv-playing"),markPaused=()=>document.documentElement.classList.remove("cv-playing"),onAudioEnded=()=>{playBtn.textContent="▶ Повторить";ctrl.setTime(0)};
  audio.addEventListener("play",markPlaying);
  ["pause","ended"].forEach(ev=>audio.addEventListener(ev,markPaused));
  playBtn.addEventListener("click",async()=>{if(audio.paused){try{if(audio.ended)audio.currentTime=0;await audio.play();view._clipviKick&&view._clipviKick();playBtn.textContent="Ⅱ Пауза"}catch(e){status.textContent="Не удалось воспроизвести аудио"}}else{audio.pause();playBtn.textContent="▶ Продолжить"}});
  audio.addEventListener("ended",onAudioEnded);
  if(document.fonts&&document.fonts.ready)document.fonts.ready.then(()=>{if(!destroyed)ctrl.refresh();});
  ctrl.setTime(0);
  view._clipviExport=()=>exportVideo(ctrl,project,audio,exportBtn,status);
  exportBtn.addEventListener("click",()=>view._clipviExport());
  view._ctrl=ctrl;return ctrl;
}
window.ClipViStage={mount,async legacyBackgroundPreview(index,width,height,theme){
  if(index<0||index>13)return null;
  const A=await loadAssets(),bg=makeBg(index,width,height,1,A,theme),host=document.createElement("div"),shadow=host.attachShadow({mode:"open"}),style=document.createElement("style");
  style.textContent=bg.css.replace(/:host/g,":host")+"\n:host{display:block;width:100%;height:100%;overflow:hidden}.background-stage{width:100%!important;height:100%!important;max-width:none!important;margin:0!important}";
  shadow.append(style,bg.node);return {host,seek(seconds){if(bg.canvas)bg.canvas.seek(Math.round(seconds*60));}};
},legacyBackgroundCanvas(index,width,height,theme){if(index<10||index>13)return null;const item=canvasBg(index+1,width,height,1,theme?.palettes?.backgrounds);item.seek(48);return item.cv;},names:async()=>{const A=await loadAssets();return{info:A.info?A.info.templates.filter(t=>!EXCLUDE.has(t.name)).map(t=>lineOf(t.name,extractSlots(t.name,t.html))):[],ui:A.ui.names.map((n,i)=>lineOf(n,extractSlots(n,A.ui.html[i])))}}};

// ---------- экспорт: те же узлы, кадр за кадром, mp4 ----------
const FONT_CACHE=new Map();
async function fontCss(fontName="Montserrat"){
  const families=[...new Set([].concat(fontName).filter(Boolean).map(String))],key=families.join("|");
  if(FONT_CACHE.has(key))return FONT_CACHE.get(key);
  let embedded="";
  try{for(const family of families)embedded+=window.ClipViFonts?await window.ClipViFonts.embeddedCss(family):"";}
  catch(e){console.warn("ClipVi: не удалось встроить шрифты "+key,e)}
  FONT_CACHE.set(key,embedded);return embedded;
}
const themeFonts=theme=>window.ClipViFonts?window.ClipViFonts.themeFontNames(theme):[theme?.font||"Montserrat"];
function liveEls(it){const out=[];[...it.sr.children].forEach(n=>{if(n.tagName==="STYLE")return;out.push(n);n.querySelectorAll("*").forEach(x=>out.push(x))});return out}
function animMeta(it){
  if(it.meta)return it.meta;const arr=[];
  liveEls(it).forEach((e,i)=>{for(const ps of ["","::before","::after"]){let cs;try{cs=getComputedStyle(e,ps||null)}catch(_){continue}if(cs.animationName&&cs.animationName!=="none")arr.push({i,ps,delays:cs.animationDelay.split(",").map(x=>parseFloat(x)||0)})}});
  return it.meta=arr;
}
function snap(it,ctrl,fonts){
  const lt=it.lt||0,live=liveEls(it),host=document.createElement("div");host.className="cvhost";host.style.cssText=it.host.style.cssText;
  [...it.sr.children].forEach(n=>{if(n.tagName!=="STYLE")host.appendChild(n.cloneNode(true))});
  const cl=[...host.querySelectorAll("*")];let rules="";
  live.forEach((e,i)=>{if(e.tagName==="CANVAS"){const im=document.createElement("img");im.className=e.className;im.setAttribute("style",e.getAttribute("style")||"");im.src=e.toDataURL();cl[i].replaceWith(im)}});
  const animatedProps=["opacity","transform","filter","clip-path","color","background","background-color","background-image","background-position","background-size","border","border-color","border-radius","box-shadow","width","height","top","right","bottom","left","stroke","fill","stroke-dasharray","stroke-dashoffset","letter-spacing","font-size","line-height","offset-distance","offset-rotate","visibility"];
  animMeta(it).forEach((d,j)=>{
    const source=live[d.i],target=cl[d.i];if(!source||!target)return;
    target.setAttribute("data-cv",j);
    let declarations="";
    try{
      const cs=getComputedStyle(source,d.ps||null);
      (it.ui?Array.from({length:cs.length},(_,k)=>cs[k]):animatedProps).forEach(prop=>{const value=cs.getPropertyValue(prop);if(value)declarations+=prop+":"+value+"!important;"});
    }catch(_){}
    rules+='[data-cv="'+j+'"]'+d.ps+"{"+declarations+"animation:none!important;transition:none!important}";
  });
  let n=0;const bake=new Map();
  for(const a of it.host.getAnimations({subtree:true})){if(!a.transitionProperty)continue;const tg=a.effect.target,ps=a.effect.pseudoElement||"",i=live.indexOf(tg);if(i<0)continue;
    const key=i+ps,v=getComputedStyle(tg,ps||null).getPropertyValue(a.transitionProperty);let b=bake.get(key);if(!b){b={i,ps,id:n++,css:""};bake.set(key,b)}b.css+=a.transitionProperty+":"+v+"!important;"}
  bake.forEach(b=>{cl[b.i].setAttribute("data-cvt",b.id);rules+='[data-cvt="'+b.id+'"]'+b.ps+"{"+b.css+"transition:none!important}"});
  live.forEach((e,i)=>{ // SMIL: фиксируем состояние анимации на момент кадра прямо в атрибутах
    const anims=[...e.children].filter(c=>/^(animate|animateTransform|set)$/.test(c.localName));if(!anims.length||!cl[i])return;
    const names=new Set(anims.map(c=>c.localName==="animateTransform"?"transform":c.getAttribute("attributeName")).filter(Boolean));
    names.forEach(n=>{try{
      if(n==="transform"){const m=e.transform&&e.transform.animVal.consolidate();if(m){const x=m.matrix;cl[i].setAttribute("transform","matrix("+[x.a,x.b,x.c,x.d,x.e,x.f].join(" ")+")")}}
      else{let v=getComputedStyle(e).getPropertyValue(n);if(!v)return;if(n==="d"){const mm=/path\(["'](.*)["']\)/.exec(v);if(!mm)return;v=mm[1]}cl[i].setAttribute(n,v)}}catch(_){}});
  });
  host.querySelectorAll("animate,animateTransform,animateMotion,set").forEach(a=>a.remove());
  const html=new XMLSerializer().serializeToString(host),{W,H,WR,HR}=ctrl;
  return '<svg xmlns="http://www.w3.org/2000/svg" width="'+W+'" height="'+H+'" viewBox="0 0 '+WR+" "+HR+'"><foreignObject x="0" y="0" width="'+WR+'" height="'+HR+'"><div xmlns="http://www.w3.org/1999/xhtml" style="position:relative;width:'+WR+"px;height:"+HR+'px;overflow:hidden"><style><![CDATA['+(it.fonts?(fonts||"@font-face{font-family:Montserrat;src:local(Arial),local(Helvetica),local('Segoe UI')}"):"")+it.css.replace(/:host/g,".cvhost")+rules+"]]></style>"+html+"</div></foreignObject></svg>";
}
async function raster(svg){const im=new Image();im.src="data:image/svg+xml;charset=utf-8,"+encodeURIComponent(svg);await im.decode();return im}
const stable=new WeakMap();
async function renderFrame(ctrl,fonts,g,items){
  const {W,H}=ctrl;items=items||ctrl.cur.items.slice().sort((a,b)=>(+a.host.style.zIndex)-(+b.host.style.zIndex));
  const imgs=await Promise.all(items.map(it=>{it.fonts=!it.bg;const svg=snap(it,ctrl,fonts),c=stable.get(it);if(c&&c.svg===svg)return c.img;const p=raster(svg);stable.set(it,{svg,img:p});return p}));
  g.fillStyle=ctrl.frameBase||"#fff";g.fillRect(0,0,W,H);imgs.forEach(im=>g.drawImage(im,0,0));
}
async function exportVideo(ctrl,project,audio,btn,status){
  if(!window.VideoEncoder||typeof Mp4Muxer==="undefined"){status.textContent="Экспорт mp4 не поддерживается этим браузером: нужен Chrome, Edge или Safari 16.4+";return}
  btn.disabled=true;audio.pause();const resume=audio.currentTime||0;
  try{
    const fps=30,dur=project.seconds||20,stageDur=Array.isArray(project.trackClips)?dur:audio.duration>0&&isFinite(audio.duration)?audio.duration:dur,N=Math.ceil(dur*fps),{W,H}=ctrl;
    status.textContent="Подготовка шрифтов…";const fonts=await fontCss(themeFonts(project.videoTheme));ctrl.exporting=true;ctrl.setQ(ctrl.S);
    let vc=null;for(const c of [{codec:"avc1.640032",mux:"avc"},{codec:"vp09.00.40.08",mux:"vp9"}]){const cfg={codec:c.codec,width:W,height:H,bitrate:8e6,framerate:fps};try{if((await VideoEncoder.isConfigSupported(cfg)).supported){vc={cfg,mux:c.mux};break}}catch(_){}}
    if(!vc)throw new Error("Браузер не умеет кодировать видео");
    const hasAudio=(project.audioClips||[]).some(c=>c.file instanceof Blob&&!c.hidden&&project.trackStates?.[c.kind]?.visible!==false);if(hasAudio&&!window.AudioEncoder)throw new Error("Браузер не поддерживает кодирование звука");let abuf=null;if(hasAudio)abuf=await window.ClipsviAudio.mix(project.audioClips,project.trackStates||{},dur);
    let ac=null;if(abuf){for(const c of [{codec:"mp4a.40.2",mux:"aac"},{codec:"opus",mux:"opus"}]){const cfg={codec:c.codec,sampleRate:48000,numberOfChannels:2,bitrate:128000};try{if((await AudioEncoder.isConfigSupported(cfg)).supported){ac={cfg,mux:c.mux};break}}catch(_){}}}
    if(abuf&&!ac)throw new Error("Браузер не поддерживает кодирование звука для MP4");
    const muxer=new Mp4Muxer.Muxer({target:new Mp4Muxer.ArrayBufferTarget(),video:{codec:vc.mux,width:W,height:H,frameRate:fps},audio:ac?{codec:ac.mux,numberOfChannels:2,sampleRate:48000}:undefined,fastStart:"in-memory"});
    let fail=null;const venc=new VideoEncoder({output:(c,m)=>muxer.addVideoChunk(c,m),error:e=>{fail=e}});venc.configure(vc.cfg);
    let aenc=null;if(ac){aenc=new AudioEncoder({output:(c,m)=>muxer.addAudioChunk(c,m),error:e=>{fail=e}});aenc.configure(ac.cfg);
      const left=abuf.getChannelData(0),right=abuf.getChannelData(1),step=4800;for(let o=0;o<left.length;o+=step){const count=Math.min(step,left.length-o),part=new Float32Array(count*2);part.set(left.subarray(o,o+count),0);part.set(right.subarray(o,o+count),count);const frame=new AudioData({format:"f32-planar",sampleRate:48000,numberOfFrames:count,numberOfChannels:2,timestamp:Math.round(o/48000*1e6),data:part});aenc.encode(frame);frame.close();}}
    const canvas=document.createElement("canvas");canvas.width=W;canvas.height=H;const g=canvas.getContext("2d"),t0=performance.now();
    for(let i=0;i<N;i++){
      if(fail)throw fail;
      const frameTime=i/fps*stageDur/dur;ctrl.setTime(frameTime);await ctrl.prepareMedia(frameTime);const items=ctrl.cur.items.slice().sort((a,b)=>(+a.host.style.zIndex)-(+b.host.style.zIndex));
      await renderFrame(ctrl,fonts,g,items);
      const f=new VideoFrame(canvas,{timestamp:Math.round(i*1e6/fps),duration:Math.round(1e6/fps)});venc.encode(f,{keyFrame:i%60===0});f.close();
      while(venc.encodeQueueSize>6)await sleep(5);
      if(i%3===0){const el=(performance.now()-t0)/1000,eta=i?Math.round(el/i*(N-i)):0;status.textContent="Рендер кадров "+i+" / "+N+(eta?" · осталось ~"+eta+" с":"");await sleep(0)}
    }
    await venc.flush();if(aenc)await aenc.flush();if(fail)throw fail;muxer.finalize();
    const blob=new Blob([muxer.target.buffer],{type:"video/mp4"}),url=URL.createObjectURL(blob),a=document.createElement("a");
    a.href=url;a.download=(project.title.replace(/[^\p{L}\p{N}-]+/gu,"-")||"clipvi-video")+".mp4";a.click();setTimeout(()=>URL.revokeObjectURL(url),60000);
    status.textContent="Видео готово · mp4"+(ac?"":project.hasVoice===false?" (без озвучки)":" (звук не записан: браузер не умеет кодировать аудио)");window.__clipviLastExport={bytes:blob.size,codec:vc.mux,audio:ac&&ac.mux,frames:N,blob};
  }catch(e){status.textContent="Ошибка экспорта — подробности сохранены";if(typeof showError==="function")showError("Не удалось экспортировать видео",e);else console.error(e)}
  finally{btn.disabled=false;ctrl.exporting=false;ctrl.setQ(Math.min(ctrl.S,.75));ctrl.setTime(resume)}
}
})();
