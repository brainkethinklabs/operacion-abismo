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
  if(metres===200)return 'scene02still';
  if(metres<200) return 'ocean';
  if(metres<1000) return 'twilight';
  if(metres<4000) return 'midnight';
  if(metres<7680) return 'talud';
  return 'trench';
}

const backgrounds=new Map();
let requestedBg='', fadingBg=null;
const PREVIEW_SCENES={
  scene02:{src:'Arte/preview-videos/02-descenso-200m.mp4',poster:'Arte/preview-videos/02-estacion-200m.jpg'},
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
  if(video.dataset.key===key){if(video.paused&&video.dataset.hold!=='true')playSceneVideo(video,key);return;}
  const clip=PREVIEW_SCENES[key];
  video.dataset.active='false';video.pause();video.poster=clip.poster;video.dataset.key=key;video.dataset.hold='false';video.loop=key!=='scene02';
  video.addEventListener('playing',()=>{if(video.dataset.key===key)video.dataset.active='true'},{once:true});
  video.addEventListener('error',()=>{if(video.dataset.key===key)video.dataset.active='false'},{once:true});
  video.muted=true;video.defaultMuted=true;video.autoplay=true;video.controls=false;
  video.setAttribute('muted','');video.setAttribute('autoplay','');video.setAttribute('playsinline','');video.setAttribute('webkit-playsinline','');
  video.src=clip.src;video.load();
  playSceneVideo(video,key);
}
function playSceneVideo(video,key){
  if(video.dataset.hold==='true')return;
  const attempt=video.play();
  if(attempt?.then)attempt.then(()=>{if(video.dataset.key===key)video.dataset.active='true'}).catch(()=>{if(video.dataset.key===key)video.dataset.active='false'});
}
function resumeSceneVideo(){const video=$('sceneVideo');if(video?.dataset.key&&video.paused)playSceneVideo(video,video.dataset.key)}

// Advance with the decoded movie clock. Intentional holds survive taps/renders.
function playScene02Segment(endTime,done,progress=()=>{}){
  const video=$('sceneVideo');setSceneVideo('scene02');
  const from=video.currentTime,expectedState=state;
  let previous=from,stalled=0,last=performance.now();
  video.dataset.hold='false';playSceneVideo(video,'scene02');
  function tick(now){
    if(state!==expectedState||video.dataset.key!=='scene02')return;
    const dt=Math.min(250,now-last);last=now;
    if(document.hidden){video.pause();anim=requestAnimationFrame(tick);return}
    const time=video.currentTime;
    stalled=time>previous+.001?0:stalled+dt;previous=time;
    const p=Math.min(1,Math.max(0,(time-from)/Math.max(.01,endTime-from)));
    progress(p);
    if(time>=endTime||video.ended||video.error||stalled>7000){
      video.dataset.hold='true';video.pause();
      if(video.error||stalled>7000){video.dataset.active='false';setBg('scene02still')}
      progress(1);done();return;
    }
    anim=requestAnimationFrame(tick);
  }
  anim=requestAnimationFrame(tick);
}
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
  // Smooth acceleration, trim recovery and a little lateral inertia.
  const trim=-3.8*velocity+.85*Math.sin(progress*2*Math.PI)*velocity;
  rig.style.setProperty('--pitch',trim.toFixed(2)+'deg');
  rig.style.setProperty('--travel',(2.6*velocity+2.2*Math.sqrt(depth/8000)).toFixed(2)+'vh');
  rig.style.setProperty('--slip',(-8*velocity+2*Math.sin(progress*2*Math.PI)*velocity).toFixed(2)+'px');
  rig.style.setProperty('--thrust',velocity.toFixed(2));
  rig.style.setProperty('--blur',(0.32*velocity).toFixed(2)+'px');
}
function animateTo(next,done){
  const from=depth, distance=next-from;
  const duration=reduced?0:Math.round(800+Math.min(600,Math.sqrt(Math.abs(distance))*14));
  target=next;state='descent';
  prepareBg(waterZone(next));sound('descent');render();
  if(stage===0&&!reduced){
    const track=$('dive-track');
    playScene02Segment(next<200?8:13.95,()=>{depth=next;done()},p=>{
      depth=from+distance*p;paintDepth();drawDescent(p);
      if(track)track.style.transform='scaleX('+p+')';
    });return;
  }
  const start=performance.now(),track=$('dive-track');
  function tick(now){
    if(state!=='descent') return;
    const t=duration?Math.min(1,(now-start)/duration):1;
    const ease=t*t*t*(t*(t*6-15)+10);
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
