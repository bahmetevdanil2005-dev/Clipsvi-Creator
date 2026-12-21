// Ленивая загрузка шрифтов: файлы лежат в /fonts и подключаются только тогда,
// когда шрифт нужен для предпросмотра, сборки видео или выбора в настройках.
// Формат записи: [подмножество (c — кириллица, l — латиница), насыщенность, файл].
const BASE=new URL("../../fonts/",import.meta.url).href;
const RANGE={
 c:"U+0301,U+0400-045F,U+0490-0491,U+04B0-04B1,U+2116",
 l:"U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD"
};
export const FONT_FILES={
 "Bad Script":{d:"bad-script",f:[["c","400","bad-script-cyrillic-400-normal.woff2"],["l","400","bad-script-latin-400-normal.woff2"]]},
 "Caveat":{d:"caveat",f:[["c","400 700","caveat-cyrillic-wght-normal.woff2"],["l","400 700","caveat-latin-wght-normal.woff2"]]},
 "Comfortaa":{d:"comfortaa",f:[["c","300 700","comfortaa-cyrillic-wght-normal.woff2"],["l","300 700","comfortaa-latin-wght-normal.woff2"]]},
 "Cormorant Garamond":{d:"cormorant-garamond",f:[["c","300 700","cormorant-garamond-cyrillic-wght-normal.woff2"],["l","300 700","cormorant-garamond-latin-wght-normal.woff2"]]},
 "Fira Sans":{d:"fira-sans",f:[["c","400","fira-sans-cyrillic-400-normal.woff2"],["l","400","fira-sans-latin-400-normal.woff2"],["c","500","fira-sans-cyrillic-500-normal.woff2"],["l","500","fira-sans-latin-500-normal.woff2"],["c","600","fira-sans-cyrillic-600-normal.woff2"],["l","600","fira-sans-latin-600-normal.woff2"],["c","700","fira-sans-cyrillic-700-normal.woff2"],["l","700","fira-sans-latin-700-normal.woff2"],["c","800","fira-sans-cyrillic-800-normal.woff2"],["l","800","fira-sans-latin-800-normal.woff2"],["c","900","fira-sans-cyrillic-900-normal.woff2"],["l","900","fira-sans-latin-900-normal.woff2"]]},
 "Golos Text":{d:"golos-text",f:[["c","400 900","golos-text-cyrillic-wght-normal.woff2"],["l","400 900","golos-text-latin-wght-normal.woff2"]]},
 "IBM Plex Sans":{d:"ibm-plex-sans",f:[["c","100 700","ibm-plex-sans-cyrillic-wght-normal.woff2"],["l","100 700","ibm-plex-sans-latin-wght-normal.woff2"]]},
 "Inter":{d:"inter",f:[["c","100 900","inter-cyrillic-wght-normal.woff2"],["l","100 900","inter-latin-wght-normal.woff2"]]},
 "Lora":{d:"lora",f:[["c","400 700","lora-cyrillic-wght-normal.woff2"],["l","400 700","lora-latin-wght-normal.woff2"]]},
 "Manrope":{d:"manrope",f:[["c","200 800","manrope-cyrillic-wght-normal.woff2"],["l","200 800","manrope-latin-wght-normal.woff2"]]},
 "Montserrat":{d:"montserrat",f:[["c","100 900","montserrat-cyrillic-wght-normal.woff2"],["l","100 900","montserrat-latin-wght-normal.woff2"]]},
 "Noto Sans":{d:"noto-sans",f:[["c","100 900","noto-sans-cyrillic-wght-normal.woff2"],["l","100 900","noto-sans-latin-wght-normal.woff2"]]},
 "Noto Sans Mono":{d:"noto-sans-mono",f:[["c","100 900","noto-sans-mono-cyrillic-wght-normal.woff2"],["l","100 900","noto-sans-mono-latin-wght-normal.woff2"]]},
 "Noto Serif":{d:"noto-serif",f:[["c","100 900","noto-serif-cyrillic-wght-normal.woff2"],["l","100 900","noto-serif-latin-wght-normal.woff2"]]},
 "Open Sans":{d:"open-sans",f:[["c","300 800","open-sans-cyrillic-wght-normal.woff2"],["l","300 800","open-sans-latin-wght-normal.woff2"]]},
 "Oswald":{d:"oswald",f:[["c","200 700","oswald-cyrillic-wght-normal.woff2"],["l","200 700","oswald-latin-wght-normal.woff2"]]},
 "Playfair Display":{d:"playfair-display",f:[["c","400 900","playfair-display-cyrillic-wght-normal.woff2"],["l","400 900","playfair-display-latin-wght-normal.woff2"]]},
 "PT Sans":{d:"pt-sans",f:[["c","400","pt-sans-cyrillic-400-normal.woff2"],["l","400","pt-sans-latin-400-normal.woff2"],["c","700","pt-sans-cyrillic-700-normal.woff2"],["l","700","pt-sans-latin-700-normal.woff2"]]},
 "PT Serif":{d:"pt-serif",f:[["c","400","pt-serif-cyrillic-400-normal.woff2"],["l","400","pt-serif-latin-400-normal.woff2"],["c","700","pt-serif-cyrillic-700-normal.woff2"],["l","700","pt-serif-latin-700-normal.woff2"]]},
 "Roboto":{d:"roboto",f:[["c","100 900","roboto-cyrillic-wght-normal.woff2"],["l","100 900","roboto-latin-wght-normal.woff2"]]},
 "Roboto Condensed":{d:"roboto-condensed",f:[["c","100 900","roboto-condensed-cyrillic-wght-normal.woff2"],["l","100 900","roboto-condensed-latin-wght-normal.woff2"]]},
 "Rubik":{d:"rubik",f:[["c","300 900","rubik-cyrillic-wght-normal.woff2"],["l","300 900","rubik-latin-wght-normal.woff2"]]},
 "Russo One":{d:"russo-one",f:[["c","400","russo-one-cyrillic-400-normal.woff2"],["l","400","russo-one-latin-400-normal.woff2"]]},
 "Ubuntu":{d:"ubuntu",f:[["c","400","ubuntu-cyrillic-400-normal.woff2"],["l","400","ubuntu-latin-400-normal.woff2"],["c","500","ubuntu-cyrillic-500-normal.woff2"],["l","500","ubuntu-latin-500-normal.woff2"],["c","700","ubuntu-cyrillic-700-normal.woff2"],["l","700","ubuntu-latin-700-normal.woff2"]]},
 "Unbounded":{d:"unbounded",f:[["c","200 900","unbounded-cyrillic-wght-normal.woff2"],["l","200 900","unbounded-latin-wght-normal.woff2"]]},
 "Yeseva One":{d:"yeseva-one",f:[["c","400","yeseva-one-cyrillic-400-normal.woff2"],["l","400","yeseva-one-latin-400-normal.woff2"]]}
};
export const DEFAULT_MAIN="Montserrat";
export const DEFAULT_ACCENT="Bad Script";
const pending=new Map();
function loadOne(name){
 const meta=FONT_FILES[name];
 if(!meta||typeof FontFace==="undefined")return Promise.resolve(false);
 if(pending.has(name))return pending.get(name);
 const jobs=meta.f.map(([sub,weight,file])=>{
  const face=new FontFace(name,"url("+BASE+meta.d+"/"+file+") format('woff2')",{weight,unicodeRange:RANGE[sub],display:"swap"});
  return face.load().then(loaded=>{document.fonts.add(loaded);return true;});
 });
 const job=Promise.all(jobs).then(()=>true).catch(error=>{pending.delete(name);console.warn("ClipsVi: шрифт не загрузился",name,error);return false;});
 pending.set(name,job);
 return job;
}
// Загружает только перечисленные гарнитуры. Повторные вызовы ничего не скачивают.
export async function ensureFonts(names){
 const list=[...new Set((Array.isArray(names)?names:[names]).filter(Boolean))];
 const results=await Promise.all(list.map(loadOne));
 if(document.fonts?.ready)await document.fonts.ready;
 return results.every(Boolean);
}
export function isFontLoaded(name){return pending.has(name);}
// Шрифты текущей темы: основной и акцентный (или единый для всего).
export function themeFontNames(theme){
 const main=theme?.font||DEFAULT_MAIN;
 const accent=theme?.fontMode==="unified"?main:(theme?.accentFont||DEFAULT_ACCENT);
 return [...new Set([main,accent])];
}
export function accentFamilyOf(theme){
 return theme?.fontMode==="unified"?(theme?.font||DEFAULT_MAIN):(theme?.accentFont||DEFAULT_ACCENT);
}
const SCRIPT_FONTS=new Set(["Bad Script","Caveat"]);
export const isScriptFont=name=>SCRIPT_FONTS.has(name);
export function maxWeight(name){
 const meta=FONT_FILES[name];if(!meta)return 700;
 return Math.max(...meta.f.map(([,w])=>Math.max(...String(w).split(" ").map(Number))));
}
// Как рисовать акцентное слово: гарнитура, насыщенность, масштаб и регистр.
// Рукописные шрифты крупнее и пишутся строчными, обычные — как основной текст.
export function accentStyle(theme){
 const family=accentFamilyOf(theme),unified=theme?.fontMode==="unified";
 const script=!unified&&isScriptFont(family);
 return {family,script,weight:unified?900:Math.min(maxWeight(family),script?700:900),scale:script?1.28:1,lower:script};
}
// Шрифт как @font-face с data-URL: нужен, чтобы шрифт попал внутрь SVG при покадровой сборке видео.
const embedCache=new Map();
export async function embeddedCss(name){
 if(embedCache.has(name))return embedCache.get(name);
 const meta=FONT_FILES[name];if(!meta)return "";
 const parts=await Promise.all(meta.f.map(async([sub,weight,file])=>{
  try{
   const response=await fetch(BASE+meta.d+"/"+file);if(!response.ok)return "";
   const blob=new Blob([await response.arrayBuffer()],{type:"font/woff2"});
   const data=await new Promise(resolve=>{const reader=new FileReader();reader.onload=()=>resolve(reader.result);reader.onerror=()=>resolve("");reader.readAsDataURL(blob);});
   return data?"@font-face{font-family:'"+name+"';src:url("+data+") format('woff2');font-weight:"+weight+";font-style:normal;unicode-range:"+RANGE[sub]+"}":"";
  }catch(error){console.warn("ClipsVi: не удалось встроить шрифт",name,file,error);return "";}
 }));
 const css=parts.join("");embedCache.set(name,css);return css;
}
// Для не-модульных скриптов (stage.js).
window.ClipViFonts={ensure:ensureFonts,themeFontNames,accentFamilyOf,accentStyle,embeddedCss,isScriptFont};
