import { createNewInfographics } from '../components/new-infographics.js?v=video-1';
import '../components/motion-backgrounds.js';
import { createSubtitleLibrary, createAccentLibrary } from '../components/subtitles.js';
import { createIconGallery } from '../components/icon-gallery.js';
const categories=[['backgrounds','Фоны','layers'],['subtitles','Субтитры','type'],['ui','UI','panels-top-left'],['infographics','Инфографика','chart-no-axes-combined'],['icons','Иконки','shapes'],['logos','Логотипы','badge'],['photos','Фото','image'],['videos','Видео','video'],['gifs','Гиф','film']];

function attachOriginalBackgrounds(grid,section){
const legacyBackgroundNames=["Сетка вниз","Лучи из центра","Точки вниз","Пульс из центра","Диагональные полосы","Плавный градиент","Матрица-лава","Точечная лава","Волновая матрица","Аврора-поток","Волновой перелив","Гиперпрыжок","Бинарный дождь","Линейный дождь"];
const backgroundCanvases=[];
const readVideoTheme=()=>{try{return JSON.parse(localStorage.getItem("clipsvi-theme-settings-v1")||"{}")}catch(_){return {}}};
const photoBackgroundPalette=()=>readVideoTheme().palettes?.backgrounds||null;
const colorRgb=hex=>{const h=String(hex||"#2563eb").replace("#","");return /^[0-9a-f]{6}$/i.test(h)?[parseInt(h.slice(0,2),16),parseInt(h.slice(2,4),16),parseInt(h.slice(4,6),16)].join(","):"37,99,235"};
const applyBackgroundPalette=()=>{
 const p=photoBackgroundPalette();if(!p)return;
 const background=p.base||"#ffffff",primary=p.glow||p.base||"#2563eb",secondary=p.soft||p.glow||primary;
 let style=section.querySelector("#clipsvi-photo-background-palette");
 if(!style){style=document.createElement("style");style.id="clipsvi-photo-background-palette";section.appendChild(style)}
 style.textContent=".library-background-grid .background-card .background-stage{background:"+background+"!important;background-image:none!important}"+
 ".library-background-grid .background-stage .matrix{background:transparent!important}"+
 ".library-background-grid .background-stage .layer:before,.library-background-grid .background-stage .layer:after{--cv-photo-primary:"+primary+"!important;--cv-photo-secondary:"+secondary+"!important}"+
 ".library-background-grid .background-stage.s1 .layer{background-image:linear-gradient(to right,"+primary+"70 2px,transparent 2px),linear-gradient(to bottom,"+primary+"70 2px,transparent 2px)!important}"+
 ".library-background-grid .background-stage.s2 .layer:before{background:repeating-conic-gradient(from 0deg at 50% 50%,"+primary+"70 0deg 1.6deg,transparent 1.6deg 8deg)!important}"+
 ".library-background-grid .background-stage.s3 .layer{background-image:radial-gradient(circle,"+primary+"99 2.4px,transparent 3.1px)!important}"+
 ".library-background-grid .background-stage.s4 svg{stroke:"+primary+"!important}"+
 ".library-background-grid .background-stage.s5 .layer:before{background:repeating-linear-gradient(45deg,transparent 0 22px,"+primary+"70 22px 25px,transparent 25px 48px)!important}"+
 ".library-background-grid .background-stage.s6 .layer{background:conic-gradient(from 0deg at 50% 50%,"+primary+"10,"+primary+"65,"+secondary+"25,"+primary+"55,"+primary+"10)!important}"+
 ".library-background-grid .background-stage.s7 .cell,.library-background-grid .background-stage.s8 .cell,.library-background-grid .background-stage.s9 .cell{background:"+primary+"!important}"+
 ".library-background-grid .background-stage.s10 .layer{background:radial-gradient(ellipse 60% 50% at 30% 40%,"+primary+"88,transparent 60%),radial-gradient(ellipse 60% 50% at 70% 60%,"+secondary+"77,transparent 60%)!important}"+
 ".library-background-grid .background-stage.s10 .layer:after{background:radial-gradient(ellipse 40% 30% at 60% 30%,"+primary+"88,transparent 60%),radial-gradient(ellipse 50% 40% at 40% 70%,"+secondary+"77,transparent 60%)!important}";
 ClipViMotionBackgrounds.setPalette({base:background,glow:primary,soft:secondary});
};

legacyBackgroundNames.forEach((name,index)=>{
 const card=document.createElement("article");card.className="background-card";card.dataset.backgroundIndex=String(index);card.tabIndex=0;card.setAttribute("role","button");card.setAttribute("aria-pressed","false");
 const stage=document.createElement("div");stage.className="background-stage s"+(index+1);
 if(index<6||index===9){const layer=document.createElement("div");layer.className="layer";stage.appendChild(layer);}
 if(index===3){
  const svg=document.createElementNS("http://www.w3.org/2000/svg","svg");
  svg.setAttribute("viewBox","0 0 400 500");svg.setAttribute("preserveAspectRatio","xMidYMid meet");
  svg.innerHTML='<g fill="none" stroke="rgba(37,99,235,.5)" stroke-width="1.8" stroke-linecap="round">'+[0,1,2].map((n)=>'<circle cx="200" cy="250" r="15"><animate attributeName="r" values="15;240" dur="3.5s" '+(n?'begin="'+(n*1.166)+'s" ':'')+'repeatCount="indefinite"/><animate attributeName="opacity" values="0;0.9;0.9;0" keyTimes="0;0.18;0.72;1" dur="3.5s" '+(n?'begin="'+(n*1.166)+'s" ':'')+'repeatCount="indefinite"/><animate attributeName="stroke-width" values="2.2;1.2" dur="3.5s" '+(n?'begin="'+(n*1.166)+'s" ':'')+'repeatCount="indefinite"/></circle>').join("")+'</g>';
  stage.querySelector(".layer").appendChild(svg);if(svg.pauseAnimations)svg.pauseAnimations();
 }
 if(index>=6&&index<=8){
  const matrix=document.createElement("div");matrix.className="matrix";
  const cols=index===7?16:14,rows=Math.round(cols*4/3);
  for(let y=0;y<rows;y++)for(let x=0;x<cols;x++){
   const cell=document.createElement("div");cell.className="cell";
   if(index===6)cell.style.animationDelay=((Math.sin(x*.55+y*.35)+Math.cos(x*.30-y*.60))*.5*1.5-1.5)+"s";
   if(index===7){cell.style.animationDelay=(((Math.sin(x*.48+y*.32)+Math.cos(x*.27-y*.55)+Math.sin((x+y)*.18))/3)*1.6-1.6)+"s";}
   if(index===8){const cx=(cols-1)/2,cy=(rows-1)/2,maxD=Math.hypot(cx,cy)||1,d=Math.hypot(x-cx,y-cy)/maxD;cell.style.animationDelay=(-(1-d)*1.25)+"s";}
   matrix.appendChild(cell);
  }
  stage.appendChild(matrix);
 }
 if(index>=10){const canvas=document.createElement("canvas");canvas.className="background-canvas";canvas.dataset.effect=String(index+1);stage.appendChild(canvas);backgroundCanvases.push(canvas);}
 const label=document.createElement("span");label.className="background-card-label";label.textContent=String(index+1).padStart(2,"0")+" · "+name;
 stage.appendChild(label);card.appendChild(stage);grid.appendChild(card);
});

function stopLegacyBackgroundCanvases(){
 backgroundCanvases.forEach(canvas=>{canvas._active=false;if(canvas._raf)cancelAnimationFrame(canvas._raf);canvas._raf=0;});
}
function startLegacyBackgroundCanvases(canvasIndex){
 stopLegacyBackgroundCanvases();
 const canvas=backgroundCanvases[canvasIndex];if(!canvas)return;canvas._active=true;
 [canvas].forEach(canvas=>{
  const effect=Number(canvas.dataset.effect),ctx=canvas.getContext("2d");
  let w=1,h=1,dpr=1,t=0,stars=[],columns=[],lines=[];
  function resize(){
   const rect=canvas.parentElement.getBoundingClientRect();w=Math.max(1,rect.width);h=Math.max(1,rect.height);dpr=1;
   canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);
   if(effect===12){stars=Array.from({length:250},()=>({x:(Math.random()-.5)*w*2,y:(Math.random()-.5)*h*2,z:Math.random()*w}));}
   if(effect===13){const fs=14;columns=Array.from({length:Math.floor(w/fs)},(_,i)=>({x:i*fs+fs/2,y:Math.random()*h-h,speed:1.5+Math.random()*2.5,chars:Array.from({length:Math.floor(Math.random()*12)+6},()=>Math.random()>.5?"1":"0")}));}
   if(effect===14){const gap=18;lines=Array.from({length:Math.floor(w/gap)},(_,i)=>({x:i*gap+gap/2,y:Math.random()*h,speed:3+Math.random()*4,length:20+Math.random()*40}));}
  }
  resize();canvas._resize=resize;
  let lastFrame=0;
  function draw(now=0){
   if(!canvas._active)return;
   if(now-lastFrame<50){canvas._raf=requestAnimationFrame(draw);return;}
   lastFrame=now;
   const p=photoBackgroundPalette()||{},c1=p.glow||p.base||"#2563eb",c2=p.soft||p.glow||c1;
   const rgb=hex=>{const h=hex.replace("#","");return [parseInt(h.slice(0,2),16),parseInt(h.slice(2,4),16),parseInt(h.slice(4,6),16)].join(",")};
   if(effect===12||effect===13||effect===14||effect===11)ctx.clearRect(0,0,w,h);
   if(effect===11){
    ctx.lineWidth=2.5;ctx.lineCap="round";ctx.lineJoin="round";ctx.strokeStyle="rgba("+rgb(c1)+", 0.35)";
    const numLines=26;
    for(let i=0;i<numLines;i++){
     const yBase=(i/(numLines-1))*h,phase=i*.3,amp=15+Math.sin(i*1.5)*8,freq=.006+Math.sin(i*.8)*.002;
     ctx.beginPath();
     for(let x=-20;x<=w+20;x+=5){const y=yBase+Math.sin(x*freq+t+phase)*amp+Math.sin(x*.015-t*1.2+i*.5)*12;x===-20?ctx.moveTo(x,y):ctx.lineTo(x,y);}
     ctx.stroke();
    }
    ctx.globalCompositeOperation="source-atop";
    const shift1=(t*60)%(w*2)-w,grad1=ctx.createLinearGradient(shift1,0,shift1+w,0);
    grad1.addColorStop(0,"rgba("+rgb(c2)+", 0)");grad1.addColorStop(.5,"rgba("+rgb(c2)+", 0.85)");grad1.addColorStop(1,"rgba("+rgb(c2)+", 0)");ctx.fillStyle=grad1;ctx.fillRect(0,0,w,h);
    const shift2=(-t*35)%(w*2),grad2=ctx.createLinearGradient(shift2,0,shift2+w,0);
    grad2.addColorStop(0,"rgba("+rgb(c2)+", 0)");grad2.addColorStop(.5,"rgba("+rgb(c2)+", 0.9)");grad2.addColorStop(1,"rgba("+rgb(c2)+", 0)");ctx.fillStyle=grad2;ctx.fillRect(0,0,w,h);ctx.globalCompositeOperation="source-over";t+=.025;
   }else if(effect===12){
    ctx.fillStyle="rgba("+rgb(c2)+", 0.10)";ctx.fillRect(0,0,w,h);
    stars.forEach(star=>{const x=w/2+(star.x/star.z)*100,y=h/2+(star.y/star.z)*100,px=w/2+(star.x/(star.z+6))*100,py=h/2+(star.y/(star.z+6))*100;
     if(x>0&&x<w&&y>0&&y<h){ctx.beginPath();ctx.moveTo(px,py);ctx.lineTo(x,y);const alpha=Math.max(0,1-star.z/w);ctx.strokeStyle="rgba("+rgb(c1)+","+alpha+")";ctx.lineWidth=alpha*2.5;ctx.stroke();}
     star.z-=4;if(star.z<2){star.z=w*1.2;star.x=(Math.random()-.5)*w*2;star.y=(Math.random()-.5)*h*2;}
    });
   }else if(effect===13){
    ctx.clearRect(0,0,w,h);ctx.font="bold 14px monospace";ctx.textAlign="center";ctx.textBaseline="middle";
    columns.forEach(col=>{
     col.chars.forEach((char,index)=>{const alpha=(1-index/col.chars.length)*.8;ctx.fillStyle=index===0?"rgba("+rgb(c2)+","+(alpha+.2)+")":"rgba("+rgb(c1)+","+alpha+")";ctx.fillText(char,col.x,col.y-index*14);});
     col.y+=col.speed;if(col.y-col.chars.length*14>h){col.y=-28;col.speed=1.5+Math.random()*2.5;col.chars=Array.from({length:Math.floor(Math.random()*12)+6},()=>Math.random()>.5?"1":"0");}
     if(Math.random()<.1){const idx=Math.floor(Math.random()*col.chars.length);col.chars[idx]=Math.random()>.5?"1":"0";}
    });
   }else if(effect===14){
    ctx.lineWidth=1.8;ctx.lineCap="round";
    lines.forEach(line=>{const grad=ctx.createLinearGradient(line.x,line.y,line.x,line.y-line.length);grad.addColorStop(0,"rgba("+rgb(c1)+", 0.8)");grad.addColorStop(1,"rgba("+rgb(c2)+", 0)");ctx.strokeStyle=grad;ctx.beginPath();ctx.moveTo(line.x,line.y);ctx.lineTo(line.x,line.y-line.length);ctx.stroke();line.y+=line.speed;if(line.y-line.length>h){line.y=-line.length;line.speed=3+Math.random()*4;line.length=20+Math.random()*40;}});
   }
   canvas._raf=requestAnimationFrame(draw);
  }
  draw();
 });
}




const ClipViMotionBackgrounds=window.ClipViMotionBackgrounds;
const backgroundNames=[...legacyBackgroundNames,...ClipViMotionBackgrounds.names];
const motionLibraryCanvases=[];
legacyBackgroundNames.length;
ClipViMotionBackgrounds.names.forEach((name,index)=>{
 const card=document.createElement("article");card.className="background-card";card.dataset.backgroundIndex=String(legacyBackgroundNames.length+index);card.tabIndex=0;card.setAttribute("role","button");card.setAttribute("aria-pressed","false");
 const stage=document.createElement("div");stage.className="background-stage motion-background-stage";
 const canvas=document.createElement("canvas");canvas.className="motion-background-canvas";canvas.dataset.effect=String(index);
 stage.appendChild(canvas);
 const label=document.createElement("span");label.className="background-card-label";label.textContent=String(legacyBackgroundNames.length+index+1).padStart(2,"0")+" · "+name;
 stage.appendChild(label);card.appendChild(stage);grid.appendChild(card);motionLibraryCanvases.push(canvas);
});
/* Draw visible previews only, keeping animation for the selected card. */
applyBackgroundPalette();
function drawMotionStill(canvas){
 const index=Number(canvas.dataset.effect),w=120,h=160;
 canvas.width=w;canvas.height=h;const ctx=canvas.getContext("2d");
 const state=ClipViMotionBackgrounds.init(index,w,h);
 ClipViMotionBackgrounds.draw(index,ctx,w,h,.65,0,state);
}
const stillObserver="IntersectionObserver" in window?new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){drawMotionStill(entry.target);stillObserver.unobserve(entry.target);}}),{rootMargin:"80px"}):null;
if(stillObserver)motionLibraryCanvases.forEach(canvas=>stillObserver.observe(canvas));
else requestAnimationFrame(()=>motionLibraryCanvases.forEach(drawMotionStill));
function startMotionLibraryCanvases(activeIndex){
 stopMotionLibraryCanvases();
 const p=photoBackgroundPalette()||{};
 ClipViMotionBackgrounds.setPalette({base:p.base,glow:p.glow||p.base,soft:p.soft||p.glow||p.base});
 const canvas=motionLibraryCanvases[activeIndex];if(!canvas)return;canvas._active=true;
 const index=activeIndex;
 {const ctx=canvas.getContext("2d");let w=1,h=1,dpr=1,t=0,last=performance.now(),state=null;
  function resize(){const rect=canvas.parentElement.getBoundingClientRect();w=Math.max(1,rect.width);h=Math.max(1,rect.height);dpr=1;canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);state=ClipViMotionBackgrounds.init(index,w,h);}
  resize();canvas._resize=resize;
  function draw(now){if(!canvas._active)return;if(now-lastFrame<50){canvas._raf=requestAnimationFrame(draw);return;}const dt=Math.min(.05,Math.max(0,(now-last)/1000));last=now;lastFrame=now;t+=dt;ClipViMotionBackgrounds.draw(index,ctx,w,h,t,dt,state);canvas._raf=requestAnimationFrame(draw);}
  let lastFrame=0;
  canvas._raf=requestAnimationFrame(draw);
 }
}
function stopMotionLibraryCanvases(){motionLibraryCanvases.forEach(canvas=>{canvas._active=false;if(canvas._raf)cancelAnimationFrame(canvas._raf);canvas._raf=0;});}
function startBackgroundCanvases(index){
 stopBackgroundCanvases();
 if(!Number.isInteger(index)||index<0||index>=backgroundNames.length)return;
 if(index>=10&&index<14)startLegacyBackgroundCanvases(index-10);
 else if(index>=14)startMotionLibraryCanvases(index-14);
}
function stopBackgroundCanvases(){stopLegacyBackgroundCanvases();stopMotionLibraryCanvases();}

const handleResize=()=>{backgroundCanvases.concat(motionLibraryCanvases).forEach(canvas=>{if(canvas._active&&canvas._resize)canvas._resize();});};
window.addEventListener('resize',handleResize);
return {start:startBackgroundCanvases,stop:stopBackgroundCanvases,destroy(){stopBackgroundCanvases();stillObserver?.disconnect();window.removeEventListener('resize',handleResize);}};
}

export function render(){
 const section=document.createElement('section');section.className='view library-view';
 section.innerHTML='<div class="library-heading"><span class="library-total"><i data-lucide="layers"></i><b>39</b> фонов</span></div><nav class="library-categories" aria-label="Категории библиотеки">'+categories.map((c,i)=>'<button class="library-category'+(!i?' is-active':'')+'" type="button" data-category="'+c[0]+'" aria-pressed="'+(!i)+'"><i data-lucide="'+c[2]+'"></i><span>'+c[1]+'</span></button>').join('')+'</nav><div class="library-section-heading"><div><h2>Фоны</h2><p>Оригинальные фоны из ClipVi v0.5 без перерисовки</p></div><span class="library-count">39 элементов</span></div><div class="library-background-grid"></div><div class="library-subtitles" hidden><div class="subtitle-presets"></div><div class="accent-presets"></div></div><div class="library-icon-panel" hidden></div><div class="library-ui-panel" hidden><iframe class="library-reference-frame ui-reference-frame" src="./ui-reference.html?v=ui-fix-20261220" title="Оригинальная коллекция UI-элементов" loading="lazy"></iframe></div><div class="library-logo-panel" hidden><iframe class="library-reference-frame logo-reference-frame" src="./logos-reference.html?v=logo-theme-20261219" title="Оригинальная коллекция логотипов" loading="lazy"></iframe></div><div class="library-infographic-panel" hidden><iframe class="library-reference-frame infographic-reference-frame" src="./infographic-reference.html" title="Оригинальная коллекция инфографики" loading="lazy"></iframe></div><div class="library-empty-state" hidden><span class="library-empty-icon"><i data-lucide="sparkles"></i></span><h2 class="library-empty-title"></h2><p>Эта категория появится здесь на следующих этапах разработки.</p></div>';
 const grid=section.querySelector('.library-background-grid'),heading=section.querySelector('.library-section-heading'),empty=section.querySelector('.library-empty-state'),total=section.querySelector('.library-total'),subtitles=section.querySelector('.library-subtitles');
 const uiPanel=section.querySelector('.library-ui-panel'),logoPanel=section.querySelector('.library-logo-panel'),infographicPanel=section.querySelector('.library-infographic-panel'),iconPanel=section.querySelector('.library-icon-panel');
 const newInfographicPanel=document.createElement('section');newInfographicPanel.className='new-infographic-panel';newInfographicPanel.hidden=true;const infographicContent=createNewInfographics();newInfographicPanel.append(infographicContent);infographicPanel.after(newInfographicPanel);
 const oldGallery=document.createElement('div');oldGallery.className='original-infographic-gallery';oldGallery.hidden=true;oldGallery.innerHTML='<p class="infographic-hint">Нажмите на карточку, чтобы повторить анимацию.</p><div class="percent-grid"></div>';infographicContent.append(oldGallery);
 const oldButton=document.createElement('button');oldButton.type='button';oldButton.className='library-category';oldButton.textContent='Прежние варианты';oldButton.setAttribute('aria-pressed','false');infographicContent.querySelector('.infographic-types').append(oldButton);
 oldButton.addEventListener('click',()=>{infographicContent.querySelectorAll('[data-infotype]').forEach(button=>{button.classList.remove('is-active');button.setAttribute('aria-pressed','false');});infographicContent.querySelectorAll('[data-infogrid]').forEach(grid=>grid.hidden=true);infographicContent.querySelector(':scope > .infographic-hint').hidden=true;oldGallery.hidden=false;oldButton.classList.add('is-active');oldButton.setAttribute('aria-pressed','true');try{sessionStorage.setItem('clipsvi-infographic-type','original');}catch(_){}});
 infographicContent.querySelectorAll('[data-infotype]').forEach(button=>button.addEventListener('click',()=>{oldGallery.hidden=true;oldButton.classList.remove('is-active');oldButton.setAttribute('aria-pressed','false');infographicContent.querySelector(':scope > .infographic-hint').hidden=false;}));
 try{if(sessionStorage.getItem('clipsvi-infographic-type')==='original')oldButton.click();}catch(_){}
 const sourceFrame=infographicPanel.querySelector('.infographic-reference-frame');sourceFrame.loading='eager';sourceFrame.classList.add('original-infographic-source');
 function renderOriginalInfographics(){
  const api=sourceFrame.contentWindow?.clipviInfographicLibrary;if(!api?.templates)return;
  let theme={};try{theme=JSON.parse(localStorage.getItem('clipsvi-theme-settings-v1')||'{}');}catch(_){}
  const accent=/^#[0-9a-f]{6}$/i.test(theme.accent||'')?theme.accent:'#438cff';
  const rgb=[1,3,5].map(i=>parseInt(accent.slice(i,i+2),16));
  const recolor=text=>String(text).replace(/#([0-9a-f]{6}|[0-9a-f]{3})(?![0-9a-f])/gi,(match,hex)=>{
   const expanded=hex.length===3?[...hex].map(ch=>ch+ch).join(''):hex,source=[0,2,4].map(i=>parseInt(expanded.slice(i,i+2),16));
   if(!(source[2]>source[0]+20&&source[2]>source[1]+5))return match;
   const light=(source[0]+source[1]+source[2])/765;
   const mix=light>.55?(light-.55)/.45*.75:0,shade=light<.24?light/.24:1;
   return '#'+rgb.map(value=>Math.round((value*shade)*(1-mix)+255*mix).toString(16).padStart(2,'0')).join('');
  });
  const hue=(()=>{const [r,g,b]=rgb.map(v=>v/255),max=Math.max(r,g,b),min=Math.min(r,g,b),d=max-min;if(!d)return 0;const h=max===r?((g-b)/d)%6:max===g?(b-r)/d+2:(r-g)/d+4;return Math.round((h*60+360)%360);})();
  const grid=oldGallery.querySelector('.percent-grid');grid.replaceChildren();
  api.templates.forEach((template,index)=>{
   const card=document.createElement('button');card.type='button';card.className='percent-card';
   const preview=document.createElement('div');preview.className='percent-stage original-infographic-preview';
   const host=document.createElement('div');host.className='original-infographic-host';const shadow=host.attachShadow({mode:'open'});
   const style=document.createElement('style');style.textContent=recolor(api.css).replace(/:root/g,':host')+'\n:host{display:block;width:360px;height:225px;color:#fff;font:500 15px/1.3 Montserrat,system-ui,sans-serif}.stage{width:360px!important;height:225px!important;max-width:none!important;margin:0!important;overflow:hidden!important;background:transparent!important}.stage,.stage *{box-shadow:none!important;text-shadow:none!important}.stage:not([data-playing]) *{animation-delay:-4s!important;animation-fill-mode:both!important;animation-play-state:paused!important}.stage .c{--ac:'+accent+'!important}';
   const stage=document.createElement('div');stage.className='stage';stage.style.setProperty('--h',String(hue));stage.innerHTML=recolor(template.html);shadow.append(style,stage);
   const label=document.createElement('span');label.className='percent-name';label.textContent=String(index+1).padStart(2,'0')+' · '+template.name;
   preview.appendChild(host);card.append(preview,label);card.addEventListener('click',()=>{grid.querySelectorAll('.original-infographic-host').forEach(item=>{const other=item.shadowRoot?.querySelector('.stage');if(other)delete other.dataset.playing;});api.mount(stage,index,recolor(template.html));stage.style.setProperty('--h',String(hue));stage.dataset.playing='true';});grid.appendChild(card);
  });
 }
 sourceFrame.addEventListener('load',renderOriginalInfographics);
 if(sourceFrame.contentWindow?.clipviInfographicLibrary)renderOriginalInfographics();
 const subtitleControls=createSubtitleLibrary(subtitles.querySelector('.subtitle-presets'));
 const accentControls=createAccentLibrary(subtitles.querySelector('.accent-presets'));
 const iconControls=createIconGallery(iconPanel);
 const backgroundControls=attachOriginalBackgrounds(grid,section);

 let selectedCard=null;
 const selectCard=card=>{
  const next=selectedCard===card?null:card;
  grid.querySelectorAll('.background-card').forEach(item=>{const on=item===next;item.classList.toggle('is-selected',on);item.setAttribute('aria-pressed',String(on));});
  selectedCard=next;
  if(next)localStorage.setItem('clipsvi-selected-background',String(Number(next.dataset.backgroundIndex)));
  grid.querySelectorAll('.s4 svg').forEach(svg=>{if(svg.pauseAnimations)svg.pauseAnimations();});
  if(next){const svg=next.querySelector('.s4 svg');if(svg&&svg.unpauseAnimations)svg.unpauseAnimations();backgroundControls.start(Number(next.dataset.backgroundIndex));}
  else backgroundControls.stop();
 };
 grid.addEventListener('click',e=>{const card=e.target.closest('.background-card');if(card)selectCard(card);});
 grid.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&e.target.matches('.background-card')){e.preventDefault();selectCard(e.target);}});
 section.querySelectorAll('.library-categories .library-category').forEach(btn=>btn.addEventListener('click',()=>{
  section.querySelectorAll('.library-categories .library-category').forEach(b=>{const on=b===btn;b.classList.toggle('is-active',on);b.setAttribute('aria-pressed',String(on));});
  try{sessionStorage.setItem('clipsvi-library-category',btn.dataset.category);}catch(_){}
  const isBackgrounds=btn.dataset.category==='backgrounds';
  const isSubtitles=btn.dataset.category==='subtitles';
  const isUi=btn.dataset.category==='ui',isLogos=btn.dataset.category==='logos',isInfographics=btn.dataset.category==='infographics',isIcons=btn.dataset.category==='icons';
  grid.hidden=heading.hidden=total.hidden=!isBackgrounds;subtitles.hidden=!isSubtitles;iconPanel.hidden=!isIcons;uiPanel.hidden=!isUi;logoPanel.hidden=!isLogos;infographicPanel.hidden=!isInfographics;newInfographicPanel.hidden=!isInfographics;empty.hidden=isBackgrounds||isSubtitles||isUi||isLogos||isInfographics||isIcons;
  if(!isSubtitles){subtitleControls.stop();accentControls.stop();}
  if(!isIcons)iconControls.stop();
  if(!isBackgrounds){if(!isUi&&!isLogos&&!isInfographics&&!isIcons)empty.querySelector('h2').textContent=categories.find(c=>c[0]===btn.dataset.category)[1];backgroundControls.stop();selectedCard=null;grid.querySelectorAll('.s4 svg').forEach(svg=>{if(svg.pauseAnimations)svg.pauseAnimations();});grid.querySelectorAll('.background-card').forEach(card=>{card.classList.remove('is-selected');card.setAttribute('aria-pressed','false');});}
 }));
 try{const saved=sessionStorage.getItem('clipsvi-library-category');const button=section.querySelector('.library-categories [data-category="'+saved+'"]');if(button&&saved!=='backgrounds')button.click();}catch(_){}
 section.querySelectorAll('.library-reference-frame').forEach(frame=>frame.addEventListener('load',()=>{try{const doc=frame.contentDocument;const height=doc.documentElement.scrollHeight;frame.style.height=Math.max(500,height+24)+'px';}catch{}}));
 const observer=new MutationObserver(()=>{if(!section.isConnected){backgroundControls.destroy();subtitleControls.stop();accentControls.stop();iconControls.destroy();observer.disconnect();}});
 observer.observe(section.parentNode||document.body,{childList:true,subtree:true});
 return section;
}
