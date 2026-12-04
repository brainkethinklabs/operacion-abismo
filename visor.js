const fieldRules={
  moving:'Toca 5 organismos en 10 segundos. Encadena capturas y descubre los 6 tipos de plancton.',
  sort:'Arrastra el canastillo. Atrapa 3 restos orgánicos y deja pasar las rocas y las burbujas.',
  match:'Desliza para cambiar de muestra. Toca un detalle para ampliarlo y pulsa «Analizar» para identificarlo.'
};
const plankton=['Copépodo calanoide','Copépodo ciclopoide','Cadena de diatomeas','Dinoflagelado','Larva de kril','Radiolario'];
const snowItems=[
  ['detrito','Agregado orgánico',true],['rock','Roca',false],['diatomeas','Restos de diatomeas',true],
  ['bubble','Burbuja',false],['muda','Muda de crustáceo',true]
];
const labRounds=[
  {items:[['fish','Pez'],['amphi','Anfípodo'],['jelly','Medusa']],answer:'amphi',task:'Encuentra el anfípodo de cuerpo segmentado.'},
  {items:[['fin','Aleta'],['tentacle','Tentáculo'],['legs','Patas articuladas']],answer:'legs',task:'Identifica las patas articuladas del crustáceo.'}
];
const labHints={fish:'Observa las aletas. Busca un cuerpo con segmentos.',jelly:'Observa la forma de campana. Busca segmentos.',fin:'Busca un apéndice formado por segmentos.',tentacle:'Busca una pata con articulaciones visibles.'};
const preparedArt=new Set();
let field=null;

function prepareVisor(metres){
  for(const name of ['valentina-idea-12','Escotilla','visor-'+metres]){
    if(preparedArt.has(name))continue;
    preparedArt.add(name);
    const link=document.createElement('link');link.rel='preload';link.as='image';link.href='Arte/'+name+'.webp';
    document.head.append(link);
  }
}
function closeField(){
  if(field){
    cancelAnimationFrame(field.frame);clearTimeout(field.scanTimer);
    field.resize.disconnect();field=null;
  }
  const preview=$('visorVideo');if(preview){preview.pause();preview.removeAttribute('src');preview.load();preview.remove();}
  $('app').classList.remove('sampling');
}
function openField(m){
  closeField();
  const hunt=m.mode==='moving',lab=m.mode==='match';
  $('app').classList.add('sampling');
  $('content').innerHTML='<section class="field"><div class="instrument"><div class="fieldhead"><span>ESTACIÓN '+fmt(depth)+' M</span><span>'+completed+'/21 desafíos</span></div><h2>'+escape(m.title)+'</h2><div class="readout"><strong id="hits"></strong><div id="collection" role="img"></div><strong id="clock"></strong></div></div><div id="glass" data-depth="'+depth+'"><div class="optics" aria-hidden="true"><i class="lamp"></i><i class="silt far"></i><i class="silt near"></i></div><div id="targets"></div><div id="gate"><article class="coach"><img width="490" height="620" src="Arte/valentina-idea-12.webp" alt="La Dra. Valentina"><div><strong>Dra. Valentina</strong><p>'+fieldRules[m.mode]+'</p><button id="begin" class="primary">Listo</button></div></article></div></div><div id="msg" role="status"></div><nav id="fieldNav"></nav></section>';
  const f={m,hunt,lab,hits:0,time:0,next:0,serial:0,last:null,frame:0,live:false,round:0,index:0,
    types:new Set(),samples:[],net:.5,zoom:false,lastHit:-Infinity,streak:0,best:0,scanTimer:0,scanning:false};
  field=f;
  const glass=$('glass');
  const visorClips={
    200:['11-visor-plancton.mp4','11-visor-plancton.jpg'],
    1000:['12-visor-nieve-marina.mp4','12-visor-nieve-marina.jpg'],
    7902:['13-visor-laboratorio-hadal.mp4','13-visor-laboratorio-hadal.jpg']
  };
  const clip=visorClips[m.depth];
  if(clip){const video=document.createElement('video');video.id='visorVideo';video.className='visor-bg-video';video.muted=true;video.defaultMuted=true;video.loop=true;video.autoplay=true;video.playsInline=true;video.preload='none';video.poster='Arte/preview-videos/'+clip[1];video.setAttribute('aria-hidden','true');video.src='Arte/preview-videos/'+clip[0];glass.prepend(video);video.play().catch(()=>{});}
  function measure(){
    f.width=glass.clientWidth;f.height=glass.clientHeight;
    const instruments=glass.parentElement.querySelector('.instrument');
    const top=instruments.getBoundingClientRect().bottom-glass.getBoundingClientRect().top+6;
    glass.style.setProperty('--play-start',top+'px');
    f.firstLane=Math.min(.58,Math.max(.26,top/f.height+.055));
    const net=$('sampler');
    if(net){f.mouth=net.offsetTop/f.height;f.halfNet=net.offsetWidth/(2*f.width)}
  }
  f.resize=new ResizeObserver(measure);f.resize.observe(glass);f.measure=measure;measure();
  if(lab) $('collection').hidden=true;
  else updateCollection(f);
  if(!hunt&&!lab){
    const legend=document.createElement('ul');
    legend.className='sample-key';legend.setAttribute('aria-label','Objetos que puedes recoger');
    for(const [key,title] of [['detrito','Detrito'],['diatomeas','Diatomeas'],['muda','Muda']]){
      const item=document.createElement('li'),image=new Image();
      image.src='Arte/'+key+'.webp';image.alt='';item.append(image,title);legend.append(item);
    }
    $('begin').before(legend);
  }
  $('clock').textContent=hunt?'10,0 s':'';
  $('hits').textContent='0 / '+(hunt?5:lab?2:3);
  typeDiscovery(document.querySelector('.coach p'));
  $('begin').onclick=beginCountdown;
}
function updateCollection(f){
  const tray=$('collection');
  const items=f.hunt?plankton.map((_,i)=>['micro'+i,f.types.has(i)]):
    Array.from({length:3},(_,i)=>[f.samples[i]||'snow',!!f.samples[i]]);
  tray.replaceChildren(...items.map(([key,filled])=>{
    const img=new Image();img.alt='';img.src='Arte/'+key+'.webp';img.classList.toggle('filled',filled);return img;
  }));
  tray.setAttribute('aria-label',f.hunt?f.types.size+' de 6 tipos identificados':f.samples.length+' de 3 muestras');
}
function beginCountdown(){
  const f=field;
  if(!f||f.counting||f.live)return;
  f.counting=true;sound('ready');
  $('gate').innerHTML='<strong id="countdown" role="status">3</strong>';
  let elapsed=0;
  function step(now){
    if(field!==f)return;
    if(!document.hidden&&f.last!==null)elapsed+=now-f.last;
    f.last=document.hidden?null:now;
    if(elapsed>=3000){f.counting=false;f.last=null;sound('go');startField(f);return}
    const digit=String(3-Math.floor(elapsed/1000)),display=$('countdown');
    if(display.textContent!==digit){
      display.textContent=digit;sound('ready');
      if(!reduced)display.animate([{opacity:.6,scale:'1.08'},{opacity:1,scale:'1'}],{duration:160});
    }
    f.frame=requestAnimationFrame(step);
  }
  f.frame=requestAnimationFrame(step);
}
function pulse(f,x,y,label){
  if(reduced)return;
  const flash=document.createElement('span');flash.className='catch-flash';flash.textContent=label;
  flash.style.left=(x*100)+'%';flash.style.top=(y*100)+'%';flash.setAttribute('aria-hidden','true');
  $('glass').append(flash);flash.addEventListener('animationend',()=>flash.remove(),{once:true});
}
function catchPlankton(f,item,n){
  if(!f.live||field!==f||!n.isConnected)return;
  if(f.last!==null&&f.time+(performance.now()-f.last)/1000>=10){finishField(f.hits>=5);return}
  f.streak=f.time-f.lastHit<=1.4?f.streak+1:1;f.lastHit=f.time;f.best=Math.max(f.streak,f.best);
  f.hits++;f.types.add(item.variant);updateCollection(f);
  pulse(f,item.x,item.y,f.streak>1?'×'+f.streak:'+1');n.remove();sound('capture');
  $('hits').textContent=f.hits+' / 5';
  $('msg').textContent=f.hits===5?'¡Objetivo cumplido! Sigue registrando.':plankton[item.variant];
}
function catchSnow(f,item,n){
  n.remove();
  $('sampler').animate([{borderColor:item.valid?'#a2ffdc':'#eac69a'},{borderColor:'#79c9bf'}],{duration:280});
  if(!item.valid){$('msg').textContent=item.label+' fuera de la muestra.';return}
  f.hits++;f.samples.push(item.key);updateCollection(f);sound('sample');
  pulse(f,f.net,f.mouth,'+1');$('hits').textContent=f.hits+' / 3';$('msg').textContent=item.label+' recogido.';
  if(f.hits===3)finishField(true);
}
function deployNet(f){
  const glass=$('glass'),net=document.createElement('div');net.id='sampler';net.tabIndex=0;
  net.setAttribute('role','slider');net.setAttribute('aria-label','Canastillo de muestras');
  net.setAttribute('aria-valuemin','0');net.setAttribute('aria-valuemax','100');
  glass.append(net);f.resize.observe(net);f.measure();
  let pointer=null,offset=0;
  function move(x){
    const edge=f.halfNet+.025;
    f.net=Math.max(edge,Math.min(1-edge,x));net.style.left=(100*f.net)+'%';
    net.setAttribute('aria-valuenow',String(Math.round(100*(f.net-edge)/(1-2*edge))));
  }
  const localX=e=>(e.clientX-glass.getBoundingClientRect().left)/f.width;
  move(.5);
  net.onpointerdown=e=>{
    if(!f.live||pointer!==null)return;
    pointer=e.pointerId;offset=localX(e)-f.net;net.setPointerCapture(pointer);
    net.classList.add('held');e.preventDefault();
  };
  net.onpointermove=e=>{if(e.pointerId===pointer)move(localX(e)-offset)};
  net.onlostpointercapture=()=>{pointer=null;net.classList.remove('held')};
  net.onkeydown=e=>{
    if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();move(f.net+(e.key==='ArrowRight'?.055:-.055))}
  };
}
function addTarget(f){
  const i=f.serial++,variant=f.hunt?i%6:i%snowItems.length;
  const [key,label,valid]=f.hunt?['micro'+variant,plankton[variant],true]:snowItems[variant];
  const n=document.createElement(f.hunt?'button':'div');
  n.className='specimen';n.setAttribute('aria-label',label);
  const img=new Image();img.alt='';img.draggable=false;img.src='Arte/'+key+'.webp';n.append(img);
  const item={key,label,valid,variant,birth:f.time,phase:Math.random()*Math.PI*2,
    life:f.hunt?2.2+Math.random()*.52:2.45+Math.random()*.55,
    laneIndex:(i*3)%7,base:.18+.64*((i*.618+Math.random()*.11)%1),reverse:!!(i%2),x:0,y:0};
  n.spec=item;n.dataset.valid=valid?'yes':'no';
  if(f.hunt){
    n.onpointerdown=e=>{if(e.isPrimary&&e.button===0){e.preventDefault();catchPlankton(f,item,n)}};
    n.onclick=()=>catchPlankton(f,item,n);
  }
  $('targets').append(n);
  item.height=n.offsetHeight;
}
function startField(f){
  f.live=true;$('gate').hidden=true;
  if(f.lab){showSlide();return}
  if(!f.hunt)deployNet(f);
  let lastClock='';
  function step(now){
    if(field!==f||!f.live)return;
    if(!document.hidden){
      if(f.last!==null)f.time+=(now-f.last)/1000;
      f.last=now;
      if(f.hunt){
        const remaining=Math.max(0,10-f.time);
        const clock=remaining.toFixed(1).replace('.',',')+' s';
        if(clock!==lastClock){$('clock').textContent=clock;lastClock=clock}
        if(remaining===0){finishField(f.hits>=5);return}
      }
      if(f.time>=f.next){addTarget(f);f.next=f.time+(f.hunt?(f.hits<5?.48:.41):.66)}
      for(const n of [...$('targets').children]){
        const item=n.spec,p=(f.time-item.birth)/item.life;
        if(p>=1){n.remove();continue}
        if(f.hunt){
          item.x=(item.reverse?1-p:p)*1.18-.09;
          item.y=f.firstLane+item.laneIndex*(.81-f.firstLane)/6+(reduced?0:.033*Math.sin(p*7+item.phase));
        }else{
          item.x=item.base+(reduced?0:.048*Math.sin(p*4.5+item.phase));
          item.y=-.12+p*1.28;
          if(!item.crossed && item.y+item.height/(2*f.height)>=f.mouth){
            item.crossed=true;
            if(Math.abs(item.x-f.net)<=f.halfNet){catchSnow(f,item,n);if(!f.live)return;continue}
          }
        }
        n.style.transform='translate3d('+(item.x*f.width).toFixed(1)+'px,'+(item.y*f.height).toFixed(1)+'px,0) translate(-50%,-50%)';
      }
    }else f.last=null;
    f.frame=requestAnimationFrame(step);
  }
  f.frame=requestAnimationFrame(step);
}
document.addEventListener('visibilitychange',()=>{
  if(field)field.last=null;
  if(ambient){if(document.hidden)ambient.pause();else ambient.play().catch(()=>{})}
});
function showSlide(){
  const f=field,round=labRounds[f.round],[key,label]=round.items[f.index];
  const area=$('targets');
  area.innerHTML='<div class="slide"><button class="specimen-view" aria-label="Explorar detalle de '+label+'"><img draggable="false" alt="'+label+'" src="Arte/'+key+'.webp"><i class="reticle" aria-hidden="true"></i></button><span>Muestra '+(f.index+1)+' de 3</span></div><button id="inspect"></button>';
  const view=area.querySelector('.specimen-view'),lens=$('inspect'),slide=area.querySelector('.slide');
  function focus(on,x=.5,y=.5){
    f.zoom=on;slide.classList.toggle('magnified',on);
    view.style.setProperty('--fx',(x*100)+'%');view.style.setProperty('--fy',(y*100)+'%');
    lens.setAttribute('aria-pressed',String(on));lens.setAttribute('aria-label',on?'Restablecer aumento':'Ampliar el detalle');
    lens.textContent=on?'− 1×':'+ 2×';
  }
  focus(f.zoom);
  lens.onclick=()=>{if(!f.scanning){sound('scan');focus(!f.zoom)}};
  $('msg').textContent=round.task;
  $('fieldNav').innerHTML='<button id="prev" aria-label="Muestra anterior">‹</button><button id="scan">Analizar muestra</button><button id="next" aria-label="Muestra siguiente">›</button>';
  function move(delta){if(!f.scanning){f.index=(f.index+delta+3)%3;f.zoom=false;sound('tap');showSlide()}}
  $('prev').onclick=()=>move(-1);$('next').onclick=()=>move(1);
  let start=null;
  area.onpointerdown=e=>{
    if(!e.isPrimary||!f.live||f.scanning||e.target.closest('#inspect'))return;
    start={x:e.clientX,y:e.clientY,onSample:view.contains(e.target)};
    area.setPointerCapture(e.pointerId);
  };
  area.onpointercancel=()=>{start=null};
  area.onpointerup=e=>{
    if(!start||!e.isPrimary||!f.live)return;
    const dx=e.clientX-start.x,dy=e.clientY-start.y,onSample=start.onSample;start=null;
    if(Math.abs(dx)>30&&Math.abs(dx)>Math.abs(dy)){move(dx<0?1:-1);return}
    if(!onSample)return;
    const r=view.getBoundingClientRect();focus(true,(e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height);sound('scan');
  };
  view.onclick=e=>{if(e.detail===0&&!f.scanning){focus(!f.zoom);sound('scan')}};
  $('scan').onclick=()=>{
    if(f.scanning)return;
    f.scanning=true;view.classList.add('analyzing');sound('scan');
    $('msg').textContent='Analizando '+label.toLowerCase()+'…';
    for(const b of $('fieldNav').children)b.disabled=true;
    f.scanTimer=setTimeout(()=>{
      if(field!==f||!f.live)return;
      f.scanning=false;view.classList.remove('analyzing');
      for(const b of $('fieldNav').children)b.disabled=false;
      if(key!==round.answer){$('msg').textContent=labHints[key];return}
      f.hits++;$('hits').textContent=f.hits+' / 2';
      if(f.hits===2){finishField(true);return}
      sound('sample');f.round=1;f.index=0;f.zoom=false;showSlide();
    },reduced?20:360);
  };
}
function finishField(win){
  const f=field;if(!f?.live)return;
  f.live=false;cancelAnimationFrame(f.frame);clearTimeout(f.scanTimer);
  $('sampler')?.remove();$('targets').replaceChildren();$('fieldNav').replaceChildren();$('msg').textContent='';
  const gate=$('gate');gate.hidden=false;
  const summary=f.hunt?f.hits+' capturas · '+f.types.size+' tipos · racha de '+f.best:
    f.lab?'Anfípodo y patas articuladas identificados.':'Tres muestras orgánicas recogidas.';
  gate.innerHTML='<section class="field-result"><h2>'+(win?'¡Registro completo!':'Inténtalo otra vez')+'</h2><p>'+(win?summary:'Registraste '+f.hits+' de 5 organismos.')+'</p><button id="begin" class="primary">'+(win?'Continuar →':'Volver a intentar')+'</button></section>';
  if(win){correct=true;completed++;sound('success');$('begin').onclick=advance}
  else $('begin').onclick=()=>{openField(f.m);beginCountdown()};
}
