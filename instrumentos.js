// Hydrostatic teaching model, not telemetry. Constant-density seawater.
// Absolute pressure: p = atmospheric pressure + rho * g * depth.
// See docs/IDENTIDAD_E_INSTRUMENTOS_15.md for assumptions and sources.
function pressureAtDepth(metres){
  const h=Math.max(0,Number.isFinite(metres)?metres:0);
  const pascals=101325+1025*9.80665*h;
  return {bar:pascals/100000,atm:pascals/101325};
}
function oceanLayer(metres){
  return metres<200?'Epipelágica':metres<1000?'Mesopelágica':metres<4000?'Batipelágica':metres<6000?'Abisal':'Hadal';
}
function pressureAngle(bar){return -135+270*Math.min(1,Math.max(0,bar/900))}
function depthInstrumentMarkup(station){
  const pressure=pressureAtDepth(depth);
  const ticks=Array.from({length:19},(_,i)=>{
    const angle=(-135+270*i/18)*Math.PI/180,inner=i%3===0?34:39;
    return `<line x1="${55+Math.sin(angle)*inner}" y1="${55-Math.cos(angle)*inner}" x2="${55+Math.sin(angle)*44}" y2="${55-Math.cos(angle)*44}" class="${i%3===0?'major':''}"/>`;
  }).join('');
  return `<section class="hud dive-console" aria-label="Instrumento de profundidad y presión exterior estimada">
    <div class="console-readings"><div class="console-label"><i aria-hidden="true"></i> PROFUNDIDAD <span id="depthZone">${oceanLayer(depth)}</span></div>
      <div class="depth-screen"><output id="liveDepth">${fmt(depth)}</output><span>m</span><span class="dive-state">${state==='descent'?'↓ DESCENSO':'ESTACIÓN'}</span></div>
      <div class="pressure-reading"><span>PRESIÓN EXT. ≈</span><output id="livePressure">${Math.round(pressure.bar)}</output><span>bar</span><small id="liveAtmospheres">${Math.round(pressure.atm)} atm</small></div>
    </div>
    <div class="pressure-dial" title="Presión exterior absoluta estimada; no es la presión de la cabina. Modelo de densidad constante."><svg viewBox="0 0 110 110" aria-hidden="true"><circle class="dial-rim" cx="55" cy="55" r="51"/><path class="dial-arc" d="M22.5 87.5 A46 46 0 1 1 87.5 87.5"/><g class="dial-ticks">${ticks}</g><g id="pressureNeedle" transform="rotate(${pressureAngle(pressure.bar)} 55 55)"><path class="dial-needle" d="M52 62 55 17 58 62Z"/></g><circle class="dial-pin" cx="55" cy="55" r="5"/><text x="55" y="77" text-anchor="middle">bar</text><text x="18" y="100">0</text><text x="80" y="100">900</text></svg><span>ESTIMACIÓN</span></div>
    <div class="console-footer"><span>${V[vehicle].name}</span><span>${completed}/21 · meta ${fmt(station.depth)} m</span></div>
    <div class="rail" aria-label="Estación ${Math.min(7,stage+1)} de 7">${DATA.stages.map((_,i)=>`<i class="${i<stage||state==='end'?'done':i===stage?'current':''}"></i>`).join('')}</div>
  </section>`;
}
function updateDepthInstrument(){
  const pressure=pressureAtDepth(depth);
  const values={liveDepth:fmt(depth),livePressure:Math.round(pressure.bar),liveAtmospheres:Math.round(pressure.atm)+' atm',depthZone:oceanLayer(depth)};
  for(const [id,value] of Object.entries(values)){
    const el=$(id),text=String(value);if(el&&el.textContent!==text)el.textContent=text;
  }
  $('pressureNeedle')?.setAttribute('transform','rotate('+pressureAngle(pressure.bar).toFixed(2)+' 55 55)');
}
