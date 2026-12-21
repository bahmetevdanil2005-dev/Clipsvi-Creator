const CATALOG_URL = "https://generativeicons.com/catalog.json";
const ASSET_BASE = "https://generativeicons.com/assets/";
const PAGE_SIZE = 120;
const CATEGORY_RU = {
 "Essentials":"Основные","Actions":"Действия","Interface":"Интерфейс","Tools":"Инструменты",
 "AI · Conversation":"ИИ · Общение","AI · Knowledge":"ИИ · Знания","AI · Creation":"ИИ · Создание",
 "AI · Agents":"ИИ · Агенты","Feedback & status":"Статусы и отзывы","Loading indicators":"Загрузка",
 "Fintech & finance":"Финансы","Travel":"Путешествия","Commerce & delivery":"Покупки и доставка",
 "Voice":"Голос","Media & playback":"Медиа","Motion design":"Моушн-дизайн",
 "AI · Agent operations":"ИИ · Операции","Arrows":"Стрелки","Annotation arrows":"Указатели",
 "Teamwork":"Команда","Get help":"Помощь","Files & transfers":"Файлы и передача",
 "Everyday controls":"Управление","Account & privacy":"Аккаунт и приватность","Forms & input":"Формы",
 "Tables & analytics":"Таблицы и аналитика","Text & document editing":"Текст и документы",
 "Accessibility & reading":"Доступность","Developer & version control":"Разработка",
 "Infrastructure & devices":"Устройства и инфраструктура","Communication & social":"Общение и соцсети",
 "Scheduling & time tools":"Время и расписание","Weather":"Погода","Health & Fitness":"Здоровье и фитнес",
 "Smart Home":"Умный дом","Education":"Образование","Food & Drink":"Еда и напитки",
 "Files & folders":"Файлы и папки","Notifications":"Уведомления","Search & discovery":"Поиск",
 "Maps & navigation":"Карты и навигация","Photos & camera":"Фото и камера","Music & audio":"Музыка и звук",
 "Drawing tools":"Рисование и дизайн","Events & tickets":"События и билеты","Automotive":"Авто",
 "Legal & compliance":"Право","Preferences":"Настройки","Onboarding & tips":"Подсказки",
 "Video editing":"Видеомонтаж","Chat & messaging":"Чаты и сообщения",
 "Gamification & rewards":"Игры и награды","Models & providers":"Модели и сервисы",
 "Model training & fine-tuning":"Обучение моделей","Vector editing & design":"Векторная графика",
 "Voice agents":"Голосовые агенты","Emoji":"Эмодзи"
};
let playerReady, catalogPromise;
function ensurePlayer(){
 if(!playerReady)playerReady=customElements.whenDefined("dotlottie-wc").catch(()=>null);
 return playerReady;
}
function loadCatalog(){
 if(!catalogPromise)catalogPromise=fetch(CATALOG_URL).then(r=>{if(!r.ok)throw new Error("Не удалось получить каталог");return r.json();}).then(data=>data.icons||[]);
 return catalogPromise;
}
function labelFor(icon){
 const known={
 "app-grid":"Приложения","cursor-click":"Нажатие","puzzle-piece":"Пазл","sticky-note":"Заметка",
 "heart":"Сердце","bell":"Уведомление","search":"Поиск","star":"Звезда","check":"Готово",
 "clapperboard":"Кинохлопушка","video":"Видео","camera":"Камера","music":"Музыка"
 };
 return known[icon.id]||icon.label||icon.name||icon.id;
}
export function createIconGallery(root){
 if(!root)return {stop(){}};
 root.innerHTML='<div class="icon-gallery-intro"><span class="icon-gallery-kicker">GENERATIVE ICONS / LOTTIEFILES</span><h2>Анимированные иконки</h2><p>Более тысячи оригинальных анимаций на разные темы. Выбери категорию или найди нужную иконку.</p></div><div class="icon-gallery-tools"><input class="icon-gallery-search" type="search" placeholder="Поиск иконок..." aria-label="Поиск иконок"><div class="icon-gallery-categories" aria-label="Категории иконок"></div></div><div class="icon-gallery-grid"></div><div class="icon-gallery-more-wrap"><button class="icon-gallery-more" type="button">Показать ещё</button><span class="icon-gallery-count"></span></div><p class="icon-gallery-credit">Generative Icons · LottieFiles · MIT License</p>';
 const grid=root.querySelector(".icon-gallery-grid"),categoryBar=root.querySelector(".icon-gallery-categories");
 const search=root.querySelector(".icon-gallery-search"),more=root.querySelector(".icon-gallery-more"),count=root.querySelector(".icon-gallery-count");
 let allIcons=[],filtered=[],active=null,disposed=false,shown=0,observer=null,selectedCategory="all",query="";
 const iconTheme=()=>{try{return JSON.parse(localStorage.getItem("clipsvi-theme-settings-v1")||"{}").palettes?.icons||null}catch(_){return null}};
 const tintFilter=hex=>{
  const n=parseInt(String(hex||"#438cff").replace("#",""),16),r=n>>16,g=(n>>8)&255,b=n&255;
  const max=Math.max(r,g,b)/255,min=Math.min(r,g,b)/255,d=max-min;
  let h=0;if(d){if(max===r/255)h=60*(((g-b)/255/d)%6);else if(max===g/255)h=60*((b-r)/255/d+2);else h=60*((r-g)/255/d+4)}
  if(h<0)h+=360;
  return "grayscale(1) sepia(1) saturate(5) hue-rotate("+Math.round(h-35)+"deg)";
 };
 const applyIconPalette=tile=>{
  const p=iconTheme();if(!p)return;
  const player=tile.querySelector(".icon-lottie-player");
  if(player)player.style.filter=tintFilter(p.primary||p.accent||"#438cff");
 };
 const stopObserver=()=>{observer?.disconnect();observer=null;};
 const pauseTile=tile=>{try{tile._player?.dotLottie?.pause();}catch(_){}};
 const playTile=tile=>{const p=tile._player;if(!p?.dotLottie)return;try{p.dotLottie.stop();p.dotLottie.play();}catch(_){}};
 const loadTile=async tile=>{
  if(tile.dataset.loaded==="true"||disposed)return;
  tile.dataset.loaded="true";
  await ensurePlayer();
  if(disposed||!tile.isConnected)return;
  const player=document.createElement("dotlottie-wc");
  player.className="icon-lottie-player";
  player.setAttribute("src",ASSET_BASE+tile.dataset.icon+".lottie");
  player.setAttribute("autoplay","");
  player.setAttribute("mode","forward");
  player.setAttribute("speed","1");
  player.addEventListener("load",()=>tile.classList.add("is-loaded"),{once:true});
  player.addEventListener("loadError",()=>tile.classList.add("has-error"),{once:true});
  tile.querySelector(".icon-tile-art").appendChild(player);
  tile._player=player;
  applyIconPalette(tile);
 };
 const attachObserver=()=>{
  stopObserver();
  if(typeof IntersectionObserver==="undefined"){grid.querySelectorAll(".icon-tile").forEach(loadTile);return;}
  observer=new IntersectionObserver(entries=>entries.forEach(entry=>{
   const tile=entry.target;
   if(entry.isIntersecting){loadTile(tile);if(tile.dataset.loaded==="true")playTile(tile);}
   else pauseTile(tile);
  }),{root:null,rootMargin:"140px",threshold:.08});
  grid.querySelectorAll(".icon-tile").forEach(tile=>observer.observe(tile));
 };
 const renderPage=()=>{
  if(disposed)return;
  const slice=filtered.slice(0,shown);
  grid.innerHTML=slice.map((icon,i)=>'<button class="icon-tile" type="button" data-icon="'+icon.id+'" aria-label="'+labelFor(icon)+'" aria-pressed="false"><span class="icon-tile-art"><span class="icon-tile-art-inner"></span></span><span class="icon-tile-name">'+labelFor(icon)+'</span><span class="icon-tile-index">'+String(i+1).padStart(3,"0")+'</span></button>').join("");
  grid.querySelectorAll(".icon-tile").forEach(applyIconPalette);
  count.textContent=filtered.length?("Показано "+slice.length+" из "+filtered.length):"Ничего не найдено";
  more.hidden=shown>=filtered.length;
  attachObserver();
 };
 const applyFilter=()=>{
  const normalized=query.trim().toLowerCase();
  filtered=allIcons.filter(icon=>{
   const categoryMatch=selectedCategory==="all"||icon.categoryId===selectedCategory;
   if(!categoryMatch)return false;
   if(!normalized)return true;
   const hay=[icon.id,icon.name,icon.label,icon.intent,...(icon.aliases||[])].join(" ").toLowerCase();
   return hay.includes(normalized);
  });
  shown=Math.min(PAGE_SIZE,filtered.length);active=null;renderPage();
 };
 const categoriesReady=async()=>{
  try{
   allIcons=await loadCatalog();
   if(disposed)return;
   const cats=[...new Map(allIcons.map(icon=>[icon.categoryId,{id:icon.categoryId,label:icon.category}])).values()];
   categoryBar.innerHTML='<button class="icon-category-chip is-active" type="button" data-category="all">Все <span>'+allIcons.length+'</span></button>'+cats.map(cat=>'<button class="icon-category-chip" type="button" data-category="'+cat.id+'">'+(CATEGORY_RU[cat.label]||cat.label)+' <span>'+allIcons.filter(x=>x.categoryId===cat.id).length+'</span></button>').join("");
   applyFilter();
  }catch(error){
   if(!disposed){grid.innerHTML='<p class="icon-gallery-error">Не удалось загрузить каталог иконок. Обнови страницу или попробуй позже.</p>';count.textContent="";}
  }
 };
 categoryBar.addEventListener("click",e=>{
  const btn=e.target.closest(".icon-category-chip");if(!btn)return;
  selectedCategory=btn.dataset.category;
  categoryBar.querySelectorAll(".icon-category-chip").forEach(item=>item.classList.toggle("is-active",item===btn));
  applyFilter();
 });
 search.addEventListener("input",()=>{query=search.value;applyFilter();});
 more.addEventListener("click",()=>{shown=Math.min(shown+PAGE_SIZE,filtered.length);renderPage();});
 grid.addEventListener("click",e=>{
  const tile=e.target.closest(".icon-tile");if(!tile)return;
  if(active&&active!==tile){active.classList.remove("is-active");active.setAttribute("aria-pressed","false");}
  active=tile;tile.classList.add("is-active");tile.setAttribute("aria-pressed","true");
  if(tile.dataset.loaded!=="true")loadTile(tile).then(()=>playTile(tile));else playTile(tile);
 });
 categoriesReady();
 return {
  stop(){grid.querySelectorAll(".icon-tile").forEach(pauseTile);if(active){active.classList.remove("is-active");active.setAttribute("aria-pressed","false");active=null;}},
  destroy(){disposed=true;stopObserver();grid.querySelectorAll(".icon-tile").forEach(tile=>{try{tile._player?.dotLottie?.destroy();}catch(_){}});}
 };
}
