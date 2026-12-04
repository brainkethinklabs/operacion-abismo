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
// Paint the original MP4 frames above the native media layer on the menu.
// This keeps Safari's native play overlay out of the composition; no substitute clip.
let menuFrame=0,menuSurfaceToken=0;
function setMenuVideoSurface(active){
  cancelAnimationFrame(menuFrame);menuFrame=0;
  const token=++menuSurfaceToken,canvas=$('menuSurface'),video=$('sceneVideo');
  canvas.hidden=!active;if(!active)return;
  const context=canvas.getContext('2d',{alpha:false});
  canvas.width=720;canvas.height=1280;
  context.fillStyle='#061923';context.fillRect(0,0,720,1280);
  let lastTime=-1,lastDraw=0,painted=false;
  // The video's existing poster is shown only until a real video frame is available.
  const poster=new Image();poster.src=PREVIEW_SCENES.menu.poster;
  poster.onload=()=>{if(token===menuSurfaceToken&&!painted)context.drawImage(poster,0,0,720,1280)};
  function draw(now){
    if(token!==menuSurfaceToken)return;
    if(!document.hidden&&video.dataset.key==='menu'&&video.readyState>=2&&
      (video.currentTime!==lastTime||!painted)&&now-lastDraw>=40){
      context.drawImage(video,0,0,720,1280);lastTime=video.currentTime;lastDraw=now;painted=true;
    }
    menuFrame=requestAnimationFrame(draw);
  }
  menuFrame=requestAnimationFrame(draw);
}
const PREVIEW_SCENES={
  scene02:{src:'Arte/preview-videos/02-descenso-200m.mp4',poster:'Arte/preview-videos/02-estacion-200m.jpg'},
  menu:{src:'Arte/preview-videos/01-menu-pacifico.mp4',poster:'Arte/preview-videos/01-menu-pacifico.jpg'},
  journey:{src:'Arte/preview-videos/03-recorrido-200-8000-v16.mp4',poster:'Arte/preview-videos/03-recorrido-inicio-v16.jpg'}
};
// Stops are editorial anchors, not physical descent speed or measured bathymetry.
const DIVE_CUES=[[200,0],[600,4.7],[1000,9.45],[2500,14.3],[4000,19.16],
  [5000,21.3],[6000,23.2],[6840,26.1],[7680,28.86],[7791,31.25],
  [7902,33.8],[7951,36.3],[8000,39.08]];
function journeyTime(metres){
  if(metres<=200)return 0;
  for(let i=1;i<DIVE_CUES.length;i++){
    const [d,t]=DIVE_CUES[i],[a,b]=DIVE_CUES[i-1];
    if(metres<=d)return b+(t-b)*(metres-a)/(d-a);
  }
  return DIVE_CUES.at(-1)[1];
}
function introTime(metres){return metres<=100?4+metres*.04:8+(metres-100)*.0595}
let filmGeneration=0,filmReady=Promise.resolve(true),segmentGeneration=0,bridgeAnimation;
function captureFilmBridge(video){
  const canvas=$('filmBridge');bridgeAnimation?.cancel();
  if(video.readyState<2||video.dataset.active!=='true'){canvas.hidden=true;return}
  canvas.width=video.videoWidth;canvas.height=video.videoHeight;
  canvas.getContext('2d').drawImage(video,0,0);canvas.style.opacity='1';canvas.hidden=false;
}
function revealFilm(video){
  video.dataset.active='true';
  const canvas=$('filmBridge');
  if(canvas.hidden)return;
  if(bridgeAnimation?.playState==='running')return;
  if(reduced){canvas.hidden=true;return}
  bridgeAnimation=canvas.animate([{opacity:1},{opacity:0}],{duration:420,easing:'ease-in-out',fill:'forwards'});
  bridgeAnimation.onfinish=()=>{canvas.hidden=true};
}
function setSceneVideo(key,holdTime=null){
  const video=$('sceneVideo');
  if(!video)return Promise.resolve(false);
  if((key==='menu')!==!$('menuSurface').hidden)setMenuVideoSurface(key==='menu');
  if(!key||!PREVIEW_SCENES[key]){
    filmGeneration++;video.pause();video.removeAttribute('src');video.load();
    video.dataset.key='';video.dataset.active='false';$('filmBridge').hidden=true;
    return Promise.resolve(false);
  }
  const changed=video.dataset.key!==key;
  if(!changed&&holdTime===null){if(video.paused)playSceneVideo(video,key);return filmReady}
  if(!changed&&video.readyState>=2&&!video.seeking&&Math.abs(video.currentTime-(holdTime??0))<.09){
    video.dataset.hold='true';video.pause();return Promise.resolve(true);
  }
  const generation=++filmGeneration,clip=PREVIEW_SCENES[key];
  if(changed){captureFilmBridge(video);video.dataset.active='false';video.pause();video.poster=clip.poster;}
  video.dataset.key=key;video.dataset.hold=holdTime===null?'false':'true';
  video.loop=key==='menu';video.muted=true;video.defaultMuted=true;video.playsInline=true;
  video.autoplay=holdTime===null;video.controls=false;
  video.preload='auto';
  video.setAttribute('muted','');video.setAttribute('playsinline','');video.setAttribute('webkit-playsinline','');
  if(holdTime!==null)video.pause();
  filmReady=new Promise(resolve=>{
    let sought=false,settled=false;
    const events=['loadedmetadata','loadeddata','canplay','seeked','error'];
    function finish(ok){
      if(settled)return;settled=true;clearTimeout(timeout);events.forEach(e=>video.removeEventListener(e,check));
      if(generation===filmGeneration){
        if(ok)revealFilm(video);
        else {video.dataset.active='false';$('filmBridge').hidden=true;}
      }
      resolve(ok);
    }
    function check(){
      if(generation!==filmGeneration){finish(false);return}
      if(video.error){finish(false);return}
      if(video.readyState<1)return;
      if(holdTime!==null&&!sought){
        sought=true;const t=Math.min(holdTime,Math.max(0,video.duration-.06));
        if(Math.abs(video.currentTime-t)>.05){video.currentTime=t;return}
      }
      if(video.readyState>=2&&!video.seeking)finish(true);
    }
    const timeout=setTimeout(()=>finish(false),7000);
    events.forEach(e=>video.addEventListener(e,check));
    // Keep the declarative menu autoplay request alive during initial setup.
    if(changed&&video.getAttribute('src')!==clip.src){video.src=clip.src;video.load()}
    check();
  });
  if(holdTime===null)playSceneVideo(video,key);
  return filmReady;
}
function playSceneVideo(video,key){
  if(video.dataset.hold==='true'||video.dataset.key!==key||document.hidden)return;
  video.play().then(()=>{if(video.dataset.key===key&&video.readyState>=2)revealFilm(video)}).catch(()=>{});
}
function resumeSceneVideo(){
  const video=$('sceneVideo');if(video?.dataset.key&&video.paused)playSceneVideo(video,video.dataset.key);
  const visor=$('visorVideo');if(visor&&visor.paused&&!document.hidden)visor.play().catch(()=>{});
}
async function playFilmSegment(key,startTime,endTime,done,progress=()=>{}){
  const token=++segmentGeneration,expectedState=state,video=$('sceneVideo');
  const ready=await setSceneVideo(key,startTime);
  if(token!==segmentGeneration||state!==expectedState)return;
  if(!ready){progress(1);done();return}
  let previous=video.currentTime,stalled=0,last=performance.now();
  video.dataset.hold='false';playSceneVideo(video,key);
  function tick(now){
    if(token!==segmentGeneration||state!==expectedState||video.dataset.key!==key)return;
    const dt=Math.min(250,now-last);last=now;
    if(document.hidden){video.pause();anim=requestAnimationFrame(tick);return}
    const time=video.currentTime;
    stalled=time>previous+.001?0:stalled+dt;previous=time;
    const p=Math.min(1,Math.max(0,(time-startTime)/Math.max(.01,endTime-startTime)));
    progress(p);
    if(time>=endTime||video.ended||video.error||stalled>7000){
      video.dataset.hold='true';video.pause();progress(1);done();return;
    }
    anim=requestAnimationFrame(tick);
  }
  anim=requestAnimationFrame(tick);
}
function playScene02Segment(endTime,done,progress=()=>{}){
  return playFilmSegment('scene02',state==='launch'?0:introTime(depth),endTime,done,progress);
}
document.addEventListener('pointerdown',resumeSceneVideo,{passive:true});
document.addEventListener('touchend',resumeSceneVideo,{passive:true});
document.addEventListener('click',resumeSceneVideo,{passive:true});
window.addEventListener('pageshow',resumeSceneVideo);
$('sceneVideo').addEventListener('canplay',resumeSceneVideo);
document.addEventListener('visibilitychange',()=>{
  if(document.hidden){$('sceneVideo')?.pause();$('visorVideo')?.pause()}
  else resumeSceneVideo();
});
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
  const from=depth;
  target=next;state='descent';prepareBg(waterZone(next));sound('descent');render();
  if(reduced){depth=next;paintDepth();done();return}
  const track=$('dive-track'),key=stage===0?'scene02':'journey';
  const map=stage===0?introTime:journeyTime;
  playFilmSegment(key,map(from),map(next),()=>{depth=next;drawDescent(0);done()},p=>{
    depth=from+(next-from)*p;paintDepth();drawDescent(p);
    if(track)track.style.transform='scaleX('+p+')';
  });
}
