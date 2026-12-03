// Page gestures stay inside the instruments. Native text entry is still available.
for(const eventName of ['gesturestart','gesturechange','gestureend']){
  document.addEventListener(eventName,event=>event.preventDefault(),{passive:false});
}
document.addEventListener('touchmove',event=>{
  if(event.touches.length>1 || !event.target.closest('input,textarea')) event.preventDefault();
},{passive:false});
document.addEventListener('wheel',event=>{
  if(event.ctrlKey || event.metaKey) event.preventDefault();
},{passive:false});

function fitNameEntry(){
  const viewport=window.visualViewport;
  const editing=document.activeElement?.id==='name'&&viewport&&viewport.height<innerHeight-95;
  const app=$('app');
  app.classList.toggle('typing-name',!!editing);
  if(editing)app.style.setProperty('--keyboard-height',viewport.height+'px');
}
window.visualViewport?.addEventListener('resize',fitNameEntry);
document.addEventListener('focusin',fitNameEntry);
document.addEventListener('focusout',()=>requestAnimationFrame(fitNameEntry));
document.addEventListener('keydown',e=>{
  if(e.key==='Enter'&&e.target.id==='name'){e.preventDefault();e.target.blur()}
});

function waterZone(metres){
  if(metres<200) return 'ocean';
  if(metres<1000) return 'twilight';
  if(metres<4000) return 'midnight';
  if(metres<7680) return 'talud';
  return 'trench';
}

const backgrounds=new Map();
let requestedBg='', fadingBg=null;
function prepareBg(key){
  if(!backgrounds.has(key)){
    const image=new Image();
    image.src=IMG[key];
    backgrounds.set(key,image.decode().catch(()=>{backgrounds.delete(key)}));
  }
  return backgrounds.get(key);
}
function setBg(key){
  if(requestedBg===key) return;
  requestedBg=key;
  const layer=$('bg');
  function show(){
    if(requestedBg!==key || layer.dataset.key===key) return;
    const previous=layer.style.backgroundImage;
    fadingBg?.cancel();
    $('priorBg').style.backgroundImage=previous;
    layer.style.backgroundImage='url("'+IMG[key]+'")';
    layer.dataset.key=key;
    if(previous&&!reduced) fadingBg=layer.animate([{opacity:0},{opacity:1}],{duration:440,easing:'ease-out'});
  }
  if(layer.dataset.key) prepareBg(key).then(show);
  else show();
}

function drawDescent(progress){
  const velocity=Math.sin(progress*Math.PI)**2;
  const rig=$('rig');
  rig.style.setProperty('--pitch',(-3*velocity).toFixed(2)+'deg');
  rig.style.setProperty('--travel',(2.1*velocity+2.2*Math.sqrt(depth/8000)).toFixed(2)+'vh');
  rig.style.setProperty('--slip',(-5*velocity).toFixed(2)+'px');
  rig.style.setProperty('--thrust',velocity.toFixed(2));
  rig.style.setProperty('--blur',(0.32*velocity).toFixed(2)+'px');
}
function animateTo(next,done){
  const from=depth, distance=next-from;
  const duration=reduced?0:Math.round(620+Math.min(470,Math.sqrt(distance)*12));
  target=next;state='descent';
  prepareBg(waterZone(next));sound('descent');render();
  const start=performance.now(),track=$('dive-track');
  function tick(now){
    if(state!=='descent') return;
    const t=duration?Math.min(1,(now-start)/duration):1;
    const ease=t*t*(3-2*t);
    depth=from+distance*ease;
    paintDepth();drawDescent(reduced?0:t);
    if(track) track.style.transform='scaleX('+ease+')';
    if(!reduced) $('scene').style.setProperty('--water-rise',(-Math.sqrt(depth)*2.4).toFixed(1)+'px');
    if(t>=.5) setBg(waterZone(next));
    if(t<1) anim=requestAnimationFrame(tick);
    else {depth=next;done()}
  }
  anim=requestAnimationFrame(tick);
}
