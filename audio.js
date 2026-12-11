let ctx=null,master=null,muted=false,forced=false,loop=0,step=0;
const NOTES=[0,3,5,7,10,12,10,7],BASS=[110,110,131,98];
function apply(){if(master)master.gain.value=(muted||forced)?0:.45;}
function tone(f,d,type='square',v=.12,slide=0){
  if(!ctx||muted||forced)return;
  const t=ctx.currentTime,o=ctx.createOscillator(),g=ctx.createGain();
  o.type=type;o.frequency.setValueAtTime(f,t);
  if(slide)o.frequency.exponentialRampToValueAtTime(Math.max(30,f+slide),t+d);
  g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);
  o.connect(g);g.connect(master);o.start(t);o.stop(t+d);
}
export const Audio={
  init(){if(ctx)return;try{ctx=new(window.AudioContext||window.webkitAudioContext)();master=ctx.createGain();master.connect(ctx.destination);apply();}catch(e){ctx=null;}},
  resume(){if(ctx&&ctx.state==='suspended')ctx.resume();},
  setMuted(m){muted=m;apply();},
  setForced(f){forced=f;apply();},
  sfx(n){
    if(n==='shoot')tone(780,.06,'square',.05,-300);
    else if(n==='pop')tone(300,.12,'sawtooth',.1,-200);
    else if(n==='hit')tone(200,.05,'square',.05);
    else if(n==='coin')tone(1100,.1,'triangle',.1,500);
    else if(n==='hurt')tone(160,.3,'sawtooth',.2,-110);
    else if(n==='click')tone(520,.08,'triangle',.1,200);
    else if(n==='win'){[523,659,784,1046].forEach((f,i)=>setTimeout(()=>tone(f,.2,'triangle',.12),i*110));}
    else if(n==='over'){[440,330,247].forEach((f,i)=>setTimeout(()=>tone(f,.28,'triangle',.12),i*150));}
  },
  music(on){
    clearInterval(loop);loop=0;if(!on||!ctx)return;
    loop=setInterval(()=>{
      const n=NOTES[step%8];tone(330*2**(n/12),.14,'triangle',.05);
      if(step%2===0)tone(BASS[(step>>1)%4],.3,'sine',.12);
      step++;
    },190);
  }
};
