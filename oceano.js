// Atmospheric grading affects the environment only; UI keeps its contrast.
function updateOceanLighting(){
  const z=Math.min(1,Math.max(0,depth/8000)),app=$('app');
  app.style.setProperty('--ocean-light',(1-.43*Math.pow(z,.6)).toFixed(3));
  app.style.setProperty('--water-veil',(.03+.2*z).toFixed(3));
  app.style.setProperty('--lamp-strength',(.1+.17*z).toFixed(3));
  app.style.setProperty('--exhaust-density',(1-.82*z).toFixed(3));
}
// Small, non-repeating suspended particles; no canvas filters or large textures.
(()=>{
  const canvas=$('marineParticles'),scene=$('scene'),ctx=canvas.getContext('2d');
  let w=0,h=0,last=0,frame=0,particles=[],baseCount=0,seed=4817;
  const random=()=>{seed=(seed*16807)%2147483647;return (seed-1)/2147483646};
  function resize(){
    w=innerWidth;h=innerHeight;const ratio=Math.min(1.5,devicePixelRatio||1);
    canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio);ctx.setTransform(ratio,0,0,ratio,0,0);
    baseCount=Math.min(68,Math.max(32,Math.round(w*h/9000)));
    particles=Array.from({length:Math.round(baseCount*2)},()=>({
      x:random(),y:random(),layer:random(),phase:random()*6.28,radius:.35+random()*.9
    }));
  }
  function draw(now){
    frame=0;if(document.hidden)return;
    const dt=Math.min(.05,(now-(last||now))/1000);last=now;
    if(!scene.hidden){
      ctx.clearRect(0,0,w,h);
      const moving=state==='descent',z=Math.min(1,depth/8000);
      for(let i=0;i<(moving?baseCount:particles.length);i++){
        const p=particles[i];
        if(!reduced){
          p.y-=(moving?18+44*p.layer:4+8*p.layer)*dt/h;
          p.x+=Math.sin(now*.00024+p.phase)*dt*(.002+.004*p.layer);
          if(p.y<-.02){p.y=1.02;p.x=random()}
          if(p.x<-.02)p.x=1.02;if(p.x>1.02)p.x=-.02;
        }
        const illumination=Math.max(.12,1-Math.hypot((p.x-.2)*1.1,(p.y-.43)*1.7));
        ctx.fillStyle='rgba(183,210,209,'+((.12+p.layer*.2)*(.65+illumination*.6)*(moving?1:1.18)*(1-.25*z)).toFixed(3)+')';
        if(moving&&!reduced&&p.layer>.72){
          const x=p.x*w,y=p.y*h,length=9+p.layer*16;
          const streak=ctx.createLinearGradient(x,y,x+2,y+length);
          streak.addColorStop(0,'#b5d9df00');streak.addColorStop(.5,'#b5d9df16');streak.addColorStop(1,'#b5d9df00');
          ctx.fillStyle=streak;ctx.fillRect(x,y,1.2,length);
          ctx.fillStyle='#c0dedb40';
        }
        ctx.beginPath();ctx.ellipse(p.x*w,p.y*h,p.radius,p.radius*(.55+.3*p.layer),p.phase,0,Math.PI*2);ctx.fill();
      }
    }
    frame=requestAnimationFrame(draw);
  }
  window.addEventListener('resize',resize,{passive:true});
  document.addEventListener('visibilitychange',()=>{
    cancelAnimationFrame(frame);frame=0;last=0;if(!document.hidden)frame=requestAnimationFrame(draw);
  });
  resize();frame=requestAnimationFrame(draw);
})();
