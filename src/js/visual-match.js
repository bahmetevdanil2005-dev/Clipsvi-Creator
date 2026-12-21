// Подбор визуальных элементов по смыслу реплики без обращения к ИИ.
// Реплика раскладывается на «понятия» (ИИ, закон, блокировка, рост…), каждый элемент библиотеки
// помечен теми же понятиями, оценка — это пересечение смыслов, а не совпадение отдельных слов.
const L=v=>String(v||"").toLocaleLowerCase("ru").replace(/ё/g,"е");
const CONCEPTS=[
 ["ai",/(?:ии|ai|gpt|llm)(?![а-яa-z])|нейросет|искусственн\w* интеллект|чат-?бот|chatgpt|openai|gemini|claude|anthropic|машинн\w* обучен|алгоритм|робот|robot/],
 ["law",/закон|законопроект|правов|судеб|суд[аеуы]?($|[^а-я])|штраф|регулир|кодекс|госдум|депутат|указ[ауе]?($|[^а-я])|постановлен|юрист|законодат|\blaw\b|legal|court|regulat|\bbill\b|\bfine\b/],
 ["block",/блокир|заблок|запрет|запрещ|ограничен|цензур|роскомнадзор|ркн|белы\w* спис|\bban\b|block|censor|restrict/],
 ["vpn",/\bvpn\b|впн|прокси|proxy|\btor\b|обход|анонимн|dpi|wireguard|shadowsocks|openvpn|vless/],
 ["security",/безопас|защит|парол|шифр|security|encrypt|биометр|антивирус|двухфактор/],
 ["privacy",/приватн|конфиденц|слежк|персональн\w* данн|утечк|privacy|surveillance|gdpr|\bданн\w* пользовател/],
 ["hack",/хакер|взлом|кибератак|вирус|malware|ransom|уязвим|exploit|breach|фишинг|мошенн|кибербез/],
 ["money",/деньг|финанс|бюджет|рубл|доллар|евро|выруч|доход|прибыл|убыт|инвестиц|money|revenue|profit|price|стоимост|цен[аыуе]|скидк|тариф|подписк|налог/],
 ["growth",/рост|вырос|выросл|увелич|подорож|поднял|скач|прибав|growth|increase|surge|взлет/],
 ["decline",/паден|упал|снизил|сократ|уменьш|снижен|сниж|decline|drop|fell|обвал/],
 ["percent",/процент|%|\bдоля\b|доли\b/],
 ["stat",/статистик|показател|цифр|число|числ\w|миллион|миллиард|млрд|млн|тысяч|\d{3,}/],
 ["rank",/рейтинг|\bтоп\b|лучш\w+|первое место|самы[йеа]|rank|\btop\b|лидер/],
 ["compare",/сравн|против|разниц|лучше|хуже|\bvs\b|до и после|\bbefore\b|\bafter\b|аналог|отличи/],
 ["steps",/этап|шаг|сначала|затем|потом|план\b|процесс|последовательн|инструкц|как сделать|\bstep/],
 ["time",/время|времени|час[аов]?($|[^а-я])|минут|секунд|срок|дедлайн|таймер|быстр|скорост|speed|timer|мгновен/],
 ["calendar",/дата|календар|месяц|недел|январ|феврал|март|апрел|\bмая\b|июн|июл|август|сентябр|октябр|ноябр|декабр|расписан|schedule/],
 ["history",/истори|хронолог|тогда|раньше|эволюц|timeline|столети|век[аеу]?($|[^а-я])|в\s+(19|20)\d\d/],
 ["goal",/цель|прогресс|результат|достиж|привычк|kpi|goal|план[ау]/],
 ["search",/поиск|найти|найд|искать|гугл|яндекс|google|yandex|search|браузер/],
 ["message",/сообщен|переписк|написал|мессенджер|telegram|телеграм|whatsapp|ватсап|viber|message|\bчат\b|чате/],
 ["mail",/почт|письм|e-?mail|gmail/],
 ["voice",/голос|аудио|подкаст|озвуч|говор|voice|audio|микрофон/],
 ["music",/музык|песн|трек|плейлист|spotify|music|song/],
 ["video",/видео|ролик|кино|фильм|youtube|ютуб|стрим|съемк|монтаж|video|movie|tiktok|тикток/],
 ["social",/соцсет|подписчик|лайк|реакци|репост|комментар|instagram|инстаграм|вконтакте|follower|блогер/],
 ["review",/отзыв|оценк|довольн|review|feedback/],
 ["notify",/уведом|оповещ|push|notification|сообщил|объявил|заявил/],
 ["news",/новост|сми|журналист|репортаж|news|breaking|источник/],
 ["file",/файл|документ|архив|скачат|загруз|download|upload|\bpdf\b/],
 ["folder",/папк|директор|хранилищ|folder|storage/],
 ["cloud",/облак|cloud|сервер|хостинг|server|дата-?центр|data ?center/],
 ["network",/сеть|сети|интернет|сайт|протокол|трафик|wifi|wi-fi|роутер|провайдер|network|internet|online|онлайн|платформ/],
 ["phone",/смартфон|телефон|айфон|iphone|android|мобильн|phone|mobile/],
 ["computer",/компьютер|ноутбук|\bпк\b|windows|виндовс|macbook|\bmac\b|desktop|laptop|монитор|экран/],
 ["app",/приложен|сервис|программ|софт|\bapp\b|software|интерфейс|аккаунт|регистрац|настройк|кнопк/],
 ["battery",/батаре|заряд|аккумулятор|энерги|battery/],
 ["location",/карта|город|страна|страны|адрес|локац|навигац|\bmap\b|location|регион|серверы в/],
 ["health",/здоров|врач|медицин|сердц|health|doctor|болезн|вакцин|фитнес|спорт/],
 ["education",/учеб|школ|универ|курс|образован|обучен|студент|education|course/],
 ["shop",/магазин|покуп|корзин|заказ|доставк|маркетплейс|wildberries|ozon|\bshop\b|order|товар/],
 ["payment",/оплат|платеж|карт[аыуе]|банк|перевод|payment|\bcard\b|транзакц|сбер|тинькофф/],
 ["crypto",/крипт|биткоин|bitcoin|ethereum|блокчейн|nft|токен/],
 ["game",/\bигр[аыуео]\b|игры|геймер|\bgame|playstation|xbox|steam|nintendo/],
 ["idea",/идея|мысл|придума|изобрет|инновац|\bidea\b|invent|открыти/],
 ["rocket",/запуск|старт|ракет|стартап|launch|startup|космос|space/],
 ["people",/люд[иейям]|команд|сотрудник|пользовател|общество|аудитори|people|\bteam\b|\buser/],
 ["warning",/опасн|угроз|риск|внимани|предупрежд|тревог|warning|danger|alert|threat|кризис/],
 ["success",/успех|успешн|готово|подтверж|галоч|победа|success|verified|одобр/],
 ["lock",/замок|закрыт\w* доступ|\bключ|\block\b|access|пароль|доступ/],
 ["settings",/параметр|конфигур|переключ|включ|выключ|toggle|settings/]
];
export const CONCEPT_IDS=CONCEPTS.map(([id])=>id);
// Основа слова должна начинаться с границы слова: «рост» не должен находиться внутри «просто».
const WORD_START=Object.fromEntries(CONCEPTS.map(([id,re])=>[id,new RegExp("(?<![а-яa-z0-9])(?:"+re.source+")","g")]));
const WORD_START_TEST=Object.fromEntries(CONCEPTS.map(([id,re])=>[id,new RegExp("(?<![а-яa-z0-9])(?:"+re.source+")")]));
// Понятия текста: id -> вес. Слова в [акцентах] и ключевые слова от ИИ весят больше.
export function conceptsOf(text,boostWords=[]){
 const out=new Map(),src=L(text);
 CONCEPTS.forEach(([id,re])=>{const hits=src.match(WORD_START[id]);if(hits)out.set(id,Math.min(3,hits.length));});
 if(/\d\s*%/.test(src))out.set("percent",(out.get("percent")||0)+2);
 if(/\d+[.,]?\d*\s*(млрд|млн|тыс|миллион|миллиард|тысяч|раз|\$|₽|€)/.test(src)||/\d{2,}/.test(src))out.set("stat",(out.get("stat")||0)+1.4);
 const boost=L((boostWords||[]).join(" "));
 if(boost)CONCEPTS.forEach(([id])=>{if(WORD_START_TEST[id].test(boost))out.set(id,(out.get(id)||0)+1);});
 const accent=[...String(text||"").matchAll(/\[([^\]]+)\]/g)].map(m=>L(m[1])).join(" ");
 if(accent)CONCEPTS.forEach(([id])=>{if(WORD_START_TEST[id].test(accent))out.set(id,(out.get(id)||0)+1);});
 for(const [id,w] of out)out.set(id,Math.min(2.5,w));
 return out;
}
export function hasNumber(text){return /\d/.test(String(text||""));}
// Метки элементов библиотеки (составлены вручную: названия у них английские или образные).
const UI_TAGS={
 "Watch Activity Ring":"goal health time","MagSafe Battery":"battery phone","Face ID Scan":"security lock privacy people","3D Toggle":"settings vpn block",
 "Siri AI Orb":"ai voice","Windows Cursor":"computer search app","Windows Folder":"folder file","Windows 11 Window":"computer app","MacBook":"computer app",
 "macOS Dock":"computer app","Traffic Lights":"warning success","AirDrop":"file network","Telegram Send":"message social","Telegram Chat":"message social news",
 "Voice Message":"voice message","Reactions":"social","Clock":"time calendar","Windows Monitor":"computer","iPhone":"phone app","Connect Button":"vpn network settings",
 "Server Selector":"vpn cloud location network","iPhone · DinoVPN":"vpn phone block security"
};
const INFO_TAGS={
 "До / После":"compare growth money","Счётчик":"stat growth percent","Кольцо прогресса":"percent goal stat","Столбцы роста":"growth stat money","Линия тренда":"growth decline stat",
 "VS сравнение":"compare rank","Чек-лист":"steps success goal law","Шаги":"steps","Отзыв":"review people","Рейтинг":"rank review","Горизонтальные полосы":"stat rank compare percent",
 "Рост %":"growth percent","Плашка с именем":"people","Уведомление":"notify news","Цена со скидкой":"money shop","Таймер":"time goal","Знаете ли вы":"idea news history",
 "Круговая доля":"percent stat","Воронка":"shop stat money steps","Лайки":"social","Таймер подробный":"time calendar","Дорожная карта":"steps history rocket law","Пункты":"steps law",
 "Обозначения":"stat compare","Операции":"payment money","Статус этапов":"steps success","Спидометр":"time stat growth","Поиск в браузере":"search network","Запрос к AI":"ai search message",
 "Мессенджер":"message social","Плеер":"music voice video","Карусель по дуге":"rank shop","Колода":"rank","Колесо выбора":"compare rank","Колесо тарифов":"money shop",
 "Колесо даты":"calendar time","Колесо времени":"time","Колесо этапов":"steps","Колесо месяцев":"calendar","Колесо услуг":"shop app","Колесо иконок":"app","Слот-цифры":"stat percent",
 "Слот-слова":"idea","Одометр":"stat growth","Ленты отзывов":"review","Колода отзывов":"review","Колода уведомлений":"notify news","Встречные ленты":"compare",
 "Шторка":"compare history","Круговая шторка":"compare history","Диагональная шторка":"compare history","Жалюзи":"compare","Сплит":"compare","Барабан":"stat","Вертикальные ленты":"news"
};
const cleanName=name=>String(name||"").replace(/^\d+\.\s*/,"").trim();
export function uiTags(label){return (UI_TAGS[cleanName(label)]||"").split(" ").filter(Boolean);}
export function infoTags(name){return (INFO_TAGS[cleanName(name)]||"").split(" ").filter(Boolean);}
// Шаблоны, которые бессмысленны без числа в реплике.
const NEED_NUMBER=new Set(["Счётчик","Кольцо прогресса","Рост %","Линия тренда","Таймер","Столбцы роста","Круговая доля","Спидометр","Одометр","Слот-цифры","Горизонтальные полосы","Цена со скидкой"]);
const NEVER=new Set(["Платёжная карта","Колода карт","Терминал"]);
function overlap(scene,tags){let s=0;for(const t of tags)s+=scene.get(t)||0;return s;}
// Ранжирует UI-элементы: items = [{label}], возвращает по убыванию оценки.
export function rankUi(scene,items,used=new Set()){
 return items.map(item=>{const tags=uiTags(item.label);let score=overlap(scene,tags);if(used.has("ui:"+cleanName(item.label)))score-=1.4;return {item,score,tags};}).sort((a,b)=>b.score-a.score);
}
export function rankInfographic(scene,templates,text,used=new Set()){
 const number=hasNumber(text);
 return templates.filter(t=>!NEVER.has(t.name)).map(t=>{
  const tags=infoTags(t.name);let score=overlap(scene,tags);
  const needs=NEED_NUMBER.has(t.name);
  if(needs&&!number)score=-5;           // без числа такие шаблоны дают ложные данные
  else if(needs&&number)score+=.8;
  if(used.has("i:"+t.name))score-=1.4;
  return {item:t,score,tags};
 }).sort((a,b)=>b.score-a.score);
}
// Иконки: у каталога есть label/name/id/aliases/intent/category — переводим их в понятия тем же словарём.
const ICON_EXTRA={ai:"ai robot brain neural cog chip",law:"law legal document gavel court scale justice contract report",block:"block ban stop forbidden cancel shield lock restrict",vpn:"vpn shield lock security globe network private",security:"security shield lock protect key safe",privacy:"privacy eye lock shield hide",hack:"hack bug virus warning alert bug skull",money:"money coin cash dollar wallet briefcase price finance",growth:"growth chart trend up rocket increase arrow-up",decline:"decline down arrow-down chart drop",percent:"percent pie chart graph",stat:"chart graph analytics bar statistics",rank:"trophy star medal rank award crown",compare:"compare balance scale swap",steps:"steps list route path checklist",time:"time clock timer hourglass speed watch",calendar:"calendar date schedule",history:"history clock timeline",goal:"target goal flag checkmark",search:"search magnifier find lens",message:"message chat comment bubble telegram",mail:"mail email envelope letter",voice:"voice microphone audio sound",music:"music note headphones play",video:"video play camera film movie",social:"like heart share social follower",review:"review star rating comment",notify:"bell notification alert",news:"news newspaper bell article",file:"file document folder download",folder:"folder file storage",cloud:"cloud server upload download database",network:"wifi network globe internet web link",phone:"phone smartphone mobile call",computer:"computer laptop desktop monitor",app:"app window cursor layout settings",battery:"battery charge power energy",location:"location map pin marker globe",health:"health heart medical doctor pulse",education:"education book school hat study",shop:"shop cart bag store delivery",payment:"card payment bank credit wallet",crypto:"bitcoin crypto coin chain",game:"game controller joystick",idea:"idea lightbulb bulb",rocket:"rocket launch space star",people:"people user team group person",warning:"warning alert danger triangle error",success:"success check done approved verified",lock:"lock key access padlock",settings:"settings gear toggle sliders"};
export function iconText(icon){return L([icon.label,icon.name,icon.id,icon.intent,icon.category,...(icon.aliases||[])].filter(Boolean).join(" ").replace(/[-_]/g," "));}
export function rankIcons(scene,icons,used=new Set()){
 const wanted=[...scene.entries()].filter(([,w])=>w>0).sort((a,b)=>b[1]-a[1]).slice(0,4);
 if(!wanted.length)return [];
 return icons.map(icon=>{
  const text=iconText(icon);let score=0;
  for(const [id,w] of wanted){
   const words=(ICON_EXTRA[id]||id).split(" ");
   const hit=words.filter(word=>word.length>2&&new RegExp("(^|[^a-zа-я])"+word.replace(/[-]/g,"[- ]")).test(text)).length;
   if(hit)score+=w*Math.min(2,.7+hit*.5);
  }
  if(used.has("icon:"+icon.id))score-=1.5;
  return {item:icon,score};
 }).sort((a,b)=>b.score-a.score);
}
// ---------- слоты инфографики ----------
// Находит все видимые тексты шаблона, которые можно заменить. k: n — число, t — печатаемый текст, x — обычный текст.
export function extractSlots(html){
 const doc=new DOMParser().parseFromString("<body>"+html+"</body>","text/html"),slots=[],seen=new Set(),walker=doc.createTreeWalker(doc.body,NodeFilter.SHOW_ELEMENT|NodeFilter.SHOW_TEXT);let n;
 while((n=walker.nextNode())){
  if(n.nodeType===1){const d=n.dataset||{};
   if(d.to!==undefined&&!seen.has("n"+d.to+(d.suf||""))){seen.add("n"+d.to+(d.suf||""));slots.push({k:"n",text:d.to+(d.suf||"")});}
   else if(d.t&&!seen.has("t"+d.t)){seen.add("t"+d.t);slots.push({k:"t",text:d.t});}
   continue;
  }
  const t=n.nodeValue.trim();
  if(!t||t.length>70||seen.has("x"+t)||n.parentElement.closest("style,script,[data-to]"))continue;
  if(!(/[\p{L}]{2,}/u.test(t)||(/\d/.test(t)&&!/^\d{1,2}$/.test(t))))continue;
  seen.add("x"+t);slots.push({k:"x",text:t});
 }
 return slots.slice(0,14);
}
export function slotLimit(original){return Math.max(24,Math.round(String(original||"").length*1.6));}
// Укорачивает по границе слова и не оставляет висящих предлогов, чтобы фраза не обрывалась на полуслове.
export function fitText(value,limit){
 const t=String(value||"").replace(/\s+/g," ").trim();
 if(t.length<=limit)return t;
 let out="";
 for(const word of t.split(" ")){const next=(out?out+" ":"")+word;if(next.length>limit)break;out=next;}
 if(!out)out=t.split(" ")[0]; // одно длинное слово не режем посреди слова
 out=out.replace(/(\s+(и|а|но|в|во|на|с|со|к|ко|о|об|от|до|за|по|из|у|для|при|про|под|над|что|как|или|не|то|the|and|of|to))+$/i,"").replace(/[,;:—–-]+$/,"").trim();
 return out||t.slice(0,limit);
}
// Применяет значения к слотам шаблона. values[i] соответствует i-му слоту из extractSlots.
export function applySlotValues(html,values){
 if(!Array.isArray(values)||!values.length)return html;
 const slots=extractSlots(html),doc=new DOMParser().parseFromString("<body>"+html+"</body>","text/html"),map=new Map();
 slots.forEach((slot,i)=>{const raw=values[i];if(raw==null)return;const v=String(raw).trim();if(slot.k==="n"){if(v)map.set("n"+slot.text,v);}else map.set(slot.k+slot.text,v);});
 doc.querySelectorAll("*").forEach(el=>{const d=el.dataset||{};
  if(d.to!==undefined&&map.has("n"+d.to+(d.suf||""))){const v=map.get("n"+d.to+(d.suf||"")),m=/^(\D*?)(\d[\d\s.,]*)(.*)$/.exec(v);if(m){d.to=m[2].replace(/\s/g,"").replace(",",".");d.pre=m[1];d.suf=m[3];}}
  if(d.t&&map.has("t"+d.t))d.t=map.get("t"+d.t);
 });
 const tw=doc.createTreeWalker(doc.body,NodeFilter.SHOW_TEXT),nodes=[];let n;while((n=tw.nextNode()))nodes.push(n);
 nodes.forEach(node=>{const t=node.nodeValue.trim(),v=map.get("x"+t);if(v!==undefined&&!node.parentElement.closest("style,script"))node.nodeValue=node.nodeValue.replace(t,v);});
 return doc.body.innerHTML;
}
// ---------- локальное заполнение слотов (без ИИ) ----------
const STOP=new Set("это этот эта эти что чтобы если когда также очень один одна одно они она оно его её их для при как или но уже еще ещё где всех всего быть был была были есть нет можно нужно такой такая такие потому после перед между через будет будут тоже просто даже ведь".split(" "));
const clean=text=>String(text||"").replace(/\[([^\]]+)\]/g,"$1").replace(/\s+/g," ").trim();
function clauses(text){
 return clean(text).split(/[.!?…;:]+|,\s*|\s—\s|\s(?:но|а|и)\s(?=[а-яёa-z]{4,})/i).map(x=>x.trim()).filter(x=>x.length>2);
}
function keyWords(text,max=3){
 const accent=[...String(text||"").matchAll(/\[([^\]]+)\]/g)].map(m=>m[1].trim());
 const words=clean(text).split(/\s+/).map(w=>w.replace(/[^\p{L}\p{N}%-]/gu,"")).filter(w=>w.length>3&&!STOP.has(L(w)));
 return [...new Set([...accent,...words.sort((a,b)=>b.length-a.length)])].slice(0,max);
}
export function numbersIn(text){return (clean(text).match(/\d[\d\s]*[.,]?\d*\s*(?:%|млрд|млн|тыс\.?|₽|руб(?:л\w*|\.)?|\$|€|x|х)?/gi)||[]).map(x=>x.trim().replace(/\s+(?=%)/,"").replace(/\s*руб(?:л\w*|\.)?$/i," ₽")).filter(Boolean);}
const cap=s=>s?s[0].toLocaleUpperCase("ru")+s.slice(1):s;
// Короткие осмысленные фразы из реплики (2–3 слова без служебных слов по краям): годятся для подписей на карточках.
const PREP=new Set("и в во на с со к ко о об от до из за по для не а но у при про под над или как что же бы ли то".split(" "));
function phraseCandidates(text){
 const accent=new Set([...String(text||"").matchAll(/\[([^\]]+)\]/g)].flatMap(m=>m[1].split(/\s+/)).map(w=>L(w)));
 const words=clean(text).split(/\s+/).map(w=>w.replace(/^[^\p{L}\p{N}%]+|[^\p{L}\p{N}%]+$/gu,"")).filter(Boolean);
 const list=[];
 for(let i=0;i<words.length;i++)for(let n=3;n>=1;n--){
  const g=words.slice(i,i+n);if(g.length<n)continue;
  const edge=w=>PREP.has(L(w))||STOP.has(L(w));
  if(edge(g[0])||edge(g[n-1]))continue;
  const body=g.join(" "),keyness=g.reduce((s,w)=>s+(accent.has(L(w))?5:0)+(/\d/.test(w)?3:0)+Math.min(w.length,10)*.3,0);
  list.push({text:body,start:i,end:i+n,score:keyness+(n===2?1:0)});
 }
 list.sort((a,b)=>b.score-a.score);
 const taken=new Array(words.length).fill(false),out=[];
 for(const c of list){let free=true;for(let k=c.start;k<c.end;k++)if(taken[k])free=false;if(!free)continue;for(let k=c.start;k<c.end;k++)taken[k]=true;out.push(c.text);}
 return out;
}
// facts — короткие строки от ИИ (необязательно). Возвращает массив значений по порядку слотов.
export function fillSlotsLocal(slots,text,facts=[]){
 const nums=numbersIn(text),parts=clauses(text),phrases=phraseCandidates(text),words=keyWords(text,8),pool=[...(facts||[]).filter(f=>f&&!/^\d/.test(String(f)))];
 const taken=new Set();let ni=0,pi=0,qi=0;
 const unique=(value,limit)=>{const v=cap(String(value||"").replace(/\s+/g," ").trim()),key=L(v);if(!v||v.length>limit||taken.has(key))return "";taken.add(key);return v;};
 return slots.map(slot=>{
  if(slot.k==="n")return nums.length?nums[ni++%nums.length]:slot.text;
  const limit=slotLimit(slot.text),short=slot.text.length<=16,lim=Math.max(12,Math.round(slot.text.length*1.5));
  while(pool.length){const v=unique(pool.shift(),limit);if(v)return v;}
  const candidates=short?[...phrases.slice(qi).filter(p=>p.length<=lim),...words,...parts]:[...parts.slice(pi),...phrases,...words];
  for(const c of candidates){const v=unique(c,short?lim:limit);if(v){if(short)qi=Math.max(qi,phrases.indexOf(c)+1);else pi=Math.max(pi,parts.indexOf(c)+1);return v;}}
  return ""; // нечем заполнить — подпись остаётся пустой, а не повторяет чужой пример шаблона
 });
}

// Гарантирует, что в реплике есть слово в [квадратных скобках]. Сначала берём слова, которые назвал ИИ,
// затем число, имя собственное или самое «смысловое» слово.
export function ensureAccentMark(text,legacy=[]){
 const t=String(text||"").trim();
 if(!t||/\[[^\]]+\]/.test(t))return t;
 let out=t,done=0;
 for(const raw of (Array.isArray(legacy)?legacy:[]).map(w=>String(w||"").trim()).filter(Boolean).slice(0,2)){
  const re=new RegExp("(^|[^\\p{L}\\p{N}\\[])("+raw.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")+")(?![\\p{L}\\p{N}\\]])","iu");
  if(re.test(out)){out=out.replace(re,"$1[$2]");done++;}
 }
 if(done)return out;
 const tokens=[...t.matchAll(/\d{1,3}(?:\s\d{3})+%?|[\p{L}\p{N}%][\p{L}\p{N}%.,-]*/gu)];
 let best=null,bestScore=-1e9;
 tokens.forEach((m,i)=>{
  const w=m[0];let score=Math.min(w.length,12)*.4;
  if(/\d/.test(w))score+=6;
  if(/^[A-ZА-ЯЁ]/.test(w)&&i>0)score+=4;
  if(/^[A-Z0-9-]{2,}$/.test(w))score+=4;
  if(STOP.has(L(w)))score-=10;
  if(score>bestScore){bestScore=score;best=m;}
 });
 if(!best||bestScore<2)return t;
 const word=best[0].replace(/[.,-]+$/,"");
 return t.slice(0,best.index)+"["+word+"]"+t.slice(best.index+word.length);
}
