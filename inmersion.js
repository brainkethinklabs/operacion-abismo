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
const PREVIEW_SCENES={
  menu:{src:'Arte/preview-videos/01-menu-pacifico.mp4',poster:'Arte/preview-videos/01-menu-pacifico.jpg'},
  scene09:{src:'Arte/preview-videos/09-d06-terraza.mp4',poster:'Arte/preview-videos/09-d06-terraza.jpg'},
  scene10:{src:'Arte/preview-videos/10-d07-fondo-hadal.mp4',poster:'Arte/preview-videos/10-d07-fondo-hadal.jpg'}
};
function setSceneVideo(key){
  const video=$('sceneVideo');
  if(!video)return;
  if(!key||!PREVIEW_SCENES[key]){
    if(video.dataset.key){video.pause();video.removeAttribute('src');video.load();}
    video.dataset.key='';video.dataset.active='false';return;
  }
  if(video.dataset.key===key){if(video.paused)playSceneVideo(video,key);return;}
  const clip=PREVIEW_SCENES[key];
  video.dataset.active='false';video.pause();video.poster=clip.poster;video.dataset.key=key;
  video.addEventListener('playing',()=>{if(video.dataset.key===key)video.dataset.active='true'},{once:true});
  video.addEventListener('error',()=>{if(video.dataset.key===key)video.dataset.active='false'},{once:true});
  video.muted=true;video.defaultMuted=true;video.autoplay=true;video.controls=false;
  video.setAttribute('muted','');video.setAttribute('autoplay','');video.setAttribute('playsinline','');video.setAttribute('webkit-playsinline','');
  video.src=clip.src;video.load();
  playSceneVideo(video,key);
}
function playSceneVideo(video,key){
  const attempt=video.play();
  if(attempt?.then)attempt.then(()=>{if(video.dataset.key===key)video.dataset.active='true'}).catch(()=>{if(video.dataset.key===key)video.dataset.active='false'});
}
function resumeSceneVideo(){const video=$('sceneVideo');if(video?.dataset.key&&video.paused)playSceneVideo(video,video.dataset.key)}
document.addEventListener('pointerdown',resumeSceneVideo,{passive:true});
document.addEventListener('visibilitychange',()=>{if(!document.hidden)resumeSceneVideo()});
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
