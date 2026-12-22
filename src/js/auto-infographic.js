// Select only layouts whose labels and values can be grounded in the narration.
const clean=value=>String(value||'').replace(/\[([^\]]+)\]/g,'$1').replace(/\s+/g,' ').trim();
// Use a short excerpt grounded in the script; never invent facts or duplicate the full sentence.
export function infographicCaption(text,facts=[]){
 const narration=clean(text),norm=value=>clean(value).toLocaleLowerCase('ru-RU').replace(/[^\p{L}\p{N}]+/gu,' ').trim(),all=norm(narration);
 if(!all)return '';
 const sourceWords=all.split(/\s+/u),stop=new Set('а без бы в во вот все теперь для до его ее её их и из или как когда мы на не но о об от по под при с со так также то у что это этот эта эти предстоит доказать пользоваться пользуются пользуется использовать использует меняет меняют позволяет позволил сможет рассказал сказал сообщили заявил сообщил будет стали стал стало стали сделали сделал сделать может могут есть был была было были'.split(' '));
 const valid=value=>{const phrase=clean(value),key=norm(phrase);return phrase.length<=42&&key&&key!==all&&(' '+all+' ').includes(' '+key+' ')};
 for(const value of Array.isArray(facts)?facts:[]){const candidate=clean(typeof value==='string'?value:'');if(valid(candidate))return candidate;}
 const tokens=[...narration.matchAll(/[\p{L}\p{N}]+(?:[.,][\p{L}\p{N}]+)*(?:%|₽|\$|€)?/gu)].map(match=>match[0]);
 let best='',score=-Infinity;
 for(let i=0;i<tokens.length;i++)for(let n=1;n<=Math.min(3,tokens.length-i);n++){
  const part=tokens.slice(i,i+n),first=norm(part[0]),last=norm(part[n-1]),phrase=part.join(' ');
  if(stop.has(first)||stop.has(last)||/(?:илась|ился|ились|ила|или|ает|ают|уют)$/iu.test(first)||/(?:илась|ился|ились|ила|или|ает|ают|уют|ые|ие|ая|яя|ое|ее|ую|юю|ому|ему|ых|их|ого|его|ыми|ими)$/iu.test(last)||part.some(word=>/^\d+$/.test(word))||!valid(phrase)||n>=sourceWords.length)continue;
  const weight=part.reduce((sum,word)=>sum+Math.min(word.length,12)+(word.length>5?3:0),0)+(n===2?5:0)-(n===1?4:0);
  if(weight>score){best=phrase;score=weight;}
 }
 return best;
}
export function selectAutoInfographic(text,hint,index,panel,facts=[]){
 const narration=clean(text);if(!narration||!panel)return null;
 const match=narration.match(/(?<![\p{L}\p{N}])([+−-]?(?:\d{1,3}(?:[ \u00a0\u202f]\d{3})+|\d+)(?:[.,]\d+)?)(?:\s*(%|процент(?:а|ов)?))?/iu);
 const number=match?.[1]||'',isPercent=!!match?.[2];const numeric=Number(number.replace(/[ \u00a0\u202f]/g,'').replace(',','.').replace('−','-'));
 const isYear=!!match&&/^\d{4}$/.test(number)&&numeric>=1900&&numeric<=2100&&/год|век|событи|основан|родил|истори/iu.test(narration);
 let category,id;
 if(isPercent&&/вырос|рост|увелич|подорож|поднял|сниз|упал|паден|сократ|уменьш|обвал/iu.test(narration)){category='facts';id=index%2?7:0;}
 else if(isPercent&&numeric>=0&&numeric<=100){category='percent';id=index%2?2:1;}
 else if(match&&!isYear&&numeric>=0&&/пользовател|человек|люд|просмотр|подписчик|товар|клиент|сумм|миллион|миллиард|тысяч|млрд|млн|тыс|₽|рубл|доллар|евро|\$|€|цен[аыуе]|доход|выруч|статист|количеств|проект|компан|стра[нм]|продаж|запрос|сервис|данн/iu.test(narration)){category='quantity';id=0;}
 else if(!match){const topics=[['crypto',/крипт|биткоин|bitcoin|ethereum|блокчейн|токен/iu],['finance',/финанс|банк|бюджет|выручк|доход|инвестиц|деньг/iu],['ai',/нейросет|искусственн.{0,15}интеллект|chatgpt|gemini|\bAI\b|\bGPT\b/iu],['editing',/монтаж|видеоредактор|субтитр|таймлайн|видеоролик/iu],['it',/сервер|программ|разработк|приложени|интернет|технологи/iu]];const topic=topics.find(([,pattern])=>pattern.test(narration));if(topic){category=topic[0];id=4;}else if(hint==='infographic'||/новост|заявил|объявил|исследован|исследовател|событи|закон|истори|вырос|снизил|запрет|запустил/iu.test(narration)){category='facts';id=index%2?7:0;}else return null;}
 else if(hint==='infographic'||/новост|заявил|объявил|исследован|исследовател|событи|закон|искусственн.{0,15}интеллект|нейросет|истори|вырос|снизил|запрет|запустил/iu.test(narration)){category='facts';id=index%2?7:0;}
 else return null;
 const key='new:'+category+':'+id,card=panel.querySelector('[data-new-infographic="'+key+'"]'),stage=card?.querySelector('.percent-stage')?.cloneNode(true);if(!stage)return null;
 stage.classList.add('is-auto-infographic');const description=stage.querySelector('.percent-description');let summary=infographicCaption(narration,facts);
 if(['percent','quantity'].includes(category)&&match){const following=narration.slice(match.index+match[0].length).trim().match(/^[\p{L}]+(?:\s+[\p{L}]+)?/u)?.[0]?.split(/\s+/u)||[],blocked=/^(?:в|на|по|за|из|до|с|от|и|а|не|к|для|что|это|у)$/iu;while(following.length&&blocked.test(following[following.length-1]))following.pop();const after=blocked.test(following[0]||'')?'':following.join(' ');if(after)summary=after;if(summary.replace(/[^\p{L}\p{N}]/gu,'')===number.replace(/[^\p{L}\p{N}]/gu,''))summary='';}
 if(!summary&&!['percent','quantity'].includes(category))return null;
 if(category==='percent'){
  const b=stage.querySelector('.pct-horizontal b,.pct-column b'),bar=stage.querySelector('.pct-track i,.pct-column-track i');if(!b||!bar)return null;
  b.replaceChildren(document.createTextNode(number),Object.assign(document.createElement('span'),{textContent:'%'}));bar.style[category==='percent'&&id===2?'height':'width']=numeric+'%';if(description){if(summary)description.textContent=summary;else description.remove();}
 }else if(category==='quantity'){
  const value=stage.querySelector('[data-count]'),caption=stage.querySelector('.qty-centered small');if(!value||!caption)return null;
  value.textContent=number;const integer=Number.isSafeInteger(numeric)&&!/[.,]/.test(number);if(!integer)value.removeAttribute('data-count');if(caption){if(summary)caption.textContent=summary;else caption.remove();}if(description)description.remove();
 }else if(category!=='facts'){
  const title=stage.querySelector('.topic-text b'),caption=stage.querySelector('.topic-text small');if(!title||!caption)return null;title.textContent=summary;caption.textContent=({crypto:'КРИПТОВАЛЮТА',finance:'ФИНАНСЫ',ai:'ИСКУССТВЕННЫЙ ИНТЕЛЛЕКТ',editing:'МОНТАЖ',it:'ТЕХНОЛОГИИ'})[category];if(description)description.remove();
 }else{
  const title=stage.querySelector('.fact-box b,.fact-underline b');if(!title)return null;title.textContent=summary;const placeholder=stage.querySelector('.fact-box span');if(placeholder)placeholder.remove();if(description)description.remove();
 }
 return {id:key,label:card.querySelector('.percent-name')?.textContent||'Инфографика',html:stage.outerHTML};
}
