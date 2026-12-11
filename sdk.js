const KEY='starlight_swarm_v1';
let S=null,playing=false;
export async function initSDK(){
  try{const c=window.CrazyGames;if(c&&c.SDK){await c.SDK.init();S=c.SDK;S.game.loadingStart&&S.game.loadingStart();}}catch(e){S=null;}
}
export function loadingDone(){try{S&&S.game.loadingStop&&S.game.loadingStop();}catch(e){}}
export function deviceType(){
  try{const t=S&&S.user&&S.user.systemInfo&&S.user.systemInfo.device&&S.user.systemInfo.device.type;if(t)return t;}catch(e){}
  return window.matchMedia&&matchMedia('(pointer:coarse)').matches?'mobile':'desktop';
}
export async function load(){
  let raw=null;
  try{raw=S&&S.data?await S.data.getItem(KEY):null;}catch(e){}
  if(!raw){try{raw=localStorage.getItem(KEY);}catch(e){}}
  try{return raw?JSON.parse(raw):null;}catch(e){return null;}
}
export function save(d){
  const s=JSON.stringify(d);
  try{S&&S.data&&S.data.setItem(KEY,s);}catch(e){}
  try{localStorage.setItem(KEY,s);}catch(e){}
}
export function gpStart(){if(playing)return;playing=true;try{S&&S.game.gameplayStart();}catch(e){}}
export function gpStop(){if(!playing)return;playing=false;try{S&&S.game.gameplayStop();}catch(e){}}
export function requestAd(type,onStart,onEnd){
  if(!S||!S.ad){onEnd(type==='rewarded');return;}
  let fin=false;const end=ok=>{if(!fin){fin=true;onEnd(ok);}};
  try{S.ad.requestAd(type,{adStarted:onStart,adFinished:()=>end(true),adError:()=>end(false)});}catch(e){end(false);}
}
