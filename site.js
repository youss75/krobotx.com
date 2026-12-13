'use strict';
const $=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)];
const menu=$('.menu'),nav=$('nav'),audio=$('.audio'),run=$('#run');
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
let en=false,playing=!reduced.matches,phase=1,time=1,ctx,gain;
function labels(){
  const on=audio.getAttribute('aria-pressed')==='true';
  $('#audioText').textContent=en?(on?'Sound off':'Sound on'):(on?'Couper le son':'Activer le son');
  run.setAttribute('aria-label',playing?'Pause':(en?'Play':'Lecture'));
  run.querySelector('use').setAttribute('href',playing?'#pause':'#play');
}
all('[data-en]').forEach(n=>n.dataset.fr=n.textContent);
function language(lang){
  en=lang==='en';document.documentElement.lang=lang;
  all('[data-en]').forEach(n=>n.textContent=n.dataset[lang]);
  all('.lang button').forEach(n=>n.setAttribute('aria-pressed',String(n.lang===lang)));
  document.title='K Robotics X — '+(en?'The first gesture':'Le premier geste');
  labels();
}
all('.lang button').forEach(n=>n.onclick=()=>language(n.lang));
language(new URLSearchParams(location.search).get('lang')==='en'?'en':'fr');
function toggle(open){
  menu.setAttribute('aria-expanded',String(open));nav.classList.toggle('open',open);
}
menu.onclick=()=>toggle(!nav.classList.contains('open'));
document.addEventListener('click',e=>{if(!menu.contains(e.target))toggle(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('open')){toggle(false);menu.focus()}});
function stopAudio(){
  if(!ctx)return;
  const old=ctx;gain.gain.setTargetAtTime(0,old.currentTime,.07);
  setTimeout(()=>old.close(),480);ctx=null;audio.setAttribute('aria-pressed','false');labels();
}
audio.onclick=async()=>{
  if(ctx){stopAudio();return}
  try{
    ctx=new (window.AudioContext||window.webkitAudioContext)();
    gain=ctx.createGain();gain.gain.value=0;gain.connect(ctx.destination);
    [110,164.81,220.3,277.18,329.63,493.88,659.25].forEach((hz,i)=>{
      const tone=ctx.createOscillator(),level=ctx.createGain(),lfo=ctx.createOscillator(),depth=ctx.createGain();
      tone.frequency.value=hz;level.gain.value=.18/(i+1);depth.gain.value=level.gain.value*.91;lfo.frequency.value=.036+i*.019;
      lfo.connect(depth).connect(level.gain);tone.connect(level).connect(gain);tone.start();lfo.start();
    });
    gain.gain.linearRampToValueAtTime(.32,ctx.currentTime+1);
    audio.setAttribute('aria-pressed','true');labels();await ctx.resume();
  }catch{stopAudio();audio.hidden=true;audio.style.display='none'}
};
document.addEventListener('visibilitychange',()=>{if(document.hidden)stopAudio()});
// Original point study. Coordinates are illustrative, independent of any robot model.
const canvas=$('canvas'),g=canvas.getContext('2d'),{sin,cos,PI}=Math;
let inView=false,prev=0,frame=0;
function draw(t){
  g.clearRect(0,0,760,810);
  const a=phase===0?0:phase===1?1:(.5+.5*cos(Math.min(PI,Math.max(0,t%7-1)*1.3)));
  const beat=phase===2?Math.min(t%7,3.55)*4.2:t*4.2;
  const h=352+6*a*cos(beat*2)+2*sin(t*2),roll=sin(beat)*a;
  function project([x,y,z]){return [373+x*.85+z*.63,y+z*.12-x*.075]}
  function point(p,r,color){const [x,y]=project(p);g.fillStyle=color;g.beginPath();g.arc(x,y,r,0,PI*2);g.fill()}
  function limb(A,B,r,s,side,hot=false){
    const C=project(A),D=project(B);
    g.strokeStyle=hot?'#ff814fc9':'#efefed80';g.lineWidth=1.3;
    g.beginPath();g.moveTo(...C);g.lineTo(...D);g.stroke();
    const length=Math.hypot(...B.map((v,i)=>v-A[i])),count=Math.ceil(length/5);
    for(let i=0;i<=count;i++){
      const u=i/count,w=(r+(s-r)*u)*(.78+.22*sin(u*PI));
      const [x,y,z]=A.map((v,k)=>v+u*(B[k]-v));
      for(let j=0;j<24;j++){
        const theta=PI*j/12+i*.054;
        const alpha=(side<0?.45:1)*(.48+.42*sin(theta));
        point([x+cos(theta)*w,y,z+sin(theta)*w*.88],1.38,(hot?'rgba(255,136,68,':'rgba(242,243,243,')+alpha+')');
      }
    }
    point(A,4.2,hot?'#ff752e':'#f8f6f0');point(B,3.7,hot?'#ff752e':'#eee');
  }
  g.save();g.translate(373,691);g.scale(1,.27);
  for(let i=1;i<6;i++){g.beginPath();g.arc(0,0,i*51,0,PI*2);g.strokeStyle='rgba(255,174,113,'+(.34-i*.054)+')';g.lineWidth=1.7;g.stroke()}g.restore();
  const hip=[0,h,roll*12],neck=[14,h-186,0];
  limb(hip,[8,h-104,0],62,79,1);limb([8,h-104,0],neck,79,32,1);limb(neck,[16,h-210,0],23,24,1);
  for(let j=0;j<=24;j++){
    const u=j/24,r=Math.sqrt(Math.max(0,1-(2*u-1)**2));
    for(let k=0;k<34;k++){
      const l=k*PI/17+j*.04;point([19+r*50*cos(l),h-311+108*u,r*39*sin(l)],1.55,'rgba(239,235,230,'+(.56+.37*sin(l))+')');
    }
  }
  for(const side of [-1,1]){
    const swing=side*roll,lift=a*Math.max(0,side*cos(beat));
    const H=[0,h,side*46+roll*12],F=[swing*116,659-53*lift,side*43];
    const bend=Math.sqrt(Math.max(0,167**2-((F[1]-h)**2+F[0]**2)/4));
    const K=[F[0]/2+bend,(h+F[1])/2-bend*F[0]/(F[1]-h),side*49];
    const S=[14,h-157,side*79],E=[12-52*swing,h-34,side*95],W=[56-96*swing,h+77-20*swing,side*101];
    limb(S,E,29,19,side);limb(E,W,22,12,side);limb(W,[W[0]+5,W[1]+42,W[2]],16,11,side);
    limb(H,K,39,26,side,side===1);limb(K,F,29,14,side,side===1);
    limb([F[0]-19,F[1]+11,F[2]],[F[0]+61,F[1]+24+lift*9,F[2]],19,20,side,side===1);
  }
}
function tick(now){
  if(!playing||!inView)return;
  time+=prev?Math.min(.066,(now-prev)/1000):0;prev=now;draw(time);frame=requestAnimationFrame(tick);
}
function schedule(){
  cancelAnimationFrame(frame);prev=0;labels();draw(time);
  if(inView&&playing)frame=requestAnimationFrame(tick);
}
new IntersectionObserver(([entry])=>{inView=entry.isIntersecting;schedule()}).observe(canvas);
run.onclick=()=>{playing=!playing;if(phase===2&&time>=3.55)time=0;schedule()};
all('[data-phase]').forEach(b=>b.onclick=()=>{
  phase=Number(b.dataset.phase);time=phase===2&&(!playing||reduced.matches)?3.55:phase===1?1:0;
  all('[data-phase]').forEach((n,i)=>n.setAttribute('aria-pressed',String(i===phase)));
  all('.studyText p').forEach((p,i)=>p.hidden=i!==phase);schedule();
});
reduced.addEventListener('change',()=>{playing=!reduced.matches;schedule()});
