const MEMORY_LIMIT=20;
const fieldRules={
  moving:'Tienes 10 segundos. Toca el plancton para sumar 1. La basura, las rocas y otros distractores restan 1. Termina con al menos 5 puntos.',
  sort:'Pon el dedo sobre la canastilla y deslízala. Reúne 5 partículas orgánicas. Cada roca o burbuja te descuenta una muestra.',
  match:`Tienes ${MEMORY_LIMIT} segundos. Encuentra los 6 pares entre las 12 láminas. El tiempo comienza después del 3, 2, 1.`
};
const plankton=['Copépodo calanoide','Copépodo ciclopoide','Cadena de diatomeas','Dinoflagelado','Larva de kril','Radiolario'];
const planktonDistractors=[
  ['plastico','Fragmento de plástico'],['detrito','Detrito fuera del objetivo'],
  ['rock','Partícula mineral'],['bubble','Burbuja']
];
const snowItems=[
  ['detrito','Agregado orgánico',true],['rock','Roca',false],['diatomeas','Restos de diatomeas',true],
  ['bubble','Burbuja',false],['muda','Muda de crustáceo',true]
];
const memoryPairs=[
  ['amphi','Anfípodo'],['jelly','Medusa'],['fish','Pez'],
  ['legs','Patas articuladas'],['fin','Aleta'],['tentacle','Tentáculos']
];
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
    cancelAnimationFrame(field.frame);clearTimeout(field.turnTimer);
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
  const f={m,hunt,lab,hits:0,time:0,next:0,serial:0,last:null,frame:0,live:false,
    types:new Set(),samples:[],net:.5,lastHit:-Infinity,streak:0,best:0,turnTimer:0,
    organismSerial:0,openCards:[],attempts:0,locked:false};
  field=f;
  const glass=$('glass');
  const visorClips={
    200:['11-visor-plancton.mp4','11-visor-plancton.jpg'],
    1000:['12-visor-nieve-marina.mp4','12-visor-nieve-marina.jpg'],
    7902:['13-visor-laboratorio-hadal.mp4','13-visor-laboratorio-hadal.jpg']
  };
  const clip=visorClips[DATA.stages[stage].depth];
  if(clip){
    const video=document.createElement('video');video.id='visorVideo';video.className='visor-bg-video';
    video.muted=true;video.defaultMuted=true;video.loop=true;video.autoplay=true;video.playsInline=true;
    video.preload='metadata';video.poster='Arte/preview-videos/'+clip[1];
    video.setAttribute('muted','');video.setAttribute('playsinline','');video.setAttribute('webkit-playsinline','');
    video.setAttribute('aria-hidden','true');video.src='Arte/preview-videos/'+clip[0];
    glass.prepend(video);video.play().catch(()=>{});
  }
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
    for(const [key,title] of [['detrito','Agregado'],['diatomeas','Diatomeas'],['muda','Muda']]){
      const item=document.createElement('li'),image=new Image();
      image.src='Arte/'+key+'.webp';image.alt='';item.append(image,title);legend.append(item);
    }
    $('begin').before(legend);
  }
  $('clock').textContent=hunt?'10,0 s':lab?MEMORY_LIMIT+',0 s':'';
  $('hits').textContent='0 / '+(hunt?5:lab?6:5);
  typeDiscovery(document.querySelector('.coach p'));
  $('begin').onclick=beginCountdown;
}
function updateCollection(f){
  const tray=$('collection');
  const items=f.hunt?plankton.map((_,i)=>['micro'+i,f.types.has(i)]):
    Array.from({length:5},(_,i)=>[f.samples[i]||'snow',!!f.samples[i]]);
  tray.replaceChildren(...items.map(([key,filled])=>{
    const img=new Image();img.alt='';img.src='Arte/'+key+'.webp';img.classList.toggle('filled',filled);return img;
  }));
  tray.setAttribute('aria-label',f.hunt?f.types.size+' de 6 tipos identificados':f.samples.length+' de 5 muestras');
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
  n.remove();
  if(!item.valid){penalizeSample(f,item,item.x,item.y);return}
  f.streak=f.time-f.lastHit<=1.4?f.streak+1:1;f.lastHit=f.time;f.best=Math.max(f.streak,f.best);
  f.hits++;f.types.add(item.variant);updateCollection(f);
  pulse(f,item.x,item.y,f.streak>1?'×'+f.streak:'+1');sound('capture');
  $('hits').textContent=f.hits+' / 5';
  $('msg').textContent=f.hits>=5?'¡Mínimo logrado! Sigue buscando plancton.':plankton[item.variant];
}
function catchSnow(f,item,n){
  if(!f.live||field!==f||!n.isConnected)return;
  n.remove();
  $('sampler').animate([{borderColor:item.valid?'#a2ffdc':'#eac69a'},{borderColor:'#79c9bf'}],{duration:280});
  if(!item.valid){penalizeSample(f,item,f.net,f.mouth);return}
  f.hits++;f.samples.push(item.key);updateCollection(f);sound('sample');
  pulse(f,f.net,f.mouth,'+1');$('hits').textContent=f.hits+' / 5';$('msg').textContent=item.label+' recogido.';
  if(f.hits===5)finishField(true);
}
function penalizeSample(f,item,x,y){
  const deducted=f.hits>0;
  f.hits=Math.max(0,f.hits-1);f.streak=0;f.lastHit=-Infinity;
  if(!f.hunt&&deducted)f.samples.pop();
  updateCollection(f);$('hits').textContent=f.hits+' / 5';
  pulse(f,x,y,deducted?'−1':'EVITA');sound('mistake');
  $('msg').textContent=item.label+' · '+(deducted?'−1 '+(f.hunt?'punto.':'muestra.'):'El conteo permanece en 0.');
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
  const i=f.serial++,variant=i%snowItems.length;
  let key,label,valid=true,organismIndex=-1;
  if(f.hunt){
    valid=i%3!==2;
    if(valid){organismIndex=f.organismSerial++%plankton.length;key='micro'+organismIndex;label=plankton[organismIndex]}
    else [key,label]=planktonDistractors[Math.floor(i/3)%planktonDistractors.length];
  }else [key,label,valid]=snowItems[variant];
  const n=document.createElement(f.hunt?'button':'div');
  n.className='specimen';n.setAttribute('aria-label',label);
  const img=new Image();img.alt='';img.draggable=false;img.src='Arte/'+key+(key==='plastico'?'.svg':'.webp');n.append(img);
  const size=f.hunt?1:.68+Math.random()*.62;
  n.style.setProperty('--spec-size',size.toFixed(2));
  const item={key,label,valid,variant:organismIndex,birth:f.time,phase:Math.random()*Math.PI*2,
    life:f.hunt?2.2+Math.random()*.52:2.05+Math.random()*1.55,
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
  if(f.lab)showMemory();
  if(!f.hunt&&!f.lab){deployNet(f);addTarget(f);f.next=.22;}
  let lastClock='';
  function step(now){
    if(field!==f||!f.live)return;
    if(!document.hidden){
      if(f.last!==null)f.time+=(now-f.last)/1000;
      f.last=now;
      if(f.hunt||f.lab){
        const remaining=Math.max(0,(f.lab?MEMORY_LIMIT:10)-f.time);
        const clock=remaining.toFixed(1).replace('.',',')+' s';
        if(clock!==lastClock){$('clock').textContent=clock;lastClock=clock}
        $('clock').classList.toggle('urgent',remaining<=5);
        if(remaining===0){finishField(f.hits>=(f.lab?6:5));return}
      }
      if(f.lab){f.frame=requestAnimationFrame(step);return}
      if(f.time>=f.next){addTarget(f);f.next=f.time+(f.hunt?(f.hits<5?.48:.41):.42)}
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
function showMemory(){
  const f=field,area=$('targets'),cards=memoryPairs.flatMap(([key,label],pair)=>[
    {key,label,pair},{key,label,pair}
  ]);
  for(let i=cards.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[cards[i],cards[j]]=[cards[j],cards[i]]}
  f.cards=cards;
  area.innerHTML='<div class="memory-board" id="memoryBoard" role="group" aria-label="Memoria hadal, doce láminas"></div>';
  const board=$('memoryBoard');
  cards.forEach((card,index)=>{
    card.index=index;
    const button=document.createElement('button');button.type='button';button.className='memory-card';
    button.setAttribute('aria-label','Lámina oculta '+(index+1));button.setAttribute('aria-pressed','false');
    button.innerHTML='<span class="memory-card-inner"><span class="memory-back" aria-hidden="true"><img src="Arte/submarino-isotipo.svg" alt=""><small>ABISMO</small></span><span class="memory-face" aria-hidden="true"><img src="Arte/'+card.key+'.webp" alt=""><span>'+card.label+'</span></span></span>';
    button.onclick=()=>revealMemoryCard(f,card,button);board.append(button);
    card.button=button;card.revealed=false;card.matched=false;
  });
  $('fieldNav').replaceChildren();$('msg').textContent='Encuentra los 6 pares · 12 láminas.';
}
function revealMemoryCard(f,card,button){
  if(!f.live||field!==f||document.hidden)return;
  if(f.time+(f.last===null?0:(performance.now()-f.last)/1000)>=MEMORY_LIMIT){$('clock').textContent='0,0 s';finishField(false);return}
  if(f.locked||card.revealed||card.matched)return;
  card.revealed=true;f.openCards.push(card);button.classList.add('revealed');
  button.setAttribute('aria-label',card.label);button.setAttribute('aria-pressed','true');sound('tap');
  if(f.openCards.length<2)return;
  f.attempts++;
  const [first,second]=f.openCards;f.openCards=[];
  if(first.pair===second.pair){
    first.matched=second.matched=true;first.button.classList.add('matched');second.button.classList.add('matched');
    first.button.disabled=second.button.disabled=true;f.hits++;
    $('hits').textContent=f.hits+' / 6';$('msg').textContent='Par encontrado · '+f.hits+' de 6.';sound('sample');
    if(f.hits===6)finishField(true);
    return;
  }
  f.locked=true;$('msg').textContent='No coinciden. Observa las láminas y prueba otra vez.';
  f.turnTimer=setTimeout(()=>{
    if(field!==f||!f.live)return;
    for(const opened of [first,second]){
      opened.revealed=false;opened.button.classList.remove('revealed');
      opened.button.setAttribute('aria-label','Lámina oculta '+(opened.index+1));
      opened.button.setAttribute('aria-pressed','false');
    }
    f.locked=false;$('msg').textContent='Encuentra los 6 pares · '+f.hits+' de 6.';
  },reduced?280:720);
}
function finishField(win){
  const f=field;if(!f?.live)return;
  f.live=false;cancelAnimationFrame(f.frame);clearTimeout(f.turnTimer);
  $('sampler')?.remove();$('targets').replaceChildren();$('fieldNav').replaceChildren();$('msg').textContent='';
  const gate=$('gate');gate.hidden=false;
  const summary=f.hunt?f.hits+' puntos finales · '+f.types.size+' tipos observados · racha de '+f.best:
    f.lab?'6 pares encontrados en '+f.attempts+' intentos. Las láminas son material educativo ilustrativo.':'5 partículas orgánicas recogidas.';
  const progress=f.hunt?f.hits+' de 5 puntos necesarios.':f.lab?f.hits+' de 6 pares.':f.hits+' de 5 partículas orgánicas.';
  gate.innerHTML='<section class="field-result"><h2>'+(win?'¡Registro completo!':f.lab?'Se acabó el tiempo':'Inténtalo otra vez')+'</h2><p>'+(win?summary:'Registraste '+progress)+'</p><button id="begin" class="primary">'+(win?'Continuar →':'Volver a intentar')+'</button></section>';
  if(win){correct=true;completed++;sound('success');$('begin').onclick=advance}
  else $('begin').onclick=()=>{openField(f.m);beginCountdown()};
}
