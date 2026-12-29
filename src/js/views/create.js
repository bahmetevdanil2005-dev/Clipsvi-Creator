import { createNewInfographics } from '../components/new-infographics.js?v=video-1';
import { selectAutoInfographic } from '../auto-infographic.js?v=concise-2';
import '../components/motion-backgrounds.js';
import { createSubtitleLibrary } from '../components/subtitles.js';
import { saveDraft, loadDraft, saveProject, listProjects, saveEditableProject } from '../project-store.js?v=projects-2';
import {makeClipId,scenesToClips,splitSubtitleClip,updateClipTiming,snapClipBounds,timelineTimeFromClientX,applyNarrationTimings} from '../timeline-model.js?v=timing-fix-1';
import { ensureFonts, themeFontNames, accentStyle } from '../fonts.js';
import { conceptsOf, rankUi, rankInfographic, rankIcons, extractSlots, applySlotValues, fillSlotsLocal, slotLimit, ensureAccentMark } from '../visual-match.js';
const WORKER_URL="https://video-radar-api.bahmetevdanil2005.workers.dev";
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
function wav(b64){const s=atob(b64),d=new Uint8Array(s.length);for(let i=0;i<s.length;i++)d[i]=s.charCodeAt(i);const b=new ArrayBuffer(44+d.length),v=new DataView(b),w=(o,t)=>{for(let i=0;i<t.length;i++)v.setUint8(o+i,t.charCodeAt(i));};w(0,"RIFF");v.setUint32(4,36+d.length,true);w(8,"WAVE");w(12,"fmt ");v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,24000,true);v.setUint32(28,48000,true);v.setUint16(32,2,true);v.setUint16(34,16,true);w(36,"data");v.setUint32(40,d.length,true);new Uint8Array(b,44).set(d);return new Blob([b],{type:"audio/wav"});}
function subtitleDisplay(value){return String(value||'').replace(/[\p{P}\u2212]/gu,(character,index,text)=>((character==='.'||character===',')&&/\p{N}/u.test(text[index-1]||'')&&/\p{N}/u.test(text[index+1]||''))||character==='%'||character==='@'?character:'');}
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
 <div class="create-preview-column"><div class="create-preview"><canvas data-canvas width="720" height="1280"></canvas><div class="create-live-stage" data-live-stage></div><div class="create-player" data-player><button type="button" data-play aria-label="Воспроизвести">▶</button><input data-seek type="range" min="0" max="1000" value="0" aria-label="Позиция видео"><span data-time>00:00 / 00:00</span></div></div><div class="create-script"><div class="create-script-head"><b>Сценарий</b><span data-count>Пока пусто</span></div><div data-segments class="create-segments"><p>Здесь появятся реплики.</p></div></div></div></div>`;
 const layout=root.querySelector('.create-layout'),controls=root.querySelector('.create-controls'),previewColumn=root.querySelector('.create-preview-column'),preview=root.querySelector('.create-preview'),scriptPanel=root.querySelector('.create-script');
 const player=root.querySelector('[data-player]');
 const screen=document.createElement('div');screen.className='editor-screen';screen.append(preview);layout.prepend(screen);
 const timeline=document.createElement('section');timeline.className='editor-timeline';timeline.innerHTML='<div class="editor-timeline-heading"><div class="timeline-heading-main"><b>Таймлайн</b><div class="timeline-history"><button type="button" data-history-undo title="Отменить · Ctrl+Z" aria-label="Отменить" disabled><i data-lucide="undo-2"></i></button><button type="button" data-history-redo title="Повторить · Ctrl+Y" aria-label="Повторить" disabled><i data-lucide="redo-2"></i></button></div></div><div class="timeline-zoom" aria-label="Масштаб таймлайна"><button type="button" data-zoom-out aria-label="Уменьшить масштаб" title="Уменьшить масштаб"><i data-lucide="minus"></i></button><input data-zoom type="range" min="100" max="3200" step="25" value="100" aria-label="Масштаб таймлайна"><button type="button" data-zoom-in aria-label="Увеличить масштаб" title="Увеличить масштаб"><i data-lucide="plus"></i></button><output data-zoom-value>100%</output></div></div><div class="editor-tracks" data-timeline><div class="editor-empty">Сцены появятся после создания сценария</div></div>';screen.after(timeline);screen.after(player);
 const generationOverlay=document.createElement('div');generationOverlay.className='generation-overlay';generationOverlay.hidden=true;generationOverlay.setAttribute('role','status');generationOverlay.innerHTML=`<canvas class="generation-dot-canvas" aria-hidden="true"></canvas><div class="generation-status"><span class="generation-status-dot" aria-hidden="true"></span><span data-generation-label>Создаём видео</span></div>`;preview.append(generationOverlay);
 let generationJobs=0,generationFrame=0,generationLastPaint=0;
 const dotsCanvas=generationOverlay.querySelector('canvas'),dotsContext=dotsCanvas.getContext('2d');
 const generationHash=(x,y)=>{const value=Math.sin(x*127.1+y*311.7)*43758.5453;return value-Math.floor(value);};
 function generationNoise(x,y){const a=Math.floor(x),b=Math.floor(y);let u=x-a,v=y-b;u=u*u*(3-2*u);v=v*v*(3-2*v);const lerp=(p,q,k)=>p+(q-p)*k;return lerp(lerp(generationHash(a,b),generationHash(a+1,b),u),lerp(generationHash(a,b+1),generationHash(a+1,b+1),u),v);}
 function paintGenerationDots(now){
  if(!generationJobs)return;const rect=dotsCanvas.getBoundingClientRect(),width=Math.round(rect.width),height=Math.round(rect.height);
  if(width&&height){const scale=Math.min(devicePixelRatio||1,1.25),w=Math.round(width*scale),h=Math.round(height*scale);if(dotsCanvas.width!==w||dotsCanvas.height!==h){dotsCanvas.width=w;dotsCanvas.height=h;}
   const c=dotsContext;c.setTransform(scale,0,0,scale,0,0);c.clearRect(0,0,width,height);const spacing=width/44,time=now/1000,paths=Array.from({length:24},()=>new Path2D());
   for(let j=0;j*spacing<height;j++)for(let i=0;i<44;i++){
    const cloud=generationNoise(i*.09+time*.35,j*.09-time*.22),wave=generationNoise(i*.16-time*.7,j*.16+time*.45);
    let q=Math.min(1,Math.max(0,(cloud*.65+wave*.35-.3)*2.2));q=q*q*(3-2*q);
    const path=paths[Math.min(23,Math.floor(q*24))],x=(i+.5)*spacing,y=(j+.5)*spacing,radius=spacing*(.045+q*.17);path.moveTo(x+radius,y);path.arc(x,y,radius,0,Math.PI*2);
   }
   const light=document.documentElement.dataset.theme==='light';paths.forEach((path,band)=>{const alpha=.14+.76*band/23;c.fillStyle=light?`rgba(40,107,230,${alpha})`:`rgba(164,210,255,${alpha})`;c.fill(path);});
  }
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches)generationFrame=requestAnimationFrame(generationTick);
 }
 function generationTick(now){generationFrame=0;if(!generationJobs)return;if(now-generationLastPaint>=50){generationLastPaint=now;paintGenerationDots(now);}else generationFrame=requestAnimationFrame(generationTick);}
 function beginGeneration(label){generationJobs++;selectionBox.hidden=true;generationOverlay.querySelector('[data-generation-label]').textContent=label;generationOverlay.hidden=false;preview.setAttribute('aria-busy','true');requestAnimationFrame(()=>{if(generationJobs){generationOverlay.classList.add('is-visible');if(!generationFrame)paintGenerationDots(performance.now());}});let done=false;return()=>{if(done)return;done=true;generationJobs=Math.max(0,generationJobs-1);if(generationJobs)return;cancelAnimationFrame(generationFrame);generationFrame=0;generationOverlay.classList.remove('is-visible');preview.removeAttribute('aria-busy');setTimeout(()=>{if(!generationJobs){generationOverlay.hidden=true;if(selection&&!playing)showSelection();}},350);};}
 timeline.querySelector('[data-history-undo]').addEventListener('click',()=>stepHistory(false));timeline.querySelector('[data-history-redo]').addEventListener('click',()=>stepHistory(true));
 timeline.querySelector('[data-zoom-out]').addEventListener('click',()=>setTimelineZoom(timelineZoom/1.5));timeline.querySelector('[data-zoom-in]').addEventListener('click',()=>setTimelineZoom(timelineZoom*1.5));timeline.querySelector('[data-zoom]').addEventListener('input',e=>setTimelineZoom(Number(e.target.value)/100));timeline.querySelector('[data-timeline]').addEventListener('scroll',e=>{updateTimelinePlayhead(position);e.currentTarget.classList.toggle('is-scrolled',e.currentTarget.scrollLeft>1);e.currentTarget.style.setProperty('--timeline-scroll',e.currentTarget.scrollLeft+'px');scheduleWaveformPaint();},{passive:true});timeline.querySelector('[data-timeline]').addEventListener('pointerover',scheduleTimelineLabelFit);timeline.querySelector('[data-timeline]').addEventListener('pointerout',scheduleTimelineLabelFit);timeline.querySelector('[data-timeline]').addEventListener('wheel',e=>{if(!e.ctrlKey&&!e.metaKey)return;e.preventDefault();setTimelineZoom(timelineZoom*(e.deltaY<0?1.2:1/1.2));},{passive:false});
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
 const $=s=>root.querySelector(s);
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
 let result=null,audioUrl=null,voiceBlob=null,previewAudio=null,liveStageView=null,liveStageMount=null,voicePreviewUrl=null,playTimer=0,playing=false,scrubbing=false,displayPosition=0,position=0,duration=30,scenes=[],trackClips=null,mediaClips=[],bgStates=new Map(),lastFrame=0,editingScene=-1,editorChoice=null,editorTab="background",assetFrames={},iconCatalog=[],restoring=false,editingProjectId=null,editingProjectCreatedAt=null,expandedScene=0,mediaReplaceId=null,timelineZoom=1,labelFitFrame=0,waveformPaintFrame=0,playheadOrigin=0,playheadWidth=0,timelineGutterWidth=160,selection=null,soloPlayback=null,trackStates={},audioPlayer=window.ClipsviAudio.player();
 const currentTheme=themeSettings();const fontPick=root.querySelector('[data-side-font]'),accentPick=root.querySelector('[data-side-accent]');
 const chooseOption=(select,value)=>{if(![...select.options].some(o=>o.value===value))select.add(new Option(value,value));select.value=value;};chooseOption(fontPick,currentTheme.font);chooseOption(accentPick,currentTheme.accentFont);setupCustomSelects();
 const paletteFields=[['backgrounds','base','Фон','#ffffff'],['backgrounds','glow','Фон · основной','#438cff'],['backgrounds','soft','Фон · дополнительный','#2563eb'],['subtitles','text','Текст субтитров','#080808'],['subtitles','accent','Акцент субтитров','#438cff'],['subtitles','outline','Обводка','#080808'],['infographic','surface','Карточка','#17243a'],['infographic','accent','Инфографика','#2563eb'],['infographic','data','Данные','#28c6b7'],['infographic','text','Текст карточек','#ffffff'],['icons','primary','Иконки','#2563eb']];
 const paletteRoot=root.querySelector('[data-palette-colors]');paletteFields.forEach(([group,key,label,fallback])=>{const el=document.createElement('label');el.className='palette-color';el.title=label;const input=document.createElement('input');input.type='color';input.value=currentTheme.palettes?.[group]?.[key]||fallback;input.dataset.group=group;input.dataset.key=key;input.setAttribute('aria-label',label);const text=document.createElement('span');text.textContent=label;el.append(input,text);paletteRoot.append(el);});
 const updateTheme=()=>{let settings={};try{settings=JSON.parse(localStorage.getItem('clipsvi-theme-settings-v1')||'{}')}catch{}settings.font=fontPick.value;settings.accentFont=accentPick.value;settings.palettes=settings.palettes||{};paletteRoot.querySelectorAll('input').forEach(input=>{settings.palettes[input.dataset.group]??={};settings.palettes[input.dataset.group][input.dataset.key]=input.value;});settings.accent=settings.palettes.backgrounds.glow;localStorage.setItem('clipsvi-theme-settings-v1',JSON.stringify(settings));ensureFonts(themeFontNames(settings)).then(()=>{if(result)mountLivePreview().then(()=>drawAt(position));}).catch(()=>{});};
 const syncPaletteFromStorage=event=>{if(event.key!=='clipsvi-theme-settings-v1'&&event.key!==null)return;const settings=themeSettings();paletteFields.forEach(([group,key,,fallback])=>{const input=paletteRoot.querySelector(`input[data-group="${group}"][data-key="${key}"]`);if(input)input.value=settings.palettes?.[group]?.[key]||fallback;});if(result)mountLivePreview().then(()=>drawAt(position)).catch(error=>console.warn('Не удалось обновить цвета видео',error));};
 window.addEventListener('storage',syncPaletteFromStorage);
 [fontPick,accentPick,...paletteRoot.querySelectorAll('input')].forEach(el=>el.addEventListener('change',updateTheme));root.querySelector('[data-side-listen]').addEventListener('click',()=>root.querySelector('[data-voice-preview]').click());
 root.querySelectorAll('[data-side-media]').forEach(input=>input.addEventListener('change',async()=>{const files=[...input.files];input.value='';if(!files.length){mediaReplaceId=null;return;}const replaceId=mediaReplaceId;mediaReplaceId=null;const mediaMode=await chooseMediaMode();if(!mediaMode)return;checkpoint();try{for(const file of files){const kind=file.type.startsWith('video/')?'video':file.type.startsWith('image/')?'image':null;if(!kind)throw Error('Неподдерживаемый файл: '+file.name);let length=5;if(kind==='video'){length=await new Promise((resolve,reject)=>{const video=document.createElement('video'),url=URL.createObjectURL(file);video.preload='metadata';video.onloadedmetadata=()=>{const d=video.duration;URL.revokeObjectURL(url);Number.isFinite(d)&&d>0?resolve(d):reject(Error('Не удалось определить длительность: '+file.name));};video.onerror=()=>{URL.revokeObjectURL(url);reject(Error('Браузер не поддерживает видео: '+file.name));};video.src=url;});}const total=result?duration:Number($('[data-seconds]').value)||30,start=Math.max(0,Math.min(position,total-.1));const old=replaceId&&mediaClips.find(c=>c.id===replaceId);if(old){old.file=file;old.kind=kind;old.name=file.name;old.end=Math.min(total,old.start+length);old.sourceDuration=length;old.sourceOffset=0;old.mode=mediaMode;old.radius=old.radius||0;}else mediaClips.push({id:crypto.randomUUID(),file,kind,name:file.name,start,end:Math.min(total,start+length),sourceDuration:kind==='video'?length:null,sourceOffset:0,mode:mediaMode,radius:0,edits:{}});}renderTimeline();persistDraft();if(result){await mountLivePreview();drawAt(position);}root.querySelector('[data-media-list]').textContent='Добавлено на дорожку: '+files.length;say('Файлы добавлены на дорожку.');}catch(error){renderTimeline();persistDraft();say(error.message,true);}}));
 const say=(t,err=false)=>{$("[data-msg]").textContent=t;$("[data-msg]").classList.toggle("is-error",err);};
 const blankButton=document.createElement('button');blankButton.type='button';blankButton.className='editor-blank-button';blankButton.textContent='Пустой проект';toolbar.append(blankButton);blankButton.addEventListener('click',async()=>{if(result){try{await flushDraft();}catch(e){say('Не удалось сохранить текущий проект.',true);return;}}resetHistory();stop();scenes.forEach(scene=>scene._iconPlayer?.remove());if(audioUrl)URL.revokeObjectURL(audioUrl);audioUrl=null;voiceBlob=null;previewAudio?.pause();previewAudio=null;mediaClips=[];trackClips=[];editingProjectId=null;editingProjectCreatedAt=null;duration=Number($('[data-seconds]').value)||30;position=0;result={title:'Новый проект',segments:[{text:'Текст субтитров'}]};scenes=buildScenes();makeSceneSubtitle(scenes[0],0);scenes[0].visualEdits={background:{hidden:true},subtitle:{hidden:true}};scenes[0].visualDecided=true;scenes[0].manualVisual=true;renderSegments();$('[data-voice]').disabled=$('[data-video]').disabled=false;await mountLivePreview();drawAt(0);persistDraft();say('Пустой проект создан. Добавьте элементы на дорожку.');});

 ensureFonts(themeFontNames(themeSettings())).then(()=>{if(root.isConnected)drawAt(position);}).catch(()=>{});
 function draftSnapshot(){return {projectId:editingProjectId,projectCreatedAt:editingProjectCreatedAt,title:result?.title||"",prompt:$("[data-prompt]").value,seconds:Number($("[data-seconds]").value),format:$("[data-format]").value,tone:$("[data-tone]").value,voice:$("[data-voice-select]").value,duration,mediaClips,trackStates,audioTracksMigrated:true,trackClips:trackClips?.map(({_player,...clip})=>clip)??null,segments:result?.segments||null,voiceBlob,scenes:scenes.map(scene=>({bg:scene.bg,preset:scene.subtitle?.preset,subtitleOverride:scene.subtitleOverride||null,accent:scene.subtitle?.accent,logoSrc:scene.logoSrc,logoName:scene.logoName,iconId:scene.iconId,iconSrc:scene.iconSrc,iconName:scene.iconName,libraryName:scene.libraryName,libraryDisplayName:scene.libraryDisplayName,libraryHtml:scene.libraryHtml,visualType:scene.visualType,aiVisualType:scene.aiVisualType,visualKeyword:scene.visualKeyword,libraryTemplate:scene.libraryTemplate,aiVisualSlots:scene.aiVisualSlots||null,visualEdits:scene.visualEdits||{},manualVisual:!!scene.manualVisual,visualDone:!!scene.visualDecided}))};}
 const history={undo:[],redo:[],busy:false};
 function historySnapshot(){return structuredClone({trackClips:trackClips?.map(({_player,...clip})=>clip)??null,mediaClips,duration});}
 function updateHistoryButtons(){timeline.querySelector("[data-history-undo]").disabled=history.busy||!history.undo.length;timeline.querySelector("[data-history-redo]").disabled=history.busy||!history.redo.length;}
 function checkpoint(){if(restoring||history.busy)return;history.undo.push(historySnapshot());if(history.undo.length>50)history.undo.shift();history.redo.length=0;updateHistoryButtons();}
 function resetHistory(){history.undo.length=0;history.redo.length=0;updateHistoryButtons();}
 async function stepHistory(redo){if(history.busy)return;const from=redo?history.redo:history.undo,to=redo?history.undo:history.redo;if(!from.length)return;history.busy=true;const snapshot=from.pop();to.push(historySnapshot());updateHistoryButtons();try{stop();(trackClips||[]).forEach(clip=>clip._player?.remove());trackClips=snapshot.trackClips;mediaClips=snapshot.mediaClips;duration=snapshot.duration??duration;position=Math.min(position,duration);clearSelection();closeSubtitleEditor();renderTimeline();await hydrateTrackIcons();if(result){await mountLivePreview();drawAt(position);}persistDraft();say(redo?'Действие повторено.':'Действие отменено.');}catch(error){say('Не удалось восстановить изменение: '+error.message,true);}finally{history.busy=false;updateHistoryButtons();}}
 const historyKey=e=>{if(!root.isConnected||!(e.ctrlKey||e.metaKey)||e.altKey||e.defaultPrevented)return;const target=e.target;if(target?.isContentEditable||/^(INPUT|TEXTAREA|SELECT)$/.test(target?.tagName||''))return;const key=e.code==='KeyZ'?'z':e.code==='KeyY'?'y':e.key.toLowerCase(),redo=key==='y'||(key==='z'&&e.shiftKey);if(key!=='z'&&key!=='y')return;e.preventDefault();stepHistory(redo);};document.addEventListener('keydown',historyKey,true);
 let saveTimer=0;
 function ensureProjectIdentity(){if(!editingProjectId){editingProjectId=crypto.randomUUID?crypto.randomUUID():String(Date.now())+'-'+Math.random().toString(36).slice(2);editingProjectCreatedAt=Date.now();}}
 let saveQueue=Promise.resolve();
 function flushDraft(){if(restoring)return Promise.resolve();clearTimeout(saveTimer);saveTimer=0;const meaningful=!!(result?.segments?.length||$('[data-prompt]').value.trim()||mediaClips.length);if(meaningful)ensureProjectIdentity();const draft=draftSnapshot(),id=draft.projectId,createdAt=draft.projectCreatedAt;saveQueue=saveQueue.catch(()=>{}).then(async()=>{await saveDraft(draft);if(meaningful){await saveEditableProject({id,title:draft.title||draft.prompt.trim().slice(0,80)||'Новый проект',createdAt,updatedAt:Date.now(),duration:draft.duration||draft.seconds,format:draft.format,editableDraft:draft});window.parent.postMessage({type:'clipsvi:projects-updated'},location.origin);}});return saveQueue;}
 function persistDraft(){if(restoring)return;clearTimeout(saveTimer);saveTimer=setTimeout(()=>flushDraft().catch(e=>{console.warn('Draft save failed',e);say('Не удалось сохранить проект. Проверьте свободное место.',true);}),180);}
 window.addEventListener('pagehide',()=>{if(saveTimer&&!restoring)flushDraft().catch(e=>console.warn('Draft flush failed',e));});
 async function restoreDraft(){let hadDraft=false;try{const draft=await loadDraft();if(!draft)return;hadDraft=true;restoring=true;trackStates=draft.trackStates||{};mediaClips=Array.isArray(draft.mediaClips)?draft.mediaClips:[];trackClips=Array.isArray(draft.trackClips)?draft.trackClips.flatMap(clip=>clip.kind==='subtitle'?splitSubtitleClip(clip):[clip]):null;renderTimeline();editingProjectId=draft.projectId||null;editingProjectCreatedAt=draft.projectCreatedAt||null;$("[data-prompt]").value=draft.prompt||"";$("[data-seconds]").value=String(draft.seconds||30);$("[data-format]").value=draft.format||"9:16";$("[data-tone]").value=localStorage.getItem("clipsvi-video-tone")||draft.tone||"Живой и уверенный";$("[data-voice-select]").value=localStorage.getItem("clipsvi-video-voice")||draft.voice||"Kore";root.querySelectorAll(".create-label select").forEach(select=>select.dispatchEvent(new Event("change")));if(draft.segments?.length){result={title:draft.title||draft.prompt||"Мой проект",segments:draft.segments.map(x=>({text:x.text}))};duration=Number(draft.duration||draft.seconds||30);const lib=await loadInfographicLibrary();scenes=buildScenes();for(let i=0;i<scenes.length;i++){const scene=scenes[i],saved=draft.scenes?.[i]||{};Object.assign(scene,{bg:saved.bg??scene.bg,logoSrc:saved.logoSrc||null,logoName:saved.logoName||"",iconId:saved.iconId||null,iconSrc:saved.iconSrc||null,iconName:saved.iconName||"",libraryName:saved.libraryName||"",libraryDisplayName:saved.libraryDisplayName||"",libraryTemplate:saved.libraryTemplate||saved.libraryName||null,visualType:saved.visualType||"",aiVisualType:saved.aiVisualType||"",visualKeyword:saved.visualKeyword||"",aiVisualSlots:saved.aiVisualSlots||null,visualEdits:saved.visualEdits||{},manualVisual:!!saved.manualVisual,visualDecided:!!(saved.visualDone||saved.manualVisual||saved.visualType)});if(saved.libraryHtml){const frame=await loadUiLibrary(),doc=frame?.contentDocument,styles=[...(doc?.querySelectorAll("style")||[])].map(n=>n.textContent).join("\\n");scene.libraryHtml=saved.libraryHtml;scene.libraryImage=null;}else if(saved.libraryName){const t=lib.templates.find(x=>x.name===saved.libraryName);if(t){scene.libraryImage=null;scene.libraryName=t.name;scene.libraryTemplate=t.name;if(saved.visualType==="infographic")scene.libraryHtml=saved.libraryHtml||t.html;}}makeSceneSubtitle(scene,i);scene.subtitle.preset=saved.preset||scene.subtitle.preset;scene.subtitleOverride=saved.subtitleOverride||null;scene.subtitle.accent=saved.accent||scene.subtitle.accent;if(scene.iconSrc){const player=document.createElement("dotlottie-wc");player.setAttribute("src",scene.iconSrc);player.setAttribute("autoplay","");player.setAttribute("loop","");player.style.cssText="position:fixed;left:-10000px;top:0;width:180px;height:180px";document.body.appendChild(player);scene._iconPlayer=player;}}voiceBlob=draft.voiceBlob||null;if(voiceBlob){if(audioUrl)URL.revokeObjectURL(audioUrl);audioUrl=URL.createObjectURL(voiceBlob);if(!Array.isArray(draft.trackClips)||!draft.audioTracksMigrated){const len=await audioDuration(voiceBlob);(trackClips??=scenesToClips(scenes,duration)).push({id:makeClipId(),kind:"voice",name:"Озвучка",file:voiceBlob,start:0,end:Math.min(duration,len),sourceDuration:len,sourceOffset:0,volume:1});}}renderSegments();$("[data-voice]").disabled=$("[data-video]").disabled=false;await prepareAutomaticVisuals();const refreshedInfoPanel=scenes.some(scene=>!scene.manualVisual&&scene.libraryHtml?.includes('is-auto-infographic'))?createNewInfographics({restoreSelection:false}):null;scenes.forEach((scene,index)=>{if(scene.manualVisual||!scene.libraryHtml?.includes('is-auto-infographic'))return;const updated=selectAutoInfographic(scene.text,'infographic',index,refreshedInfoPanel);if(!updated||updated.id!==scene.libraryName)return;scene.libraryHtml=updated.html;(trackClips||[]).filter(clip=>clip.kind==='visual'&&clip.sourceSceneIndex===index&&clip.name===updated.id&&clip.html?.includes('is-auto-infographic')).forEach(clip=>{clip.html=updated.html;});});if(!trackClips)trackClips=scenesToClips(scenes,duration);const oldVoice=trackClips.find(c=>c.kind==='voice'&&c.name==='Озвучка'&&!c.syncVersion&&!c.manuallyTimed&&Math.abs(c.start||0)<.01&&Math.abs(c.sourceOffset||0)<.01&&Math.abs(c.end-c.sourceDuration)<.05);if(oldVoice&&voiceBlob){try{await alignWithAudioPauses(voiceBlob);applyNarrationTimings(trackClips,scenes);oldVoice.syncVersion=2;}catch(error){console.warn('Не удалось обновить синхронизацию озвучки',error);}}await hydrateTrackIcons();await mountLivePreview();renderTimeline();drawAt(0);say("");}}catch(e){console.warn("Draft restore failed",e);}finally{restoring=false;if(hadDraft)persistDraft();}}


 let libraryFrame=null,libraryReady=null,uiReady=null,logoReady=null;
 function loadInfographicLibrary(){return Promise.resolve({templates:[]});}
 function addAssetFrame(key,url){const frame=document.createElement("iframe");frame.title=key;frame.tabIndex=-1;frame.style.cssText="position:fixed;left:-12000px;top:0;width:1200px;height:1200px;opacity:0;pointer-events:none;border:0";frame.src=new URL(url,import.meta.url).href;document.body.appendChild(frame);assetFrames[key]=frame;return new Promise(resolve=>{frame.addEventListener("load",()=>resolve(frame),{once:true});setTimeout(()=>resolve(frame),10000);});}
 function loadUiLibrary(){return uiReady||(uiReady=addAssetFrame("ui","../../../ui-reference.html?v=ui-fix-20261220"));}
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
 function buildScenes(){const api=window.ClipViMotionBackgrounds;const count=api?.count||25;const saved=selectedBg();const chosen=saved===null?null:Number(saved);const pool=Array.from({length:count},(_,i)=>i+14);for(let i=pool.length-1;i>0;i--){const j=choose(i+1);[pool[i],pool[j]]=[pool[j],pool[i]];}return result.segments.map((seg,i)=>{const text=seg.text.toLowerCase();let visual="none",glyph="",title="",value="",detail="";if(/(процент|%|рост|сниз|увелич|доля|выруч|доход|миллион|тысяч|числ|статист|в\s*\d)/i.test(text)){visual="infographic";glyph="↗";title="ЦИФРЫ И ФАКТЫ";const m=text.match(/\d+[.,]?\d*\s*%?/);value=m?m[0]:"";detail="показатель из сценария";}else if(/(приложен|сервис|сайт|интерфейс|нажми|кнопк|экран|настройк|смартфон|телефон|платформ|аккаунт)/i.test(text)){visual="ui";glyph="▣";title="ЦИФРОВОЙ ИНТЕРФЕЙС";}else if(/(время|год|месяц|день|час|секунд)/i.test(text)){glyph="◷";}else if(/(деньги|рубл|цена|стоим|оплат|бюджет)/i.test(text)){glyph="₽";}else if(/(идея|создал|изобрел|инновац|нейросет|искусственн)/i.test(text)){glyph="✦";}else if(/(безопас|защит|парол|данн)/i.test(text)){glyph="⌑";}else if(/(видео|ролик|съемк|монтаж)/i.test(text)){glyph="▶";}return({text:seg.text,subtitleText:cleanNarration(seg.text).replace(/\([^)]*\)/g,"").replace(/^\s*(?:озвучка|диктор|ведущий)\s*:\s*/i,"").trim(),visual,glyph,title,value,detail,bg:i<2&&chosen!==null&&chosen>=0&&chosen<14+count?chosen:pool[(Math.floor(i/2)+(chosen!==null&&chosen>=14?1:0))%pool.length],sub:selectedSub()});});}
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
  duration=Math.max(duration,totalDuration);const scale=1;
  scenes.forEach((scene,i)=>{const items=spokenScenes[i],range=ranges[i],length=range.end-range.start,weight=items.reduce((sum,item)=>sum+item.weight,0);let cursor=range.start,acc=0;const boundaries=[range.start];for(let n=0;n<items.length-1;n++){acc+=items[n].weight;const estimate=range.start+length*acc/weight;let best=null;for(const gap of gaps){if(gap>boundaries[n]+.06&&gap<range.end-.06&&Math.abs(gap-estimate)<.18&&(best===null||Math.abs(gap-estimate)<Math.abs(best-estimate)))best=gap;}const remaining=items.length-n-1,epsilon=Math.min(.001,length/(items.length*2));boundaries.push(Math.max(boundaries[n]+epsilon,Math.min(range.end-remaining*epsilon,best??estimate)));}boundaries.push(range.end);scene.subtitle.sceneStart=range.start*scale;scene.subtitle.sceneEnd=range.end*scale;scene.subtitle.timings=items.map((item,n)=>({start:boundaries[n]*scale-scene.subtitle.sceneStart,end:boundaries[n+1]*scale-scene.subtitle.sceneStart}));});
  return{audioDuration:totalDuration,gaps:gaps.length};
 }
 async function alignNarrationWords(rawAudio,text,seconds){
  const response=await fetch(WORKER_URL+'/align',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({audio:rawAudio,text}),signal:AbortSignal.timeout(90000)}),data=await response.json().catch(()=>({}));if(!response.ok)throw Error(data.error||'Сервис синхронизации недоступен');
  const normalize=value=>String(value||'').toLocaleUpperCase('ru-RU').replace(/[^\p{L}\p{N}]/gu,''),expected=scenes.flatMap(scene=>scene.subtitle?.words||[]),words=Array.isArray(data.words)?data.words:[];
  if(words.length!==expected.length)throw Error('Сервис вернул неполный список слов');let previousStart=-1,previousEnd=0;
  for(let i=0;i<words.length;i++){const w=words[i],start=Number(w.start),end=Number(w.end);if(normalize(w.text)!==normalize(expected[i])||!Number.isFinite(start)||!Number.isFinite(end)||(i>0&&(start<=previousStart||start<previousEnd-.15))||end<=start||start<0||end>seconds+.1)throw Error('Не удалось проверить временные метки слов');previousStart=start;previousEnd=end;}
  let at=0;for(const scene of scenes){const count=scene.subtitle?.words?.length||0;if(!count)continue;const part=words.slice(at,at+count),start=Number(part[0].start),end=Number(part[count-1].end);scene.subtitle.sceneStart=start;scene.subtitle.sceneEnd=end;scene.subtitle.timings=part.map(w=>({start:Number(w.start)-start,end:Number(w.end)-start}));at+=count;}
 }
 function makeSceneSubtitle(scene,index){
  const raw=String(scene.text),matches=[...raw.matchAll(/\[([^\]]+)\]/g)];
  const spoken=cleanNarration(raw).replace(/\[([^\]]+)\]/g,"$1").replace(/\([^)]*\)/g,"").replace(/^\s*(?:озвучка|диктор|ведущий)\s*:\s*/i,"").trim();
  const words=subtitleDisplay(spoken).toLocaleUpperCase("ru-RU").trim().split(/\s+/u).filter(Boolean),keywords=[];let cursor=0;
  for(const match of matches){const marked=subtitleDisplay(match[1].trim()).toLocaleUpperCase("ru-RU").trim().split(/\s+/u).filter(Boolean);for(const target of marked){const found=words.findIndex((word,i)=>i>=cursor&&word===target);if(found>=0){keywords.push(found);cursor=found+1;}}}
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
 function drawAt(seconds){if(!result||!scenes.length)return;let idx,local;if(scenes[0].subtitle?.sceneStart!=null){idx=scenes.findIndex(scene=>seconds<(scene.subtitle.sceneEnd??duration));if(idx<0)idx=scenes.length-1;local=seconds-(scenes[idx].subtitle.sceneStart||0);}else{const per=duration/scenes.length;idx=Math.min(scenes.length-1,Math.floor(seconds/per));local=seconds-idx*per;}const scene=scenes[idx];if(liveStageView?._clipviPaint){const stageSeconds=seconds;liveStageView._clipviPaint(stageSeconds,playing);position=seconds;syncPlayerPosition(seconds);return;}scenes.forEach((item,n)=>setOriginalStagePlayback(item,n===idx));const bgDelta=lastBackgroundTime<0?.033:Math.min(.1,Math.max(.033,Math.abs(seconds-lastBackgroundTime)));const updateBg=scene!==lastBackgroundScene||lastBackgroundTime<0||Math.abs(seconds-lastBackgroundTime)>=1/15;background(scene,seconds,updateBg,bgDelta);if(updateBg){lastBackgroundScene=scene;lastBackgroundTime=seconds;}if(idx>0){const fade=Math.min(1,local/.45);if(fade<1){ctx.fillStyle="rgba(237,243,252,"+(1-fade)+")";ctx.fillRect(0,0,canvas.width,canvas.height);}}drawVisualElement(scene,local);drawSubtitle(scene,local);position=seconds;syncPlayerPosition(seconds);}
 async function mountLivePreview(){
  if(!result||!scenes.length||!window.ClipViStage?.mount)return;
  await ensureFonts(themeFontNames(themeSettings())).catch(()=>{});
  const host=$("[data-live-stage]");if(!host)return;
  if(!previewAudio)previewAudio=new Audio();
  if(audioUrl&&previewAudio.src!==audioUrl){previewAudio.src=audioUrl;previewAudio.load();}
  if(liveStageView){liveStageView._ctrl?.destroy?.();liveStageView.remove();liveStageView=null;liveStageMount=null;}
  host.replaceChildren();clearSelection();
  const segments=result.segments.map((segment,index)=>{
   const scene=scenes[index]||{},words=scene.subtitle?.words||[];
   const accents=(scene.subtitle?.keywords||[]).map(i=>words[i]).filter(Boolean);
   let el;
   if(scene.visualType==="ui")el={kind:"ui",name:scene.libraryName,slots:[],html:scene.libraryHtml||undefined};else if(scene.visualType==="infographic")el={kind:"infographic",name:scene.libraryName,slots:[],html:scene.libraryHtml||undefined};
   else if(scene.visualType==="icon")el={kind:"icon",player:scene._iconPlayer};
   else el={kind:"none"};
   return{...segment,visualEdits:scene.visualEdits??(scene.visualEdits={}),text:String(segment.text||"").replace(/\[([^\]]+)\]/g,"$1"),el,backgroundHidden:!!scene.visualEdits?.background?.hidden,backgroundIndex:Number.isInteger(Number(scene.bg))?Number(scene.bg):14,subtitlePreset:scene.subtitle?.preset,subtitleOverride:scene.subtitleOverride,subtitleAccent:scene.subtitle?.accent,accents,
    ...(scene.logoSrc&&scene.logoName?{brands:[{name:scene.logoName,src:scene.logoSrc}]}:{})};
  });
  const fmt=$("[data-format]").value;
  const project={title:result.title||"ClipsVi",seconds:duration,format:fmt==="16:9"?"horizontal":fmt==="1:1"?"square":"vertical",hasVoice:!!voiceBlob,audioBlob:voiceBlob||undefined,videoTheme:themeSettings(),mediaClips,trackClips,trackStates,audioClips:trackClips,libraryPlan:{background:"Плавный градиент"},script:{segments}};
  liveStageView=document.createElement("div");liveStageView.className="create-live-stage-view";host.appendChild(liveStageView);
  const proxyPlay=document.createElement("button"),proxyExport=document.createElement("button");
  liveStageMount=window.ClipViStage.mount(liveStageView,project,previewAudio,proxyPlay,proxyExport,$("[data-msg]"));
  await liveStageMount;
  liveStageView._clipviPaint?.(position,playing);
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
  $("[data-time]").textContent=time(seconds)+" / "+time(duration);updateTimelinePlayhead(seconds);
 }
 function stop(){const wasSolo=!!soloPlayback,wasPlaying=playing;playing=false;cancelAnimationFrame(playTimer);if(previewAudio)previewAudio.pause();audioPlayer.sync(trackClips,trackStates,position,false);$("[data-play]").classList.remove("is-playing");soloPlayback=null;if(liveStageView?._ctrl)liveStageView._ctrl.solo=null;if((wasSolo||wasPlaying)&&result&&liveStageView?._ctrl){drawAt(position);showSelection();}}
 function restartPreviewRange(now){if(!soloPlayback)return;position=soloPlayback.start;displayPosition=position;lastFrame=now;audioPlayer.sync(trackClips,trackStates,position,true);drawAt(position);syncPlayerPosition(position);}
 function tick(now){if(!playing)return;const limit=soloPlayback?.end??duration,delta=lastFrame?Math.max(0,(now-lastFrame)/1000):0;lastFrame=now;const estimate=Math.min(limit,position+delta),voiceTime=audioPlayer.clock(trackClips,trackStates,estimate);position=voiceTime===null?estimate:Math.min(limit,voiceTime);if(position>=limit-.002){if(soloPlayback){restartPreviewRange(now);playTimer=requestAnimationFrame(tick);return;}position=duration;drawAt(position);stop();return;}audioPlayer.sync(trackClips,trackStates,position,true);if(!tick.lastDraw||now-tick.lastDraw>=16){tick.lastDraw=now;drawAt(position);}playTimer=requestAnimationFrame(tick);}
 function play(){if(!result)return;const clip=selection?.kind==='track'?(trackClips||[]).find(c=>c.id===selection.trackId&&!c.hidden):selection?.kind==='media'?mediaClips.find(c=>c.id===selection.mediaId&&!c.hidden):null;soloPlayback=clip?{kind:selection.kind,id:clip.id,start:clip.start,end:clip.end}:null;if(liveStageView?._ctrl)liveStageView._ctrl.solo=null;if(soloPlayback){position=soloPlayback.start;selectionBox.hidden=true;}else if(position>=duration)position=0;displayPosition=position;playing=true;lastFrame=0;tick.lastDraw=0;audioPlayer.sync(trackClips,trackStates,position,true);drawAt(position);$("[data-play]").classList.add("is-playing");playTimer=requestAnimationFrame(tick);}
 $("[data-play]").addEventListener("click",()=>playing?stop():play());
 const seekControl=$("[data-seek]");
 seekControl.addEventListener("pointerdown",()=>{scrubbing=true;});
 const endScrub=()=>{scrubbing=false;syncPlayerPosition(position);};
 window.addEventListener("pointerup",endScrub);
 seekControl.addEventListener("input",e=>{clearSelection();position=Number(e.target.value)/1000*duration;displayPosition=position;e.target.style.setProperty("--seek-progress",e.target.value/10+"%");if(previewAudio&&Number.isFinite(previewAudio.duration)&&previewAudio.duration>0)previewAudio.currentTime=Math.min(position,previewAudio.duration);drawAt(position);syncPlayerPosition(position);});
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
 resize();drawAt(0);restoreDraft().then(()=>{try{const newsPrompt=sessionStorage.getItem('clipsvi.pending-news-prompt');if(newsPrompt&&root.isConnected){const input=$('[data-prompt]');input.value=newsPrompt;sessionStorage.removeItem('clipsvi.pending-news-prompt');input.dispatchEvent(new Event('input',{bubbles:true}));input.focus({preventScroll:true});}}catch(error){console.warn('Не удалось перенести новость',error);}});syncFormatLayout();renderTimeline();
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
 function scheduleWaveformPaint(){if(waveformPaintFrame)return;waveformPaintFrame=requestAnimationFrame(()=>{waveformPaintFrame=0;root.querySelectorAll('[data-timeline] .audio-waveform').forEach(canvas=>canvas._drawWave?.());});}
 function scheduleTimelineLabelFit(){if(labelFitFrame)return;labelFitFrame=requestAnimationFrame(()=>{labelFitFrame=0;root.querySelectorAll('[data-timeline] .timeline-item-name').forEach(label=>{label.style.visibility=label.clientWidth>0&&label.scrollWidth<=label.clientWidth+1?'visible':'hidden';});});}
 function timelineGutter(){return timelineGutterWidth;}
 function updateTimelinePlayhead(seconds){const track=root.querySelector('[data-timeline]'),line=track?.querySelector('.timeline-playhead');if(!line)return;const clock=track.querySelector('[data-timeline-time]');if(clock)clock.textContent=time(seconds);const x=playheadOrigin+playheadWidth*Math.max(0,Math.min(1,seconds/Math.max(.001,duration)));line.style.left=x+'px';const hide=x-track.scrollLeft<timelineGutter();if(line.hidden!==hide)line.hidden=hide;line.setAttribute('aria-valuenow',String(Math.round(seconds*10)/10));line.setAttribute('aria-valuetext',time(seconds));}
 function seekFromTimeline(seconds){position=Math.max(0,Math.min(duration,seconds));displayPosition=position;const seek=root.querySelector('[data-seek]');if(seek)seek.value=String(Math.round(position/Math.max(.001,duration)*1000));if(previewAudio&&Number.isFinite(previewAudio.duration)&&previewAudio.duration>0)previewAudio.currentTime=Math.min(position,previewAudio.duration);drawAt(position);syncPlayerPosition(position);}
 function measureTimelinePlayhead(){const ruler=root.querySelector('[data-timeline] .timeline-ruler'),label=root.querySelector('[data-timeline] .timeline-label');playheadOrigin=ruler?.offsetLeft||0;playheadWidth=ruler?.offsetWidth||0;timelineGutterWidth=label?.offsetWidth||160;updateTimelinePlayhead(position);}
 function nearbyEdges(clip){const edges=[0,duration,position];for(const other of [...(trackClips||[]),...mediaClips])if(other!==clip&&!other.hidden){edges.push(other.start,other.end);}return edges;}
 function setTimelineZoom(value){const track=root.querySelector('[data-timeline]'),oldRuler=track.querySelector('.timeline-ruler'),viewport=track.clientWidth,label=track.querySelector('.timeline-label')?.getBoundingClientRect().width||160,oldWidth=oldRuler?.getBoundingClientRect().width||Math.max(1,viewport-label),anchor=Math.max(0,Math.min(1,(track.scrollLeft+viewport/2-label)/oldWidth));timelineZoom=Math.max(1,Math.min(32,Number(value)||1));timeline.querySelector('[data-zoom]').value=String(Math.round(timelineZoom*100));timeline.querySelector('[data-zoom-value]').textContent=Math.round(timelineZoom*100)+'%';renderTimeline();const width=track.querySelector('.timeline-ruler')?.getBoundingClientRect().width||oldWidth;track.scrollLeft=Math.max(0,label+anchor*width-viewport/2);}
 async function audioDuration(file){const ctx=new (window.AudioContext||window.webkitAudioContext)();try{return (await ctx.decodeAudioData(await file.arrayBuffer())).duration;}finally{await ctx.close();}}
 let audioImportKind='music';const audioInput=document.createElement('input');audioInput.type='file';audioInput.accept='audio/*';audioInput.multiple=true;audioInput.hidden=true;root.append(audioInput);audioInput.addEventListener('change',async()=>{const files=[...audioInput.files];audioInput.value='';if(!files.length)return;if(!result){say('Сначала создайте пустой проект или сценарий.',true);return;}try{checkpoint();for(const file of files){const length=await audioDuration(file),start=position;(trackClips??=[]).push({id:makeClipId(),kind:audioImportKind,name:file.name,file,start,end:start+length,sourceDuration:length,sourceOffset:0,volume:1});duration=Math.max(duration,start+length);}renderTimeline();persistDraft();await mountLivePreview();drawAt(position);say('Аудио добавлено на дорожку.');}catch(error){say(error.message||'Не удалось открыть аудиофайл.',true);}});
 const selectedClips=new Set();let clipClipboard=[];
 const clipKey=el=>el.dataset.trackId?'track:'+el.dataset.trackId:el.dataset.mediaId?'media:'+el.dataset.mediaId:null;
 function findSelectedClips(){return [...selectedClips].map(key=>{const [type,id]=key.split(':');return {type,clip:(type==='track'?(trackClips||[]):mediaClips).find(c=>c.id===id&&!c.hidden)};}).filter(x=>x.clip&&!trackStates[x.clip.kind]?.locked);}
 function paintMultiSelection(){root.querySelectorAll('[data-timeline] .timeline-item').forEach(el=>{if(selectedClips.has(clipKey(el)))el.classList.add('is-editing');});}
 const timelineSurface=timeline.querySelector('[data-timeline]');
 timelineSurface.addEventListener('pointerdown',e=>{const item=e.target.closest('.timeline-item'),key=item&&clipKey(item);if(!key||e.button!==0)return;const clicked=key.startsWith('track:')?(trackClips||[]).find(c=>c.id===item.dataset.trackId):mediaClips.find(c=>c.id===item.dataset.mediaId);if(clicked&&trackStates[clicked.kind]?.locked){e.preventDefault();e.stopImmediatePropagation();say('Дорожка заблокирована.');return;}if(e.target.closest('.clip-action,.clip-trim'))return;
  if(e.ctrlKey||e.metaKey||e.shiftKey){e.preventDefault();e.stopImmediatePropagation();if(selectedClips.has(key))selectedClips.delete(key);else{if(!selectedClips.size&&selection){const current=selection.kind==='track'?'track:'+selection.trackId:selection.kind==='media'?'media:'+selection.mediaId:null;if(current)selectedClips.add(current);}selectedClips.add(key);}updateActiveClip();paintMultiSelection();return;}
  if(selectedClips.size>1&&selectedClips.has(key)){e.preventDefault();e.stopImmediatePropagation();const clips=findSelectedClips(),original=clips.map(x=>({clip:x.clip,start:x.clip.start,end:x.clip.end})),lane=item.closest('.timeline-lane'),width=lane.getBoundingClientRect().width,x=e.clientX;let moved=false;item.setPointerCapture(e.pointerId);const move=ev=>{let delta=(ev.clientX-x)/width*duration;if(!moved&&Math.abs(ev.clientX-x)>3){checkpoint();moved=true;}if(!moved)return;delta=Math.max(-Math.min(...original.map(v=>v.start)),Math.min(duration-Math.max(...original.map(v=>v.end)),delta));for(const v of original){v.clip.start=v.start+delta;v.clip.end=v.end+delta;v.clip.manuallyTimed=true;}for(const el of timelineSurface.querySelectorAll('.timeline-item')){const found=clips.find(v=>clipKey(el)===v.type+':'+v.clip.id);if(found){el.style.left=(found.clip.start/duration*100)+'%';}}scheduleWaveformPaint();drawAt(position);};const end=()=>{item.removeEventListener('pointermove',move);item.removeEventListener('pointerup',end);item.removeEventListener('pointercancel',end);if(moved){persistDraft();renderTimeline();} };item.addEventListener('pointermove',move);item.addEventListener('pointerup',end);item.addEventListener('pointercancel',end);return;}
  selectedClips.clear();
 },true);
 const clipsKey=async e=>{if(!root.isConnected||e.target?.isContentEditable||/^(INPUT|TEXTAREA|SELECT)$/.test(e.target?.tagName||'')||!subtitleOverlay.hidden||root.querySelector('.editor-dialog-backdrop'))return;const key=e.code==='KeyA'?'a':e.code==='KeyC'?'c':e.code==='KeyV'?'v':e.key.toLowerCase(),mod=e.ctrlKey||e.metaKey;if(!selectedClips.size&&selection){const current=selection.kind==='track'?'track:'+selection.trackId:selection.kind==='media'?'media:'+selection.mediaId:null;if(current)selectedClips.add(current);}if(mod&&key==='a'){e.preventDefault();selectedClips.clear();for(const clip of trackClips||[])if(!clip.hidden&&!trackStates[clip.kind]?.locked)selectedClips.add('track:'+clip.id);for(const clip of mediaClips)if(!clip.hidden&&!trackStates[clip.kind]?.locked)selectedClips.add('media:'+clip.id);updateActiveClip();paintMultiSelection();say('Выбраны все доступные элементы: '+selectedClips.size+'.');}else if(mod&&key==='c'){const list=findSelectedClips();if(!list.length)return;e.preventDefault();clipClipboard=list.map(({type,clip})=>({type,clip:structuredClone(Object.fromEntries(Object.entries(clip).filter(([k])=>k!=='_player')))}));say('Элементы скопированы.');}else if(mod&&key==='v'&&clipClipboard.length){e.preventDefault();checkpoint();const first=Math.min(...clipClipboard.map(x=>x.clip.start)),last=Math.max(...clipClipboard.map(x=>x.clip.end)),pasteAt=position>=first&&position<last?last:position,shift=pasteAt-first;selectedClips.clear();for(const entry of clipClipboard){const clip=structuredClone(entry.clip);clip.id=makeClipId();const length=clip.end-clip.start;clip.start=Math.max(0,clip.start+shift);clip.end=clip.start+length;duration=Math.max(duration,clip.end);clip.manuallyTimed=true;(entry.type==='track'?(trackClips??=[]):mediaClips).push(clip);selectedClips.add(entry.type+':'+clip.id);}await hydrateTrackIcons();renderTimeline();persistDraft();if(result){await mountLivePreview();drawAt(position);}say('Элементы вставлены.');}else if((key==='delete'||key==='backspace')&&findSelectedClips().length){e.preventDefault();checkpoint();for(const {type,clip} of findSelectedClips()){clip._player?.remove();const list=type==='track'?trackClips:mediaClips;const index=list.indexOf(clip);if(index>=0)list.splice(index,1);}selectedClips.clear();clearSelection();renderTimeline();persistDraft();drawAt(position);}};
 document.addEventListener('keydown',clipsKey);
 function renderTimeline(){
  const track=root.querySelector('[data-timeline]'),savedScroll=track.scrollLeft,total=Math.max(.1,duration),steps=[.1,.2,.5,1,2,5,10,15,30,60,120].find(step=>total/step<=8*timelineZoom)||120;track.style.setProperty('--timeline-row-width',(timelineZoom*100)+'%');let ticks='';for(let i=0;i<=Math.floor(total/steps+1e-8);i++){const t=Math.round(i*steps*10)/10,sec=t%60,label=String(Math.floor(t/60)).padStart(2,'0')+':'+(steps<1?sec.toFixed(1).padStart(4,'0'):String(Math.floor(sec)).padStart(2,'0'));ticks+='<span class="timeline-tick" style="left:'+(t/total*100)+'%">'+label+'</span>';}
  track.innerHTML='<div class="timeline-row timeline-ruler-row"><span class="timeline-label"><span class="timeline-current-time" data-timeline-time aria-label="Текущий момент"></span></span><div class="timeline-ruler">'+ticks+'</div></div>';
  const rows=[['background','Фоны'],['subtitle','Субтитры'],['accent','Акцент'],['visual','Элементы'],['logo','Логотипы']];
  rows.forEach(([kind,label])=>{const clips=(trackClips||[]).filter(c=>c.kind===kind&&!c.hidden).sort((a,b)=>a.start-b.start);const layers=[];clips.forEach(clip=>{let layer=layers.find(group=>group.every(other=>other.end<=clip.start||other.start>=clip.end));if(!layer){layer=[];layers.push(layer);}layer.push(clip);});if(!layers.length)layers.push([]);layers.forEach((layer,rowIndex)=>{const row=document.createElement('div');row.className='timeline-row';const title=document.createElement('span');title.className='timeline-label';if(rowIndex===0){title.innerHTML='<span class="timeline-label-name"></span><button type="button" class="track-action" data-action="add" title="Добавить" aria-label="Добавить"><i data-lucide="plus"></i></button><button type="button" class="track-action" data-action="replace-all" title="Заменить на дорожке" aria-label="Заменить на дорожке"><i data-lucide="repeat-2"></i></button>';title.firstChild.textContent=label;const state=trackStates[kind]||(trackStates[kind]={});for(const [field,icon,on,off] of [['visible','eye','Показать дорожку','Скрыть дорожку'],['locked','lock','Заблокировать дорожку','Разблокировать дорожку']]){const button=document.createElement('button');button.type='button';button.className='track-action';const active=field==='visible'?state.visible!==false:!!state.locked;button.title=button.ariaLabel=active?off:on;button.innerHTML='<i data-lucide="'+(field==='visible'?(active?'eye':'eye-off'):(active?'lock':'unlock'))+'"></i>';button.onclick=()=>{state[field]=field==='visible'?state.visible===false:!state.locked;clearSelection();renderTimeline();liveStageView?._ctrl?.refresh();persistDraft();};title.append(button);}title.querySelector('[data-action=add]').onclick=()=>{if(!trackStates[kind]?.locked)openTrackLibrary(kind,false);};title.querySelector('[data-action=replace-all]').onclick=()=>{if(!trackStates[kind]?.locked)openTrackLibrary(kind,true);};}const lane=document.createElement('div');lane.className='timeline-lane media-lane';lane.classList.toggle('is-track-hidden',trackStates[kind]?.visible===false);lane.classList.toggle('is-track-locked',!!trackStates[kind]?.locked);row.append(title,lane);track.append(row);layer.forEach(clip=>{const item=document.createElement('div');item.className='timeline-item timeline-'+kind+' independent-clip';item.dataset.trackId=clip.id;item.setAttribute('role','button');item.tabIndex=0;item.title=clip.text||clip.name||label;item.innerHTML='<span class="clip-trim clip-trim-left" data-trim="left" title="Изменить начало"></span><span class="timeline-item-name"></span><span class="timeline-clip-actions"><span class="timeline-duration"></span><button type="button" class="clip-action" data-action="replace" title="Заменить" aria-label="Заменить"><i data-lucide="repeat-2"></i></button><button type="button" class="clip-action" data-action="delete" title="Удалить" aria-label="Удалить"><i data-lucide="trash-2"></i></button></span><span class="clip-trim clip-trim-right" data-trim="right" title="Изменить конец"></span>';item.querySelector('.timeline-item-name').textContent=clip.kind==='background'?'Фон':clip.text||clip.displayName||clip.name||label;const update=()=>{item.style.left=(clip.start/total*100)+'%';item.style.width=((clip.end-clip.start)/total*100)+'%';item.querySelector('.timeline-duration').textContent=(Math.round((clip.end-clip.start)*10)/10)+' с';};update();lane.append(item);item.querySelector('[data-action=replace]').onclick=e=>{e.stopPropagation();if(trackStates[kind]?.locked)return;openTrackLibrary(kind,false,clip.id);};item.querySelector('[data-action=delete]').onclick=e=>{e.stopPropagation();if(trackStates[kind]?.locked)return;removeTrackClip(clip.id);};item.addEventListener('pointerdown',e=>{if(e.button!==0||e.target.closest('.clip-action'))return;e.preventDefault();item.focus({preventScroll:true});selectTrackClip(clip.id);item.setPointerCapture(e.pointerId);const x=e.clientX,start=clip.start,end=clip.end,width=lane.getBoundingClientRect().width,op=e.target.dataset.trim;let moved=false;const move=ev=>{const dx=ev.clientX-x;if(!moved&&Math.abs(dx)>3){checkpoint();moved=true;}if(!moved)return;clip.start=start;clip.end=end;updateClipTiming(clip,op,dx/width*total,total);item.classList.toggle('is-snapped',snapClipBounds(clip,op,nearbyEdges(clip),8/width*total,total));update();scheduleTimelineLabelFit();};const up=()=>{item.removeEventListener('pointermove',move);item.removeEventListener('pointerup',up);item.removeEventListener('pointercancel',up);if(moved){item.classList.remove('is-snapped');clip.manuallyTimed=true;persistDraft();drawAt(position);renderTimeline();}else{selectTrackClip(clip.id);if(kind==='subtitle'||kind==='accent')openSubtitleEditor(clip.id);}};item.addEventListener('pointermove',move);item.addEventListener('pointerup',up);item.addEventListener('pointercancel',up);});item.addEventListener('keydown',e=>{if(e.target===item&&(e.key==='Enter'||e.key===' ')){e.preventDefault();selectTrackClip(clip.id);if(kind==='subtitle'||kind==='accent')openSubtitleEditor(clip.id);}});});});});
  const backgroundRow=track.querySelector('.timeline-row:not(.timeline-ruler-row)'),backgroundLane=backgroundRow?.querySelector('.timeline-lane');
  if(backgroundLane&&trackStates.background?.visible!==false){const backgrounds=(trackClips||[]).filter(c=>c.kind==='background'&&!c.hidden).sort((a,b)=>a.start-b.start);backgrounds.forEach((clip,index)=>{const previous=backgrounds[index-1];if(!previous||Math.abs(previous.end-clip.start)>=.06)return;const marker=document.createElement('button');marker.type='button';marker.className='timeline-transition-marker';marker.style.left=(clip.start/total*100)+'%';marker.title=marker.ariaLabel='Изменить переход';marker.disabled=!!trackStates.background?.locked;marker.addEventListener('pointerdown',e=>e.stopPropagation());marker.onclick=e=>{e.stopPropagation();const existing=root.querySelector('.transition-popup');if(existing){existing.dispatchEvent(new Event('transition-close'));if(existing.dataset.clipId===clip.id)return;}stop();const popup=document.createElement('div');popup.dataset.clipId=clip.id;popup.className='transition-popup';const label=document.createElement('label');label.textContent='Переход';const select=document.createElement('select');select.setAttribute('aria-label','Вид перехода');const options=[['auto','Автоматически'],['none','Без перехода'],['left','Влево'],['right','Вправо'],['up','Вверх'],['down','Вниз'],['dissolve','Растворение'],['zoom-in','Приближение'],['zoom-out','Отдаление'],['diagonal-up','По диагонали вверх'],['diagonal-down','По диагонали вниз'],['camera-left','Камера влево'],['camera-right','Камера вправо'],['camera-up','Камера вверх'],['camera-down','Камера вниз'],['camera-up-left','Камера вверх-влево'],['camera-up-right','Камера вверх-вправо'],['camera-down-left','Камера вниз-влево'],['camera-down-right','Камера вниз-вправо']];options.forEach(([value,text])=>select.add(new Option(text,value)));select.value=clip.transition||'auto';select.onchange=async()=>{checkpoint();clip.transition=select.value;if(select.value.startsWith('camera-'))clip.backgroundIndex=previous.backgroundIndex;persistDraft();popup.dispatchEvent(new Event('transition-close'));renderTimeline();await mountLivePreview();drawAt(position);};label.append(select);popup.append(label);const rect=marker.getBoundingClientRect();popup.style.left=Math.max(8,Math.min(innerWidth-220,rect.left-100))+'px';popup.style.top=Math.max(8,rect.top-85)+'px';root.append(popup);const close=()=>{document.removeEventListener('pointerdown',outside,true);popup.remove();};const outside=ev=>{if(!popup.contains(ev.target)&&ev.target!==marker)close();};popup.addEventListener('transition-close',close,{once:true});document.addEventListener('pointerdown',outside,true);select.focus();popup.addEventListener('keydown',ev=>{if(ev.key==='Escape'){ev.stopPropagation();close();}});};backgroundLane.append(marker);});}
  mediaClips.filter(clip=>!clip.hidden).forEach(clip=>{const row=document.createElement('div');row.className='timeline-row';const label=document.createElement('span');label.className='timeline-label';label.innerHTML='<span class="timeline-label-name"></span><button type="button" class="track-action" title="Добавить файл" aria-label="Добавить файл"><i data-lucide="plus"></i></button><button type="button" class="track-action" title="Заменить файл" aria-label="Заменить файл"><i data-lucide="repeat-2"></i></button>';label.firstChild.textContent=clip.kind==='video'?'Видео':'Фото';const state=trackStates[clip.kind]||(trackStates[clip.kind]={});for(const field of ['visible','locked']){const button=document.createElement('button');button.type='button';button.className='track-action';const active=field==='visible'?state.visible!==false:!!state.locked;button.title=button.ariaLabel=field==='visible'?(active?'Скрыть дорожку':'Показать дорожку'):(active?'Разблокировать дорожку':'Заблокировать дорожку');button.innerHTML='<i data-lucide="'+(field==='visible'?(active?'eye':'eye-off'):(active?'lock':'unlock'))+'"></i>';button.onclick=()=>{state[field]=field==='visible'?state.visible===false:!state.locked;clearSelection();renderTimeline();liveStageView?._ctrl?.refresh();persistDraft();};label.append(button);}const fileInput=root.querySelectorAll('[data-side-media]')[clip.kind==='video'?1:0];label.children[1].onclick=()=>{if(!state.locked){mediaReplaceId=null;fileInput.click();}};label.children[2].onclick=()=>{if(!state.locked){mediaReplaceId=clip.id;fileInput.click();}};const lane=document.createElement('div');lane.className='timeline-lane media-lane';lane.classList.toggle('is-track-hidden',state.visible===false);lane.classList.toggle('is-track-locked',!!state.locked);const item=document.createElement('div');item.setAttribute('role','button');item.tabIndex=0;item.className='timeline-item timeline-media';item.dataset.mediaId=clip.id;item.title=clip.name;item.innerHTML='<span class="clip-trim clip-trim-left" data-trim="left" title="Изменить начало"></span><span class="timeline-item-name"></span><span class="timeline-clip-actions"><span class="timeline-duration"></span><button type="button" class="clip-action" data-media-replace aria-label="Заменить файл" title="Заменить"><i data-lucide="repeat-2"></i></button><button type="button" class="clip-action" data-media-delete aria-label="Удалить файл" title="Удалить"><i data-lucide="trash-2"></i></button></span><span class="clip-trim clip-trim-right" data-trim="right" title="Изменить конец"></span>';item.querySelector('.timeline-item-name').textContent=clip.name;const update=()=>{item.style.left=(clip.start/total*100)+'%';item.style.width=((clip.end-clip.start)/total*100)+'%';item.querySelector('.timeline-duration').textContent=(Math.round((clip.end-clip.start)*10)/10)+' с';};update();lane.append(item);row.append(label,lane);track.append(row);item.querySelector('[data-media-replace]').onclick=e=>{e.stopPropagation();if(state.locked)return;mediaReplaceId=clip.id;fileInput.click();};item.querySelector('[data-media-delete]').onclick=e=>{e.stopPropagation();if(state.locked)return;checkpoint();clip.hidden=true;clip.file=null;clearSelection();liveStageView?._ctrl?.setTime(liveStageView._ctrl.cur.t,false);renderTimeline();persistDraft();};item.addEventListener('pointerdown',e=>{if(e.button!==0||e.target.closest('.clip-action'))return;e.preventDefault();item.focus({preventScroll:true});selectMedia(clip.id);item.setPointerCapture(e.pointerId);const x=e.clientX,start=clip.start,end=clip.end,offset=Number(clip.sourceOffset)||0,width=lane.getBoundingClientRect().width,trim=e.target.dataset.trim;let moved=false;const move=ev=>{const dx=ev.clientX-x;if(!moved&&Math.abs(dx)>3){checkpoint();moved=true;}if(!moved)return;const delta=dx/width*total;if(trim==='left'){const min=clip.kind==='video'?Math.max(0,start-offset):0;clip.start=Math.max(min,Math.min(end-.1,start+delta));item.classList.toggle('is-snapped',snapClipBounds(clip,'left',nearbyEdges(clip),8/width*total,total,{minStart:min}));if(clip.kind==='video')clip.sourceOffset=offset+clip.start-start;}else if(trim==='right'){const max=clip.kind==='video'?Math.min(total,start+(clip.sourceDuration||end-start)-offset):total;clip.end=Math.max(start+.1,Math.min(max,end+delta));item.classList.toggle('is-snapped',snapClipBounds(clip,'right',nearbyEdges(clip),8/width*total,total,{maxEnd:max}));}else{clip.start=Math.max(0,Math.min(total-(end-start),start+delta));clip.end=clip.start+(end-start);item.classList.toggle('is-snapped',snapClipBounds(clip,'move',nearbyEdges(clip),8/width*total,total));}update();scheduleTimelineLabelFit();};const up=()=>{item.removeEventListener('pointermove',move);item.removeEventListener('pointerup',up);item.removeEventListener('pointercancel',up);if(moved){item.classList.remove('is-snapped');persistDraft();drawAt(position);}else selectMedia(clip.id);};item.addEventListener('pointermove',move);item.addEventListener('pointerup',up);item.addEventListener('pointercancel',up);});item.addEventListener('keydown',e=>{if(e.target===item&&(e.key==='Enter'||e.key===' ')){e.preventDefault();selectMedia(clip.id);}});});
  for(const [kind,label] of [['voice','Озвучка'],['music','Музыка'],['effect','Эффекты']]){const clips=(trackClips||[]).filter(c=>c.kind===kind&&!c.hidden).sort((a,b)=>a.start-b.start),layers=[];for(const clip of clips){let layer=layers.find(a=>a.every(c=>c.end<=clip.start||c.start>=clip.end));if(!layer)layers.push(layer=[]);layer.push(clip);}if(!layers.length)layers.push([]);const state=trackStates[kind]||(trackStates[kind]={});layers.forEach((layer,rowIndex)=>{const row=document.createElement('div');row.className='timeline-row';const title=document.createElement('span');title.className='timeline-label';if(rowIndex===0){const name=document.createElement('span');name.className='timeline-label-name';name.textContent=label;title.append(name);const add=document.createElement('button');add.type='button';add.className='track-action';add.title=add.ariaLabel='Добавить аудио';add.innerHTML='<i data-lucide="plus"></i>';add.onclick=()=>{if(!state.locked){audioImportKind=kind;audioInput.click();}};title.append(add);for(const field of ['visible','locked']){const button=document.createElement('button');button.type='button';button.className='track-action';const active=field==='visible'?state.visible!==false:!!state.locked;button.title=button.ariaLabel=field==='visible'?(active?'Выключить звук':'Включить звук'):(active?'Разблокировать дорожку':'Заблокировать дорожку');button.innerHTML='<i data-lucide="'+(field==='visible'?(active?'volume-2':'volume-x'):(active?'lock':'unlock'))+'"></i>';button.onclick=()=>{state[field]=field==='visible'?state.visible===false:!state.locked;audioPlayer.sync(trackClips,trackStates,position,playing);clearSelection();renderTimeline();persistDraft();};title.append(button);}}const lane=document.createElement('div');lane.className='timeline-lane media-lane';lane.classList.toggle('is-track-hidden',state.visible===false);lane.classList.toggle('is-track-locked',!!state.locked);row.append(title,lane);track.append(row);for(const clip of layer){const item=document.createElement('div');item.className='timeline-item independent-clip timeline-audio';item.dataset.trackId=clip.id;item.setAttribute('role','button');item.tabIndex=0;item.title=clip.name;item.innerHTML='<span class="clip-trim clip-trim-left" data-trim="left" title="Изменить начало"></span><span class="timeline-item-name"></span><span class="timeline-clip-actions"><span class="timeline-duration"></span><button type="button" class="clip-action" data-volume title="Громкость" aria-label="Громкость"><i data-lucide="volume-2"></i></button><button type="button" class="clip-action" data-delete title="Удалить" aria-label="Удалить"><i data-lucide="trash-2"></i></button></span><span class="clip-trim clip-trim-right" data-trim="right" title="Изменить конец"></span>';item.querySelector('.timeline-item-name').textContent=clip.name||label;item.classList.add('timeline-audio-'+kind);const wave=document.createElement('canvas');wave.className='audio-waveform';wave.setAttribute('aria-hidden','true');item.prepend(wave);let waveData=null;wave._drawWave=()=>{if(waveData)window.ClipsviAudio.paintWave(wave,clip,waveData);};const update=()=>{item.style.left=(clip.start/total*100)+'%';item.style.width=((clip.end-clip.start)/total*100)+'%';item.querySelector('.timeline-duration').textContent=(Math.round((clip.end-clip.start)*10)/10)+' с';wave._drawWave();};update();lane.append(item);if(clip.file instanceof Blob)window.ClipsviAudio.peaks(clip.file).then(data=>{waveData=data;update();}).catch(error=>console.warn('Не удалось построить форму волны',error));item.querySelector('[data-delete]').onclick=e=>{e.stopPropagation();if(state.locked)return;removeTrackClip(clip.id);audioPlayer.sync(trackClips,trackStates,position,playing);};item.querySelector('[data-volume]').onclick=e=>{e.stopPropagation();if(state.locked)return;root.querySelector('.audio-volume-popup')?.remove();const popup=document.createElement('div');popup.className='audio-volume-popup';const rect=e.currentTarget.getBoundingClientRect();popup.style.left=Math.max(8,Math.min(innerWidth-190,rect.left-150))+'px';popup.style.top=Math.max(8,rect.top-62)+'px';const title=document.createElement('label');title.textContent='Громкость ';const output=document.createElement('output');const slider=document.createElement('input');slider.type='range';slider.min='0';slider.max='100';slider.value=String(Math.round((clip.volume??1)*100));output.textContent=slider.value+'%';slider.setAttribute('aria-label','Громкость аудио');slider.addEventListener('pointerdown',()=>checkpoint(),{once:true});slider.addEventListener('input',()=>{clip.volume=Number(slider.value)/100;output.textContent=slider.value+'%';audioPlayer.sync(trackClips,trackStates,position,playing);persistDraft();});title.append(output);popup.append(title,slider);root.append(popup);setTimeout(()=>document.addEventListener('pointerdown',function close(ev){if(!popup.contains(ev.target)){popup.remove();document.removeEventListener('pointerdown',close,true);}},true),0);};item.addEventListener('pointerdown',e=>{if(e.button!==0||e.target.closest('.clip-action')||state.locked)return;e.preventDefault();item.focus({preventScroll:true});stop();selection={kind:'track',trackId:clip.id,index:0};position=Math.min(clip.end-.01,clip.start+.05);syncPlayerPosition(position);updateActiveClip();item.setPointerCapture(e.pointerId);const x=e.clientX,start=clip.start,end=clip.end,offset=Number(clip.sourceOffset)||0,width=lane.getBoundingClientRect().width,op=e.target.dataset.trim;let moved=false;const move=ev=>{const dx=ev.clientX-x;if(!moved&&Math.abs(dx)>3){checkpoint();moved=true;}if(!moved)return;const delta=dx/width*total;clip.start=start;clip.end=end;if(op==='left'){const min=Math.max(0,start-offset);clip.start=Math.max(min,Math.min(end-.1,start+delta));snapClipBounds(clip,'left',nearbyEdges(clip),8/width*total,total,{minStart:min});clip.sourceOffset=offset+clip.start-start;}else if(op==='right'){const max=Math.min(total,start+(clip.sourceDuration||end-start)-offset);clip.end=Math.max(start+.1,Math.min(max,end+delta));snapClipBounds(clip,'right',nearbyEdges(clip),8/width*total,total,{maxEnd:max});}else{updateClipTiming(clip,'move',delta,total);snapClipBounds(clip,'move',nearbyEdges(clip),8/width*total,total);}update();scheduleTimelineLabelFit();};const up=()=>{item.removeEventListener('pointermove',move);item.removeEventListener('pointerup',up);item.removeEventListener('pointercancel',up);if(moved){persistDraft();renderTimeline();}drawAt(position);};item.addEventListener('pointermove',move);item.addEventListener('pointerup',up);item.addEventListener('pointercancel',up);});}});}
  const playhead=document.createElement('div');playhead.className='timeline-playhead';playhead.tabIndex=0;playhead.setAttribute('role','slider');playhead.setAttribute('aria-label','Позиция видео');playhead.setAttribute('aria-valuemin','0');playhead.setAttribute('aria-valuemax',String(total));playhead.addEventListener('pointerdown',e=>{if(e.button!==0||!result)return;e.preventDefault();e.stopPropagation();stop();clearSelection();scrubbing=true;playhead.focus({preventScroll:true});playhead.setPointerCapture(e.pointerId);const seek=ev=>{const rect=track.getBoundingClientRect(),x=Math.max(rect.left+timelineGutter(),Math.min(rect.right-1,ev.clientX));seekFromTimeline(timelineTimeFromClientX(x,rect.left,track.scrollLeft,playheadOrigin,playheadWidth,duration));};const finish=()=>{playhead.removeEventListener('pointermove',seek);playhead.removeEventListener('pointerup',finish);playhead.removeEventListener('pointercancel',finish);scrubbing=false;syncPlayerPosition(position);};playhead.addEventListener('pointermove',seek);playhead.addEventListener('pointerup',finish);playhead.addEventListener('pointercancel',finish);seek(e);});playhead.addEventListener('keydown',e=>{if(!result||!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;e.preventDefault();stop();clearSelection();const amount=e.shiftKey ? .1 : 1;seekFromTimeline(e.key==='Home'?0:e.key==='End'?duration:position+(e.key==='ArrowRight'?amount:-amount));});track.append(playhead);window.lucide?.createIcons?.({root:track});track.scrollLeft=savedScroll;measureTimelinePlayhead();scheduleTimelineLabelFit();scheduleWaveformPaint();updateActiveClip();paintMultiSelection();
 }

 let timelineWidth=0,timelineWidthObserver=null;if('ResizeObserver' in window){timelineWidthObserver=new ResizeObserver(entries=>{const width=entries[0]?.contentRect.width||0;if(width>0&&Math.abs(width-timelineWidth)>1){timelineWidth=width;requestAnimationFrame(()=>{if(root.isConnected)renderTimeline();});}});timelineWidthObserver.observe(root.querySelector('[data-timeline]'));}
 function removeTrackClip(id){const index=(trackClips||[]).findIndex(c=>c.id===id);if(index<0)return;checkpoint();trackClips[index]._player?.remove();trackClips.splice(index,1);clearSelection();liveStageView?._ctrl?.setTime(liveStageView._ctrl.cur.t,false);renderTimeline();persistDraft();}
 function positionSubtitleDialog(){try{const frame=window.frameElement,rect=frame?.getBoundingClientRect();if(!rect)return;const container=parent.document.getElementById('mainContent')?.getBoundingClientRect(),top=Math.max(0,rect.top,container?.top??0),bottom=Math.min(parent.innerHeight,rect.bottom,container?.bottom??parent.innerHeight);subtitleOverlay.style.setProperty('--subtitle-modal-y',(Math.max(0,(top+Math.max(top,bottom))/2-rect.top))+'px');subtitleOverlay.style.setProperty('--subtitle-modal-height',Math.max(120,bottom-top-24)+'px');}catch{subtitleOverlay.style.removeProperty('--subtitle-modal-y');}}
 function openSubtitleEditor(id){const clip=(trackClips||[]).find(c=>c.id===id);if(!clip)return;clearTimeout(subtitleCloseTimer);if(!subtitleDialogOpen)subtitleReturnFocus=document.activeElement;subtitleDialogOpen=true;subtitleEditor.querySelector('[data-subtitle-title]').textContent=clip.kind==='accent'?'Акцентный текст':'Текст субтитров';subtitleEditor.querySelector('textarea').value=clip.text||'';subtitleEditor.querySelector('[data-motion-field]').hidden=clip.kind!=='subtitle';subtitleEditor.querySelector('[data-motion-style]').value=clip.motionStyle||'normal';subtitleEditor.dataset.id=id;subtitleOverlay.hidden=false;positionSubtitleDialog();requestAnimationFrame(()=>requestAnimationFrame(()=>{if(subtitleDialogOpen&&!subtitleOverlay.hidden){subtitleOverlay.classList.add('is-visible');subtitleEditor.querySelector('textarea').focus({preventScroll:true});}}));}
 function closeSubtitleEditor(){subtitleDialogOpen=false;if(subtitleOverlay.hidden)return;subtitleOverlay.classList.remove('is-visible');if(subtitleReturnFocus?.isConnected)subtitleReturnFocus.focus({preventScroll:true});subtitleReturnFocus=null;clearTimeout(subtitleCloseTimer);subtitleCloseTimer=setTimeout(()=>{if(!subtitleDialogOpen)subtitleOverlay.hidden=true;},220);}
 const subtitleOverlay=document.createElement('div');subtitleOverlay.className='subtitle-modal-backdrop';subtitleOverlay.hidden=true;let subtitleCloseTimer=0,subtitleDialogOpen=false,subtitleReturnFocus=null;const subtitleEditor=document.createElement('div');subtitleEditor.className='subtitle-editor';subtitleEditor.setAttribute('role','dialog');subtitleEditor.setAttribute('aria-modal','true');subtitleEditor.setAttribute('aria-label','Редактирование субтитров');subtitleEditor.innerHTML='<div class="subtitle-editor-head"><div><strong data-subtitle-title>Текст субтитров</strong><small>Измените текст выбранного элемента</small></div><button type="button" data-subtitle-close aria-label="Закрыть"><i data-lucide="x"></i></button></div><label class="subtitle-editor-field"><span>Текст</span><textarea rows="3" aria-label="Текст субтитров" placeholder="Введите текст"></textarea></label><label class="subtitle-editor-field" data-motion-field><span>Анимация</span><select data-motion-style aria-label="Анимация текста"><option value="normal">Обычное появление</option><option value="line-left">Строка уходит влево</option><option value="line-right">Строка уходит вправо</option><option value="dot-bounce">Кружок над словом</option><option value="dot-wave">Кружок по волне</option><option value="dot-arc">Кружок по дуге</option><option value="rise">Слова поднимаются</option><option value="scale">Мягкое увеличение</option></select></label><div class="subtitle-editor-footer"><span>Озвучка не изменится</span><button type="button" data-subtitle-save>Сохранить</button></div>';window.lucide?.createIcons?.({root:subtitleEditor});subtitleOverlay.append(subtitleEditor);root.append(subtitleOverlay);subtitleOverlay.addEventListener('click',e=>{if(e.target===subtitleOverlay)closeSubtitleEditor();});subtitleOverlay.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();e.stopPropagation();closeSubtitleEditor();}});subtitleOverlay.addEventListener('wheel',e=>e.stopPropagation(),{passive:true});const modalScrollParent=(()=>{try{return parent.document.getElementById('mainContent');}catch{return null;}})(),updateModalPosition=()=>{if(!subtitleOverlay.hidden)positionSubtitleDialog();};modalScrollParent?.addEventListener('scroll',updateModalPosition,{passive:true});try{parent.addEventListener('resize',updateModalPosition);}catch{}subtitleEditor.querySelector('[data-subtitle-close]').onclick=closeSubtitleEditor;subtitleEditor.querySelector('[data-subtitle-save]').onclick=async()=>{const clip=(trackClips||[]).find(c=>c.id===subtitleEditor.dataset.id),text=subtitleEditor.querySelector('textarea').value.trim();if(!text){say('Введите текст субтитров.',true);return;}if(!clip)return;checkpoint();if(clip.text!==text)delete clip.wordTiming;clip.text=text;if(clip.kind==='subtitle')clip.motionStyle=subtitleEditor.querySelector('[data-motion-style]').value;if(clip.kind==='subtitle'){const split=splitSubtitleClip(clip);if(split.length>1){const index=trackClips.indexOf(clip);trackClips.splice(index,1,...split);}}closeSubtitleEditor();renderTimeline();persistDraft();await mountLivePreview();drawAt(position);selectTrackClip(clip.id,true);say(voiceBlob?'Субтитры изменены, озвучка сохранена без изменений.':'Текст субтитров изменён.');};
 function chooseMediaMode(){return new Promise(resolve=>{const overlay=document.createElement('div');overlay.className='editor-dialog-backdrop';overlay.innerHTML='<div class="editor-choice-dialog" role="dialog" aria-modal="true" aria-label="Размещение файла"><h3>Как разместить файл?</h3><p>Это можно изменить после добавления.</p><div class="editor-choice-actions"><button type="button" data-choice="background"><strong>Фон</strong><small>Заполнит весь кадр</small></button><button type="button" data-choice="card"><strong>Карточка</strong><small>Можно перемещать и скруглять</small></button></div><button type="button" class="editor-dialog-cancel">Отмена</button></div>';root.append(overlay);const done=value=>{overlay.remove();resolve(value);};overlay.querySelectorAll('[data-choice]').forEach(button=>button.onclick=()=>done(button.dataset.choice));overlay.querySelector('.editor-dialog-cancel').onclick=()=>done(null);overlay.addEventListener('click',e=>{if(e.target===overlay)done(null);});});}
 async function openTrackLibrary(kind,replaceAll,targetIndex=null){if(!scenes.length){say('Сначала создайте сценарий.',true);return;}stop();const overlay=document.createElement('div');overlay.className='editor-dialog-backdrop';overlay.innerHTML='<div class="editor-library-dialog" role="dialog" aria-modal="true" aria-label="Библиотека"><div class="editor-library-head"><div><strong>Библиотека</strong><small></small></div><button type="button" class="editor-library-close" aria-label="Закрыть">×</button></div><div class="editor-library-content"></div></div>';overlay.querySelector('small').textContent=replaceAll?'Выберите элемент для всей дорожки':'Выберите элемент для текущего момента';root.append(overlay);const close=()=>overlay.remove();overlay.querySelector('.editor-library-close').onclick=close;overlay.addEventListener('click',e=>{if(e.target===overlay)close();});try{const {render:renderLibrary}=await import('../views/library.js?v=infographics-video-2');if(!overlay.isConnected)return;const gallery=renderLibrary();overlay.querySelector('.editor-library-content').append(gallery);const category={background:'backgrounds',subtitle:'subtitles',accent:'subtitles',visual:'infographics',logo:'logos'}[kind],allowed=kind==='visual'?['infographics','ui','icons']:[category];gallery.querySelectorAll('.library-categories [data-category]').forEach(button=>{button.hidden=!allowed.includes(button.dataset.category);});gallery.querySelector('[data-category="'+category+'"]')?.click();if(kind==='accent')gallery.querySelector('.subtitle-presets').hidden=true;if(kind==='subtitle')gallery.querySelector('.accent-presets').hidden=true;const apply=async(type,data)=>{const payload=type==='background'?{backgroundIndex:data}:type==='subtitle'?{preset:data,text:'Текст субтитров'}:type==='accent'?{accentStyle:data,text:'Акцент'}:type==='logo'?{name:data.name,src:data.src}:type==='infographic'?{visualType:type,name:data.name,displayName:data.label||data.name,html:data.html}:type==='ui'?{visualType:type,name:data.name,html:data.html}:{visualType:'icon',name:data.name,iconSrc:'https://generativeicons.com/assets/'+data.id+'.lottie'};const clipKind=['background','subtitle','accent','logo'].includes(type)?type:'visual';checkpoint();let targets=replaceAll?(trackClips||[]).filter(c=>c.kind===kind):targetIndex?(trackClips||[]).filter(c=>c.id===targetIndex):[];if(!targets.length&&!replaceAll&&!targetIndex){let start=Math.max(0,Math.min(position,duration-.1)),end=Math.min(duration,start+5);if(clipKind==='background'){const occupied=(trackClips||[]).filter(c=>c.kind==='background'&&!c.hidden).sort((a,b)=>a.start-b.start);for(const existing of occupied){if(existing.end<=start+.001)continue;if(existing.start>start+.1){end=Math.min(start+5,existing.start);break;}start=Math.max(start,existing.end);end=start+5;}duration=Math.max(duration,end);}const clip={id:makeClipId(),kind:clipKind,start,end,edits:{}};(trackClips??=[]).push(clip);targets=[clip];}if(!targets.length){say('На дорожке нет элементов для замены.',true);return;}for(const clip of targets){clip._player?.remove();delete clip._player;const oldText=clip.text;for(const key of ['backgroundIndex','preset','accent','accentStyle','text','name','displayName','src','visualType','html','iconSrc'])delete clip[key];Object.assign(clip,payload,{kind:clipKind});if((type==='subtitle'||type==='accent')&&oldText)clip.text=oldText;if(clip.iconSrc)clip._player=await createIconPlayer(clip.iconSrc);}close();renderTimeline();persistDraft();await mountLivePreview();drawAt(position);say(replaceAll?'Дорожка обновлена.':targetIndex?'Элемент заменён.':'Элемент добавлен на дорожку.');};const select=e=>{const target=e.target;let card,type,data;if((card=target.closest('.background-card'))){type='background';data=Number(card.dataset.backgroundIndex);}else if((card=target.closest('.accent-grid .accent-card'))){type='accent';data=[...card.parentElement.children].indexOf(card)+1;}else if((card=target.closest('.subtitle-card'))){type='subtitle';data=[...card.parentElement.children].indexOf(card)+1;}else if((card=target.closest('[data-new-infographic]'))){type='infographic';data={name:card.dataset.newInfographic,label:card.querySelector('.percent-name')?.textContent||'Инфографика'};}else if((card=target.closest('.icon-tile'))){type='icon';data={id:card.dataset.icon,name:card.getAttribute('aria-label')||card.dataset.icon};}else if((card=target.closest('.brand-logo-card'))){type='logo';const img=card.querySelector('img');data={src:img?.currentSrc||img?.src,name:(card.querySelector('.brand-logo-name-input')?.value||card.dataset.brand||card.querySelector('.brand-logo-name')?.textContent||'').trim()};if(!data.src||!data.name)data=null;}else if(target.ownerDocument!==document&&(card=target.closest('.stage'))&&target.ownerDocument===gallery.querySelector('.ui-reference-frame')?.contentDocument){type='ui';data={name:(card.querySelector('.label')?.textContent||'UI').trim(),html:card.outerHTML};}if(!type)return;e.preventDefault();e.stopImmediatePropagation();if(data==null){say('Элемент ещё загружается или недоступен.',true);return;}apply(type,data).catch(error=>say(error.message||'Не удалось применить элемент.',true));};gallery.addEventListener('click',select,true);gallery.querySelectorAll('iframe').forEach(frame=>{const bind=()=>{try{frame.contentDocument?.addEventListener('click',select,true);}catch{}};frame.addEventListener('load',bind);bind();});}catch(error){overlay.remove();say('Не удалось открыть библиотеку: '+error.message,true);}}
 const mediaTools=document.createElement('div');mediaTools.className='media-tools';mediaTools.hidden=true;mediaTools.innerHTML='<span>Размещение</span><button type="button" data-mode="card">Карточка</button><button type="button" data-mode="background">Фон</button><label data-radius-label>Скругление <input type="range" min="0" max="50" step="1" aria-label="Скругление карточки"></label>';timeline.after(mediaTools);
 function showMediaTools(clip){mediaTools.hidden=false;mediaTools.querySelectorAll('[data-mode]').forEach(b=>b.classList.toggle('is-active',b.dataset.mode===(clip.mode||'card')));mediaTools.querySelector('[data-radius-label]').hidden=clip.mode==='background';mediaTools.querySelector('input').value=clip.radius||0;}
 mediaTools.querySelectorAll('[data-mode]').forEach(button=>button.addEventListener('click',()=>{const clip=mediaClips.find(c=>c.id===selection?.mediaId);if(!clip||clip.mode===button.dataset.mode)return;checkpoint();clip.mode=button.dataset.mode;showMediaTools(clip);repaintSelection();persistDraft();}));mediaTools.querySelector('input').addEventListener('pointerdown',checkpoint);mediaTools.querySelector('input').addEventListener('keydown',e=>{if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home','End'].includes(e.key))checkpoint();});mediaTools.querySelector('input').addEventListener('input',e=>{const clip=mediaClips.find(c=>c.id===selection?.mediaId);if(!clip)return;clip.radius=Number(e.target.value);repaintSelection();persistDraft();});
 const selectionBox=document.createElement('div');selectionBox.className='video-selection';selectionBox.tabIndex=-1;selectionBox.hidden=true;selectionBox.innerHTML='<button type="button" class="selection-delete" aria-label="Удалить элемент" title="Удалить"><i data-lucide="trash-2"></i></button><button type="button" class="selection-resize" aria-label="Изменить размер" title="Потяните для изменения размера"></button>';screen.appendChild(selectionBox);window.lucide?.createIcons?.({root:selectionBox});
 function updateActiveClip(){root.querySelectorAll('[data-timeline] .timeline-item').forEach(el=>{const active=!!selection&&((selection.kind==='track'&&el.dataset.trackId===selection.trackId)||(selection.kind==='media'&&el.dataset.mediaId===selection.mediaId));el.classList.toggle('is-editing',active);el.setAttribute('aria-pressed',String(active));});}
 function clearSelection(){if(soloPlayback)stop();selection=null;selectionBox.hidden=true;mediaTools.hidden=true;updateActiveClip();}
 function selectedItem(){const ctrl=liveStageView?._ctrl;if(!selection||!ctrl?.cur)return null;if(selection.kind==='media')return ctrl.cur.items.find(it=>it.key==='media:'+selection.mediaId);if(selection.kind==='track')return ctrl.cur.items.find(it=>it.trackClip?.id===selection.trackId);if(ctrl.cur.k!==selection.index)return null;return ctrl.cur.items.find(it=>(selection.kind==='subtitle'?it.key.startsWith('sub:'+selection.index+':'):(selection.kind==='logo'?it.key==='lg:'+selection.index:it.key==='el:'+selection.index))&&Number(it.host.style.opacity||1)>.05);}
 function showSelection(){const viewport=root.querySelector('[data-live-stage]'),host=screen,it=selectedItem();if(!selection||!viewport||(selection.kind!=='background'&&!it)){selectionBox.hidden=true;return;}const h=host.getBoundingClientRect(),r=selection.kind==='background'?viewport.getBoundingClientRect():it.node.getBoundingClientRect();selectionBox.classList.toggle('is-background',selection.kind==='background');if(!r.width||!r.height){selectionBox.hidden=true;return;}selectionBox.hidden=false;selectionBox.style.left=(r.left-h.left)+'px';selectionBox.style.top=(r.top-h.top)+'px';selectionBox.style.width=r.width+'px';selectionBox.style.height=r.height+'px';}
 function selectOnVideo(i,kind,keepTime=false){mediaTools.hidden=true;const ctrl=liveStageView?._ctrl;if(!ctrl||!scenes[i]){say('Предпросмотр ещё загружается.',true);return;}stop();const segment=ctrl.segs[i];if(!segment)return;selection={index:i,kind};let stageTime=keepTime&&ctrl.cur?.k===i?ctrl.cur.t:segment.a+(segment.b-segment.a)*.5;if(!keepTime){for(const fraction of [.5,.75,.9,.25]){stageTime=segment.a+(segment.b-segment.a)*fraction;ctrl.setTime(stageTime,false);if(kind==='background'||selectedItem())break;}}else ctrl.setTime(stageTime,false);const stageDuration=ctrl.segs[ctrl.segs.length-1].b||duration;position=stageTime/stageDuration*duration;if(previewAudio&&Number.isFinite(previewAudio.duration)&&previewAudio.duration>0)previewAudio.currentTime=stageTime;syncPlayerPosition(position);root.querySelectorAll('.timeline-item.is-editing').forEach(el=>el.classList.remove('is-editing'));root.querySelectorAll('[data-timeline-scene="'+i+'"][data-timeline-kind="'+kind+'"]').forEach(el=>el.classList.add('is-editing'));showSelection();if(selectionBox.hidden)say('Этот элемент не виден в текущий момент сцены. Перемотайте видео и выберите его снова.');}
 function selectTrackClip(id,keepTime=false){const clip=(trackClips||[]).find(c=>c.id===id),ctrl=liveStageView?._ctrl;if(!clip||!ctrl)return;stop();const stageDuration=ctrl.segs[ctrl.segs.length-1].b||duration,stageTime=keepTime?ctrl.cur.t:Math.min(clip.end-.01,clip.start+.05)/duration*stageDuration;ctrl.setTime(stageTime,false);selection={kind:'track',trackId:id,index:ctrl.cur.k};updateActiveClip();mediaTools.hidden=true;position=stageTime/stageDuration*duration;if(previewAudio&&Number.isFinite(previewAudio.duration)&&previewAudio.duration>0)previewAudio.currentTime=stageTime;syncPlayerPosition(position);showSelection();}
 function selectMedia(id,keepTime=false){const clip=mediaClips.find(c=>c.id===id&&!c.hidden),ctrl=liveStageView?._ctrl;if(!clip||!ctrl){say('Сначала создайте сценарий.',true);return;}stop();const stageDuration=ctrl.segs[ctrl.segs.length-1].b||duration,stageTime=keepTime?ctrl.cur.t:Math.min(clip.end-.01,clip.start+.05)/duration*stageDuration;ctrl.setTime(stageTime,false);selection={index:ctrl.cur.k,kind:'media',mediaId:id};updateActiveClip();position=stageTime/stageDuration*duration;if(previewAudio&&Number.isFinite(previewAudio.duration)&&previewAudio.duration>0)previewAudio.currentTime=stageTime;syncPlayerPosition(position);showSelection();showMediaTools(clip);}
 function repaintSelection(){const ctrl=liveStageView?._ctrl;if(!ctrl?.cur)return;ctrl.setTime(ctrl.cur.t,false);showSelection();}
 selectionBox.addEventListener('pointerdown',e=>{if(!selection||selection.kind==='background'||e.target.closest('.selection-delete'))return;e.preventDefault();selectionBox.focus({preventScroll:true});e.stopPropagation();const ctrl=liveStageView?._ctrl,it=selectedItem();if(!ctrl||!it)return;const scene=scenes[selection.index],clip=selection.kind==='media'?mediaClips.find(c=>c.id===selection.mediaId):selection.kind==='track'?(trackClips||[]).find(c=>c.id===selection.trackId):null,edit=clip?(clip.edits??={}):((scene.visualEdits??={})[selection.kind]??={});const before={dx:Number(edit.dx)||0,dy:Number(edit.dy)||0,scale:Number(edit.scale)||1},startX=e.clientX,startY=e.clientY,viewRect=liveStageView.getBoundingClientRect(),boxRect=selectionBox.getBoundingClientRect(),resizing=!!e.target.closest('.selection-resize');selectionBox.setPointerCapture(e.pointerId);
 let historyCaptured=false;const move=ev=>{const x=ev.clientX-startX,y=ev.clientY-startY;if(!historyCaptured&&(Math.abs(x)>1||Math.abs(y)>1)){checkpoint();historyCaptured=true;}if(resizing){const factor=Math.max(.15,Math.min(5,before.scale*(1+(x+y)/Math.max(40,boxRect.width+boxRect.height))));edit.scale=factor;}else{edit.dx=before.dx+x/viewRect.width;edit.dy=before.dy+y/viewRect.height;}repaintSelection();};
 const end=()=>{selectionBox.removeEventListener('pointermove',move);selectionBox.removeEventListener('pointerup',end);selectionBox.removeEventListener('pointercancel',end);persistDraft();};selectionBox.addEventListener('pointermove',move);selectionBox.addEventListener('pointerup',end);selectionBox.addEventListener('pointercancel',end);
 });
 selectionBox.querySelector('.selection-delete').addEventListener('click',e=>{e.stopPropagation();if(!selection)return;const scene=scenes[selection.index],kind=selection.kind;if(kind==='track'){removeTrackClip(selection.trackId);return;}if(kind==='media'){const clip=mediaClips.find(c=>c.id===selection.mediaId);if(clip){checkpoint();clip.hidden=true;clip.file=null;}}else ((scene.visualEdits??={})[kind]??={}).hidden=true;const ctrl=liveStageView?._ctrl;if(ctrl?.cur)ctrl.setTime(ctrl.cur.t,false);clearSelection();renderTimeline();persistDraft();});
 root.querySelector('[data-live-stage]').addEventListener('pointerdown',e=>{if(selectionBox.contains(e.target))return;const ctrl=liveStageView?._ctrl;if(!ctrl?.cur)return;const index=ctrl.cur.k,items=ctrl.cur.items.slice().sort((a,b)=>(Number(b.host.style.zIndex)||0)-(Number(a.host.style.zIndex)||0));const item=items.find(it=>{if(!/^(sub|el|lg|media|track):/.test(it.key)||Number(it.host.style.opacity||1)<=.05)return false;const r=it.node.getBoundingClientRect();return e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom;});if(item?.trackClip){selectTrackClip(item.trackClip.id,true);if(item.trackClip.kind==='subtitle'||item.trackClip.kind==='accent')openSubtitleEditor(item.trackClip.id);return;}if(!item&&Array.isArray(trackClips)){clearSelection();return;}if(item?.key.startsWith('media:')){selectMedia(item.key.slice(6),true);return;}const kind=item?(item.key.startsWith('sub:')?'subtitle':item.key.startsWith('lg:')?'logo':'visual'):'background';selectOnVideo(index,kind,true);});
 root.querySelector('[data-timeline]').addEventListener('pointerdown',e=>{if(e.target.classList.contains('timeline-lane')||e.target.classList.contains('timeline-ruler'))clearSelection();});
 const clearSelectionKey=e=>{if(e.key!=='Escape'||!subtitleOverlay.hidden||root.querySelector('.editor-dialog-backdrop')||e.target?.isContentEditable||/^(INPUT|TEXTAREA|SELECT)$/.test(e.target?.tagName||''))return;clearSelection();};document.addEventListener('keydown',clearSelectionKey);
 window.addEventListener('resize',()=>requestAnimationFrame(showSelection));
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

 }
 async function hydrateTrackIcons(){if(!trackClips)return;await Promise.all(trackClips.filter(c=>c.kind==='visual'&&c.visualType==='icon'&&c.iconSrc&&!c._player).map(async c=>{c._player=await createIconPlayer(c.iconSrc);}));}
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
 $("[data-script]").addEventListener("click",async()=>{const prompt=$("[data-prompt]").value.trim();if(!prompt)return say("Напиши тему видео.",true);const b=$("[data-script]");b.disabled=true;stop();const finishGeneration=beginGeneration("Создаём видео");const controller=new AbortController();let slowNotice=0,requestTimeout=0;say("Отправляю запрос на создание сценария…");try{slowNotice=setTimeout(()=>say("Сервер всё ещё генерирует сценарий. Обычно это занимает некоторое время…"),12000);requestTimeout=setTimeout(()=>controller.abort(),100000);let r;try{r=await fetch(WORKER_URL+"/script",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({prompt,seconds:Number($("[data-seconds]").value),tone:$("[data-tone]").value}),signal:controller.signal});}catch(networkError){if(networkError.name==="AbortError")throw Error("Сервер не успел создать сценарий за 90 секунд. Попробуй ещё раз.");throw Error("Не удалось связаться с сервером сценариев: "+(networkError.message||"сетевая ошибка"));}const d=await r.json().catch(()=>({}));if(!r.ok)throw Error(d.error||"Ошибка Worker");const raw=d.segments??d.script?.segments??d.data?.segments??[];if(!Array.isArray(raw)||!raw.length)throw Error(d.error||"Worker вернул ответ без реплик.");const kindOf={number:"infographic",stat:"infographic",infographic:"infographic",ui:"ui",icon:"icon",logo:"logo"};const normalized=raw.map(s=>{const v=s?.v||s?.visual||{};const legacy=s?.el&&typeof s.el==="object"?s.el:null;return {text:s?.text??s?.content??"",accents:s?.accents||[],el:legacy||{kind:kindOf[String(v.t||"").toLowerCase()]||"",q:Array.isArray(v.q)?v.q:[],facts:Array.isArray(v.f||v.facts)?(v.f||v.facts):[],name:"",slots:[]},brands:s?.brands||[]};}).map(s=>({...s,text:ensureAccentMark(cleanNarration(s.text),s.accents)})).filter(s=>s.text);if(!normalized.length)throw Error("Сценарий пустой.");if(result?.segments?.length){await flushDraft();editingProjectId=null;editingProjectCreatedAt=null;}if(previewAudio){previewAudio.pause();previewAudio.currentTime=0;previewAudio=null;}if(audioUrl){URL.revokeObjectURL(audioUrl);audioUrl=null;}voiceBlob=null;resetHistory();result={title:d.title||prompt,segments:normalized};trackClips=null;duration=Number($("[data-seconds]").value);scenes=buildScenes();for(let i=0;i<scenes.length;i++){scenes[i].aiVisual=normalized[i].el;scenes[i].aiBrands=normalized[i].brands;scenes[i].visualDecided=false;scenes[i].manualVisual=false;makeSceneSubtitle(scenes[i],i);}bgStates.clear();position=0;stop();renderSegments();$("[data-voice]").disabled=$("[data-video]").disabled=false;say("Сценарий готов. Подбираю элементы из библиотеки…");await prepareAutomaticVisuals();trackClips=scenesToClips(scenes,duration);await hydrateTrackIcons();await mountLivePreview();renderTimeline();drawAt(0);say("Сценарий готов. Визуальные элементы подобраны по смыслу из библиотеки без ИИ.");persistDraft();}catch(e){say(e.message||"Ошибка сценария.",true);}finally{clearTimeout(slowNotice);clearTimeout(requestTimeout);b.disabled=false;finishGeneration();}});
 $("[data-voice]").addEventListener("click",async()=>{if(!result)return;const b=$("[data-voice]");b.disabled=true;stop();say("Генерирую озвучку…");try{const text=result.segments.map(s=>cleanNarration(s.text).replace(/\[([^\]]+)\]/g,"$1").replace(/\([^)]*\)/g,"").replace(/^\s*(?:озвучка|диктор|ведущий)\s*:\s*/i,"").trim()).filter(Boolean).join("\n");if(!text)throw Error("В сценарии нет текста для озвучки.");const r=await fetch(WORKER_URL+"/tts",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({text,voice:$("[data-voice-select]").value})}),d=await r.json();if(!r.ok)throw Error(d.error||"Ошибка озвучки");voiceBlob=wav(d.audio);const voiceLength=await audioDuration(voiceBlob);checkpoint();trackClips=(trackClips||[]).filter(c=>c.kind!=="voice");trackClips.push({id:makeClipId(),kind:"voice",name:"Озвучка",file:voiceBlob,start:0,end:voiceLength,sourceDuration:voiceLength,sourceOffset:0,volume:1});duration=Math.max(voiceLength,...(trackClips||[]).filter(c=>c.kind!=="voice"&&(c.manuallyTimed||c.sourceSceneIndex==null)).map(c=>Number(c.end)||0),...mediaClips.map(c=>Number(c.end)||0));position=Math.min(position,duration);persistDraft();if(audioUrl)URL.revokeObjectURL(audioUrl);audioUrl=URL.createObjectURL(voiceBlob);if(!previewAudio)previewAudio=new Audio();previewAudio.src=audioUrl;previewAudio.load();say("Озвучка готова. Анализирую паузы и длительность речи…");let exact=false;try{say('Определяю время каждого слова в озвучке…');await alignNarrationWords(d.audio,text,voiceLength);exact=true;}catch(error){console.warn('Синхронизация по словам недоступна',error);await alignWithAudioPauses(voiceBlob);}try{const syncResult=applyNarrationTimings(trackClips||[],scenes);if(syncResult.unmatched)exact=false;const generatedVoice=(trackClips||[]).find(c=>c.kind==='voice'&&c.file===voiceBlob);if(generatedVoice)generatedVoice.syncVersion=exact?3:2;(trackClips||[]).forEach(clip=>{const scene=scenes[clip.sourceSceneIndex];if(!['voice','music','effect'].includes(clip.kind)&&!clip.manuallyTimed&&!clip.wordTiming&&scene?.subtitle?.sceneStart!=null){let start=scene.subtitle.sceneStart,end=scene.subtitle.sceneEnd;if(!['subtitle','accent'].includes(clip.kind)){const index=clip.sourceSceneIndex,previous=scenes[index-1]?.subtitle,next=scenes[index+1]?.subtitle;start=previous?.sceneEnd!=null?(previous.sceneEnd+start)/2:0;end=next?.sceneStart!=null?(end+next.sceneStart)/2:duration;}const length=end-start;clip.start=start+length*(clip.sourceRelativeStart??0);clip.end=start+length*(clip.sourceRelativeEnd??1);}});renderTimeline();await mountLivePreview();drawAt(0);say(exact?"Готово! Время слов определено по озвучке.":"Некоторые слова не удалось точно синхронизировать: проверьте субтитры на дорожке.",!exact);}catch(alignError){scenes.forEach(scene=>{delete scene.subtitle.timings;delete scene.subtitle.sceneStart;delete scene.subtitle.sceneEnd;});await mountLivePreview();say("Озвучка готова, но не удалось разобрать тайминг: "+alignError.message,true);}persistDraft();}catch(e){say(e.message||"Ошибка озвучки.",true);}finally{b.disabled=false;}});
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
   const icons=await loadIconCatalog().catch(()=>[]),autoInfographicPanel=createNewInfographics({restoreSelection:false});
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
   
    const automaticInfo=selectAutoInfographic(raw,aiVisual.kind,i,autoInfographicPanel,aiVisual.facts||[]);
    if(automaticInfo){scene.libraryImage=null;scene.libraryHtml=automaticInfo.html;scene.libraryName=automaticInfo.id;scene.libraryDisplayName=automaticInfo.label;scene.libraryTemplate=automaticInfo.id;scene.visualType="infographic";scene.iconId=null;scene.iconSrc=null;usedAutomaticAssets.add("i:"+automaticInfo.id);previousKind="infographic";continue;}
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
  button.disabled=true;stop();const finishGeneration=beginGeneration("Собираем видео");status.textContent="Собираю видео оригинальным движком ClipVi 0.4…";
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
      return {...segment,visualEdits:scene.visualEdits||{},text:String(segment.text||"").replace(/\[([^\]]+)\]/g,"$1"),...(el?{el}:{}),...(scene.logoSrc&&scene.logoName?{brands:[{name:scene.logoName,src:scene.logoSrc}]}:{}),accents:[...(segment.accents||[]),...accents],backgroundHidden:!!scene.visualEdits?.background?.hidden,backgroundIndex:Number.isInteger(Number(scene.bg))?Number(scene.bg):14,subtitlePreset:scene.subtitle?.preset,subtitleOverride:scene.subtitleOverride,subtitleAccent:scene.subtitle?.accent};
    });
    const formatValue=$("[data-format]").value;
    const stageProject={
      title:result.title||"ClipsVi",
      seconds:duration,
      format:formatValue==="16:9"?"horizontal":formatValue==="1:1"?"square":"vertical",
      hasVoice:!!voiceBlob,
      audioBlob:voiceBlob||undefined,
      videoTheme:themeSettings(),
      mediaClips,
      trackClips,
      trackStates,
      audioClips:trackClips,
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
    ensureProjectIdentity();const saved={id:editingProjectId,updatedAt:Date.now(),title:stageProject.title,createdAt:editingProjectCreatedAt||Date.now(),duration,format:formatValue,segments:result.segments.map(x=>({...x})),editableDraft:draftSnapshot(),video:blob};
    await saveProject(saved);
    const stored=await listProjects();
    if(!stored.some(item=>item.id===saved.id))throw Error("Видео скачано, но не подтвердилось сохранение в проектах.");
    window.parent.postMessage({type:"clipsvi:projects-updated"},location.origin);
    status.textContent="Видео собрано оригинальным движком ClipVi 0.4 и сохранено в «Проектах».";
  }catch(error){
    status.textContent=String(error.message||error).slice(0,220);
  }finally{
    if(audio)audio.pause();
    if(audioUrl)URL.revokeObjectURL(audioUrl);
    if(stageView){stageView._ctrl?.destroy?.();stageView.remove();}
    button.disabled=false;finishGeneration();
  }
});
 const observer=new MutationObserver(()=>{if(root.isConnected)return;if(!root.isConnected){clearTimeout(saveTimer);if(!restoring)flushDraft().catch(e=>console.warn("Draft flush failed",e));cancelAnimationFrame(generationFrame);stop();liveStageView?._ctrl?.destroy?.();if(audioUrl)URL.revokeObjectURL(audioUrl);if(voicePreviewUrl)URL.revokeObjectURL(voicePreviewUrl);if(previewAudio)previewAudio.pause();libraryFrame?.remove();Object.values(assetFrames).forEach(frame=>frame?.remove());scenes.forEach(scene=>scene._iconPlayer?.remove());audioPlayer.dispose();(trackClips||[]).forEach(clip=>clip._player?.remove());window.removeEventListener('storage',syncPaletteFromStorage);document.removeEventListener('keydown',clipsKey);document.removeEventListener('keydown',historyKey,true);document.removeEventListener('keydown',clearSelectionKey);modalScrollParent?.removeEventListener('scroll',updateModalPosition);try{parent.removeEventListener('resize',updateModalPosition);}catch{}clearTimeout(subtitleCloseTimer);if(labelFitFrame)cancelAnimationFrame(labelFitFrame);if(waveformPaintFrame)cancelAnimationFrame(waveformPaintFrame);timelineWidthObserver?.disconnect();observer.disconnect();}});observer.observe(root.parentNode||document.body,{childList:true,subtree:true});return root;
}