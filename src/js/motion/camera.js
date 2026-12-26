// Deterministic scene-space camera; inputs and outputs are in stage coordinates.
export const clamp=x=>Math.max(0,Math.min(1,x));
export const easeOut=x=>1-(1-clamp(x))**3;
export const smooth=x=>{x=clamp(x);return x*x*(3-2*x);};
export const back=x=>{x=clamp(x);const c=1.7;return 1+(c+1)*(x-1)**3+c*(x-1)**2;};
export function camera(t,scene,layer){
 const start=Number(scene?.start)||0,end=Number(scene?.end)||start,duration=Math.max(.001,end-start);
 const time=Math.max(0,Math.min(duration,t-start));
 const width=Math.max(1,Number(scene?.width)||360),height=Math.max(1,Number(scene?.height)||640);
 const role=layer?.role||'object',depth=role==='background'?.3:role==='subtitle'?1.3:1;
 const strength=Number.isFinite(Number(layer?.depth))?Number(layer.depth):depth;
 let x=Math.sin(time*.7)*width*.002*strength,y=Math.sin(time*.53)*height*.0015*strength,scale=1+Math.min(.08,time*.02)*strength,alpha=1,blur=0;
 const trans=scene?.transition;
 if(trans&&['push-left','push-down','zoom'].includes(trans.type)){
  const length=Math.max(.001,Number(trans.duration)||.42),p=clamp((t-Number(trans.start))/length),q=smooth(p),incoming=trans.side==='incoming';
  if(trans.type==='push-left')x+=width*(incoming?1-q:-q);
  else if(trans.type==='push-down')y+=height*(incoming?-(1-q):q);
  else scale*=incoming?1+.5*(1-q):1+1.6*q;
  blur=Math.sin(Math.PI*p)*Math.max(0,Number(trans.blur)||0);
 }
 return {x,y,scale,alpha,blur};
}
