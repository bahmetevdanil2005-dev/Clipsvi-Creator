const phrases=[
 "Создавайте магию в каждом кадре",
 "Ваши эмоции важнее всего",
 "Идеальный монтаж начинается здесь",
 "Добавьте динамику и ритм",
 "Цвет решает настроение сцены",
 "Звук погружает в атмосферу",
 "Субтитры делают контент доступным",
 "Экспериментируйте со стилями",
 "Найдите свой уникальный почерк",
 "Творите и вдохновляйте других"
];

export function createSubtitleLibrary(root){
 root.innerHTML='<div class="library-section-heading"><div><h2>Субтитры</h2><p>Оригинальные стили и анимации из ClipVi v0.5</p></div><span class="library-count">8 стилей</span></div><div class="subtitle-grid"></div>';
 const grid=root.querySelector('.subtitle-grid');
 for(let i=1;i<=8;i++){
  const card=document.createElement('article');
  card.className='subtitle-card';
  card.tabIndex=0;
  card.setAttribute('role','button');
  card.setAttribute('aria-pressed','false');
  card.innerHTML='<span class="subtitle-card-number">'+String(i).padStart(2,'0')+'</span><div class="subtitle-demo anim-'+i+'"></div>';
  grid.appendChild(card);
 }
 let activeCard=null;
 function stop(card){
  if(!card)return;
  if(card._subtitleTimer)clearInterval(card._subtitleTimer);
  card._subtitleTimer=null;
  const demo=card.querySelector('.subtitle-demo');
  if(demo)demo.innerHTML='';
  card.classList.remove('is-selected');
  card.setAttribute('aria-pressed','false');
 }
 function start(card){
  if(activeCard===card){stop(card);activeCard=null;return;}
  if(activeCard)stop(activeCard);
  activeCard=card;
  localStorage.setItem('clipsvi-selected-subtitle',String(Array.from(grid.children).indexOf(card)+1));
  card.classList.add('is-selected');
  card.setAttribute('aria-pressed','true');
  const demo=card.querySelector('.subtitle-demo');
  let phraseIndex=0;
  const showNext=()=>{
   demo.querySelectorAll('.subtitle-line').forEach(old=>{
    old.style.opacity='0';
    window.setTimeout(()=>old.remove(),400);
   });
   const line=document.createElement('div');
   line.className='subtitle-line';
   phrases[phraseIndex].split(' ').forEach((word,index)=>{
    const span=document.createElement('span');
    span.className='subtitle-word';
    span.textContent=word;
    span.style.animationDelay=(index*.08)+'s';
    line.appendChild(span);
   });
   phraseIndex=(phraseIndex+1)%phrases.length;
   demo.appendChild(line);
  };
  showNext();
  card._subtitleTimer=window.setInterval(showNext,2500);
 }
 grid.addEventListener('click',event=>{
  const card=event.target.closest('.subtitle-card');
  if(card)start(card);
 });
 grid.addEventListener('keydown',event=>{
  if((event.key==='Enter'||event.key===' ')&&event.target.matches('.subtitle-card')){
   event.preventDefault();start(event.target);
  }
 });
 return {stop(){if(activeCard)stop(activeCard);activeCard=null;}};
}

const accentNames=[
 "Линия со свечением","Градиентный текст","Неоновое свечение",
 "Маркер сбоку","Объёмный Pop","Мягкие скобки","Кольцо",
 "Заливка цветом","Классические лучи","Лучи со свечением","Вращающиеся лучи"
];
export function createAccentLibrary(root){
 root.innerHTML='<div class="library-section-heading accent-assets-heading"><div><h2>Акцентные субтитры</h2><p>Оригинальные эффекты выделения слов из ClipVi v0.5</p></div><span class="library-count">11 эффектов</span></div><div class="accent-grid"></div>';
 const grid=root.querySelector('.accent-grid');
 accentNames.forEach((name,index)=>{
  const card=document.createElement('article');
  card.className='accent-card kw-'+(index+1);
  card.tabIndex=0;
  card.setAttribute('role','button');
  card.setAttribute('aria-pressed','false');
  card.innerHTML='<span class="subtitle-card-number">'+String(index+1).padStart(2,'0')+'</span><span class="kw-text">'+name+'</span>';
  grid.appendChild(card);
 });
 function createRays(card,mode){
  const ns='http://www.w3.org/2000/svg';
  const svg=document.createElementNS(ns,'svg');
  svg.setAttribute('viewBox','0 0 400 235');svg.setAttribute('class','accent-rays');svg.setAttribute('aria-hidden','true');
  const defs=document.createElementNS(ns,'defs'),gradient=document.createElementNS(ns,'radialGradient');
  gradient.setAttribute('id','accent-ray-gradient-'+mode);gradient.setAttribute('gradientUnits','userSpaceOnUse');
  gradient.setAttribute('cx','200');gradient.setAttribute('cy','117');gradient.setAttribute('r','130');
  [['0%','1'],['55%','1'],['95%','0']].forEach(([offset,opacity])=>{
   const stop=document.createElementNS(ns,'stop');stop.setAttribute('offset',offset);stop.setAttribute('stop-color','#fff');stop.setAttribute('stop-opacity',opacity);gradient.appendChild(stop);
  });
  defs.appendChild(gradient);svg.appendChild(defs);
  const group=document.createElementNS(ns,'g');group.setAttribute('transform','translate(200 117)');svg.appendChild(group);
  if(mode===11){
   const rotating=document.createElementNS(ns,'g'),anim=document.createElementNS(ns,'animateTransform');
   anim.setAttribute('attributeName','transform');anim.setAttribute('type','rotate');anim.setAttribute('from','0 0 0');anim.setAttribute('to','360 0 0');anim.setAttribute('dur','16s');anim.setAttribute('repeatCount','indefinite');
   rotating.appendChild(anim);group.appendChild(rotating);
   for(let i=0;i<12;i++){const line=document.createElementNS(ns,'line');line.setAttribute('x1','70');line.setAttribute('y1','0');line.setAttribute('x2','108');line.setAttribute('y2','0');line.setAttribute('transform','rotate('+(i*30)+')');line.setAttribute('stroke','#fff');line.setAttribute('stroke-width','1.5');line.setAttribute('stroke-linecap','round');rotating.appendChild(line);}
  }else{
   for(let i=0;i<12;i++){const line=document.createElementNS(ns,'line');line.setAttribute('x1','70');line.setAttribute('y1','0');line.setAttribute('x2','105');line.setAttribute('y2','0');line.setAttribute('transform','rotate('+(i*30)+')');line.setAttribute('stroke','#fff');line.setAttribute('stroke-width',mode===10?'2.2':'1.5');line.setAttribute('stroke-linecap','round');if(mode===10){line.setAttribute('filter','drop-shadow(0 0 3px #fff) drop-shadow(0 0 8px rgba(255,255,255,.9))');line.setAttribute('opacity','1');}group.appendChild(line);}
  }
  card.appendChild(svg);
  if(svg.pauseAnimations)svg.pauseAnimations();
 }
 [9,10,11].forEach(mode=>createRays(grid.children[mode-1],mode));
 let active=null;
 function stop(card){if(!card)return;card.classList.remove('is-selected');card.setAttribute('aria-pressed','false');const svg=card.querySelector('svg');if(svg?.pauseAnimations)svg.pauseAnimations();}
 function activate(card){
  if(active===card){stop(active);active=null;return;}
  if(active)stop(active);
  active=card;card.classList.add('is-selected');card.setAttribute('aria-pressed','true');
  const svg=card.querySelector('svg');if(svg?.unpauseAnimations)svg.unpauseAnimations();
 }
 grid.addEventListener('click',e=>{const card=e.target.closest('.accent-card');if(card)activate(card);});
 grid.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&e.target.matches('.accent-card')){e.preventDefault();activate(e.target);}});
 return {stop(){stop(active);active=null;}};
}
