// Select only layouts whose labels and values can be grounded in the narration.
const clean=value=>String(value||'').replace(/\[([^\]]+)\]/g,'$1').replace(/\s+/g,' ').trim();
function shorten(text,limit=125){const value=clean(text);if(value.length<=limit)return value;let cut=value.slice(0,limit+1);cut=cut.slice(0,Math.max(1,cut.lastIndexOf(' '))).replace(/[\s,;:—–-]+$/,'');return cut+'…';}
export function selectAutoInfographic(text,hint,index,panel){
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
 stage.classList.add('is-auto-infographic');const description=stage.querySelector('.percent-description'),summary=shorten(narration);
 if(category==='percent'){
  const b=stage.querySelector('.pct-horizontal b,.pct-column b'),bar=stage.querySelector('.pct-track i,.pct-column-track i');if(!b||!bar)return null;
  b.replaceChildren(document.createTextNode(number),Object.assign(document.createElement('span'),{textContent:'%'}));bar.style[category==='percent'&&id===2?'height':'width']=numeric+'%';if(description)description.textContent=summary;
 }else if(category==='quantity'){
  const value=stage.querySelector('[data-count]'),caption=stage.querySelector('.qty-centered small');if(!value||!caption)return null;
  value.textContent=number;const integer=Number.isSafeInteger(numeric)&&!/[.,]/.test(number);if(!integer)value.removeAttribute('data-count');if(caption)caption.textContent=summary;if(description)description.remove();
 }else if(category!=='facts'){
  const title=stage.querySelector('.topic-text b'),caption=stage.querySelector('.topic-text small');if(!title||!caption)return null;title.textContent=summary;caption.textContent=({crypto:'КРИПТОВАЛЮТА',finance:'ФИНАНСЫ',ai:'ИСКУССТВЕННЫЙ ИНТЕЛЛЕКТ',editing:'МОНТАЖ',it:'ТЕХНОЛОГИИ'})[category];if(description)description.remove();
 }else{
  const title=stage.querySelector('.fact-box b,.fact-underline b');if(!title)return null;title.textContent=summary;const placeholder=stage.querySelector('.fact-box span');if(placeholder)placeholder.remove();if(description)description.remove();
 }
 return {id:key,label:card.querySelector('.percent-name')?.textContent||'Инфографика',html:stage.outerHTML};
}
