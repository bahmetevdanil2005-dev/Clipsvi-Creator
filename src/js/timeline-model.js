// A clip is independent of the narration and belongs to one visual track.
export const makeClipId=()=>globalThis.crypto?.randomUUID?.()||`clip-${Date.now()}-${Math.random().toString(36).slice(2)}`;
// Marked words become separate, non-overlapping clips on the accent track.
export function splitSubtitleClip(clip){
 const text=String(clip.text||'');if(!/\[[^\]]+\]/u.test(text))return [clip];
 const parts=[];let normal=[];const flush=()=>{if(normal.some(word=>/[\p{L}\p{N}]/u.test(word)))parts.push({kind:'subtitle',text:normal.join(' ')});normal=[];};
 for(const match of text.matchAll(/\[([^\]]+)\]|([^\s\[\]]+)/gu)){if(match[1]!==undefined){flush();const value=match[1].trim();if(value)parts.push({kind:'accent',text:value});}else normal.push(match[2]);}flush();
 if(!parts.length)return [clip];const weight=part=>Math.max(1,part.text.replace(/\s/g,'').length+2*part.text.split(/\s+/).length),total=parts.reduce((sum,p)=>sum+weight(p),0),length=clip.end-clip.start,r0=clip.sourceRelativeStart??0,r1=clip.sourceRelativeEnd??1;let current=0;
 return parts.map((part,index)=>{const a=current/total;current+=weight(part);const b=current/total;return {...clip,id:index?makeClipId():clip.id,kind:part.kind,text:part.text,start:clip.start+length*a,end:clip.start+length*b,sourceRelativeStart:r0+(r1-r0)*a,sourceRelativeEnd:r0+(r1-r0)*b,edits:{...(clip.edits||{})},...(part.kind==='accent'?{accentStyle:Number(clip.accentStyle||clip.accent)||((index%11)+1)}:{})};});
}
// Choose a staging pattern from the actual scene content; never invent facts.
export function directScene(scene,index,count){
 const text=String(scene.subtitleText||scene.text||'').replace(/[\[\]]/g,''),list=(text.includes(':')?text.split(':').slice(1).join(':'):'').split(',').map(x=>x.trim()).filter(Boolean);
 if(index===0)return 'run';
 if(index===count-1)return 'cta';
 if(scene.logoSrc&&scene.logoName)return 'reveal';
 if(/кнопк|клик|нажм|включ|подключ/i.test(text))return 'button';
 if(list.length>1)return 'cards';
 if(scene.visualType&&scene.visualType!=='logo')return 'object';
 return 'words';
}
export function scenesToClips(scenes,duration){
 const count=scenes.length;if(!count)return [];
 const result=[];
 scenes.forEach((s,i)=>{
  const start=Math.max(0,Number(s.subtitle?.sceneStart??duration*i/count)),end=Math.min(duration,Number(s.subtitle?.sceneEnd??duration*(i+1)/count));
  if(!(end>start))return;
  const direction=directScene(s,i,count);
  const add=(kind,data)=>result.push({id:makeClipId(),kind,start,end,sourceSceneIndex:i,direction,edits:{...(s.visualEdits?.[kind]||{})},...data});
  if(!s.visualEdits?.background?.hidden)add('background',{backgroundIndex:Number.isFinite(Number(s.bg))?Number(s.bg):14,...(i&&Number(s.bg)!==Number(scenes[i-1].bg)?{transition:['left','up','zoom-in','down'][((i-1)%4)]}:{})});
  if(s.text&&!s.visualEdits?.subtitle?.hidden){const source={id:makeClipId(),kind:'subtitle',start,end,sourceSceneIndex:i,direction,...(direction==='run'?{motionStyle:'line-left'}:{}),sourceRelativeStart:0,sourceRelativeEnd:1,edits:{...(s.visualEdits?.subtitle||{})},text:s.subtitleText??s.text,preset:s.subtitleOverride||null,accent:s.subtitle?.accent||null};result.push(...splitSubtitleClip(source));}
  if(s.visualType&&s.visualType!=='logo'&&!s.visualEdits?.visual?.hidden)add('visual',{visualType:s.visualType,name:s.libraryName||s.iconName||'',displayName:s.libraryDisplayName||s.iconName||s.libraryName||'',html:s.libraryHtml||null,iconSrc:s.iconSrc||null});
  if(s.logoSrc&&s.logoName&&!s.visualEdits?.logo?.hidden)add('logo',{name:s.logoName,src:s.logoSrc});
 });
 return result;
}
export function updateClipTiming(clip,operation,delta,total,minLength=.1){
 const start=clip.start,end=clip.end,length=end-start;
 if(operation==='left')clip.start=Math.max(0,Math.min(end-minLength,start+delta));
 else if(operation==='right')clip.end=Math.max(start+minLength,Math.min(total,end+delta));
 else {clip.start=Math.max(0,Math.min(total-length,start+delta));clip.end=clip.start+length;}
 return clip;
}

// Snap only when a nearby valid edge exists; movement keeps clip duration unchanged.
export function snapClipBounds(clip,operation,edges,threshold,total,limits={}){
 const minDuration=.1,minStart=Math.max(0,limits.minStart??0),maxEnd=Math.min(total,limits.maxEnd??total),candidates=(edges||[]).filter(Number.isFinite);let best=null;
 const consider=(delta)=>{if(Math.abs(delta)>threshold)return;if(clip.start+delta<minStart-1e-8||clip.end+delta>maxEnd+1e-8)return;if(best===null||Math.abs(delta)<Math.abs(best))best=delta;};
 if(operation==='left'){for(const edge of candidates){const delta=edge-clip.start;if(edge>=minStart&&edge<=clip.end-minDuration&&Math.abs(delta)<=threshold&&(best===null||Math.abs(delta)<Math.abs(best)))best=delta;}if(best!==null)clip.start+=best;}
 else if(operation==='right'){for(const edge of candidates){const delta=edge-clip.end;if(edge<=maxEnd&&edge>=clip.start+minDuration&&Math.abs(delta)<=threshold&&(best===null||Math.abs(delta)<Math.abs(best)))best=delta;}if(best!==null)clip.end+=best;}
 else {for(const edge of candidates){consider(edge-clip.start);consider(edge-clip.end);}if(best!==null){clip.start+=best;clip.end+=best;}}
 return best!==null;
}

// Convert a pointer position in the scrolled timeline to project time.
export function timelineTimeFromClientX(clientX,viewportLeft,scrollLeft,origin,width,duration){
 if(!Number.isFinite(width)||width<=0||!Number.isFinite(duration)||duration<=0)return 0;
 return Math.max(0,Math.min(duration,((clientX-viewportLeft+scrollLeft-origin)/width)*duration));
}

// Transfer approximate word boundaries to unchanged subtitle clips; preserve manual edits.
export function applyNarrationTimings(clips, scenes){
 let matched=0,unmatched=0;
 const clean=value=>String(value||'').toLocaleUpperCase('ru-RU').replace(/[^\p{L}\p{N}]/gu,'');
 for(let i=0;i<scenes.length;i++){
  const scene=scenes[i],words=scene.subtitle?.words||[],times=scene.subtitle?.timings||[],start=Number(scene.subtitle?.sceneStart);
  if(!words.length||times.length!==words.length||!Number.isFinite(start))continue;
  const items=clips.filter(c=>c.sourceSceneIndex===i&&['subtitle','accent'].includes(c.kind)).sort((a,b)=>(a.sourceRelativeStart??0)-(b.sourceRelativeStart??0));
  for(const clip of items)if(!clip.manuallyTimed)delete clip.wordTiming;
  let cursor=0;const matches=[];let valid=true;
  for(const clip of items){const tokens=String(clip.text||'').trim().split(/\s+/u).map(clean).filter(Boolean);if(!tokens.length||tokens.some((word,j)=>word!==clean(words[cursor+j]))){valid=false;break;}matches.push({clip,from:cursor,to:cursor+tokens.length,tokens});cursor+=tokens.length;}
  if(!valid||cursor!==words.length){unmatched+=items.filter(clip=>!clip.manuallyTimed).length;continue;}
  for(const {clip,from,to,tokens} of matches){if(clip.manuallyTimed)continue;const a=times[from].start,b=times[to-1].end,span=b-a;if(!(span>0))continue;clip.start=start+a;clip.end=start+b;clip.wordTiming={tokens,starts:times.slice(from,to).map(t=>Math.max(0,Math.min(1,(t.start-a)/span)))};matched++;}
 } return {matched,unmatched};
}
