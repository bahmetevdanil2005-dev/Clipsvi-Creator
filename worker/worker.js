// ClipsVi Worker — сценарий и отдельная озвучка
// Cloudflare Worker. Secret: GEMINI_API_KEY
// Optional vars: SCRIPT_MODEL, TTS_MODEL, ALLOWED_ORIGIN
const API="https://generativelanguage.googleapis.com/v1beta/models/";
const SCRIPT_MODELS=["gemini-3.8-flash","gemini-3.6-flash","gemini-3.5-flash-lite","gemini-3.1-flash-lite"];
const TTS_MODELS=["gemini-3.8-flash-tts","gemini-3.8-flash-lite-tts"];
const cors=env=>({"Access-Control-Allow-Origin":"*","Access-Control-Allow-Methods":"GET,POST,OPTIONS","Access-Control-Allow-Headers":"Content-Type","Content-Type":"application/json; charset=utf-8"});
const json=(data,status,env)=>new Response(JSON.stringify(data),{status,headers:cors(env)});
const text=d=>(d?.candidates?.[0]?.content?.parts||[]).map(p=>p.text||"").join("").trim();
async function requestGemini(models,body,env){
 let errors=[],quotaRetry="";
 for(const model of [...new Set(models.filter(Boolean))]){
  try{
   const r=await fetch(API+model+":generateContent",{method:"POST",headers:{"Content-Type":"application/json","x-goog-api-key":env.GEMINI_API_KEY},body:JSON.stringify(body),signal:AbortSignal.timeout(20000)});
   const d=await r.json().catch(()=>({}));
   if(r.ok)return {data:d,model};
   const message=String(d.error?.message||"ошибка");
   if(r.status===429&&/quota exceeded|free_tier_requests|requests per day limit/i.test(message)){
    const retry=message.match(/retry in ([^.;]+)/i);
    if(retry&&!quotaRetry)quotaRetry=retry[1].trim();
    errors.push(model+" HTTP 429: дневная квота исчерпана");
   }else{
    errors.push(model+" HTTP "+r.status+": "+message);
   }
   if([401,403].includes(r.status))break;
  }catch(e){errors.push(model+": "+String(e.message||e));}
 }
 if(errors.some(x=>x.includes("дневная квота исчерпана"))){
  const err=new Error("Исчерпан дневной лимит бесплатных запросов Gemini."+ (quotaRetry?" Повторите попытку через "+quotaRetry+".":" Попробуйте позже или подключите оплату в Google AI Studio."));
  err.status=429;
  throw err;
 }
 throw new Error(errors.join(" | ")||"Gemini недоступен");
}
const ASSET_SYSTEM=[
"Ты — шеф-редактор русскоязычного канала коротких видео. Пиши сценарий для озвучки: разговорно, конкретно, без канцелярита, штампов и нейросетевого пафоса.",
"СТРУКТУРА. 1) Хук — одна реплика до 14 слов: конкретный факт, парадокс или последствие по теме. Без приветствий, без «представьте», без пустых вопросов. 2) Быстрый контекст: кто, где, когда, почему это важно. 3) Одна история причинно-следственно: действие → конфликт или решение → последствия. Каждая реплика добавляет новое: факт, деталь, довод, поворот или сравнение. 4) Финал: ясный вывод и один содержательный вопрос зрителю. «Подпишись» — только если звучит естественно.",
"ФАКТЫ. Называй людей, компании, продукты, места и даты только если уверен. Не выдумывай цифры, цитаты, источники, суммы, проценты и причины. Если точных данных нет — описывай качественно или честно обозначь неопределённость. События, которых ты не знаешь, не придумывай.",
"ИНТРИГА только в хуке и в одном-двух поворотах. Запрещены «самое интересное дальше», «и это ещё не всё», «вы не поверите», «мало кто знает», «в современном мире».",
"ТОН из поля «Тон» меняет лексику и ритм, но не факты и не структуру.",
"РЕПЛИКИ: 1–2 коротких предложения, 8–24 слова, чередуй ударные и поясняющие. Всего слов ≈ target_words (±8%). Без эмодзи, хештегов, ремарок и длинных тире. Числа пиши цифрами (5 000, 40%, 2026 год), бренды и сокращения — как принято (VPN, ChatGPT).",
"АКЦЕНТЫ. В каждой реплике оберни в [квадратные скобки] одно-два ключевых слова: число, имя, продукт, главное понятие или сильный глагол. Скобки только вокруг слов из этой же реплики, не длиннее двух слов, никогда вокруг целой фразы.",
"ВИЗУАЛ v нужен для подбора картинки, не для озвучки. t: number — в реплике есть данные, доли, рост или сравнение чисел; ui — интерфейс, приложение, настройки, экран; icon — один понятный образ; none — ничего подходящего. q: 2–4 слова-понятия сцены, по-русски и по-английски («block, ban, law, блокировка»). f: до 3 коротких подписей для инфографики, до 28 знаков («Закон о VPN», «+40% за год»), только из текста реплики.",
"БРЕНДЫ: если в реплике прямо названа компания или сервис, добавь её название в brands.",
"ПЕРЕД ОТВЕТОМ ПРОВЕРЬ: хук цепляет конкретикой; нет повторов и пустых обещаний; нет выдуманных цифр; в каждой реплике есть [акцент]; финал закрывает историю.",
"Верни только JSON: angle (одна фраза — главный тезис ролика), title, segments[{text,brands,v}]."
].join("\n");
const clean=t=>String(t||"").replace(/[\p{Extended_Pictographic}\u200d\ufe0f]/gu,"").replace(/#[\p{L}\p{N}_]+/gu,"").replace(/\([^)]*\)/g," ").replace(/\s*[—–−]\s*/g," ").replace(/\s-\s/g," ").replace(/\s+/g," ").trim();
const STOP=new Set("это этот эта эти что чтобы если когда также очень один одна они она его их для как или но уже еще где всех быть был была были есть нет можно нужно такой потому после перед между через будет тоже просто даже".split(" "));
// Страховка: у каждой реплики должен быть акцент. Лишние и сломанные скобки убираем.
function marks(text){
 let t=clean(text).replace(/\[\s*\]/g,"").replace(/(\d{1,3}) \[(\d{3})\]/g,"[$1 $2]");
 const open=(t.match(/\[/g)||[]).length,close=(t.match(/\]/g)||[]).length;
 if(open!==close)t=t.replace(/[\[\]]/g,"");
 t=t.replace(/\[([^\]]+)\]/g,(m,w)=>w.trim().split(/\s+/).length>2?w:m);
 let n=0;t=t.replace(/\[([^\]]+)\]/g,(m,w)=>++n>2?w:m);
 if(/\[[^\]]+\]/.test(t))return t;
 const tokens=[...t.matchAll(/\d{1,3}(?:\s\d{3})+%?|[\p{L}\p{N}%][\p{L}\p{N}%.,-]*/gu)];let best=null,top=-1e9;
 tokens.forEach((m,i)=>{const w=m[0];let sc=Math.min(w.length,12)*.4;if(/\d/.test(w))sc+=6;if(/^[A-ZА-ЯЁ]/.test(w)&&i>0)sc+=4;if(/^[A-Z0-9-]{2,}$/.test(w))sc+=4;if(STOP.has(w.toLowerCase()))sc-=10;if(sc>top){top=sc;best=m;}});
 if(!best||top<2)return t;
 const word=best[0].replace(/[.,-]+$/,"");return t.slice(0,best.index)+"["+word+"]"+t.slice(best.index+word.length);
}
const wordCount=t=>(String(t).match(/[\p{L}\p{N}]+/gu)||[]).length;
async function script(body,env){
 const prompt=String(body.prompt||"").trim();if(!prompt)throw new Error("Укажи тему видео");
 const seconds=Math.max(10,Math.min(180,Number(body.seconds)||30)),target=Math.round(seconds*2.4);
 const userText="Тема: "+prompt.slice(0,1500)+"\nТон: "+String(body.tone||"живой и уверенный").slice(0,60)+"\nseconds: "+seconds+"\ntarget_words: "+target;
 const schema={type:"OBJECT",properties:{angle:{type:"STRING"},title:{type:"STRING"},segments:{type:"ARRAY",items:{type:"OBJECT",properties:{
  text:{type:"STRING"},brands:{type:"ARRAY",items:{type:"STRING"}},
  v:{type:"OBJECT",properties:{t:{type:"STRING",enum:["number","ui","icon","none"]},q:{type:"ARRAY",items:{type:"STRING"}},f:{type:"ARRAY",items:{type:"STRING"}}},required:["t","q","f"]}
 },required:["text","brands","v"]}}},required:["angle","title","segments"]};
 // Лимит ответа считаем от длительности: русские слова ≈ 3 токена, плюс служебные поля на каждую реплику.
 const initialTokens=Math.min(16384,Math.max(4096,Math.round(target*9+1600)));
 let out=null,model="",lastError="",quotaError=null;
 // A successful HTTP response can still be truncated or contain invalid JSON.
 // Retry the same model with a larger budget, then try the next model.
 for(const candidate of [...new Set([env.SCRIPT_MODEL,...SCRIPT_MODELS].filter(Boolean))]){
  for(let attempt=0;attempt<2&&!out;attempt++){
   try{
    const maxOutputTokens=Math.min(32768,initialTokens*(attempt+1));
    const result=await requestGemini([candidate],{systemInstruction:{parts:[{text:ASSET_SYSTEM}]},contents:[{role:"user",parts:[{text:userText}]}],generationConfig:{responseMimeType:"application/json",responseSchema:schema,temperature:attempt?.4:.7,maxOutputTokens}},env);
    const finish=result.data?.candidates?.[0]?.finishReason;
    if(finish&&finish!=="STOP"){lastError="ответ модели завершился: "+finish;continue;}
    const responseText=text(result.data);if(!responseText){lastError="модель вернула пустой ответ";continue;}
    const parsed=JSON.parse(responseText);
    if(Array.isArray(parsed.segments)&&parsed.segments.length>=(seconds>=15?2:1)){out=parsed;model=result.model;}else lastError="слишком короткий сценарий";
   }catch(e){lastError=String(e.message||e);if(e.status===429){quotaError=e;break;}}
  }
  if(out)break;
 }
 if(!out&&quotaError&&/дневн.*лимит/i.test(lastError))throw quotaError;
 if(!out)throw new Error("ИИ вернул некорректный сценарий"+(lastError?": "+lastError.slice(0,160):""));
 const kinds={number:"infographic",ui:"ui",icon:"icon",none:"none"};
 const segments=out.segments.map(sg=>{
  const t=marks(sg.text);
  return {text:t,
   accents:[...t.matchAll(/\[([^\]]+)\]/g)].map(m=>m[1]).slice(0,2),
   brands:Array.isArray(sg.brands)?sg.brands.map(x=>String(typeof x==="string"?x:x?.name||"").trim()).filter(Boolean).slice(0,3).map(name=>({name:name.slice(0,60),domain:""})):[],
   v:{t:String(sg.v?.t||"none"),q:Array.isArray(sg.v?.q)?sg.v.q.map(x=>String(x).slice(0,30)).slice(0,5):[],f:Array.isArray(sg.v?.f)?sg.v.f.map(x=>String(x).slice(0,32)).slice(0,3):[]},
   el:{kind:kinds[sg.v?.t]||"none",name:"",slots:[],q:Array.isArray(sg.v?.q)?sg.v.q.slice(0,5):[],facts:Array.isArray(sg.v?.f)?sg.v.f.slice(0,3):[]}};
 }).filter(x=>x.text).slice(0,80);
 if(!segments.length)throw new Error("ИИ не вернул реплики сценария");
 const words=segments.reduce((n,x)=>n+wordCount(x.text),0);
 return {title:clean(out.title||prompt).slice(0,120),angle:String(out.angle||"").slice(0,200),segments,stats:{words,target},model};
}
async function tts(body,env){
 const value=String(body.text||"").trim().slice(0,12000);if(!value)throw new Error("Нет текста для озвучки");
 const result=await requestGemini([env.TTS_MODEL,...TTS_MODELS],{contents:[{role:"user",parts:[{text:value}]}],generationConfig:{responseModalities:["AUDIO"],speechConfig:{voiceConfig:{prebuiltVoiceConfig:{voiceName:String(body.voice||"Kore")}}}}},env);
 const audio=(result.data?.candidates?.[0]?.content?.parts||[]).find(p=>p.inlineData?.data)?.inlineData?.data;
 if(!audio)throw new Error("Модель не вернула аудио");
 return {audio,mimeType:"audio/pcm;rate=24000",sampleRate:24000,model:result.model};
}

async function align(body,env){
 const audio=String(body.audio||"").trim(),value=String(body.text||"").trim().slice(0,12000);
 if(!audio||!value)throw new Error("Для синхронизации нужны текст и аудио");
 const raw=Uint8Array.from(atob(audio),c=>c.charCodeAt(0));
 const wav=new Uint8Array(44+raw.length),view=new DataView(wav.buffer);
 const write=(o,s)=>{for(let i=0;i<s.length;i++)wav[o+i]=s.charCodeAt(i);};
 write(0,"RIFF");view.setUint32(4,36+raw.length,true);write(8,"WAVE");write(12,"fmt ");view.setUint32(16,16,true);view.setUint16(20,1,true);view.setUint16(22,1,true);view.setUint32(24,24000,true);view.setUint32(28,48000,true);view.setUint16(32,2,true);view.setUint16(34,16,true);write(36,"data");view.setUint32(40,raw.length,true);
 let binary="";for(let i=0;i<wav.length;i+=0x8000)binary+=String.fromCharCode(...wav.subarray(i,i+0x8000));
 const audioWav=btoa(binary),audioDuration=raw.length/48000;
 const prompt="Прослушай приложенное аудио и выполни forced alignment с данным точным текстом. Не переписывай и не исправляй текст. Верни каждое слово по порядку, включая короткие слова, отдельным элементом. Для каждого слова укажи start и end в секундах от начала аудио. Времена должны соответствовать реальному звучанию, не распределяй слова равномерно. Текст:\\n"+value+"\\nАудио длится примерно "+audioDuration.toFixed(2)+" секунды.";
 const alignmentSchema={
  type:"OBJECT",
  properties:{
   words:{
    type:"ARRAY",
    items:{
     type:"OBJECT",
     properties:{
      text:{type:"STRING"},
      start:{type:"NUMBER"},
      end:{type:"NUMBER"}
     },
     required:["text","start","end"]
    }
   }
  },
  required:["words"]
 };
 const result=await requestGemini(
  [env.ALIGN_MODEL,"gemini-3.8-flash","gemini-3.6-flash","gemini-3.5-flash-lite","gemini-3.1-flash-lite"],
  {
   contents:[{
    role:"user",
    parts:[
     {text:prompt},
     {inlineData:{mimeType:"audio/wav",data:audioWav}}
    ]
   }],
   generationConfig:{
    responseMimeType:"application/json",
    responseSchema:alignmentSchema,
    temperature:0,
    maxOutputTokens:8192
   }
  },
  env
 );
 let out;try{out=JSON.parse(text(result.data));}catch{throw new Error("Не удалось разобрать временные метки аудио");}
 const words=(out.words||[]).filter(w=>Number.isFinite(Number(w.start))&&Number.isFinite(Number(w.end))&&Number(w.end)>Number(w.start)).map(w=>({text:String(w.text||""),start:Math.max(0,Number(w.start)),end:Math.min(audioDuration,Number(w.end))}));
 if(!words.length)throw new Error("Модель не вернула временные метки слов");
 return {words,audioDuration,model:result.model};
}

async function translateNews(body,env){
 const articles=(Array.isArray(body.articles)?body.articles.filter(x=>x&&x.id&&x.title).slice(0,40):[]).map(x=>({id:String(x.id),title:String(x.title).slice(0,220),description:String(x.description||"").slice(0,260)}));
 if(!articles.length)return {translations:[]};
 const schema={type:"OBJECT",properties:{translations:{type:"ARRAY",items:{type:"OBJECT",properties:{id:{type:"STRING"},title:{type:"STRING"},description:{type:"STRING"}},required:["id","title","description"]}}},required:["translations"]};
 const prompt="Переведи каждую новость на естественный русский язык. Сохраняй точный смысл, имена собственные, названия компаний и числовые значения. Не добавляй фактов и не сокращай важные детали. Если текст уже на русском, оставь его без изменений. Переводи отдельно заголовок и описание. Верни все записи, сохранив исходный id без изменений.\n"+JSON.stringify(articles);
 const result=await requestGemini([env.TRANSLATE_MODEL,...SCRIPT_MODELS],{contents:[{role:"user",parts:[{text:prompt}]}],generationConfig:{responseMimeType:"application/json",responseSchema:schema,temperature:0,maxOutputTokens:8192}},env);
 let out;try{out=JSON.parse(text(result.data));}catch{throw new Error("Не удалось разобрать перевод новостей");}
 return {translations:(out.translations||[]).filter(x=>x&&x.id).map(x=>({id:String(x.id),title:String(x.title||"").slice(0,300),description:String(x.description||"").slice(0,600)}))};
}

async function newsProxy(request,env){
 const headers={"Access-Control-Allow-Origin":"*","Access-Control-Allow-Methods":"GET,OPTIONS","Access-Control-Allow-Headers":"Content-Type","Content-Type":"application/xml; charset=utf-8","Cache-Control":"public, max-age=300"};
 const target=new URL(request.url).searchParams.get("url");
 if(!target)return new Response("Missing url",{status:400,headers});
 let parsed;try{parsed=new URL(target);}catch{return new Response("Invalid url",{status:400,headers});}
 const allowed=["news.google.com","3dnews.ru","habr.com","www.opennet.ru","vc.ru","roskomsvoboda.org","www.theverge.com","techcrunch.com","feeds.arstechnica.com","www.wired.com","www.technologyreview.com","venturebeat.com","www.bleepingcomputer.com","krebsonsecurity.com","therecord.media","torrentfreak.com","www.eff.org","www.accessnow.org","openai.com","blog.google","deepmind.google","huggingface.co","www.politico.eu","feeds.bbci.co.uk","www.theguardian.com","rss.dw.com","www.euronews.com","feeds.feedburner.com"];
 if(parsed.protocol!=="https:"||!allowed.includes(parsed.hostname))return new Response("Source is not allowed",{status:403,headers});
 try{
  const upstream=await fetch(parsed.toString(),{headers:{"User-Agent":"ClipsVi-NewsRadar/1.0","Accept":"application/rss+xml, application/atom+xml, application/xml, text/xml, */*"},signal:AbortSignal.timeout(12000)});
  if(!upstream.ok)return new Response("News source HTTP "+upstream.status,{status:upstream.status,headers});
  return new Response(await upstream.text(),{status:200,headers});
 }catch(error){return new Response("News source unavailable: "+String(error.message||error).slice(0,160),{status:502,headers});}
}

// Import public Pinterest media through an allowlisted proxy.
async function pinterestImport(request,env){
 const headers=cors(env),body=await request.json().catch(()=>({}));let url;
 try{url=new URL(body.url);}catch{return json({error:"Укажи корректную ссылку Pinterest"},400,env);}
 const allowedPage=u=>u.protocol==="https:"&&!u.username&&!u.password&&(/(^|\.)pinterest\.(com|ru|co\.uk|de|fr|es|it|ca|com\.au)$/.test(u.hostname)||u.hostname==="pin.it");
 const allowedMedia=u=>u.protocol==="https:"&&!u.username&&!u.password&&/(^|\.)pinimg\.com$/.test(u.hostname);
 async function safeFetch(target,allowed,accept){
  for(let n=0;n<5;n++){
   if(!allowed(target))throw Error("Недопустимый адрес или перенаправление");
   const response=await fetch(target.href,{redirect:"manual",headers:{Accept:accept},signal:AbortSignal.timeout(15000)});
   if(response.status>=300&&response.status<400){const location=response.headers.get("location");if(!location)throw Error("Не удалось открыть ссылку");target=new URL(location,target);continue;}
   if(!response.ok)throw Error("Источник недоступен: HTTP "+response.status);return response;
  }throw Error("Слишком много перенаправлений");
 }
 try{
  if(!allowedPage(url))return json({error:"Нужна ссылка на публичный пин Pinterest"},400,env);
  let src="",preview=false;
  try{
   const page=await safeFetch(url,allowedPage,"text/html"),reader=page.body.getReader();let parts=[],length=0;
   while(length<2000000){const {done,value}=await reader.read();if(done)break;length+=value.length;parts.push(value);}await reader.cancel();
   const bytes=new Uint8Array(length);let offset=0;for(const part of parts){bytes.set(part,offset);offset+=part.length;}
   const html=new TextDecoder().decode(bytes),meta={};
   for(const tag of html.match(/<meta\b[^>]*>/gi)||[]){const attrs={};for(const m of tag.matchAll(/([\w:-]+)\s*=\s*["']([^"']*)["']/g))attrs[m[1].toLowerCase()]=m[2].replace(/&amp;/g,"&").replace(/&#x2F;/gi,"/");const key=attrs.property||attrs.name;if(key&&attrs.content)meta[key.toLowerCase()]=attrs.content;}
   src=meta["og:video:secure_url"]||meta["og:video:url"]||meta["og:video"]||meta["og:image:secure_url"]||meta["og:image"]||"";
  }catch(error){console.warn("Pinterest page unavailable",String(error));}
  if(!src){
   try{const endpoint=new URL("https://www.pinterest.com/oembed.json");endpoint.searchParams.set("url",url.href);const response=await safeFetch(endpoint,allowedPage,"application/json");const data=await response.json();src=data.thumbnail_url||"";preview=!!src;}
   catch(error){console.warn("Pinterest oEmbed unavailable",String(error));}
  }
  if(!src)throw Error("Pinterest ограничил доступ к этому пину. Проверь публичную ссылку или скачай файл вручную.");
  const media=await safeFetch(new URL(src),allowedMedia,"image/*,video/*");const type=(media.headers.get("content-type")||"").split(";")[0].toLowerCase();
  if(!/^(image\/(jpeg|png|webp|gif)|video\/(mp4|webm))$/.test(type))throw Error("Этот формат файла не поддерживается");
  const max=20*1024*1024;if(Number(media.headers.get("content-length"))>max)throw Error("Файл больше 20 МБ");
  const chunks=[],stream=media.body.getReader();let size=0;while(true){const {done,value}=await stream.read();if(done)break;size+=value.length;if(size>max){await stream.cancel();throw Error("Файл больше 20 МБ");}chunks.push(value);}
  return new Response(new Blob(chunks,{type}),{status:200,headers:{...headers,"Content-Type":type,"Cache-Control":"no-store","Access-Control-Expose-Headers":"X-Clipsvi-Preview","X-Clipsvi-Preview":preview?"1":"0"}});
 }catch(error){return json({error:String(error.message||error)},502,env);}
}

export default {async fetch(request,env){
 if(request.method==="OPTIONS")return new Response(null,{status:204,headers:cors(env)});
 const path=new URL(request.url).pathname;
 if(request.method==="GET"&&new URL(request.url).searchParams.has("url"))return newsProxy(request,env);
 if(path==="/pinterest-import"&&request.method==="POST")return pinterestImport(request,env);
 if(path==="/health"&&request.method==="GET")return json({ok:true,service:"ClipsVi Worker",configured:!!env.GEMINI_API_KEY,endpoints:["/script","/tts","/align","/translate-news"]},200,env);
 if(!["/script","/tts","/align","/translate-news"].includes(path))return json({error:"Маршрут не найден"},404,env);
 if(request.method!=="POST")return json({error:"Нужен POST"},405,env);
 if(!env.GEMINI_API_KEY)return json({error:"В Cloudflare не задан Secret GEMINI_API_KEY"},500,env);
 try{const body=await request.json();return json(path==="/script"?await script(body,env):path==="/tts"?await tts(body,env):path==="/align"?await align(body,env):await translateNews(body,env),200,env);}
 catch(e){return json({error:String(e.message||e).slice(0,300)},Number(e.status)||502,env);}
}};