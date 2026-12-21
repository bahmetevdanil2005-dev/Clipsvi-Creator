// A clip is independent of the narration and belongs to one visual track.
export const makeClipId=()=>globalThis.crypto?.randomUUID?.()||`clip-${Date.now()}-${Math.random().toString(36).slice(2)}`;
export function scenesToClips(scenes,duration){
 const count=scenes.length;if(!count)return [];
 const result=[];
 scenes.forEach((s,i)=>{
  const start=Math.max(0,Number(s.subtitle?.sceneStart??duration*i/count)),end=Math.min(duration,Number(s.subtitle?.sceneEnd??duration*(i+1)/count));
  if(!(end>start))return;
  const add=(kind,data)=>result.push({id:makeClipId(),kind,start,end,sourceSceneIndex:i,edits:{...(s.visualEdits?.[kind]||{})},...data});
  if(!s.visualEdits?.background?.hidden)add('background',{backgroundIndex:Number.isFinite(Number(s.bg))?Number(s.bg):14});
  if(s.text&&!s.visualEdits?.subtitle?.hidden)add('subtitle',{text:s.text,preset:s.subtitleOverride||null,accent:s.subtitle?.accent||null});
  if(s.visualType&&s.visualType!=='logo'&&!s.visualEdits?.visual?.hidden)add('visual',{visualType:s.visualType,name:s.libraryName||s.iconName||'',html:s.libraryHtml||null,iconSrc:s.iconSrc||null});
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
