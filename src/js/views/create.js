import '../components/motion-backgrounds.js';
import { createSubtitleLibrary } from '../components/subtitles.js';
import { saveDraft, loadDraft, saveProject, listProjects } from '../project-store.js';
import { ensureFonts, themeFontNames, accentStyle } from '../fonts.js';
import { conceptsOf, rankUi, rankInfographic, rankIcons, extractSlots, applySlotValues, fillSlotsLocal, slotLimit, ensureAccentMark } from '../visual-match.js';
const WORKER_URL="https://video-radar-api.bahmetevdanil2005.workers.dev";
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
function wav(b64){const s=atob(b64),d=new Uint8Array(s.length);for(let i=0;i<s.length;i++)d[i]=s.charCodeAt(i);const b=new ArrayBuffer(44+d.length),v=new DataView(b),w=(o,t)=>{for(let i=0;i<t.length;i++)v.setUint8(o+i,t.charCodeAt(i));};w(0,"RIFF");v.setUint32(4,36+d.length,true);w(8,"WAVE");w(12,"fmt ");v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,24000,true);v.setUint32(28,48000,true);v.setUint16(32,2,true);v.setUint16(34,16,true);w(36,"data");v.setUint32(40,d.length,true);new Uint8Array(b,44).set(d);return new Blob([b],{type:"audio/wav"});}
const choose=(n)=>Math.floor(Math.random()*n);
function cleanNarration(text){return String(text||"").replace(/^\s*(?:прочитай|прочтите|озвучь|озвучьте)\s+(?:это\s+)?(?:естественно[,.]?\s*)?(?:выразительно[,.]?\s*)?(?:и\s+)?без\s+добавлени\w*[.!,:;—-]*\s*/i,"").replace(/^\s*(?:инструкция|указание|для\s+диктора)\s*:[^\n]*\n?/i,"").replace(/\s*[—–−]\s*/g," ").replace(/\s-\s/g," ").replace(/\s+/g," ").trim();}
export function render(){
 const root=document.createElement("section");root.className="view create-view";
 const themeSettings=()=>{try{return {...{accent:"#438cff",secondary:"#2563eb",highlight:"#60a5fa",font:"Montserrat",accentFont:"Bad Script",fontMode:"split"},...JSON.parse(localStorage.getItem("clipsvi-theme-settings-v1")||"{}")};}catch{return {accent:"#438cff",secondary:"#2563eb",highlight:"#60a5fa",font:"Montserrat",accentFont:"Bad Script",fontMode:"split"};}};
 root.innerHTML=`
 <div class="create-layout"><div class="create-controls">
 <label class="create-label">ТЕМА ВИДЕО<textarea data-prompt rows="3" placeholder="Например: как один стартап изменил рынок музыки"></textarea></label>
 <div class="create-two"><label class="create-label">Длительность<select data-seconds><option value="15">15 секунд</option><option value="30" selected>30 секунд</option><option value="45">45 секунд</option><option value="60">60 секунд</option><option value="90">90 секунд</option></select></label><label class="create-label">Формат<select data-format><option value="9:16">Вертикальное 9:16</option><option value="16:9">Горизонтальное 16:9</option><option value="1:1">Квадратное 1:1</option></select></label></div>
 <label class="create-label">Тон<select data-tone><option>Живой и уверенный</option><option>Документальный</option><option>Дерзкий</option><option>Спокойный и экспертный</option><option>Интригующий</option></select></label>
 <div class="voice-picker"><label class="create-label">ГОЛОС ОЗВУЧКИ<select data-voice-select><option value="Kore">Kore · твёрдый, уверенный</option><option value="Aoede">Aoede · лёгкий, мягкий</option><option value="Leda">Leda · молодой, спокойный</option><option value="Zephyr">Zephyr · яркий, лёгкий</option><option value="Puck">Puck · энергичный, живой</option><option value="Charon">Charon · информативный, низкий</option><option value="Fenrir">Fenrir · экспрессивный</option><option value="Orus">Orus · твёрдый, ровный</option></select></label><button type="button" class="voice-preview-button" data-voice-preview>▶ Прослушать голос</button></div>
 
 <button class="create-primary" data-script>Создать сценарий <span>→</span></button><button class="create-secondary" data-voice disabled>Сгенерировать озвучку</button><button class="create-secondary" data-video disabled>Собрать и скачать видео</button><p class="create-message" data-msg>Укажи тему, чтобы начать.</p></div>
 <div class="create-preview-column"><div class="create-preview"><canvas data-canvas width="720" height="1280"></canvas><div class="create-live-stage" data-live-stage></div><div class="create-player" data-player><button type="button" data-play aria-label="Воспроизвести">▶</button><input data-seek type="range" min="0" max="1000" value="0" aria-label="Позиция видео"><span data-time>00:00 / 00:00</span></div></div><div class="create-script"><div class="create-script-head"><b>Сценарий</b><span data-count>Пока пусто</span></div><div data-segments class="create-segments"><p>Здесь появятся реплики.</p></div></div></div></div>
 <div class="scene-editor-modal" data-editor hidden><div class="scene-editor-backdrop" data-editor-close></div><section class="scene-editor-dialog" role="dialog" aria-modal="true" aria-label="Настройка сцены"><header><div><small>НАСТРОЙКА СЦЕНЫ</small><h2 data-editor-title>Оформление сцены</h2></div><button type="button" data-editor-close aria-label="Закрыть">×</button></header><nav class="scene-editor-tabs" data-editor-tabs></nav><div class="scene-editor-body"><div class="scene-editor-live"><canvas data-editor-canvas width="360" height="640"></canvas><p>Предпросмотр выбранного оформления</p></div><div class="scene-editor-library" data-editor-grid></div></div><section class="scene-editor-text" data-editor-text hidden></section><footer><span data-editor-status>Выбери элемент из библиотеки</span><button type="button" data-editor-apply>Применить к сцене</button></footer></section></div>`;
 const layout=root.querySelector('.create-layout'),controls=root.querySelector('.create-controls'),previewColumn=root.querySelector('.create-preview-column'),preview=root.querySelector('.create-preview'),scriptPanel=root.querySelector('.create-script');
 const player=root.querySelector('[data-player]');
 const screen=document.createElement('div');screen.className='editor-screen';screen.append(preview);layout.prepend(screen);
 const timeline=document.createElement('section');timeline.className='editor-timeline';timeline.innerHTML='<div class="editor-timeline-heading"><b>Таймлайн</b><span>Нажмите на элемент, чтобы изменить его</span></div><div class="editor-tracks" data-timeline><div class="editor-empty">Сцены появятся после создания сценария</div></div>';screen.after(timeline);timeline.prepend(player);
 const prompt=root.querySelector('[data-prompt]');const promptLabel=prompt.closest('label');promptLabel.firstChild.textContent='';
 const options=document.createElement('div');options.className='editor-options';
 options.append(root.querySelector('[data-format]').closest('label'),root.querySelector('[data-seconds]').closest('label'));
 options.insertAdjacentHTML('beforeend','<label class="create-label editor-quality"><select data-quality aria-label="Качество видео"><option value="720">720p</option></select></label>');
 const voiceLabel=root.querySelector('[data-voice-select]').closest('label');promptLabel.after(options);const send=root.querySelector('[data-script]');send.innerHTML='<i data-lucide="arrow-up" aria-hidden="true"></i>';window.lucide?.createIcons?.({root});window.addEventListener('load',()=>window.lucide?.createIcons?.({root}),{once:true});send.setAttribute('aria-label','Создать сценарий');promptLabel.append(send);
 const seconds=root.querySelector('[data-seconds]');[120,180,300].forEach(n=>seconds.add(new Option(n+' секунд',n)));
 scriptPanel.hidden=true;layout.append(scriptPanel);
 const extra=document.createElement('details');extra.className='editor-extra';extra.innerHTML='<summary>Голос и дополнительные настройки</summary>';const extraContent=document.createElement('div');extraContent.className='editor-extra-content';extraContent.append(root.querySelector('[data-tone]').closest('label'),root.querySelector('.voice-picker'));extraContent.querySelector('.voice-picker').prepend(voiceLabel);extra.append(extraContent);extra.hidden=true;controls.append(extra);const actions=document.createElement('div');actions.className='editor-actions';actions.append(root.querySelector('[data-voice]'),root.querySelector('[data-video]'));layout.append(controls);previewColumn.remove();
 const toolbar=document.createElement('div');toolbar.className='editor-topbar';toolbar.append(options,actions);layout.prepend(toolbar);
 const sidebar=document.createElement('aside');sidebar.className='editor-sidebar';sidebar.innerHTML=`<div class="sidebar-title">Оформление видео</div><label class="sidebar-field">Шрифт субтитров<select data-side-font><option>Montserrat</option><option>Unbounded</option><option>Inter</option><option>Manrope</option><option>Rubik</option><option>Oswald</option><option>Comfortaa</option><option>Russo One</option></select></label><label class="sidebar-field">Акцентный шрифт<select data-side-accent><option>Bad Script</option><option>Caveat</option><option>Montserrat</option><option>Comfortaa</option><option>Rubik</option></select></label><div class="sidebar-field">Палитра цветов<div class="palette-colors" data-palette-colors></div></div><div class="sidebar-field">Голос озвучки<div data-side-voice></div></div><button type="button" class="sidebar-button" data-side-listen>▶ Прослушать голос</button><div class="sidebar-divider"></div><label class="sidebar-upload">＋ Добавить фото<input type="file" accept="image/*" multiple data-side-media hidden></label><label class="sidebar-upload">＋ Добавить видео<input type="file" accept="video/*" multiple data-side-media hidden></label><div class="sidebar-files" data-media-list aria-live="polite"></div>`;
 voiceLabel.firstChild.textContent='';sidebar.querySelector('[data-side-voice]').append(voiceLabel);layout.append(sidebar);
 const $=s=>root.querySelector(s)||(s==="[data-editor]"?document.querySelector(".scene-editor-modal"):document.querySelector(".scene-editor-modal "+s));
 function setupCustomSelects(){
  root.querySelectorAll(".create-label select, .editor-sidebar .sidebar-field > select").forEach(select=>{
   const wrap=document.createElement("div");wrap.className="cv-select";select.parentNode.insertBefore(wrap,select);wrap.appendChild(select);
   select.classList.add("cv-select-native");select.tabIndex=-1;select.setAttribute("aria-hidden","true");
   const trigger=document.createElement("button");trigger.type="button";trigger.className="cv-select-trigger";trigger.setAttribute("aria-haspopup","listbox");trigger.setAttribute("aria-expanded","false");
   const value=document.createElement("span");value.className="cv-select-value";
   const arrow=document.createElement("span");arrow.className="cv-select-arrow";
   trigger.append(value,arrow);wrap.appendChild(trigger);
   const menu=document.createElement("div");menu.className="cv-select-menu";menu.setAttribute("role","listbox");wrap.appendChild(menu);
   const sync=()=>{const option=select.options[select.selectedIndex];value.textContent=option?.textContent||"";menu.querySelectorAll("[role=option]").forEach((item,i)=>{item.classList.toggle("is-selected",select.options[i]===option);item.setAttribute("aria-selected",String(select.options[i]===option));});};
   [...select.options].forEach((option,index)=>{const item=document.createElement("button");item.type="button";item.className="cv-select-option";item.setAttribute("role","option");item.textContent=option.textContent;item.addEventListener("click",()=>{select.value=option.value;select.dispatchEvent(new Event("input",{bubbles:true}));select.dispatchEvent(new Event("change",{bubbles:true}));sync();wrap.classList.remove("is-open");trigger.setAttribute("aria-expanded","false");});menu.appendChild(item);});
   trigger.addEventListener("click",()=>{const open=!wrap.classList.contains("is-open");root.querySelectorAll(".cv-select.is-open").forEach(other=>{other.classList.remove("is-open");other.querySelector(".cv-select-trigger")?.setAttribute("aria-expanded","false");});wrap.classList.toggle("is-open",open);trigger.setAttribute("aria-expanded",String(open));});
   select.addEventListener("change",sync);sync();
  });
  document.addEventListener("pointerdown",e=>{if(!root.contains(e.target))return;root.querySelectorAll(".cv-select.is-open").forEach(w=>{if(!w.contains(e.target)){w.classList.remove("is-open");w.querySelector(".cv-select-trigger")?.setAttribute("aria-expanded","false");}});});
 }
 for(const [selector,key] of [['[data-voice-select]','clipsvi-video-voice'],['[data-tone]','clipsvi-video-tone']]){const el=root.querySelector(selector);const saved=localStorage.getItem(key);if(saved){el.value=saved;el.dispatchEvent(new Event('change',{bubbles:true}));}}

 const canvas=$("[data-canvas]"),ctx=canvas.getContext("2d",{alpha:true});
 const bgCanvas=document.createElement("canvas"),bgCtx=bgCanvas.getContext("2d",{alpha:false});
 let result=null,audioUrl=null,voiceBlob=null,previewAudio=null,liveStageView=null,liveStageMount=null,voicePreviewUrl=null,playTimer=0,playing=false,scrubbing=false,displayPosition=0,position=0,duration=30,scenes=[],bgStates=new Map(),lastFrame=0,editingScene=-1,editorChoice=null,editorTab="background",assetFrames={},iconCatalog=[],restoring=false,editingProjectId=null,editingProjectCreatedAt=null,expandedScene=0;
 const currentTheme=themeSettings();const fontPick=root.querySelector('[data-side-font]'),accentPick=root.querySelector('[data-side-accent]');
 const chooseOption=(select,value)=>{if(![...select.options].some(o=>o.value===value))select.add(new Option(value,value));select.value=value;};chooseOption(fontPick,currentTheme.font);chooseOption(accentPick,currentTheme.accentFont);setupCustomSelects();
 const paletteFields=[['backgrounds','base','Фон','#ffffff'],['backgrounds','glow','Фон · основной','#438cff'],['backgrounds','soft','Фон · дополнительный','#2563eb'],['subtitles','text','Текст субтитров','#080808'],['subtitles','accent','Акцент субтитров','#438cff'],['subtitles','outline','Обводка','#080808'],['infographic','surface','Карточка','#17243a'],['infographic','accent','Инфографика','#2563eb'],['infographic','data','Данные','#28c6b7'],['infographic','text','Текст карточек','#ffffff'],['icons','primary','Иконки','#2563eb']];
 const paletteRoot=root.querySelector('[data-palette-colors]');paletteFields.forEach(([group,key,label,fallback])=>{const el=document.createElement('label');el.className='palette-color';el.title=label;const input=document.createElement('input');input.type='color';input.value=currentTheme.palettes?.[group]?.[key]||fallback;input.dataset.group=group;input.dataset.key=key;input.setAttribute('aria-label',label);const text=document.createElement('span');text.textContent=label;el.append(input,text);paletteRoot.append(el);});
 const updateTheme=()=>{let settings={};try{settings=JSON.parse(localStorage.getItem('clipsvi-theme-settings-v1')||'{}')}catch{}settings.font=fontPick.value;settings.accentFont=accentPick.value;settings.palettes=settings.palettes||{};paletteRoot.querySelectorAll('input').forEach(input=>{settings.palettes[input.dataset.group]??={};settings.palettes[input.dataset.group][input.dataset.key]=input.value;});settings.accent=settings.palettes.backgrounds.glow;localStorage.setItem('clipsvi-theme-settings-v1',JSON.stringify(settings));ensureFonts(themeFontNames(settings)).then(()=>{if(result)mountLivePreview().then(()=>drawAt(position));}).catch(()=>{});};
 [fontPick,accentPick,...paletteRoot.querySelectorAll('input')].forEach(el=>el.addEventListener('change',updateTheme));root.querySelector('[data-side-listen]').addEventListener('click',()=>root.querySelector('[data-voice-preview]').click());
 root.querySelectorAll('[data-side-media]').forEach(input=>input.addEventListener('change',()=>{const files=[...input.files];root.querySelector('[data-media-list]').textContent=files.length?'Выбрано: '+files.map(f=>f.name).join(', ')+' — пока не добавлено на дорожку':'';}));
 const say=(t,err=false)=>{$("[data-msg]").textContent=t;$("[data-msg]").classList.toggle("is-error",err);};
 ensureFonts(themeFontNames(themeSettings())).then(()=>{if(root.isConnected)drawAt(position);}).catch(()=>{});
 function draftSnapshot(){return {title:result?.title||"",prompt:$("[data-prompt]").value,seconds:Number($("[data-seconds]").value),format:$("[data-format]").value,tone:$("[data-tone]").value,voice:$("[data-voice-select]").value,duration,segments:result?.segments||null,voiceBlob,scenes:scenes.map(scene=>({bg:scene.bg,preset:scene.subtitle?.preset,accent:scene.subtitle?.accent,logoSrc:scene.logoSrc,logoName:scene.logoName,iconId:scene.iconId,iconSrc:scene.iconSrc,iconName:scene.iconName,libraryName:scene.libraryName,libraryHtml:scene.libraryHtml,visualType:scene.visualType,aiVisualType:scene.aiVisualType,visualKeyword:scene.visualKeyword,libraryTemplate:scene.libraryTemplate,aiVisualSlots:scene.aiVisualSlots||null,manualVisual:!!scene.manualVisual,visualDone:!!scene.visualDecided}))};}
 let saveTimer=0;
 function persistDraft(){if(restoring)return;clearTimeout(saveTimer);saveTimer=setTimeout(()=>saveDraft(draftSnapshot()).catch(e=>console.warn("Draft save failed",e)),180);}
 async function restoreDraft(){try{const draft=await loadDraft();if(!draft)return;restoring=true;editingProjectId=draft.projectId||null;editingProjectCreatedAt=draft.projectCreatedAt||null;$("[data-prompt]").value=draft.prompt||"";$("[data-seconds]").value=String(draft.seconds||30);$("[data-format]").value=draft.format||"9:16";$("[data-tone]").value=localStorage.getItem("clipsvi-video-tone")||draft.tone||"Живой и уверенный";$("[data-voice-select]").value=localStorage.getItem("clipsvi-video-voice")||draft.voice||"Kore";root.querySelectorAll(".create-label select").forEach(select=>select.dispatchEvent(new Event("change")));if(draft.segments?.length){result={title:draft.title||draft.prompt||"Мой проект",segments:draft.segments.map(x=>({text:x.text}))};duration=Number(draft.duration||draft.seconds||30);const lib=await loadInfographicLibrary();scenes=buildScenes();for(let i=0;i<scenes.length;i++){const scene=scenes[i],saved=draft.scenes?.[i]||{};Object.assign(scene,{bg:saved.bg??scene.bg,logoSrc:saved.logoSrc||null,logoName:saved.logoName||"",iconId:saved.iconId||null,iconSrc:saved.iconSrc||null,iconName:saved.iconName||"",libraryName:saved.libraryName||"",libraryTemplate:saved.libraryTemplate||saved.libraryName||null,visualType:saved.visualType||"",aiVisualType:saved.aiVisualType||"",visualKeyword:saved.visualKeyword||"",aiVisualSlots:saved.aiVisualSlots||null,manualVisual:!!saved.manualVisual,visualDecided:!!(saved.visualDone||saved.manualVisual||saved.visualType)});if(saved.libraryHtml){const frame=await loadUiLibrary(),doc=frame?.contentDocument,styles=[...(doc?.querySelectorAll("style")||[])].map(n=>n.textContent).join("\\n");scene.libraryHtml=saved.libraryHtml;scene.libraryImage=null;}else if(saved.libraryName){const t=lib.templates.find(x=>x.name===saved.libraryName);if(t){scene.libraryImage=null;scene.libraryName=t.name;scene.libraryTemplate=t.name;if(saved.visualType==="infographic")scene.libraryHtml=saved.libraryHtml||t.html;}}makeSceneSubtitle(scene,i);scene.subtitle.preset=saved.preset||scene.subtitle.preset;scene.subtitle.accent=saved.accent||scene.subtitle.accent;if(scene.iconSrc){const player=document.createElement("dotlottie-wc");player.setAttribute("src",scene.iconSrc);player.setAttribute("autoplay","");player.setAttribute("loop","");player.style.cssText="position:fixed;left:-10000px;top:0;width:180px;height:180px";document.body.appendChild(player);scene._iconPlayer=player;}}voiceBlob=draft.voiceBlob||null;if(voiceBlob){if(audioUrl)URL.revokeObjectURL(audioUrl);audioUrl=URL.createObjectURL(voiceBlob);}renderSegments();$("[data-voice]").disabled=$("[data-video]").disabled=false;await prepareAutomaticVisuals();drawAt(0);say("");}}catch(e){console.warn("Draft restore failed",e);}finally{restoring=false;}}


 let libraryFrame=null,libraryReady=null,uiReady=null,logoReady=null;
 function loadInfographicLibrary(){if(libraryReady)return libraryReady;libraryFrame=document.createElement("iframe");libraryFrame.setAttribute("aria-hidden","true");libraryFrame.tabIndex=-1;libraryFrame.style.cssText="position:fixed;left:-10000px;top:0;width:1200px;height:900px;opacity:0;pointer-events:none;border:0";libraryFrame.src=new URL("../../../infographic-reference.html",import.meta.url).href;document.body.appendChild(libraryFrame);libraryReady=new Promise((resolve,reject)=>{const timer=setTimeout(()=>reject(Error("Не удалось загрузить библиотеку визуалов.")),12000);libraryFrame.addEventListener("load",()=>{clearTimeout(timer);const lib=libraryFrame.contentWindow?.clipviInfographicLibrary;if(!lib?.templates?.length){reject(Error("Библиотека визуалов не найдена."));return;}window.__clipsviVisualLibrary=lib;resolve(lib);},{once:true});});return libraryReady;}
 function addAssetFrame(key,url){const frame=document.createElement("iframe");frame.title=key;frame.tabIndex=-1;frame.style.cssText="position:fixed;left:-12000px;top:0;width:1200px;height:1200px;opacity:0;pointer-events:none;border:0";frame.src=new URL(url,import.meta.url).href;document.body.appendChild(frame);assetFrames[key]=frame;return new Promise(resolve=>{frame.addEventListener("load",()=>resolve(frame),{once:true});setTimeout(()=>resolve(frame),10000);});}
 function loadUiLibrary(){return uiReady||(uiReady=addAssetFrame("ui","../../../ui-reference.html"));}
 function loadLogoLibrary(){return logoReady||(logoReady=addAssetFrame("logos","../../../logos-reference.html"));}
 async function makeLibraryThumbnail(template,lib,index){
  if(!template||!lib||!window.html2canvas)return null;
  const frame=libraryFrame,doc=frame?.contentDocument;
  if(!doc)throw Error("Не загружен документ библиотеки инфографики.");
  const stage=doc.createElement("div");stage.className="stage";
  stage.style.cssText="--h:"+(template.h||400)+"px;width:640px;height:400px;min-width:640px;aspect-ratio:auto;display:grid;place-items:center;overflow:hidden;background:transparent;margin:0";
  doc.body.appendChild(stage);
  try{
   const templateIndex=Number.isInteger(index)?index:lib.templates.indexOf(template);
   if(!lib.mount(stage,templateIndex))throw Error("Не удалось открыть шаблон "+template.name);
   stage.querySelectorAll(".n[data-to]").forEach(el=>{const d=el.dataset,dec=Number(d.dec||0),value=Number(d.to||0);el.textContent=d.pad?String(Math.round(value)).padStart(2,"0"):(d.pre||"")+value.toLocaleString("ru-RU",{minimumFractionDigits:dec,maximumFractionDigits:dec})+(d.suf||"");});
   stage.querySelectorAll(".ty[data-t]").forEach(el=>{el.textContent=el.dataset.t||"";el.classList.add("on","done");});
   stage.getAnimations({subtree:true}).forEach(animation=>{try{animation.finish()}catch(_){}});
   return await window.html2canvas(stage,{backgroundColor:null,scale:.35,logging:false,useCORS:true,allowTaint:false,removeContainer:true});
  }finally{stage.remove();}
 }
 function assetWords(value){
  return String(value||"").toLowerCase().replace(/ё/g,"е").replace(/[^a-zа-я0-9]+/gi," ").split(/\s+/).filter(x=>x.length>2&&!/^(это|как|для|или|при|что|его|они|она|этот|этой|также|когда|если|уже|все|всех|the|and|for|with|from)$/.test(x)).map(x=>x.replace(/(иями|ями|ами|ого|ему|ому|ыми|ими|ая|яя|ое|ее|ые|ие|ый|ий|ой|ам|ям|ах|ях|ов|ев|ей|ом|ем|а|я|ы|и|у|ю|е)$/,""));
 }
 function assetScore(query,label){
  const q=assetWords(query),a=assetWords(label);if(!q.length||!a.length)return 0;
  let score=0;for(const word of q){if(a.some(x=>x===word))score+=3;else if(a.some(x=>x.startsWith(word)||word.startsWith(x)))score+=1.5;}
  return score;
 }
 function bestLibraryMatch(items,queries,getLabel,minScore=3){
  let best=null,bestScore=0;
  for(const item of items){const label=getLabel(item);const score=queries.length?Math.max(...queries.map(query=>assetScore(query,label))):0;if(score>bestScore){best=item;bestScore=score;}}
  // Не подставляем первый попавшийся элемент, если ключевые слова сцены не совпали.
  return bestScore>=minScore?best:null;
 }
 async function waitForLibraryCards(frame,selector,timeout=5000){
  const started=Date.now();
  while(Date.now()-started<timeout){const cards=[...(frame?.contentDocument?.querySelectorAll(selector)||[])];if(cards.length)return cards;await new Promise(resolve=>setTimeout(resolve,100));}
  return [];
 }
 function selectLibraryVisual(scene,index,lib){
  const name=scene.aiVisualName,template=(lib.templates||[]).find(t=>t.name===name);
  if(!template)return false;
  const html=applyLibrarySlots(template.html,scene.aiVisualSlots||[]);
  scene.libraryImage=null;scene.libraryHtml=html;scene.libraryName=template.name;scene.libraryTemplate=template.name;scene.visualType="infographic";return true;
 }
 function applyLibrarySlots(html,values){return applySlotValues(html,values);}
 function applyLibrarySlotsLegacy(html,values){
  if(!Array.isArray(values)||!values.length)return html;
  const doc=new DOMParser().parseFromString("<body>"+html+"</body>","text/html"),slots=[],seen=new Set(),walker=doc.createTreeWalker(doc.body,NodeFilter.SHOW_ELEMENT|NodeFilter.SHOW_TEXT);let n;
  while((n=walker.nextNode())){if(n.nodeType===1){const d=n.dataset||{};if(d.to!==undefined&&!seen.has("n"+d.to+(d.suf||""))){seen.add("n"+d.to+(d.suf||""));slots.push({k:"n",text:d.to+(d.suf||"")});}else if(d.t&&!seen.has("t"+d.t)){seen.add("t"+d.t);slots.push({k:"t",text:d.t});}continue;}const t=n.nodeValue.trim();if(!t||t.length>70||seen.has("x"+t)||n.parentElement.closest("style,script,[data-to]"))continue;if(!(/[\p{L}]{2,}/u.test(t)||(/\d/.test(t)&&!/^\d{1,2}$/.test(t))))continue;seen.add("x"+t);slots.push({k:"x",text:t});}
  const map=new Map();slots.slice(0,14).forEach((s,i)=>{if(values[i]!=null&&String(values[i]).trim())map.set(s.k+s.text,String(values[i]).trim());});
  doc.querySelectorAll("*").forEach(el=>{const d=el.dataset||{};if(d.to!==undefined&&map.has("n"+d.to+(d.suf||""))){const v=map.get("n"+d.to+(d.suf||"")),m=/^(\D*?)(\d[\d\s.,]*)(.*)$/.exec(v);if(m){d.to=m[2].replace(/\s/g,"").replace(",",".");d.pre=m[1];d.suf=m[3];}}if(d.t&&map.has("t"+d.t))d.t=map.get("t"+d.t).slice(0,Math.max(26,Math.round(d.t.length*1.7)));});
  const tw=doc.createTreeWalker(doc.body,NodeFilter.SHOW_TEXT),nodes=[];while((n=tw.nextNode()))nodes.push(n);nodes.forEach(node=>{const t=node.nodeValue.trim(),v=map.get("x"+t);if(v&&!node.parentElement.closest("style,script"))node.nodeValue=node.nodeValue.replace(t,v.slice(0,Math.max(26,Math.round(t.length*1.7))));});
  return doc.body.innerHTML;
 }
 function libraryAliases(label){
  const value=String(label||"").toLowerCase();
  const rules=[
   [/watch activity ring|кольцо активности/,"активность фитнес тренировка здоровье кольцо прогресс часы шаги"],
   [/magsafe battery|батарея/,"заряд аккумулятор батарея питание энергия процент"],
   [/face id|faceid/,"распознавание лица биометрия безопасность сканирование"],
   [/3d toggle|toggle/,"переключатель включить выключить настройка режим"],
   [/siri|ai orb/,"ии нейросеть искусственный интеллект голосовой помощник siri"],
   [/windows cursor|cursor/,"курсор мышь клик указатель"],
   [/windows folder|folder/,"папка файл документы хранилище"],
   [/windows 11 window|windows window/,"окно компьютер система интерфейс приложение"],
   [/macbook/,"ноутбук макбук компьютер"],
   [/macos dock|dock/,"панель приложений док значки macos"],
   [/traffic lights|traffic/,"светофор статус сигнал состояние"],
   [/airdrop/,"передача файлов обмен отправка airdrop"],
   [/telegram send/,"телеграм telegram отправка сообщение"],
   [/telegram chat/,"телеграм telegram чат переписка мессенджер"],
   [/voice message/,"голосовое аудио запись микрофон сообщение"],
   [/reactions/,"реакция лайк эмоция"],
   [/clock/,"время часы таймер будильник"],
   [/windows monitor|monitor/,"монитор дисплей экран windows"],
   [/iphone/,"айфон iphone смартфон телефон ios"]
  ];
  for(const [pattern,words] of rules)if(pattern.test(value))return words;
  return "";
 }
 function keywordCategory(text,index){
  const t=String(text||"").toLowerCase().replace(/ё/g,"е");
  const uiWords=["приложен","интерфейс","сервис","сайт","платформ","аккаунт","экран","настройк","кнопк","телефон","смартфон","компьютер","windows","ios","android","мессенджер","сообщен","чат","пользоват","вход","регистрац","профил","подписк","оплат","магазин","нейросет","искусственн","ии","программ","браузер","систем","операцион"];
  const infoWords=["процент","статист","данн","цифр","числ","рост","паден","сниз","увелич","доля","выруч","доход","миллион","тысяч","сравнен","разниц","больше","меньше","этап","шаг","процесс","истор","год","век","месяц","день","время","причин","последств","рынок","компан","страна","эконом","показател","рейтинг","топ","перв","втор","трет","стоим","цен","бюджет","инвестиц","прибыл","убыт"];
  const ui=uiWords.reduce((n,w)=>n+(t.includes(w)?1:0),0),info=infoWords.reduce((n,w)=>n+(t.includes(w)?1:0),0);
  if(ui>info)return "ui";if(info>ui)return "infographic";return index%2===0?"infographic":"ui";
 }
 async function mountOriginalLibraryScene(scene,index,lib,uiFrame){
  if(scene.visualType!=="ui"&&scene.visualType!=="infographic")return;
  if(typeof window.html2canvas!=="function")throw Error("Не загрузился модуль отрисовки оригинальных компонентов (html2canvas). Обнови страницу.");
  let doc,stage,frame;
  if(scene.visualType==="ui"){
   frame=uiFrame;doc=frame?.contentDocument;
   const source=[...(doc?.querySelectorAll(".stage")||[])].find(x=>(x.querySelector(".label")?.textContent||"").trim()===scene.libraryName);
   if(!source)throw Error("Не найден оригинальный UI-компонент: "+(scene.libraryName||"без названия"));
   // Берём живую карточку прямо из библиотеки, не клонируем её.
   stage=source;
   const label=stage.querySelector(".label");if(label)label.style.display="none";
   scene._renderFrame=frame;scene._renderStage=stage;scene._renderDoc=doc;scene._renderCanvas=null;scene._renderedAt=0;scene._rendering=false;scene._active=false;
   return;
  }else{
   frame=libraryFrame;doc=frame?.contentDocument;
   const templateIndex=(lib.templates||[]).findIndex(x=>x.name===scene.libraryName);
   if(templateIndex<0)throw Error("Не найдена оригинальная инфографика: "+(scene.libraryName||"без названия"));
   stage=doc.createElement("div");stage.className="stage";
   stage.style.cssText="width:640px;height:400px;min-width:640px;aspect-ratio:auto;margin:0;flex:none;overflow:hidden;border:0!important;border-radius:0!important;background:transparent!important;box-shadow:none!important;padding:0!important";
   if(!lib.mount(stage,templateIndex,scene.libraryHtml||undefined))throw Error("Не удалось запустить оригинальную инфографику.");
   scene._libraryTemplateIndex=templateIndex;
  }
  stage.dataset.clipsviScene=String(index);
  doc.body.appendChild(stage);
  if(doc.fonts?.ready)await doc.fonts.ready;
  scene._renderFrame=frame;scene._renderStage=stage;scene._renderDoc=doc;scene._renderCanvas=null;scene._renderedAt=0;scene._rendering=false;scene._active=false;
  stage.querySelectorAll("*").forEach(el=>{el.style.animationPlayState="paused";});
  stage.style.animationPlayState="paused";
 }
 function setOriginalStagePlayback(scene,active){
  const stage=scene?._renderStage;if(!stage||scene._active===active)return;scene._active=active;
  if(scene.visualType==="infographic"){
   [stage,...stage.querySelectorAll("*")].forEach(el=>{el.style.animationPlayState=active?"running":"paused";});
   if(active){const lib=window.__clipsviVisualLibrary;lib?.replay?.(stage,scene._libraryTemplateIndex);}
  }
 }
 async function rasterizeOriginalUi(stage){
  const doc=stage?.ownerDocument;if(!stage||!doc)throw Error("Не найден исходный UI-элемент.");
  const rect=stage.getBoundingClientRect(),width=Math.max(1,Math.ceil(rect.width)),height=Math.max(1,Math.ceil(rect.height));
  const grid=stage.parentElement,gridStyle=grid?doc.defaultView.getComputedStyle(grid):null;
  const wrapper=doc.createElement("div");wrapper.className=grid?.className||"grid";
  wrapper.style.cssText="width:"+width+"px;height:"+height+"px;min-width:0;display:grid;grid-template-columns:"+width+"px;grid-template-rows:"+height+"px;gap:0;align-items:center;justify-content:center;overflow:visible;perspective:"+(gridStyle?.perspective||"none")+";";
  const clone=stage.cloneNode(true);wrapper.appendChild(clone);
  const sourceNodes=[stage,...stage.querySelectorAll("*")],targetNodes=[clone,...clone.querySelectorAll("*")];let rules="";
  sourceNodes.forEach((source,index)=>{
   const target=targetNodes[index];if(!target)return;target.setAttribute("data-cv-snap",String(index));
   const read=pseudo=>{
    const cs=doc.defaultView.getComputedStyle(source,pseudo||null);let declarations="";
    for(let i=0;i<cs.length;i++){const prop=cs[i],value=cs.getPropertyValue(prop);if(value)declarations+=prop+":"+value+"!important;";}
    return declarations;
   };
   rules+='[data-cv-snap="'+index+'"]{'+read(null)+'animation:none!important;transition:none!important}';
   for(const pseudo of ["::before","::after"]){
    const cs=doc.defaultView.getComputedStyle(source,pseudo),content=cs.getPropertyValue("content");
    if(content&&content!=="none"&&content!=="normal")rules+='[data-cv-snap="'+index+'"]'+pseudo+'{'+read(pseudo)+'animation:none!important;transition:none!important}';
   }
  });
  const css=[...doc.querySelectorAll("style")].map(node=>node.textContent).join("\\n").replace(/:root/g,".clipsvi-ui-snapshot");
  const html='<div xmlns="http://www.w3.org/1999/xhtml" class="clipsvi-ui-snapshot" style="width:'+width+'px;height:'+height+'px;overflow:hidden"><style>'+css+rules+'</style>'+new XMLSerializer().serializeToString(wrapper)+'</div>';
  const svg='<svg xmlns="http://www.w3.org/2000/svg" xmlns:xhtml="http://www.w3.org/1999/xhtml" width="'+width+'" height="'+height+'" viewBox="0 0 '+width+' '+height+'"><foreignObject x="0" y="0" width="'+width+'" height="'+height+'">'+html+'</foreignObject></svg>';
  const image=new Image();image.src="data:image/svg+xml;charset=utf-8,"+encodeURIComponent(svg);await image.decode();return image;
 }
 async function refreshOriginalLibraryFrame(scene,redraw=true){
  if(!scene?._renderStage||scene._rendering||!window.html2canvas)return;
  scene._rendering=true;
  try{
   const shot=scene.visualType==="ui"?await rasterizeOriginalUi(scene._renderStage):await window.html2canvas(scene._renderStage,{backgroundColor:null,scale:2,logging:false,useCORS:true,allowTaint:false,removeContainer:true});
   scene._renderCanvas=shot;scene._renderedAt=Date.now();
  }catch(error){scene._renderError=error;console.warn("ClipsVi: не удалось снять кадр оригинального элемента библиотеки",scene.libraryName,error);}
  finally{scene._rendering=false;}
  if(redraw&&scene._renderCanvas&&root.isConnected)drawAt(position);
 }
 function selectKeywordLibraryAsset(scene,index,uiStages,templates,lib,uiDoc,forceAlternate=false){
  const text=scene.text||result?.segments?.[index]?.text||"";
  let kind=forceAlternate?(index%2===0?"ui":"infographic"):keywordCategory(text,index);
  const preferredKind=kind;
  const uiLabel=x=>(x.querySelector(".label")?.textContent||"").trim();
  const uiSearchLabel=x=>uiLabel(x)+" "+libraryAliases(uiLabel(x));
  const uiDescription=x=>(x.innerText||"").replace(uiLabel(x)," ").trim();
  const templateDescription=t=>t.name+" "+libraryAliases(t.name)+" "+String(t.html||"").replace(/<[^>]*>/g," ").replace(/\s+/g," ").slice(0,1000);
  const setUi=match=>{scene.libraryHtml=match.outerHTML;scene.libraryName=uiLabel(match);scene.visualType="ui";scene.libraryImage=null;scene.iconId=null;scene.logoSrc=null;return "ui";};
  const setInfo=match=>{scene.libraryName=match.name;scene.libraryTemplate=match.name;scene.visualType="infographic";scene.libraryImage=null;scene.libraryHtml=match.html;scene.iconId=null;scene.logoSrc=null;return "infographic";};
  if(kind==="ui"){
   const match=bestLibraryMatch(uiStages,[text],x=>uiSearchLabel(x)+" "+uiDescription(x),1.5);
   if(match)return setUi(match);kind="infographic";
  }
  if(kind==="infographic"){
   const match=bestLibraryMatch(templates,[text],templateDescription,1.5);
   if(match)return setInfo(match);kind="ui";
  }
  if(kind==="ui"){
   const match=bestLibraryMatch(uiStages,[text],x=>uiSearchLabel(x)+" "+uiDescription(x),1.5);
   if(match)return setUi(match);
  }
  if(preferredKind==="ui"&&uiStages.length)return setUi(uiStages[index%uiStages.length]);
  if(preferredKind==="infographic"&&templates.length)return setInfo(templates[index%templates.length]);
  if(uiStages.length)return setUi(uiStages[index%uiStages.length]);
  if(templates.length)return setInfo(templates[index%templates.length]);
  return false;
 }
 async function selectAiLibraryAsset(scene,index,lib){
  const type=scene.aiVisualType,name=scene.aiVisualName;
  try{
   if(type==="infographic")return selectLibraryVisual(scene,index,lib);
   if(type==="ui"){
    const frame=await loadUiLibrary(),doc=frame?.contentDocument,stages=[...(doc?.querySelectorAll(".stage")||[])];
    const stage=stages.find(x=>(x.querySelector(".label")?.textContent||"").trim()===name);
    if(!stage)return false;
    const styles=[...(doc.querySelectorAll("style")||[])].map(n=>n.textContent).join("\n");
    const cleanStage=stage.cloneNode(true);cleanStage.querySelector(".label")?.remove();scene.libraryHtml=cleanStage.outerHTML;scene.libraryImage=null;scene.libraryName=name;scene.visualType="ui";return true;
   }
   if(type==="logo"){
    const frame=await loadLogoLibrary(),cards=await waitForLibraryCards(frame,".brand-logo-card"),chosen=scene.aiBrands?.[0]?.name||name;
    const card=cards.find(x=>(x.querySelector(".brand-logo-name")?.textContent||"").trim().toLowerCase()===String(chosen).toLowerCase());
    const img=card?.querySelector("img");if(!img?.src)return false;
    scene.logoSrc=img.src;scene.logoName=chosen;scene.visualType="logo";return true;
   }
   if(type==="icon"){
    if(!iconCatalog.length){const response=await fetch("https://generativeicons.com/catalog.json");if(!response.ok)throw Error("Каталог иконок недоступен");const data=await response.json();iconCatalog=data.icons||[];}
    const icon=iconCatalog.find(x=>x.id===scene.aiIconName||x.name===scene.aiIconName||x.label===scene.aiIconName||x.aliases?.includes(scene.aiIconName));
    if(!icon)return false;
    scene.iconId=icon.id;scene.iconSrc="https://generativeicons.com/assets/"+icon.id+".lottie";scene.iconName=icon.label||icon.name||icon.id;
    await customElements.whenDefined("dotlottie-wc");
    const player=document.createElement("dotlottie-wc");player.setAttribute("src",scene.iconSrc);player.setAttribute("autoplay","");player.setAttribute("loop","");player.style.cssText="position:fixed;left:-10000px;top:0;width:180px;height:180px;opacity:.01;pointer-events:none";document.body.appendChild(player);scene._iconPlayer=player;scene.visualType="icon";
    await new Promise(resolve=>{if(player.dotLottie?.canvas||player.shadowRoot?.querySelector("canvas"))resolve();else{player.addEventListener("load",resolve,{once:true});setTimeout(resolve,3000);}});return true;
   }
  }catch(error){console.warn("Library asset selection failed:",type,name,error);}
  return false;
 }
 const subtitleCssReady=fetch(new URL("../../styles/library.css",import.meta.url)).then(r=>{if(!r.ok)throw Error("Не удалось загрузить стили библиотеки субтитров");return r.text();});
 const selectedBg=()=>localStorage.getItem("clipsvi-selected-background");
 const selectedSub=()=>Math.max(1,Math.min(8,Number(localStorage.getItem("clipsvi-selected-subtitle")||choose(8)+1)));
 function resize(){const fmt=$("[data-format]").value.split(":").map(Number);canvas.width=fmt[0]>fmt[1]?1280:fmt[0]===fmt[1]?900:720;canvas.height=fmt[0]>fmt[1]?720:fmt[0]===fmt[1]?900:1280;bgCanvas.width=Math.max(1,Math.ceil(canvas.width*.5));bgCanvas.height=Math.max(1,Math.ceil(canvas.height*.5));bgStates.clear();lastBackgroundScene=null;lastBackgroundTime=-1;}
 function buildScenes(){const api=window.ClipViMotionBackgrounds;const count=api?.count||25;const saved=selectedBg();const chosen=saved===null?null:Number(saved);const pool=Array.from({length:count},(_,i)=>i+14);for(let i=pool.length-1;i>0;i--){const j=choose(i+1);[pool[i],pool[j]]=[pool[j],pool[i]];}return result.segments.map((seg,i)=>{const text=seg.text.toLowerCase();let visual="none",glyph="",title="",value="",detail="";if(/(процент|%|рост|сниз|увелич|доля|выруч|доход|миллион|тысяч|числ|статист|в\s*\d)/i.test(text)){visual="infographic";glyph="↗";title="ЦИФРЫ И ФАКТЫ";const m=text.match(/\d+[.,]?\d*\s*%?/);value=m?m[0]:"+24%";detail="показатель из сценария";}else if(/(приложен|сервис|сайт|интерфейс|нажми|кнопк|экран|настройк|смартфон|телефон|платформ|аккаунт)/i.test(text)){visual="ui";glyph="▣";title="ЦИФРОВОЙ ИНТЕРФЕЙС";}else if(/(время|год|месяц|день|час|секунд)/i.test(text)){glyph="◷";}else if(/(деньги|рубл|цена|стоим|оплат|бюджет)/i.test(text)){glyph="₽";}else if(/(идея|создал|изобрел|инновац|нейросет|искусственн)/i.test(text)){glyph="✦";}else if(/(безопас|защит|парол|данн)/i.test(text)){glyph="⌑";}else if(/(видео|ролик|съемк|монтаж)/i.test(text)){glyph="▶";}return({text:seg.text,visual,glyph,title,value,detail,bg:i===0&&chosen!==null&&chosen>=0&&chosen<14+count?chosen:pool[(i+(chosen!==null&&chosen>=14?1:0))%pool.length],sub:selectedSub()});});}
 function background(scene,t,update=true,dt=.033){
  const api=window.ClipViMotionBackgrounds,w=canvas.width,h=canvas.height,bw=bgCanvas.width,bh=bgCanvas.height,g=bgCtx;
  if(update){
   g.fillStyle="#edf3fc";g.fillRect(0,0,bw,bh);
   if(api&&scene.bg>=14){
    const idx=scene.bg-14,key=idx+":"+bw+":"+bh;let state=bgStates.get(key);
    try{if(!state){state=api.init(idx,bw,bh);bgStates.set(key,state);}g.save();g.translate(bw/2,bh/2);g.scale(1.55,1.55);g.translate(-bw/2,-bh/2);api.draw(idx,g,bw,bh,t,dt,state);g.restore();}
    catch(err){g.restore?.();bgStates.delete(key);g.save();g.fillStyle="#edf3fc";g.fillRect(0,0,bw,bh);g.restore();const fallback=(t*.45+idx*.7);g.save();g.strokeStyle="rgba(37,99,235,.24)";g.lineWidth=1;for(let n=0;n<18;n++){const a=n*.7+fallback,r=(n%9)/9*Math.max(bw,bh)*.55;g.beginPath();g.arc(bw/2+Math.cos(a)*r,bh/2+Math.sin(a)*r,1.5+n%2,0,Math.PI*2);g.stroke();}g.restore();}
   }else{g.save();g.strokeStyle="rgba(37,99,235,.3)";g.lineWidth=1;for(let n=0;n<30;n++){const a=n*2.399+t*.2,r=(n%9)/9*Math.max(bw,bh)*.65;g.beginPath();g.arc(bw/2+Math.cos(a)*r,bh/2+Math.sin(a)*r,1.5+n%2,0,Math.PI*2);g.stroke();}g.restore();}
  }
  ctx.drawImage(bgCanvas,0,0,w,h);
 }
 const subtitleStop=new Set("это этот эта эти того что чтобы если когда также очень один одна одно они она оно его её их для при как или но уже еще ещё где всех всего быть был была были есть нет можно нужно такой такая такие потому после перед между через будет будут".split(" "));
 const easeOut=t=>1-Math.pow(1-Math.max(0,Math.min(1,t)),3);
 function v04WordWeight(word){const clean=String(word).replace(/[^\p{L}\p{N}%-]/gu,"");return clean.length+2+(/[,;:—-]$/.test(word)?6:0)+(/[.!?…]$/.test(word)?12:0);}
 async function alignWithAudioPauses(audioBlob){
  const AudioCtx=window.AudioContext||window.webkitAudioContext;if(!AudioCtx)throw Error("Браузер не поддерживает анализ аудио");
  const audioContext=new AudioCtx();let buffer;
  try{buffer=await audioContext.decodeAudioData(await audioBlob.arrayBuffer());}finally{await audioContext.close().catch(()=>{});}
  const channel=buffer.getChannelData(0),hop=Math.max(1,Math.round(buffer.sampleRate*.01)),count=Math.floor(channel.length/hop),energy=new Float32Array(count);let peak=0;
  for(let i=0;i<count;i++){let sum=0,n=0;for(let j=0;j<hop;j+=2){const sample=channel[i*hop+j]||0;sum+=sample*sample;n++;}energy[i]=Math.sqrt(sum/Math.max(1,n));if(energy[i]>peak)peak=energy[i];}
  const threshold=Math.max(.004,peak*.05);let first=0,last=count-1;while(first<count&&energy[first]<threshold)first++;while(last>first&&energy[last]<threshold)last--;
  const gaps=[];let silence=0;for(let i=first;i<=last;i++){if(energy[i]<threshold)silence++;else{if(silence>=12)gaps.push((i-silence/2)*.01);silence=0;}}
  const totalDuration=buffer.duration,spokenScenes=scenes.map(scene=>(scene.subtitle.words||[]).map(word=>({word,weight:v04WordWeight(word)})));
  const sceneWeights=spokenScenes.map(items=>items.reduce((sum,item)=>sum+item.weight,0)),totalWeight=sceneWeights.reduce((a,b)=>a+b,0);
  if(!totalWeight||!totalDuration)throw Error("Не удалось определить длительность озвучки");
  const start=first*.01,end=(last+1)*.01;let accumulated=0;
  const ranges=sceneWeights.map(weight=>{const a=start+(end-start)*accumulated/totalWeight;accumulated+=weight;const b=start+(end-start)*accumulated/totalWeight;return{start:a,end:b};});
  for(let i=0;i<ranges.length-1;i++){const boundary=ranges[i].end;let nearest=null;for(const gap of gaps){if(Math.abs(gap-boundary)<.8&&gap>ranges[i].start+.4&&(nearest===null||Math.abs(gap-boundary)<Math.abs(nearest-boundary)))nearest=gap;}if(nearest!==null){ranges[i].end=nearest;ranges[i+1].start=nearest;}}
  ranges[0].start=0;ranges[ranges.length-1].end=totalDuration;
  const scale=duration/totalDuration;
  scenes.forEach((scene,i)=>{const items=spokenScenes[i],range=ranges[i],length=range.end-range.start,weight=items.reduce((sum,item)=>sum+item.weight,0);let cursor=range.start;scene.subtitle.sceneStart=range.start*scale;scene.subtitle.sceneEnd=range.end*scale;scene.subtitle.timings=items.map(item=>{const a=cursor;cursor+=length*item.weight/weight;return{start:a*scale-scene.subtitle.sceneStart,end:cursor*scale-scene.subtitle.sceneStart};});});
  return{audioDuration:totalDuration,gaps:gaps.length};
 }
 function makeSceneSubtitle(scene,index){
  const raw=String(scene.text),matches=[...raw.matchAll(/\[([^\]]+)\]/g)];
  const spoken=cleanNarration(raw).replace(/\[([^\]]+)\]/g,"$1").replace(/\([^)]*\)/g,"").replace(/^\s*(?:озвучка|диктор|ведущий)\s*:\s*/i,"").trim();
  const words=spoken.toLocaleUpperCase("ru-RU").replace(/[^\p{L}\p{N}\s]/gu,"").trim().split(/\s+/u).filter(Boolean),keywords=[];let cursor=0;
  for(const match of matches){const marked=match[1].trim().toLocaleUpperCase("ru-RU").replace(/[^\p{L}\p{N}\s—-]/gu,"").trim().split(/\s+/u).filter(Boolean);for(const target of marked){const found=words.findIndex((word,i)=>i>=cursor&&word===target);if(found>=0){keywords.push(found);cursor=found+1;}}}
  scene.subtitle={words,keywords,preset:scene.subtitle?.preset||Number(localStorage.getItem("clipsvi-selected-subtitle")||index%8+1),accent:scene.subtitle?.accent||index%11+1};
 }
 // Animation timing and transforms mirror the eight subtitle presets in library.css.
 const subtitleGlyphCache=new Map();
 function drawLibrarySubtitleWord(word,preset,progress,x,y,fontSize){
  const theme=themeSettings(),fontFamily=`"${String(theme.font||"Montserrat").replace(/["\\]/g,"")}",Arial,sans-serif`;
  const p=easeOut(progress);let alpha=1,sx=1,sy=1,dy=0,rx=0,ry=0;
  if(preset===1){alpha=p;dy=(1-p)*20*(fontSize/58);}
  else if(preset===2){alpha=p;sx=sy=.5+.5*p;}
  else if(preset===3){alpha=p;sx=sy=1.1-.1*p;}
  else if(preset===4){alpha=p;rx=(1-p)*Math.PI/2;}
  else if(preset===5){alpha=p;dy=-(1-p)*30*(fontSize/58);}
  else if(preset===6){alpha=p;ry=(1-p)*Math.PI/2;}
  else if(preset===7){alpha=p;sx=sy=1.5-.5*p;}
  else if(preset===8){alpha=p;dy=-(1-p)*50*(fontSize/58);sy=1.5-.5*p;}
  const key=word+"|"+fontSize+"|"+fontFamily,cache=subtitleGlyphCache;let glyph=cache.get(key);
  if(!glyph){
   const ratio=Math.max(1,Math.min(2,window.devicePixelRatio||1)),measure=document.createElement("canvas"),g=measure.getContext("2d");
   g.font="800 "+fontSize+"px "+fontFamily;
   const width=Math.ceil(g.measureText(word).width+fontSize*.5),height=Math.ceil(fontSize*1.8);
   measure.width=Math.max(1,Math.ceil(width*ratio));measure.height=Math.max(1,Math.ceil(height*ratio));
   const m=measure.getContext("2d");m.scale(ratio,ratio);m.font="800 "+fontSize+"px "+fontFamily;m.textAlign="center";m.textBaseline="middle";m.fillStyle="#000";m.fillText(word,width/2,height/2);
   glyph={canvas:measure,width,height};cache.set(key,glyph);
   if(cache.size>240)cache.delete(cache.keys().next().value);
  }
  ctx.save();ctx.globalAlpha=alpha;ctx.translate(x,y+dy);
  if(rx)ctx.transform(1,0,0,Math.cos(rx),0,0);
  if(ry)ctx.transform(Math.cos(ry),0,0,1,0,0);
  ctx.scale(sx,sy);ctx.drawImage(glyph.canvas,-glyph.width/2,-glyph.height/2,glyph.width,glyph.height);ctx.restore();
 }
 function drawSubtitle(scene,localSeconds){
  const data=scene.subtitle;if(!data?.words?.length)return;
  const theme=themeSettings(),fontFamily=`"${String(theme.font||"Montserrat").replace(/["\\]/g,"")}",Arial,sans-serif`;
  const w=canvas.width,h=canvas.height,found=data.timings?.length?data.timings.findIndex(t=>localSeconds<t.end):-1,wordIndex=data.timings?.length?Math.min(data.words.length-1,found<0?data.words.length-1:found):Math.min(data.words.length-1,Math.floor(Math.max(0,localSeconds)/(duration/scenes.length/data.words.length)));
  const safeIndex=Math.min(data.words.length-1,wordIndex),isAccent=data.keywords?.includes(safeIndex),word=isAccent&&accentStyle(theme).lower?data.words[safeIndex].toLocaleLowerCase("ru-RU"):data.words[safeIndex];
  const timing=data.timings?.[safeIndex],wordStart=timing?.start??safeIndex*(duration/scenes.length/data.words.length);
  if(!isAccent){
   const fontSize=Math.max(30,Math.min(66*(w/720),w*.092,h*.052)),durations=[.5,.6,.6,.5,.5,.5,.5,.4],animationDuration=durations[data.preset-1]||.5;
   const elapsed=Math.max(0,localSeconds-wordStart);
   drawLibrarySubtitleWord(word,data.preset,Math.min(1,elapsed/animationDuration),w/2,h*.79,fontSize);return;
  }
  const fontSize=Math.max(30,Math.min(66*(w/720),w*.092,h*.052)),pad=fontSize*.18;
  ctx.save();ctx.textAlign="center";ctx.textBaseline="middle";const AS=accentStyle(theme);ctx.font=AS.weight+" "+Math.round(fontSize*AS.scale)+"px \""+AS.family+"\",Arial,sans-serif";
  const textWidth=ctx.measureText(word).width,x=w/2,y=h*.79,accent=data.accent;
  const navy=theme.accent,deep=theme.secondary,mid=theme.highlight;
  ctx.translate(x,y);ctx.shadowColor="rgba(10,29,59,.18)";ctx.shadowBlur=fontSize*.09;ctx.shadowOffsetY=fontSize*.035;ctx.fillStyle=navy;
  if(accent===1){ctx.fillText(word,0,0);ctx.shadowBlur=0;ctx.strokeStyle=navy;ctx.lineWidth=Math.max(2,fontSize*.055);ctx.beginPath();ctx.moveTo(-textWidth/2,fontSize*.58);ctx.lineTo(textWidth/2,fontSize*.58);ctx.stroke();}
  else if(accent===2){const grad=ctx.createLinearGradient(-textWidth/2,0,textWidth/2,0);grad.addColorStop(0,deep);grad.addColorStop(.5,theme.highlight);grad.addColorStop(1,deep);ctx.fillStyle=grad;ctx.fillText(word,0,0);}
  else if(accent===3){ctx.shadowColor="rgba(16,43,85,.42)";ctx.shadowBlur=fontSize*.25;ctx.fillText(word,0,0);}
  else if(accent===4){ctx.shadowBlur=0;ctx.fillStyle=hexToRgba(theme.secondary,.16);ctx.fillRect(-textWidth/2-pad,-fontSize*.52,textWidth+pad*2,fontSize*1.04);ctx.fillStyle=navy;ctx.fillText(word,0,0);}
  else if(accent===5){ctx.translate(0,-fontSize*.05);ctx.scale(1.035,1.035);ctx.fillText(word,0,0);}
  else if(accent===6){ctx.fillText(word,0,0);ctx.shadowBlur=0;ctx.strokeStyle=mid;ctx.lineWidth=Math.max(2,fontSize*.045);const half=textWidth/2+pad,top=-fontSize*.53,bottom=fontSize*.53,arm=fontSize*.18;ctx.beginPath();ctx.moveTo(-half+arm,top);ctx.lineTo(-half,top);ctx.lineTo(-half,bottom);ctx.lineTo(-half+arm,bottom);ctx.moveTo(half-arm,top);ctx.lineTo(half,top);ctx.lineTo(half,bottom);ctx.lineTo(half-arm,bottom);ctx.stroke();}
  else if(accent===7){ctx.fillText(word,0,0);ctx.shadowBlur=0;ctx.strokeStyle=theme.highlight;ctx.lineWidth=Math.max(3,fontSize*.075);const half=textWidth/2+pad*1.1;ctx.beginPath();ctx.roundRect(-half,-fontSize*.58,textWidth+pad*2.2,fontSize*1.16,fontSize*1.16);ctx.stroke();}
  else if(accent===8){ctx.shadowBlur=0;ctx.fillStyle=theme.highlight;ctx.beginPath();ctx.roundRect(-textWidth/2-pad,-fontSize*.48,textWidth+pad*2,fontSize*.96,fontSize*.48);ctx.fill();ctx.fillStyle="#0a0d13";ctx.fillText(word,0,0);}
  else{ctx.fillText(word,0,0);ctx.shadowBlur=0;const rays=12,inner=textWidth/2+pad*2,outer=inner+fontSize*.45;ctx.strokeStyle=theme.highlight;ctx.lineWidth=Math.max(2,fontSize*.035);ctx.lineCap="round";for(let i=0;i<rays;i++){const a=Math.PI*2*i/rays+(accent===11?localSeconds*.22:0);ctx.beginPath();ctx.moveTo(Math.cos(a)*inner,Math.sin(a)*inner);ctx.lineTo(Math.cos(a)*outer,Math.sin(a)*outer);ctx.stroke();}}
  ctx.restore();
 }
 function hexToRgba(hex,alpha){const n=parseInt(String(hex||"#438cff").slice(1),16);return `rgba(${n>>16},${(n>>8)&255},${n&255},${alpha})`;}
 const cleanImageCache=new WeakMap();
 function drawCleanImage(source,...args){
  if(!source)return false;
  let clean=cleanImageCache.get(source);
  if(clean===undefined){
   try{
    const w=Math.max(1,Math.min(64,source.videoWidth||source.naturalWidth||source.width||64));
    const h=Math.max(1,Math.min(64,source.videoHeight||source.naturalHeight||source.height||64));
    const probe=document.createElement("canvas");probe.width=w;probe.height=h;
    const pctx=probe.getContext("2d",{willReadFrequently:true});pctx.drawImage(source,0,0,w,h);pctx.getImageData(0,0,1,1);
    clean=true;
   }catch(error){clean=false;}
   cleanImageCache.set(source,clean);
  }
  if(!clean)return false;
  ctx.drawImage(source,...args);return true;
 }
 function drawVisualElement(scene,localSeconds=0){
  const kind=scene.visualType;
  if(kind==="ui"||kind==="infographic"){
   const shot=scene._renderCanvas;
   if(shot){
    const maxW=canvas.width*.94,maxH=canvas.height*.56,ratio=Math.min(maxW/shot.width,maxH/shot.height);
    const w=shot.width*ratio,h=shot.height*ratio;
    const sceneDuration=scene.subtitle?.sceneStart!=null?Math.max(.1,(scene.subtitle.sceneEnd||duration)-(scene.subtitle.sceneStart||0)):duration/Math.max(1,scenes.length);
    const alpha=Math.min(1,Math.max(0,localSeconds/.32),Math.max(0,(sceneDuration-localSeconds)/.32));
    ctx.save();ctx.globalAlpha=alpha;ctx.translate(canvas.width/2,canvas.height*.045+h/2);const scale=.985+.015*alpha;ctx.scale(scale,scale);ctx.drawImage(shot,-w/2,-h/2,w,h);ctx.restore();
   }
  }
  if(scene.logoSrc){if(!scene._logoImage){const logo=new Image();logo.crossOrigin="anonymous";scene._logoImage=logo;logo.onload=()=>{cleanImageCache.delete(logo);drawAt(position);};logo.src=scene.logoSrc;}if(scene._logoImage.complete&&scene._logoImage.naturalWidth){const size=canvas.width*.16;drawCleanImage(scene._logoImage,(canvas.width-size)/2,canvas.height*.13,size,size);}}
  if(scene.iconId){const player=scene._iconPlayer,iconCanvas=player?.shadowRoot?.querySelector("canvas")||player?.dotLottie?.canvas;const size=canvas.width*.24;if(iconCanvas)drawCleanImage(iconCanvas,(canvas.width-size)/2,canvas.height*.13,size,size);}
 }
 let lastBackgroundScene=null,lastBackgroundTime=-1;
 function drawAt(seconds){if(!result||!scenes.length)return;let idx,local;if(scenes[0].subtitle?.sceneStart!=null){idx=scenes.findIndex(scene=>seconds<(scene.subtitle.sceneEnd??duration));if(idx<0)idx=scenes.length-1;local=seconds-(scenes[idx].subtitle.sceneStart||0);}else{const per=duration/scenes.length;idx=Math.min(scenes.length-1,Math.floor(seconds/per));local=seconds-idx*per;}const scene=scenes[idx];if(liveStageView?._clipviPaint){const stageSeconds=previewAudio&&Number.isFinite(previewAudio.duration)&&previewAudio.duration>0?seconds/duration*previewAudio.duration:seconds;liveStageView._clipviPaint(stageSeconds,playing);position=seconds;syncPlayerPosition(seconds);return;}scenes.forEach((item,n)=>setOriginalStagePlayback(item,n===idx));const bgDelta=lastBackgroundTime<0?.033:Math.min(.1,Math.max(.033,Math.abs(seconds-lastBackgroundTime)));const updateBg=scene!==lastBackgroundScene||lastBackgroundTime<0||Math.abs(seconds-lastBackgroundTime)>=1/15;background(scene,seconds,updateBg,bgDelta);if(updateBg){lastBackgroundScene=scene;lastBackgroundTime=seconds;}if(idx>0){const fade=Math.min(1,local/.45);if(fade<1){ctx.fillStyle="rgba(237,243,252,"+(1-fade)+")";ctx.fillRect(0,0,canvas.width,canvas.height);}}drawVisualElement(scene,local);drawSubtitle(scene,local);position=seconds;syncPlayerPosition(seconds);}
 async function mountLivePreview(){
  if(!result||!scenes.length||!window.ClipViStage?.mount)return;
  await ensureFonts(themeFontNames(themeSettings())).catch(()=>{});
  const host=$("[data-live-stage]");if(!host)return;
  if(!previewAudio)previewAudio=new Audio();
  if(audioUrl&&previewAudio.src!==audioUrl){previewAudio.src=audioUrl;previewAudio.load();}
  if(liveStageView){liveStageView.remove();liveStageView=null;liveStageMount=null;}
  host.innerHTML="";
  const segments=result.segments.map((segment,index)=>{
   const scene=scenes[index]||{},words=scene.subtitle?.words||[];
   const accents=(scene.subtitle?.keywords||[]).map(i=>words[i]).filter(Boolean);
   let el;
   if(scene.visualType==="ui")el={kind:"ui",name:scene.libraryName,slots:[],html:scene.libraryHtml||undefined};else if(scene.visualType==="infographic")el={kind:"infographic",name:scene.libraryName,slots:[],html:scene.libraryHtml||undefined};
   else if(scene.visualType==="icon")el={kind:"icon",player:scene._iconPlayer};
   else el={kind:"none"};
   return{...segment,text:String(segment.text||"").replace(/\[([^\]]+)\]/g,"$1"),el,backgroundIndex:Number.isInteger(Number(scene.bg))?Number(scene.bg):14,subtitlePreset:scene.subtitle?.preset,subtitleAccent:scene.subtitle?.accent,accents,
    ...(scene.logoSrc&&scene.logoName?{brands:[{name:scene.logoName,src:scene.logoSrc}]}:{})};
  });
  const fmt=$("[data-format]").value;
  const project={title:result.title||"ClipsVi",seconds:duration,format:fmt==="16:9"?"horizontal":fmt==="1:1"?"square":"vertical",hasVoice:!!voiceBlob,audioBlob:voiceBlob||undefined,videoTheme:themeSettings(),libraryPlan:{background:"Плавный градиент"},script:{segments}};
  liveStageView=document.createElement("div");liveStageView.className="create-live-stage-view";host.appendChild(liveStageView);
  const proxyPlay=document.createElement("button"),proxyExport=document.createElement("button");
  liveStageMount=window.ClipViStage.mount(liveStageView,project,previewAudio,proxyPlay,proxyExport,$("[data-msg]"));
  await liveStageMount;
  liveStageView._clipviPaint?.(previewAudio.duration>0?position/duration*previewAudio.duration:position,playing);
 }
 const time=s=>String(Math.floor(s/60)).padStart(2,"0")+":"+String(Math.floor(s%60)).padStart(2,"0");
 function syncPlayerPosition(seconds){
  const seek=$("[data-seek]");
  if(!seek)return;
  const target=Math.max(0,Math.min(1,seconds/Math.max(.001,duration)));
  if(!scrubbing){
   displayPosition=playing?displayPosition+(seconds-displayPosition)*.22:seconds;
   const shown=Math.max(0,Math.min(1,displayPosition/Math.max(.001,duration)));
   seek.value=String(Math.round(shown*1000));
   seek.style.setProperty("--seek-progress",(shown*100)+"%");
  }else{
   seek.style.setProperty("--seek-progress",(target*100)+"%");
  }
  $("[data-time]").textContent=time(seconds)+" / "+time(duration);
 }
 function stop(){playing=false;cancelAnimationFrame(playTimer);if(previewAudio)previewAudio.pause();$("[data-play]").classList.remove("is-playing");}
 function tick(now){if(!playing)return;if(previewAudio&&Number.isFinite(previewAudio.duration)&&previewAudio.duration>0){position=Math.min(duration,previewAudio.currentTime/previewAudio.duration*duration);}else{if(!lastFrame)lastFrame=now;const delta=Math.min(.05,(now-lastFrame)/1000);lastFrame=now;position=Math.min(duration,position+delta);}syncPlayerPosition(position);if(!tick.lastDraw||now-tick.lastDraw>=16){tick.lastDraw=now;drawAt(position);}if(position>=duration-.02){drawAt(duration);stop();return;}playTimer=requestAnimationFrame(tick);}
 function play(){if(!result)return;if(position>=duration)position=0;displayPosition=position;playing=true;lastFrame=0;if(voiceBlob&&audioUrl){if(!previewAudio){previewAudio=new Audio(audioUrl);previewAudio.addEventListener("ended",()=>{position=duration;drawAt(duration);stop();});}previewAudio.currentTime=previewAudio.duration>0?position/duration*previewAudio.duration:0;previewAudio.playbackRate=1;previewAudio.play().catch(e=>say("Не удалось запустить предпрослушивание озвучки: "+e.message,true));}$("[data-play]").classList.add("is-playing");playTimer=requestAnimationFrame(tick);}
 $("[data-play]").addEventListener("click",()=>playing?stop():play());
 const seekControl=$("[data-seek]");
 seekControl.addEventListener("pointerdown",()=>{scrubbing=true;});
 const endScrub=()=>{scrubbing=false;syncPlayerPosition(position);};
 window.addEventListener("pointerup",endScrub);
 seekControl.addEventListener("input",e=>{position=Number(e.target.value)/1000*duration;displayPosition=position;e.target.style.setProperty("--seek-progress",e.target.value/10+"%");if(previewAudio&&Number.isFinite(previewAudio.duration)&&previewAudio.duration>0)previewAudio.currentTime=position/duration*previewAudio.duration;drawAt(position);syncPlayerPosition(position);});
 seekControl.addEventListener("change",endScrub);
 root.querySelectorAll("[data-prompt],[data-seconds],[data-format],[data-tone]").forEach(el=>{el.addEventListener("input",persistDraft);el.addEventListener("change",persistDraft);});
 function syncFormatLayout(){
  const format=$("[data-format]").value;
  root.classList.toggle("layout-portrait",format==="9:16");
  root.classList.toggle("layout-landscape",format==="16:9");
  root.classList.toggle("layout-square",format==="1:1");
 }
 function animateFormatElement(element,before){
  if(!element||!before)return;
  requestAnimationFrame(()=>{
   const after=element.getBoundingClientRect();
   if(!after.width||!after.height)return;
   const dx=before.left-after.left,dy=before.top-after.top,sx=before.width/after.width,sy=before.height/after.height;
   element.animate([
    {transform:`translate(${dx}px,${dy}px) scale(${sx},${sy})`,transformOrigin:"top left"},
    {transform:"translate(0,0) scale(1,1)",transformOrigin:"top left"}
   ],{duration:620,easing:"cubic-bezier(.22,.75,.25,1)"});
  });
 }
 $("[data-format]").addEventListener("change",async()=>{
  const controls=$(".create-controls"),preview=$(".create-preview"),script=$(".create-script");
  const controlsBefore=controls?.getBoundingClientRect(),previewBefore=preview?.getBoundingClientRect(),scriptBefore=script?.getBoundingClientRect();
  syncFormatLayout();resize();
  animateFormatElement(controls,controlsBefore);animateFormatElement(preview,previewBefore);animateFormatElement(script,scriptBefore);
  if(result){await mountLivePreview();drawAt(position);}
 });
 resize();drawAt(0);restoreDraft();syncFormatLayout();renderTimeline();
 function markHtml(text){return esc(text).replace(/\[([^\]\n]+)\]/g,"<mark>[$1]</mark>")+"\n";}
 function syncMirror(ta){const mirror=ta.parentElement?.querySelector(".script-hl-mirror");if(!mirror)return;const cs=getComputedStyle(ta);["fontFamily","fontSize","fontWeight","lineHeight","letterSpacing","wordSpacing","paddingTop","paddingRight","paddingBottom","paddingLeft","borderTopWidth","borderRightWidth","borderBottomWidth","borderLeftWidth"].forEach(key=>{mirror.style[key]=cs[key];});mirror.style.borderStyle="solid";mirror.style.borderColor="transparent";mirror.style.borderRadius=cs.borderRadius;mirror.style.width=ta.offsetWidth+"px";mirror.style.height=ta.offsetHeight+"px";mirror.innerHTML=markHtml(ta.value);mirror.scrollTop=ta.scrollTop;}
 function toggleBracket(ta){
  const v=ta.value;let start=ta.selectionStart,end=ta.selectionEnd;
  if(start===end){const re=/[\p{L}\p{N}%][\p{L}\p{N}%-]*/gu;let found=null,m;while((m=re.exec(v))){if(m.index<=start&&start<=m.index+m[0].length){found=m;break;}}if(!found)return false;start=found.index;end=found.index+found[0].length;}
  while(start<end&&/\s/.test(v[start]))start++;while(end>start&&/\s/.test(v[end-1]))end--;
  if(start>=end)return false;
  const wrapped=v[start-1]==="["&&v[end]==="]",selected=v.slice(start,end);
  if(wrapped){ta.value=v.slice(0,start-1)+selected+v.slice(end+1);ta.setSelectionRange(start-1,end-1);}
  else{const inner=selected.replace(/[\[\]]/g,"");ta.value=v.slice(0,start)+"["+inner+"]"+v.slice(end);ta.setSelectionRange(start+1,start+1+inner.length);}
  return true;
 }
 function renderTimeline(){
  const track=root.querySelector('[data-timeline]');
  const rows=[['background','Фоны'],['subtitle','Субтитры'],['visual','Элементы']];
  const total=Math.max(.1,duration),steps=[1,2,5,10,15,30,60,120].find(step=>total/step<=8)||120;let ticks='';for(let t=0;t<=total;t+=steps){const label=String(Math.floor(t/60)).padStart(2,'0')+':'+String(Math.floor(t%60)).padStart(2,'0');ticks+='<span class="timeline-tick" style="left:'+(t/total*100)+'%">'+label+'</span>';}
  track.innerHTML='<div class="timeline-row timeline-ruler-row"><span class="timeline-label"></span><div class="timeline-ruler">'+ticks+'</div></div>'+rows.map(([kind,label])=>'<div class="timeline-row"><span class="timeline-label">'+label+'</span><div class="timeline-lane">'+(scenes.length?scenes.map((scene,i)=>{const start=scene.subtitle?.sceneStart??duration*i/scenes.length,end=scene.subtitle?.sceneEnd??duration*(i+1)/scenes.length;const name=kind==='background'?'Фон '+(i+1):kind==='subtitle'?(scene.text||'Субтитры'):(scene.libraryName||scene.logoName||scene.iconName||'');if(!name)return '<span class="timeline-gap" style="width:'+((end-start)/duration*100)+'%"></span>';return '<button type="button" class="timeline-item timeline-'+kind+'" data-timeline-scene="'+i+'" data-timeline-kind="'+kind+'" style="width:'+((end-start)/duration*100)+'%" title="'+esc(name)+'"><span class="timeline-item-name">'+esc(name)+'</span><span class="timeline-duration">'+(Math.round((end-start)*10)/10)+' с</span></button>';}).join(''):'<span class="timeline-placeholder">Появится после создания видео</span>')+'</div></div>').join('');
  track.querySelectorAll('[data-timeline-scene]').forEach(button=>button.addEventListener('click',()=>{const i=Number(button.dataset.timelineScene),scene=scenes[i];position=scene.subtitle?.sceneStart??duration*i/scenes.length;drawAt(position);expandedScene=i;const kind=button.dataset.timelineKind;openSceneEditor(i,kind==='visual'?(scene.visualType||'infographic'):kind,button);}));
 }

 function renderSegments(){renderTimeline();
  $("[data-count]").textContent=result.segments.length+" реплик";
  $("[data-segments]").innerHTML=result.segments.map((seg,i)=>'<article class="scene-row'+(i===expandedScene?' is-open':'')+'" data-scene-row="'+i+'"><div class="scene-row-top"><button type="button" class="scene-toggle" data-scene-toggle="'+i+'" aria-expanded="'+(i===expandedScene)+'"><span>СЦЕНА '+String(i+1).padStart(2,"0")+'</span><span class="scene-toggle-icon">'+(i===expandedScene?'−':'+')+'</span></button></div><div class="scene-row-content" '+(i===expandedScene?'':'hidden')+'><div class="script-hl"><div class="script-hl-mirror" aria-hidden="true"></div><textarea data-edit-text="'+i+'" aria-label="Текст реплики '+(i+1)+'">'+esc(seg.text)+'</textarea></div><small>Слово в [квадратных скобках] — акцентное: оно пишется отдельным шрифтом и выделяется маркером. Выдели слово и нажми кнопку с маркером, чтобы поставить или снять акцент.</small><div class="scene-asset-actions"><button type="button" class="scene-bracket" data-bracket="'+i+'" title="Акцентное слово" aria-label="Выделить слово акцентом"><i data-lucide="highlighter" aria-hidden="true"></i></button>'+[['background','image','Фон'],['subtitle','captions','Субтитры'],['accent','palette','Акцент'],['ui','panels-top-left','UI'],['infographic','chart-no-axes-column','Инфографика'],['icon','shapes','Иконка'],['logo','badge-check','Логотип']].map(([k,icon,label])=>'<button type="button" data-pick="'+k+'" data-scene="'+i+'" title="'+label+'" aria-label="'+label+'"><i data-lucide="'+icon+'" aria-hidden="true"></i></button>').join("")+'</div></div></article>').join("");
  window.lucide?.createIcons?.();
  $("[data-segments]").querySelectorAll("[data-scene-toggle]").forEach(button=>button.addEventListener("click",()=>{
   const controls=$(".create-controls"),script=$(".create-script");
   const controlsBefore=controls?.getBoundingClientRect(),scriptBefore=script?.getBoundingClientRect();
   const next=Number(button.dataset.sceneToggle);expandedScene=expandedScene===next?-1:next;
   $("[data-segments]").querySelectorAll("[data-scene-row]").forEach(row=>{
    const index=Number(row.dataset.sceneRow),open=index===expandedScene,content=row.querySelector(".scene-row-content"),toggle=row.querySelector("[data-scene-toggle]");
    row.classList.toggle("is-open",open);content.hidden=!open;toggle.setAttribute("aria-expanded",String(open));toggle.querySelector(".scene-toggle-icon").textContent=open?"−":"+";
   });
   requestAnimationFrame(()=>{
    const animateSize=(el,before)=>{
     if(!el||!before)return;
     const after=el.getBoundingClientRect();if(!after.width||!after.height)return;
     const dx=before.left-after.left,dy=before.top-after.top,sx=before.width/after.width,sy=before.height/after.height;
     el.animate([{transformOrigin:"top left",transform:`translate(${dx}px,${dy}px) scale(${sx},${sy})`},{transformOrigin:"top left",transform:"translate(0,0) scale(1,1)"}],{duration:420,easing:"cubic-bezier(.22,.75,.25,1)"});
    };
    animateSize(controls,controlsBefore);animateSize(script,scriptBefore);
   });
  }));
  $("[data-segments]").querySelectorAll("[data-edit-text]").forEach(input=>{input.addEventListener("input",()=>{
   const i=Number(input.dataset.editText),text=input.value;
   result.segments[i].text=text;scenes[i].text=text;makeSceneSubtitle(scenes[i],i);syncMirror(input);drawAt(position);persistDraft();
  });syncMirror(input);if("ResizeObserver" in window)new ResizeObserver(()=>syncMirror(input)).observe(input);input.addEventListener("scroll",()=>syncMirror(input));});
   document.fonts?.ready?.then(()=>$("[data-segments]").querySelectorAll("[data-edit-text]").forEach(syncMirror));
   $("[data-segments]").querySelectorAll("[data-bracket]").forEach(button=>{button.addEventListener("pointerdown",event=>event.preventDefault());button.addEventListener("click",()=>{const ta=$("[data-segments]").querySelector('[data-edit-text="'+button.dataset.bracket+'"]');if(ta&&toggleBracket(ta)){ta.dispatchEvent(new Event("input",{bubbles:true}));ta.focus();}});});
  $("[data-segments]").querySelectorAll("[data-pick]").forEach(button=>button.addEventListener("click",()=>openSceneEditor(Number(button.dataset.scene),button.dataset.pick,button)));
 }
 function openSceneEditor(index,kind="background",anchor=null){
  editingScene=index;editorChoice=null;subtitleDraft=null;editorTab=kind;hideEditorText();
  $("[data-editor-title]").textContent="Сцена "+String(index+1).padStart(2,"0")+" · "+({background:"Фон",subtitle:"Субтитры",accent:"Акцент",ui:"UI",infographic:"Инфографика",icon:"Иконка",logo:"Логотип"}[kind]||kind);
  const modal=$("[data-editor]"),dialog=modal.querySelector(".scene-editor-dialog");
  // Модальное окно всегда открывается по центру экрана, независимо от сцены,
  // на которую нажали. Содержимое при нехватке высоты прокручивается внутри.
  dialog.style.left="50%";try{const frame=window.frameElement,container=parent.document.getElementById('mainContent'),frameRect=frame.getBoundingClientRect(),visible=container.getBoundingClientRect();dialog.style.top=Math.max(150,(visible.top+visible.bottom)/2-frameRect.top)+'px';dialog.style.maxHeight=Math.max(240,visible.height-32)+'px';}catch{dialog.style.top="50%";}
  modal.hidden=false;modal.classList.remove("is-open");
  renderEditorGrid();drawEditorPreview();
  requestAnimationFrame(()=>{if(!modal.hidden)modal.classList.add("is-open");});
 }
 async function createIconPlayer(src){
  await customElements.whenDefined("dotlottie-wc");
  const player=document.createElement("dotlottie-wc");
  player.setAttribute("src",src);player.setAttribute("autoplay","");player.setAttribute("loop","");
  player.style.cssText="position:fixed;left:-12000px;top:0;width:180px;height:180px;opacity:.01;pointer-events:none";
  document.body.appendChild(player);
  if(!player.dotLottie?.canvas&&!player.shadowRoot?.querySelector("canvas")){
   await new Promise(resolve=>{player.addEventListener("load",resolve,{once:true});setTimeout(resolve,3500);});
  }
  return player;
 }
 function assetCard(label,kind,value,preview,extra={}){
  const card=document.createElement("button");card.type="button";card.className="scene-editor-option";card.dataset.label=label;
  const thumb=document.createElement("span");thumb.className="scene-asset-thumb";if(preview)thumb.appendChild(preview);
  const name=document.createElement("b");name.textContent=label;card.append(thumb,name);
  card.addEventListener("click",async()=>{const grid=$("[data-editor-grid]");grid.querySelectorAll(".is-picked").forEach(n=>n.classList.remove("is-picked"));card.classList.add("is-picked");editorChoice={kind,value,...extra,label};$("[data-editor-status]").textContent="Выбрано: "+label;if(kind==="icon"){try{editorChoice.player=await createIconPlayer(extra.src);if(editorChoice?.value===value)drawEditorPreview();}catch(error){console.warn("Не удалось загрузить иконку для предпросмотра",error);}}drawEditorPreview();if(kind==="infographic")renderEditorText();else hideEditorText();});
  return card;
 }
 function syncBackgroundPalette(){const theme=themeSettings(),p=theme.palettes?.backgrounds||{};window.ClipViMotionBackgrounds?.setPalette({base:p.base||"#ffffff",glow:p.glow||theme.accent||"#438cff",soft:p.soft||theme.secondary||theme.accent||"#2563eb"});}
 function makeBackgroundThumb(index){
  syncBackgroundPalette();
  const api=window.ClipViMotionBackgrounds,c=document.createElement("canvas");c.width=90;c.height=120;
  if(api){const state=api.init(index,c.width,c.height);api.draw(index,c.getContext("2d"),c.width,c.height,.8,.016,state);}
  return c;
 }
 let activeInfographicFrame=null;
 async function renderEditorGrid(){
  const grid=$("[data-editor-grid]"),tabs=$("[data-editor-tabs]");grid.innerHTML="";tabs.innerHTML="";grid.classList.toggle("is-infographic-grid",editorTab==="infographic");
  const names={background:"Фоны",subtitle:"Субтитры",accent:"Акцентные субтитры",ui:"UI",infographic:"Инфографика",icon:"Иконки",logo:"Логотипы"};
  const scene=scenes[editingScene],api=window.ClipViMotionBackgrounds;
  Object.entries(names).forEach(([key,label])=>{const b=document.createElement("button");b.type="button";b.textContent=label;b.className=key===editorTab?"is-active":"";b.addEventListener("click",()=>{editorTab=key;editorChoice=null;hideEditorText();renderEditorGrid();drawEditorPreview();});tabs.appendChild(b);});
  const add=node=>grid.appendChild(node);
  if(editorTab==="background"){
   const legacyNames=["Сетка вниз","Лучи из центра","Точки вниз","Пульс из центра","Диагональные полосы","Плавный градиент","Матрица-лава","Точечная лава","Волновая матрица","Аврора-поток","Волновой перелив","Гиперпрыжок","Бинарный дождь","Линейный дождь"];
   legacyNames.forEach((name,i)=>{if(i>=10){const canvas=window.ClipViStage?.legacyBackgroundCanvas?.(i,90,120,themeSettings());if(canvas){add(assetCard(name,"background",i,canvas));return;}}const preview=document.createElement("span");preview.className="background-stage scene-legacy-background s"+(i+1);if(i<6||i===9){const layer=document.createElement("span");layer.className="layer";preview.appendChild(layer);}if(i>=6&&i<=8){const matrix=document.createElement("span");matrix.className="matrix";for(let n=0;n<140;n++){const cell=document.createElement("span");cell.className="cell";matrix.appendChild(cell);}preview.appendChild(matrix);}add(assetCard(name,"background",i,preview));});
   (api?.names||[]).forEach((name,i)=>add(assetCard(name,"background",i+14,makeBackgroundThumb(i))));
  }else if(editorTab==="subtitle"){
   if(subtitleDraft===null)subtitleDraft=scene.text;
   if(!editorChoice)editorChoice={kind:"subtitle",value:scene.subtitle.preset,label:"Текущий стиль"};
   const textBox=$("[data-editor-text]");textBox.hidden=false;textBox.innerHTML='<div class="scene-editor-text-head"><b>Текст субтитров сцены</b></div><textarea class="scene-subtitle-input" aria-label="Текст субтитров сцены"></textarea><small>Изменение обновит текст реплики. При необходимости перегенерируй озвучку.</small>';
   const subtitleInput=textBox.querySelector("textarea");subtitleInput.value=subtitleDraft;subtitleInput.addEventListener("input",()=>{subtitleDraft=subtitleInput.value;});
   const source=document.createElement("div");
   createSubtitleLibrary(source);
   const originals=[...source.querySelectorAll(".subtitle-card")];
   originals.forEach((original,i)=>{
    const card=original.cloneNode(true);
    card.classList.remove("is-selected");
    card.setAttribute("aria-pressed","false");
    card.classList.add("scene-editor-option");
    const demo=card.querySelector(".subtitle-demo");
    if(demo){
     demo.innerHTML="";
     const line=document.createElement("div");
     line.className="subtitle-line";
     ["ТВОЙ","СТИЛЬ","СУБТИТРОВ"].forEach((word,index)=>{
      const span=document.createElement("span");
      span.className="subtitle-word";
      span.textContent=word;
      span.style.animationDelay=(index*.08)+"s";
      line.appendChild(span);
     });
     demo.appendChild(line);
    }
    card.addEventListener("click",()=>{
     grid.querySelectorAll(".is-picked").forEach(n=>n.classList.remove("is-picked"));
     card.classList.add("is-picked");
     editorChoice={kind:"subtitle",value:i+1,label:"Стиль "+(i+1)};
     $("[data-editor-status]").textContent="Выбрано: стиль "+(i+1);
     drawEditorPreview();
    });
    add(card);
   });
  }else if(editorTab==="accent"){
   const names=["Линия со свечением","Градиентный текст","Неоновое свечение","Маркер сбоку","Объёмный Pop","Мягкие скобки","Кольцо","Заливка цветом","Классические лучи","Лучи со свечением","Вращающиеся лучи"];
   names.forEach((name,i)=>{const card=document.createElement("div");card.className="accent-card kw-"+(i+1)+" scene-editor-option";card.innerHTML='<span class="kw-text">КЛЮЧЕВОЕ</span><b>'+esc(name)+'</b>';card.addEventListener("click",()=>{grid.querySelectorAll(".is-picked").forEach(n=>n.classList.remove("is-picked"));card.classList.add("is-picked");card.classList.add("is-selected");editorChoice={kind:"accent",value:i+1,label:name};$("[data-editor-status]").textContent="Выбрано: "+name;drawEditorPreview();});add(card);});
  }else if(editorTab==="infographic"){
   const lib=await loadInfographicLibrary();for(const [i,t] of (lib?.templates||[]).entries()){const img=await makeLibraryThumbnail(t,lib,i);if(img){img.style.cssText="display:block;width:100%;height:100%;max-width:100%;max-height:100%;object-fit:contain;aspect-ratio:16/10";}const node=assetCard(t.name,"infographic",i,img,{previewCanvas:img,html:t.html});const thumb=node.querySelector(".scene-asset-thumb");thumb.style.cssText="display:block;position:relative;width:100%;height:100px;min-height:100px;max-height:100px;aspect-ratio:16/10;overflow:hidden;padding:5px;box-sizing:border-box";node.addEventListener("click",()=>{activeInfographicFrame?.remove();activeInfographicFrame=null;const frame=document.createElement("iframe");frame.title="Анимированный предпросмотр: "+t.name;frame.tabIndex=-1;frame.style.cssText="position:absolute;left:50%;top:50%;width:360px;height:225px;max-width:none;max-height:none;display:block;border:0;transform:translate(-50%,-50%) scale(.48);transform-origin:center center;pointer-events:none;background:transparent";frame.srcdoc=`<!doctype html><html><head><meta charset="utf-8"><style>${lib.css||""}</style><style>html,body{width:360px!important;height:225px!important;margin:0!important;padding:0!important;overflow:hidden!important;background:transparent!important}.stage{width:360px!important;height:225px!important;min-width:360px!important;aspect-ratio:16/10!important;overflow:hidden!important;margin:0!important;}</style></head><body><div class="stage"></div></body></html>`;thumb.replaceChildren();activeInfographicFrame=frame;frame.addEventListener("load",()=>{try{const stage=frame.contentDocument.querySelector(".stage");if(stage)lib.mount(stage,i);}catch(error){console.warn("Не удалось запустить анимацию инфографики в карточке",error);}}, {once:true});thumb.appendChild(frame);});add(node);}
  }else if(editorTab==="ui"){
   const frame=await loadUiLibrary();const doc=frame?.contentDocument;const cards=[...(doc?.querySelectorAll(".stage")||[])];
   const styles=[...(doc?.querySelectorAll("style")||[])].map(n=>n.textContent).join("\n");
   cards.forEach((stage,i)=>{
    const label=stage.querySelector(".label")?.textContent?.trim()||"UI "+(i+1);
    const clean=stage.cloneNode(true);clean.querySelector(".label")?.remove();
    const preview=document.createElement("iframe");
    preview.title=label;preview.setAttribute("sandbox","allow-same-origin");
    preview.loading="lazy";preview.tabIndex=-1;
    preview.style.cssText="position:absolute;left:50%;top:50%;width:640px;height:400px;max-width:none;max-height:none;flex:none;border:0;pointer-events:none;transform:translate(-50%,-50%) scale(.13);transform-origin:center;background:transparent";
    const source='<!doctype html><html><head><meta charset="utf-8"><style>'+styles+'</style><style>html,body{width:640px;height:400px;margin:0;padding:0;overflow:hidden;background:transparent!important}body{display:flex;align-items:center;justify-content:center}.stage{width:640px!important;height:400px!important;min-width:0!important;aspect-ratio:auto!important;display:flex!important;align-items:center!important;justify-content:center!important;position:relative!important;box-sizing:border-box!important;background:transparent!important;border:0!important;box-shadow:none!important;overflow:visible!important}.stage>*{max-width:100%;max-height:100%}</style></head><body>'+clean.outerHTML+'</body></html>';
    preview.srcdoc=source;
    const node=assetCard(label,"ui",i,preview,{html:clean.outerHTML});
    const thumb=node.querySelector(".scene-asset-thumb");thumb.style.position="relative";thumb.style.minHeight="96px";thumb.style.boxSizing="border-box";
    add(node);
   });
  }else if(editorTab==="logo"){
   const frame=await loadLogoLibrary(),doc=frame?.contentDocument,logoApi=frame?.contentWindow?.clipviLogoSources;
   await new Promise(resolve=>setTimeout(resolve,250));
   const cards=[...(doc?.querySelectorAll(".brand-logo-card")||[])];
   cards.forEach((card,i)=>{
    const label=card.querySelector(".brand-logo-name")?.textContent?.trim()||card.querySelector(".brand-logo-name-input")?.value?.trim()||card.querySelector("img")?.alt||"Логотип "+(i+1);
    const preview=document.createElement("span");preview.className="scene-logo-card-art";
    const tile=assetCard(label,"logo",i,preview,{src:"",html:card.outerHTML});add(tile);
    let sources=[],resolved="";
    const image=document.createElement("img");image.alt=label;image.loading="lazy";image.decoding="async";
    let sourceIndex=0;
    const trySource=()=>{
     if(sourceIndex>=sources.length){image.remove();preview.classList.add("is-logo-error");return;}
     image.onerror=()=>{sourceIndex++;trySource();};
     image.onload=()=>{resolved=image.currentSrc||image.src;tile.dataset.logoResolvedSrc=resolved;preview.classList.remove("is-logo-error");};
     image.src=sources[sourceIndex];
    };
    preview.appendChild(image);
    Promise.resolve(logoApi?.(label)).then(result=>{
     if(result?.user)sources=[result.user];
     else if(Array.isArray(result?.urls))sources=result.urls.filter(Boolean);
     if(!sources.length){preview.classList.add("is-logo-error");return;}
     trySource();
    }).catch(error=>{console.warn("Logo source lookup failed",label,error);preview.classList.add("is-logo-error");});
    tile.addEventListener("click",()=>{
     if(!resolved){say("Логотип ещё загружается. Попробуй через секунду.",true);return;}
     grid.querySelectorAll(".is-picked").forEach(n=>n.classList.remove("is-picked"));
     tile.classList.add("is-picked");
     editorChoice={kind:"logo",value:i,src:resolved,label};
     $("[data-editor-status]").textContent="Выбрано: "+label;
     drawEditorPreview();
    });
   });
  }else if(editorTab==="icon"){
   if(!iconCatalog.length){try{const r=await fetch("https://generativeicons.com/catalog.json");const d=await r.json();iconCatalog=d.icons||[];}catch(e){grid.innerHTML='<p class="scene-editor-empty">Каталог иконок не загрузился.</p>';return;}}
   let activeIconCard=null;
   iconCatalog.forEach(icon=>{
    const src="https://generativeicons.com/assets/"+icon.id+".lottie";
    const preview=document.createElement("span");preview.className="scene-icon-card-art";
    const card=assetCard(icon.label||icon.name||icon.id,"icon",icon.id,preview,{src});
    add(card);
    card.addEventListener("click",()=>{
     if(activeIconCard&&activeIconCard!==card){
      const oldPlayer=activeIconCard.querySelector(".scene-icon-card-player");
      if(oldPlayer){try{oldPlayer.dotLottie?.pause?.();}catch(_){}oldPlayer.remove();}
      activeIconCard.classList.remove("is-icon-playing");
     }
     if(activeIconCard===card){
      const oldPlayer=preview.querySelector(".scene-icon-card-player");
      if(oldPlayer){try{oldPlayer.dotLottie?.pause?.();}catch(_){}oldPlayer.remove();card.classList.remove("is-icon-playing");activeIconCard=null;return;}
     }
     const player=document.createElement("dotlottie-wc");player.className="scene-icon-card-player";
     player.setAttribute("src",src);player.setAttribute("autoplay","");player.setAttribute("loop","");player.setAttribute("mode","forward");player.setAttribute("speed","1");
     player.addEventListener("loadError",()=>preview.classList.add("is-icon-error"),{once:true});
     preview.replaceChildren(player);card.classList.add("is-icon-playing");activeIconCard=card;
    });
   });
  }
  if(!grid.children.length)grid.innerHTML='<p class="scene-editor-empty">В этой категории пока нет элементов.</p>';
 }
 let editorPreviewFrame=0,activeSceneInfographicPreview=null,legacyPreview=null,legacyPreviewToken=0,subtitleDraft=null;
 let activeSceneIconPreview=null;
 async function renderEditorText(){
  const box=$("[data-editor-text]"),scene=scenes[editingScene];if(!box||!scene||editorChoice?.kind!=="infographic")return;
  const lib=window.__clipsviVisualLibrary||await loadInfographicLibrary(),t=lib?.templates?.[editorChoice.value];
  if(!t){box.hidden=true;return;}
  const slots=extractSlots(t.html);if(!slots.length){box.hidden=true;return;}
  const same=scene.libraryTemplate===t.name&&Array.isArray(scene.aiVisualSlots)&&scene.aiVisualSlots.length===slots.length;
  editorSlotValues=same?scene.aiVisualSlots.slice():fillSlotsLocal(slots,scene.text,scene.aiVisual?.facts||[]);
  box.hidden=false;
  box.innerHTML='<div class="scene-editor-text-head"><b>Текст на элементе</b><button type="button" data-text-auto>Из реплики</button></div><div class="scene-editor-text-fields">'+slots.map((slot,i)=>'<label><span>'+(slot.k==="n"?"Число":"Текст")+" "+(i+1)+'</span><input type="text" data-text-slot="'+i+'" value="'+esc(editorSlotValues[i]||"")+'" placeholder="'+esc(slot.text)+'" autocomplete="off" '+(slot.k==="n"?'inputmode="decimal"':"")+'></label>').join("")+'</div><small>Впиши свой текст — ИИ и токены не нужны.</small>';
  const refresh=()=>{if(editorChoice?.kind!=="infographic")return;const html=applySlotValues(t.html,editorSlotValues);editorChoice.customHtml=html;editorChoice.slotValues=editorSlotValues.slice();const frame=activeSceneInfographicPreview?.frame;try{const stage=frame?.contentDocument?.querySelector(".stage");if(stage)lib.mount(stage,editorChoice.value,html);}catch(error){console.warn("Не удалось обновить предпросмотр текста",error);}};
  box.querySelectorAll("[data-text-slot]").forEach(input=>input.addEventListener("input",()=>{editorSlotValues[Number(input.dataset.textSlot)]=input.value;refresh();}));
  box.querySelector("[data-text-auto]").addEventListener("click",()=>{editorSlotValues=fillSlotsLocal(slots,scene.text,scene.aiVisual?.facts||[]);box.querySelectorAll("[data-text-slot]").forEach((input,i)=>{input.value=editorSlotValues[i]||"";});refresh();});
  editorChoice.customHtml=applySlotValues(t.html,editorSlotValues);editorChoice.slotValues=editorSlotValues.slice();
  setTimeout(refresh,350);
 }
 function drawEditorPreview(){return;
  cancelAnimationFrame(editorPreviewFrame);
  const c=$("[data-editor-canvas]"),cx=c.getContext("2d"),scene=scenes[editingScene];if(!scene)return;
  const w=c.width,h=c.height,choice=editorChoice,api=window.ClipViMotionBackgrounds;
  const live=$(".scene-editor-live"),infographicLib=window.__clipsviVisualLibrary;
  if(choice?.kind==="infographic"&&infographicLib?.mount){
   const tpl=infographicLib.templates?.[choice.value];
   if(tpl){
    if(!activeSceneInfographicPreview){
     const wrap=document.createElement("div");wrap.className="scene-editor-infographic-preview";
     const frame=document.createElement("iframe");frame.title="Предпросмотр инфографики: "+tpl.name;frame.tabIndex=-1;frame.setAttribute("sandbox","allow-scripts allow-same-origin");frame.style.cssText="width:360px;height:225px;flex:none;border:0;transform:scale(.55);transform-origin:center;pointer-events:none;background:transparent";
     wrap.appendChild(frame);live.appendChild(wrap);activeSceneInfographicPreview={wrap,frame,index:choice.value};
     frame.srcdoc='<!doctype html><html><head><meta charset="utf-8"><style>'+String(infographicLib.css||"")+'</style><style>html,body{width:360px!important;height:225px!important;margin:0!important;padding:0!important;overflow:hidden!important;background:transparent!important}.stage{width:360px!important;height:225px!important;min-width:360px!important;max-width:360px!important;aspect-ratio:16/10!important;overflow:hidden!important;margin:0!important;background:transparent!important}</style></head><body><div class="stage"></div></body></html>';
     frame.addEventListener("load",()=>{try{const stage=frame.contentDocument.querySelector(".stage");if(stage)infographicLib.mount(stage,choice.value,choice.customHtml||undefined);}catch(error){console.warn("Не удалось отобразить инфографику в предпросмотре сцены",error);}}, {once:true});
    }else if(activeSceneInfographicPreview.index!==choice.value){
     activeSceneInfographicPreview.wrap.remove();activeSceneInfographicPreview=null;drawEditorPreview();
    }
    c.style.visibility="visible";
   }
  }else{
   if(activeSceneInfographicPreview){activeSceneInfographicPreview.wrap.remove();activeSceneInfographicPreview=null;}
   c.style.visibility="visible";
  }
  const bg=choice?.kind==="background"?choice.value:scene.bg;
  const preset=choice?.kind==="subtitle"?choice.value:scene.subtitle.preset;
  const accent=choice?.kind==="accent"?choice.value:scene.subtitle.accent;
  const visual=choice?.kind==="infographic"?window.__clipsviVisualLibrary?.templates?.[choice.value]:null;
  const selectedUi=choice?.kind==="ui"?choice.html:null;
  const selectedLogo=choice?.kind==="logo"?choice.src:scene.logoSrc;
  const selectedIcon=choice?.kind==="icon"?choice.src:scene.iconSrc;
  if(selectedIcon){
   if(!activeSceneIconPreview||activeSceneIconPreview.dataset.iconSrc!==selectedIcon){
    activeSceneIconPreview?.remove();
    const player=document.createElement("dotlottie-wc");player.className="scene-editor-icon-live";
    player.dataset.iconSrc=selectedIcon;player.setAttribute("src",selectedIcon);player.setAttribute("autoplay","");player.setAttribute("loop","");player.setAttribute("mode","forward");player.setAttribute("speed","1");
    live.appendChild(player);activeSceneIconPreview=player;
   }
  }else if(activeSceneIconPreview){activeSceneIconPreview.remove();activeSceneIconPreview=null;}
  const legacyToken=++legacyPreviewToken;
  if(legacyPreview){legacyPreview.host.remove();legacyPreview=null;}
  let canvasWrap=c.parentElement;
  if(!canvasWrap.classList.contains("scene-editor-canvas-wrap")){canvasWrap=document.createElement("div");canvasWrap.className="scene-editor-canvas-wrap";c.parentNode.insertBefore(canvasWrap,c);canvasWrap.appendChild(c);}
  c.classList.toggle("has-legacy-background",bg>=0&&bg<14);
  if(bg>=0&&bg<14&&window.ClipViStage?.legacyBackgroundPreview){
   window.ClipViStage.legacyBackgroundPreview(bg,w,h,themeSettings()).then(preview=>{
    if(!preview)return;if(legacyToken!==legacyPreviewToken||!root.isConnected||$("[data-editor]").hidden)return;
    legacyPreview=preview;preview.host.className="scene-editor-legacy-background";canvasWrap.insertBefore(preview.host,c);
   }).catch(error=>console.warn("Не удалось показать фон",error));
  }
  const started=performance.now();
  const visualImage=choice?.kind==="infographic"?(choice.previewCanvas||null):null;
  const uiDoc=assetFrames.ui?.contentDocument;
  const uiLabel=choice?.kind==="ui"?choice.label:null;
  const uiSource=uiLabel?[...(uiDoc?.querySelectorAll(".stage")||[])].find(el=>(el.querySelector(".label")?.textContent||"").trim()===uiLabel):null;
  if(uiSource){const label=uiSource.querySelector(".label");if(label)label.style.display="none";}
  let editorUiShot=null,editorUiCaptureBusy=false,lastEditorUiCapture=0;
  syncBackgroundPalette();
  const bgState=api&&bg>=14?api.init(bg-14,w,h):null;
  function frame(now){
   if($("[data-editor]").hidden||!root.isConnected)return;
   cx.clearRect(0,0,w,h);if(bg>=14){cx.fillStyle="#edf3fc";cx.fillRect(0,0,w,h);}else legacyPreview?.seek((now-started)/1000);
   try{if(api&&bg>=14)api.draw(bg-14,cx,w,h,(now-started)/1000,.016,bgState);}catch(e){}
   const lib=window.__clipsviVisualLibrary;
   const drawContained=(image,x,y,maxWidth,maxHeight)=>{const ratio=Math.min(maxWidth/image.width,maxHeight/image.height);const dw=image.width*ratio,dh=image.height*ratio;cx.drawImage(image,x+(maxWidth-dw)/2,y+(maxHeight-dh)/2,dw,dh);};
   if(visualImage?.complete&&visualImage.naturalWidth)drawContained(visualImage,12,70,w-24,180);
   else if(scene.libraryImage?.complete&&scene.libraryImage.naturalWidth)drawContained(scene.libraryImage,12,70,w-24,180);
   if(editorUiShot)drawContained(editorUiShot,12,70,w-24,180);
   if(uiSource&&now-lastEditorUiCapture>=50&&!editorUiCaptureBusy){
    lastEditorUiCapture=now;editorUiCaptureBusy=true;
    rasterizeOriginalUi(uiSource)
     .then(shot=>{editorUiShot=shot;})
     .catch(error=>console.warn("ClipsVi: не удалось обновить анимированный предпросмотр UI",error))
     .finally(()=>{editorUiCaptureBusy=false;});
   }
   const logo=selectedLogo;
   if(logo){const img=scene._editorLogoImage||(scene._editorLogoImage=new Image());if(img.src!==logo){img.onload=null;img.onerror=()=>{scene._editorLogoImage=null;};img.src=logo;img.onload=()=>drawEditorPreview();}if(img.complete&&img.naturalWidth){const size=w*.16;cx.drawImage(img,(w-size)/2,h*.13,size,size);}}

   const words=scene.subtitle.words||[],fullWords=words.length?words:["ПРЕДПРОСМОТР"];
   const fontSize=22,wordDuration=Math.max(.32,(duration/scenes.length)/fullWords.length);
   const elapsed=((now-started)/1000)%(wordDuration*fullWords.length);
   const wordIndex=Math.min(fullWords.length-1,Math.floor(elapsed/wordDuration));
   const word=fullWords[wordIndex],wordElapsed=elapsed-wordIndex*wordDuration;
   const durations=[.5,.6,.6,.5,.5,.5,.5,.4],animationDuration=durations[preset-1]||.5;
   const progress=easeOut(Math.min(1,wordElapsed/animationDuration));
   const marked=scene.subtitle.keywords?.includes(wordIndex);
   cx.save();cx.translate(w/2,h*.76);
   if(marked){
    const textWidth=(cx.measureText(word).width),pad=fontSize*.18;
    cx.font="900 "+fontSize+"px Montserrat,Arial";cx.textAlign="center";cx.textBaseline="middle";
    const navy="#102b55",deep="#0a1d3b",mid="#234b7d";cx.shadowColor="rgba(10,29,59,.18)";cx.shadowBlur=fontSize*.09;cx.shadowOffsetY=fontSize*.035;cx.fillStyle=navy;
    if(accent===1){cx.fillText(word,0,0);cx.shadowBlur=0;cx.strokeStyle=navy;cx.lineWidth=2;cx.beginPath();cx.moveTo(-textWidth/2,fontSize*.58);cx.lineTo(textWidth/2,fontSize*.58);cx.stroke();}
    else if(accent===2){const g=cx.createLinearGradient(-textWidth/2,0,textWidth/2,0);g.addColorStop(0,deep);g.addColorStop(.5,"#315d91");g.addColorStop(1,deep);cx.fillStyle=g;cx.fillText(word,0,0);}
    else if(accent===3){cx.shadowColor="rgba(16,43,85,.42)";cx.shadowBlur=fontSize*.25;cx.fillText(word,0,0);}
    else if(accent===4){cx.shadowBlur=0;cx.fillStyle="rgba(35,75,125,.16)";cx.fillRect(-textWidth/2-pad,-fontSize*.52,textWidth+pad*2,fontSize*1.04);cx.fillStyle=navy;cx.fillText(word,0,0);}
    else if(accent===5){cx.translate(0,-fontSize*.05);cx.scale(1.035,1.035);cx.fillText(word,0,0);}
    else if(accent===6){cx.fillText(word,0,0);cx.shadowBlur=0;cx.strokeStyle=mid;cx.lineWidth=2;const half=textWidth/2+pad,top=-fontSize*.53,bottom=fontSize*.53,arm=fontSize*.18;cx.beginPath();cx.moveTo(-half+arm,top);cx.lineTo(-half,top);cx.lineTo(-half,bottom);cx.lineTo(-half+arm,bottom);cx.moveTo(half-arm,top);cx.lineTo(half,top);cx.lineTo(half,bottom);cx.lineTo(half-arm,bottom);cx.stroke();}
    else if(accent===7){cx.fillText(word,0,0);cx.shadowBlur=0;cx.strokeStyle="#fff";cx.lineWidth=3;const half=textWidth/2+pad*1.1;cx.beginPath();cx.roundRect(-half,-fontSize*.58,textWidth+pad*2.2,fontSize*1.16,fontSize*1.16);cx.stroke();}
    else if(accent===8){cx.shadowBlur=0;cx.fillStyle="#fff";cx.beginPath();cx.roundRect(-textWidth/2-pad,-fontSize*.48,textWidth+pad*2,fontSize*.96,fontSize*.48);cx.fill();cx.fillStyle="#0a0d13";cx.fillText(word,0,0);}
    else{cx.fillText(word,0,0);cx.shadowBlur=0;const rays=12,inner=textWidth/2+pad*2,outer=inner+fontSize*.45;cx.strokeStyle="#fff";cx.lineWidth=2;cx.lineCap="round";for(let i=0;i<rays;i++){const a=Math.PI*2*i/rays+(accent===11?elapsed*.22:0);cx.beginPath();cx.moveTo(Math.cos(a)*inner,Math.sin(a)*inner);cx.lineTo(Math.cos(a)*outer,Math.sin(a)*outer);cx.stroke();}}
   }else{
    let alpha=progress,sx=1,sy=1,dy=0,rx=0,ry=0,blur=0;
    if(preset===1)dy=(1-progress)*20*(fontSize/58);
    else if(preset===2)sx=sy=.5+.5*progress;
    else if(preset===3){sx=sy=1.1-.1*progress;blur=(1-progress)*10*(fontSize/58);}
    else if(preset===4)rx=(1-progress)*Math.PI/2;
    else if(preset===5)dy=-(1-progress)*30*(fontSize/58);
    else if(preset===6)ry=(1-progress)*Math.PI/2;
    else if(preset===7){sx=sy=1.5-.5*progress;blur=(1-progress)*5*(fontSize/58);}
    else if(preset===8){dy=-(1-progress)*50*(fontSize/58);sy=1.5-.5*progress;}
    cx.globalAlpha=alpha;cx.translate(0,dy);cx.transform(Math.cos(ry)*sx,0,0,Math.cos(rx)*sy,0,0);cx.scale(1,1);
    cx.font="800 "+fontSize+"px Montserrat,Arial";cx.textAlign="center";cx.textBaseline="middle";cx.fillStyle="#000";
    if(blur>0&&"filter" in cx)cx.filter="blur("+blur+"px)";cx.fillText(word,0,0);
   }
   cx.restore();
   editorPreviewFrame=requestAnimationFrame(frame);
  }
  editorPreviewFrame=requestAnimationFrame(frame);
 }
 function htmlToImage(html,cssText=""){const safeCss=String(cssText).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;");const stageCss=".stage{width:640px!important;height:400px!important;min-width:0!important;aspect-ratio:auto!important;display:flex!important;align-items:center!important;justify-content:center!important;overflow:hidden!important;position:relative!important;box-sizing:border-box!important}.stage>*{max-width:100%;max-height:100%}";const svg='<svg xmlns="http://www.w3.org/2000/svg" width="720" height="450" viewBox="0 0 720 450"><foreignObject x="0" y="0" width="720" height="450"><div xmlns="http://www.w3.org/1999/xhtml" style="width:720px;height:450px;display:flex;align-items:center;justify-content:center;overflow:hidden;background:transparent"><style>'+safeCss+stageCss+'</style><div style="width:640px;height:400px;position:relative;overflow:hidden;background:transparent">'+html+'</div></div></foreignObject></svg>';const img=new Image();const url=URL.createObjectURL(new Blob([svg],{type:"image/svg+xml;charset=utf-8"}));img.onload=()=>{URL.revokeObjectURL(url);if(root.isConnected)drawAt(position);};img.onerror=()=>{URL.revokeObjectURL(url);console.warn("ClipsVi: не удалось преобразовать HTML-элемент библиотеки в изображение");};img.src=url;return img;}
 let editorSlotValues=[];
 const hideEditorText=()=>{const box=$("[data-editor-text]");if(box){box.hidden=true;box.innerHTML="";}};
 const closeSceneEditor=()=>{cancelAnimationFrame(editorPreviewFrame);editorPreviewFrame=0;legacyPreviewToken++;if(legacyPreview){legacyPreview.host.remove();legacyPreview=null;}$("[data-editor]").classList.remove("is-open");hideEditorText();};
 const editorModal=$("[data-editor]"),editorDialog=editorModal.querySelector(".scene-editor-dialog");
 editorDialog.addEventListener("transitionend",event=>{if(event.target===editorDialog&&event.propertyName==="opacity"&&!editorModal.classList.contains("is-open"))editorModal.hidden=true;});
 $("[data-editor]").querySelectorAll("[data-editor-close]").forEach(b=>b.addEventListener("click",closeSceneEditor));

 $("[data-editor-apply]").addEventListener("click",async()=>{if(!editorChoice||editingScene<0)return;const scene=scenes[editingScene],choice=editorChoice;if(choice.kind==="subtitle"&&subtitleDraft!==null){const updated=subtitleDraft.trim();if(!updated){say("Текст субтитров не может быть пустым.",true);return;}if(updated!==scene.text){scene.text=updated;result.segments[editingScene].text=updated;makeSceneSubtitle(scene,editingScene);if(previewAudio){previewAudio.pause();previewAudio.removeAttribute("src");previewAudio.load();previewAudio=null;}if(audioUrl){URL.revokeObjectURL(audioUrl);audioUrl=null;}voiceBlob=null;scenes.forEach(item=>{delete item.subtitle.timings;delete item.subtitle.sceneStart;delete item.subtitle.sceneEnd;});}}if(choice.kind==="background")scene.bg=choice.value;if(choice.kind==="subtitle")scene.subtitle.preset=choice.value;if(choice.kind==="accent")scene.subtitle.accent=choice.value;if(choice.kind==="infographic"){const lib=window.__clipsviVisualLibrary||await loadInfographicLibrary(),t=lib?.templates?.[choice.value];if(!t){say("Не удалось загрузить библиотеку инфографики. Попробуй ещё раз.",true);return;}scene.libraryImage=null;scene.libraryName=t.name;scene.libraryTemplate=t.name;scene.libraryHtml=choice.customHtml||applySlotValues(t.html,fillSlotsLocal(extractSlots(t.html),scene.text,scene.aiVisual?.facts||[]));scene.aiVisualSlots=choice.slotValues||null;scene.visualType="infographic";scene.logoSrc=null;scene.iconId=null;scene.iconSrc=null;scene._iconPlayer=null;}if(choice.kind==="ui"){if(!choice.html){say("Не удалось получить выбранный UI-элемент. Выбери его ещё раз.",true);return;}const doc=assetFrames.ui?.contentDocument;const styles=[...(doc?.querySelectorAll("style")||[])].map(n=>n.textContent).join("\n");scene.libraryImage=null;scene.libraryHtml=choice.html;scene.libraryName=choice.label;scene.visualType="ui";scene.logoSrc=null;scene.iconId=null;scene.iconSrc=null;}if(choice.kind==="logo"){const selectedCard=$("[data-editor-grid] .is-picked");const resolved=selectedCard?.dataset.logoResolvedSrc;if(!resolved) {say("Не удалось загрузить логотип из библиотеки. Выбери другой вариант.",true);return;}scene.visualType="logo";scene.libraryName="";scene.libraryHtml=null;scene.iconId=null;scene.iconSrc=null;scene.logoSrc=resolved;scene.logoName=choice.label;scene._editorLogoImage=null;scene._logoImage=null;}if(choice.kind==="icon"){scene.visualType="icon";scene.libraryName="";scene.libraryHtml=null;scene.logoSrc=null;scene.iconId=choice.value;scene.iconSrc=choice.src;scene.iconName=choice.label;scene._iconPlayer=choice.player||await createIconPlayer(choice.src);}if(["infographic","ui","logo","icon"].includes(choice.kind)){scene.manualVisual=true;scene.visualDecided=true;}if(scene._renderStage){scene._renderStage.remove();scene._renderStage=null;scene._renderCanvas=null;scene._renderedAt=0;scene._active=false;}closeSceneEditor();renderSegments();await mountLivePreview();drawAt(position);say("Оригинальный элемент библиотеки назначен сцене.");persistDraft();});
 
 $("[data-script]").addEventListener("click",async()=>{const prompt=$("[data-prompt]").value.trim();if(!prompt)return say("Напиши тему видео.",true);const b=$("[data-script]");b.disabled=true;const controller=new AbortController();let slowNotice=0,requestTimeout=0;say("Отправляю запрос на создание сценария…");try{slowNotice=setTimeout(()=>say("Сервер всё ещё генерирует сценарий. Обычно это занимает некоторое время…"),12000);requestTimeout=setTimeout(()=>controller.abort(),100000);let r;try{r=await fetch(WORKER_URL+"/script",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({prompt,seconds:Number($("[data-seconds]").value),tone:$("[data-tone]").value}),signal:controller.signal});}catch(networkError){if(networkError.name==="AbortError")throw Error("Сервер не успел создать сценарий за 90 секунд. Попробуй ещё раз.");throw Error("Не удалось связаться с сервером сценариев: "+(networkError.message||"сетевая ошибка"));}const d=await r.json().catch(()=>({}));if(!r.ok)throw Error(d.error||"Ошибка Worker");const raw=d.segments??d.script?.segments??d.data?.segments??[];if(!Array.isArray(raw)||!raw.length)throw Error(d.error||"Worker вернул ответ без реплик.");const kindOf={number:"infographic",stat:"infographic",infographic:"infographic",ui:"ui",icon:"icon",logo:"logo"};const normalized=raw.map(s=>{const v=s?.v||s?.visual||{};const legacy=s?.el&&typeof s.el==="object"?s.el:null;return {text:s?.text??s?.content??"",accents:s?.accents||[],el:legacy||{kind:kindOf[String(v.t||"").toLowerCase()]||"",q:Array.isArray(v.q)?v.q:[],facts:Array.isArray(v.f||v.facts)?(v.f||v.facts):[],name:"",slots:[]},brands:s?.brands||[]};}).map(s=>({...s,text:ensureAccentMark(cleanNarration(s.text),s.accents)})).filter(s=>s.text);if(!normalized.length)throw Error("Сценарий пустой.");if(previewAudio){previewAudio.pause();previewAudio.currentTime=0;previewAudio=null;}if(audioUrl){URL.revokeObjectURL(audioUrl);audioUrl=null;}voiceBlob=null;result={title:d.title||prompt,segments:normalized};duration=Number($("[data-seconds]").value);scenes=buildScenes();for(let i=0;i<scenes.length;i++){scenes[i].aiVisual=normalized[i].el;scenes[i].aiBrands=normalized[i].brands;scenes[i].visualDecided=false;scenes[i].manualVisual=false;makeSceneSubtitle(scenes[i],i);}bgStates.clear();position=0;stop();renderSegments();$("[data-voice]").disabled=$("[data-video]").disabled=false;say("Сценарий готов. Подбираю элементы из библиотеки…");await prepareAutomaticVisuals();renderTimeline();drawAt(0);say("Сценарий готов. Визуальные элементы подобраны по смыслу из библиотеки без ИИ.");persistDraft();}catch(e){say(e.message||"Ошибка сценария.",true);}finally{clearTimeout(slowNotice);clearTimeout(requestTimeout);b.disabled=false;}});
 $("[data-voice]").addEventListener("click",async()=>{if(!result)return;const b=$("[data-voice]");b.disabled=true;stop();say("Генерирую озвучку…");try{const text=result.segments.map(s=>cleanNarration(s.text).replace(/\[([^\]]+)\]/g,"$1").replace(/\([^)]*\)/g,"").replace(/^\s*(?:озвучка|диктор|ведущий)\s*:\s*/i,"").trim()).filter(Boolean).join("\n");if(!text)throw Error("В сценарии нет текста для озвучки.");const r=await fetch(WORKER_URL+"/tts",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({text,voice:$("[data-voice-select]").value})}),d=await r.json();if(!r.ok)throw Error(d.error||"Ошибка озвучки");voiceBlob=wav(d.audio);persistDraft();if(audioUrl)URL.revokeObjectURL(audioUrl);audioUrl=URL.createObjectURL(voiceBlob);if(!previewAudio)previewAudio=new Audio();previewAudio.src=audioUrl;previewAudio.load();say("Озвучка готова. Анализирую паузы и длительность речи…");try{const timing=await alignWithAudioPauses(voiceBlob);renderTimeline();await mountLivePreview();drawAt(0);say("Готово! Синхронизация построена по реальному аудио и паузам.");}catch(alignError){scenes.forEach(scene=>{delete scene.subtitle.timings;delete scene.subtitle.sceneStart;delete scene.subtitle.sceneEnd;});await mountLivePreview();say("Озвучка готова, но не удалось разобрать тайминг: "+alignError.message,true);}persistDraft();}catch(e){say(e.message||"Ошибка озвучки.",true);}finally{b.disabled=false;}});
 $("[data-voice-select]").addEventListener("change",()=>{if(voiceBlob){voiceBlob=null;if(audioUrl)URL.revokeObjectURL(audioUrl);audioUrl=null;previewAudio=null;say("Голос изменён. Сгенерируй озвучку заново.");}persistDraft();});
  $("[data-voice-preview]").addEventListener("click",async()=>{const b=$("[data-voice-preview]");b.disabled=true;stop();try{const r=await fetch(WORKER_URL+"/tts",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({text:"Привет! Это пример звучания выбранного голоса. Так будет звучать озвучка твоего видео.",voice:$("[data-voice-select]").value})}),d=await r.json();if(!r.ok)throw Error(d.error||"Не удалось прослушать голос");voicePreviewUrl=URL.createObjectURL(wav(d.audio));const sample=new Audio(voicePreviewUrl);await sample.play();say("Прослушивание голоса.");sample.addEventListener("ended",()=>{URL.revokeObjectURL(voicePreviewUrl);voicePreviewUrl=null;},{once:true});}catch(e){say(e.message||"Ошибка предпрослушивания голоса.",true);}finally{b.disabled=false;}});
 const usedAutomaticAssets=new Set();
 const brandAliases={
  "apple":["эпл","эппл"],"microsoft":["майкрософт","микрософт"],"google":["гугл"],"amazon":["амазон"],"adobe":["адоб","адоби"],"facebook":["фейсбук"],"instagram":["инстаграм"],"tiktok":["тикток"],"youtube":["ютуб","ютьюб"],"netflix":["нетфликс"],"spotify":["спотифай"],"telegram":["телеграм","телеграмм"],"whatsapp":["ватсап","вотсап"],"discord":["дискорд"],"github":["гитхаб"],"openai":["опенаи","опен аи","чатгпт","chatgpt"],"nvidia":["нвидиа"],"samsung":["самсунг"],"sony":["сони"],"playstation":["плейстейшен"],"xbox":["иксбокс"],"nike":["найк"],"adidas":["адидас"],"coca-cola":["кока кола"],"mcdonald's":["макдоналдс","макдональдс"],"starbucks":["старбакс"],"uber":["убер"],"airbnb":["эйрбиэнби"],"tesla":["тесла"],"toyota":["тойота"],"mastercard":["мастеркард"],"visa":["виза"],"paypal":["пейпал"],"yandex":["яндекс"],"vk":["вк","вконтакте"],"ozon":["озон"],"wildberries":["вайлдберриз"],"sber":["сбер","сбербанк"],"т-банк":["т банк","тинькофф"],"mts":["мтс"],"beeline":["билайн"],"megafon":["мегафон"],"rostelecom":["ростелеком"],"gosuslugi":["госуслуги"],"rutube":["рутуб"],"kinopoisk":["кинопоиск"]
 };
 const semanticRules=[
  [/процент|статист|данн|цифр|числ|рост|паден|сниз|увелич|доля|выруч|доход|прибыл|убыт|сравнен|разниц|рейтинг|топ|рынок|эконом|инвестиц|бюджет|цен|стоим|миллион|тысяч|млрд|млн/i,"график диаграмма статистика аналитика данные показатели сравнение рост динамика проценты финансы экономика рейтинг цифры"],
  [/этап|шаг|процесс|последователь|сначала|затем|после этого|план|путь|развит|истор|год|век|месяц|день|время|причин|последств/i,"этапы шаги таймлайн хронология процесс последовательность дорожная карта история"],
  [/приложен|интерфейс|сервис|сайт|платформ|аккаунт|экран|настройк|кнопк|телефон|смартфон|компьютер|windows|ios|android|мессенджер|сообщен|чат|пользоват|вход|регистрац|профил|подписк|браузер|программ|систем|операцион/i,"интерфейс приложение экран смартфон компьютер окно настройки кнопки меню аккаунт"],
  [/заряд|батаре|аккумулятор|энерг|питани/i,"батарея заряд аккумулятор энергия питание процент"],
  [/безопас|защит|парол|биометр|лиц|распознав/i,"безопасность защита пароль лицо сканирование биометрия"],
  [/папк|файл|документ|хранилищ/i,"папка файлы документы хранилище"],
  [/поиск|найти|искать/i,"поиск лупа search"],
  [/уведом|оповещ|сообщен|звонок/i,"уведомление колокольчик сообщение звонок"],
  [/лайк|нрав|сердц|любов/i,"сердце лайк избранное любовь"],
  [/провер|готов|успеш|подтверж|галоч/i,"галочка проверка успех подтверждение"],
  [/видео|ролик|съемк|монтаж|камера/i,"видео камера монтаж воспроизведение"],
  [/музык|песн|аудио|звук/i,"музыка аудио звук ноты"],
  [/дизайн|макет|рисован|график|иллюстрац/i,"дизайн рисование кисть палитра вектор"],
  [/корзин|покуп|заказ|доставк|магазин/i,"покупки корзина доставка магазин ecommerce"],
  [/время|час|таймер|дата|расписан/i,"часы время таймер календарь расписание"]
 ];
 function semanticQuery(text){
  const value=String(text||"").toLocaleLowerCase("ru").replace(/ё/g,"е");
  return value+" "+semanticRules.filter(([re])=>re.test(value)).map(([,words])=>words).join(" ");
 }
 function semanticScore(query,label){
  const q=assetWords(query),a=assetWords(label);if(!q.length||!a.length)return 0;
  const unique=[...new Set(q)];let score=0,matched=0;
  for(const word of unique){
   if(a.some(x=>x===word)){score+=3;matched++;}
   else if(word.length>3&&a.some(x=>x.length>3&&(x.startsWith(word)||word.startsWith(x)))){score+=1.35;matched++;}
  }
  const phrase=String(label||"").toLocaleLowerCase("ru").replace(/ё/g,"е");
  const normalized=String(query||"").toLocaleLowerCase("ru").replace(/ё/g,"е");
  if(phrase.length>3&&normalized.includes(phrase))score+=8;
  return score+(matched>=2?matched*.35:0);
 }
 function explicitBrandMatch(text,label,slug){
  const source=String(text||"").toLocaleLowerCase("ru").replace(/ё/g,"е");
  const names=[label,slug,...(brandAliases[String(slug||"").toLowerCase()]||[]),...(brandAliases[String(label||"").toLowerCase()]||[])].filter(Boolean);
  for(const name of names){
   const value=String(name).toLocaleLowerCase("ru").replace(/ё/g,"е").trim();if(value.length<2)continue;
   const escaped=value.replace(/[.*+?^\${}()|[\]\\]/g,"\\$&").replace(/[-_]+/g,"[\\s-]*");
   if(new RegExp("(^|[^\\p{L}\\p{N}])"+escaped+"($|[^\\p{L}\\p{N}])","iu").test(source))return true;
  }
  return false;
 }
 async function loadIconCatalog(){
  if(iconCatalog.length)return iconCatalog;
  try{const response=await fetch("https://generativeicons.com/catalog.json");if(!response.ok)throw Error("Каталог иконок недоступен");const data=await response.json();iconCatalog=data.icons||[];}catch(error){console.warn("Не удалось загрузить каталог иконок для автоподбора",error);}
  return iconCatalog;
 }
 async function prepareAutomaticVisuals(){
   usedAutomaticAssets.clear();
   const uiFrame=await loadUiLibrary().catch(()=>null),lib=await loadInfographicLibrary().catch(()=>({templates:[]})),templates=lib?.templates||[];
   const uiItems=[...(uiFrame?.contentDocument?.querySelectorAll(".stage")||[])].map(stage=>({stage,label:(stage.querySelector(".label")?.textContent||"").trim()})).filter(x=>x.label);
   const icons=await loadIconCatalog().catch(()=>[]);
   let previousKind="";
   // Сцены, где элемент уже выбран (вручную, из черновика или раньше автоматически), не трогаем.
   scenes.forEach(scene=>{if(scene.visualDecided||scene.manualVisual){if(scene.visualType==="infographic"&&scene.libraryName)usedAutomaticAssets.add("i:"+scene.libraryName);if(scene.visualType==="ui"&&scene.libraryName)usedAutomaticAssets.add("ui:"+String(scene.libraryName).replace(/^\d+\.\s*/,"").trim());if(scene.iconId)usedAutomaticAssets.add("icon:"+scene.iconId);}});
   for(let i=0;i<scenes.length;i++){
    const scene=scenes[i];
    if(scene.visualDecided||scene.manualVisual){previousKind=scene.visualType||"";continue;}
    const raw=String(scene.text||""),plain=raw.replace(/\[([^\]]+)\]/g,"$1"),aiVisual=scene.aiVisual||{};
    scene.visualDecided=true;
    // Match every scene against all available library and uploaded logo names.
   const requestedBrands=(scene.aiBrands||[]).map(brand=>typeof brand==="string"?brand:brand?.name).filter(Boolean);
   if(aiVisual.kind==="logo"&&aiVisual.name)requestedBrands.push(aiVisual.name);
   {
    const frame=await loadLogoLibrary().catch(()=>null),cards=frame?await waitForLibraryCards(frame,".brand-logo-card"):[];
    const brand=cards.map(card=>{const label=(card.querySelector(".brand-logo-name-input")?.value||card.dataset.brand||card.querySelector(".brand-logo-name")?.textContent||"").trim();return {card,label,slug:label.toLowerCase()};}).filter(x=>x.label&&(explicitBrandMatch(plain,x.label,x.slug)||requestedBrands.some(name=>String(name).toLowerCase()===x.slug||explicitBrandMatch(name,x.label,x.slug)))).sort((a,b)=>b.label.length-a.label.length)[0];
    if(brand){
     let sources=[];try{const resolved=await frame.contentWindow?.clipviLogoSources?.(brand.label);if(resolved?.user)sources.push(resolved.user);if(Array.isArray(resolved?.urls))sources.push(...resolved.urls);}catch(error){console.warn("Logo source lookup failed",brand.label,error);}
     const cardImage=brand.card.querySelector("img");if(cardImage?.currentSrc)sources.push(cardImage.currentSrc);if(cardImage?.src)sources.push(cardImage.src);
     let source="";
     for(const candidate of [...new Set(sources.filter(Boolean))]){try{const probe=new Image();probe.crossOrigin="anonymous";probe.src=candidate;await Promise.race([probe.decode(),new Promise((_,reject)=>setTimeout(()=>reject(Error("logo timeout")),4500))]);if(probe.naturalWidth>0){source=candidate;break;}}catch(_){}}
     if(source){scene.logoSrc=source;scene.logoName=brand.label;scene.visualType="logo";scene.libraryHtml=null;scene.libraryImage=null;scene.iconSrc=null;scene.iconId=null;usedAutomaticAssets.add("logo:"+brand.slug);if(aiVisual.kind!=="infographic")continue;}
    }
   }
   
    const concepts=conceptsOf(raw,aiVisual.q||[]);
    const info=rankInfographic(concepts,templates,plain,usedAutomaticAssets)[0]||{score:-9},ui=rankUi(concepts,uiItems,usedAutomaticAssets)[0]||{score:-9},ico=rankIcons(concepts,icons,usedAutomaticAssets)[0]||{score:-9};
    const hint=String(aiVisual.kind||""),again=kind=>previousKind===kind?.7:0;
    const options=[["infographic",info.score+(hint==="infographic"?5:0)-again("infographic"),2.2],["ui",ui.score+(hint==="ui"?2:0)-again("ui"),2.4],["icon",ico.score+(hint==="icon"?2:0)-again("icon"),2]].filter(o=>o[1]>=o[2]).sort((a,b)=>(b[1]-b[2])-(a[1]-a[2]));
    const pick=options[0]?.[0]||"";previousKind=pick;
    if(pick==="infographic"){const t=info.item,values=fillSlotsLocal(extractSlots(t.html),raw,aiVisual.facts||[]);scene.libraryImage=null;scene.libraryHtml=applySlotValues(t.html,values);scene.libraryName=t.name;scene.libraryTemplate=t.name;scene.aiVisualSlots=values;scene.visualType="infographic";scene.iconId=null;scene.iconSrc=null;usedAutomaticAssets.add("i:"+t.name);continue;}
    if(pick==="ui"){const item=ui.item;scene.libraryImage=null;scene.libraryHtml=item.stage.outerHTML;scene.libraryName=item.label;scene.visualType="ui";scene.iconId=null;scene.iconSrc=null;scene.logoSrc=null;usedAutomaticAssets.add("ui:"+item.label.replace(/^\d+\.\s*/,"").trim());continue;}
    if(pick==="icon"){const icon=ico.item;scene.iconId=icon.id;scene.iconSrc="https://generativeicons.com/assets/"+icon.id+".lottie";scene.iconName=icon.label||icon.name||icon.id;scene.visualType="icon";try{scene._iconPlayer=await createIconPlayer(scene.iconSrc);usedAutomaticAssets.add("icon:"+icon.id);}catch(error){console.warn("Не удалось загрузить иконку",icon.id,error);scene.iconId=null;scene.iconSrc=null;scene.visualType="";previousKind="";}}
   }
   await mountLivePreview();drawAt(position);
  }
  $("[data-video]").addEventListener("click",async()=>{
  if(!result)return;
  const button=$("[data-video]"),status=$("[data-msg]");
  button.disabled=true;stop();status.textContent="Собираю видео оригинальным движком ClipVi 0.4…";
  let stageView=null,audio=null,audioUrl=null;
  try{
    if(!window.ClipViStage?.mount)throw Error("Не загрузился движок ClipVi 0.4. Обнови страницу.");
    const stageSegments=result.segments.map((segment,index)=>{
      const scene=scenes[index]||{};
      const el=scene.visualType==="ui"?{kind:"ui",name:scene.libraryName,slots:[],html:scene.libraryHtml||undefined}
        :scene.visualType==="infographic"?{kind:"infographic",name:scene.libraryName,slots:[],html:scene.libraryHtml||undefined}
        :scene.visualType==="icon"?{kind:"icon",player:scene._iconPlayer}
        :{kind:"none"};
      const words=scene.subtitle?.words||[];
      const accents=(scene.subtitle?.keywords||[]).map(i=>words[i]).filter(Boolean);
      return {...segment,text:String(segment.text||"").replace(/\[([^\]]+)\]/g,"$1"),...(el?{el}:{}),...(scene.logoSrc&&scene.logoName?{brands:[{name:scene.logoName,src:scene.logoSrc}]}:{}),accents:[...(segment.accents||[]),...accents],backgroundIndex:Number.isInteger(Number(scene.bg))?Number(scene.bg):14,subtitlePreset:scene.subtitle?.preset,subtitleAccent:scene.subtitle?.accent};
    });
    const formatValue=$("[data-format]").value;
    const stageProject={
      title:result.title||"ClipsVi",
      seconds:duration,
      format:formatValue==="16:9"?"horizontal":formatValue==="1:1"?"square":"vertical",
      hasVoice:!!voiceBlob,
      audioBlob:voiceBlob||undefined,
      videoTheme:themeSettings(),
      libraryPlan:{background:"Плавный градиент"},
      script:{segments:stageSegments}
    };
    audio=new Audio();
    if(voiceBlob){
      audioUrl=URL.createObjectURL(voiceBlob);audio.src=audioUrl;audio.preload="auto";
      await new Promise(resolve=>{
        if(audio.readyState>=1)return resolve();
        audio.addEventListener("loadedmetadata",resolve,{once:true});
        setTimeout(resolve,4000);
      });
    }
    stageView=document.createElement("div");
    stageView.style.cssText="position:fixed;left:-20000px;top:0;width:720px;height:1280px;opacity:.01;pointer-events:none;overflow:hidden";
    document.body.appendChild(stageView);
    const playProxy=document.createElement("button"),exportProxy=document.createElement("button");
    await window.ClipViStage.mount(stageView,stageProject,audio,playProxy,exportProxy,status);
    window.__clipviLastExport=null;
    await stageView._clipviExport();
    const blob=window.__clipviLastExport?.blob;
    if(!blob)throw Error(status.textContent||"Движок не вернул готовый видеофайл.");
    const saved={id:editingProjectId||(crypto.randomUUID?crypto.randomUUID():String(Date.now())),title:stageProject.title,createdAt:editingProjectCreatedAt||Date.now(),duration,format:formatValue,segments:result.segments.map(x=>({...x})),editableDraft:draftSnapshot(),video:blob};
    await saveProject(saved);
    const stored=await listProjects();
    if(!stored.some(item=>item.id===saved.id))throw Error("Видео скачано, но не подтвердилось сохранение в проектах.");
    window.dispatchEvent(new CustomEvent("clipsvi:projects-updated"));
    status.textContent="Видео собрано оригинальным движком ClipVi 0.4 и сохранено в «Проектах».";
  }catch(error){
    status.textContent=String(error.message||error).slice(0,220);
  }finally{
    if(audio)audio.pause();
    if(audioUrl)URL.revokeObjectURL(audioUrl);
    if(stageView)stageView.remove();
    button.disabled=false;
  }
});
 const observer=new MutationObserver(()=>{if(root.isConnected){const modal=root.querySelector(".scene-editor-modal");if(modal&&modal.parentNode!==document.body)document.body.appendChild(modal);return;}if(!root.isConnected){clearTimeout(saveTimer);if(!restoring)saveDraft(draftSnapshot()).catch(e=>console.warn("Draft flush failed",e));stop();if(audioUrl)URL.revokeObjectURL(audioUrl);if(voicePreviewUrl)URL.revokeObjectURL(voicePreviewUrl);if(previewAudio)previewAudio.pause();libraryFrame?.remove();Object.values(assetFrames).forEach(frame=>frame?.remove());scenes.forEach(scene=>scene._iconPlayer?.remove());observer.disconnect();}});observer.observe(root.parentNode||document.body,{childList:true,subtree:true});return root;
}