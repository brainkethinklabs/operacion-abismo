// Ambiente de cabina, agua filtrada y señales de los instrumentos.
const sonidoAbismo = (() => {
  let ctx, master, water, spray, motor, noise, unlocked = false, lastZone = '';

  function gain(value, destination) {
    const node = ctx.createGain();
    node.gain.value = value;
    node.connect(destination);
    return node;
  }

  function makeNoise() {
    const length = Math.floor(ctx.sampleRate * 5);
    const buffer = ctx.createBuffer(2, length, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const samples = buffer.getChannelData(ch);
      for (let i = 0; i < length; i++) samples[i] = Math.random() * 2 - 1;
    }
    return buffer;
  }

  function filter(type, hz, out) {
    const node = ctx.createBiquadFilter();
    node.type = type;
    node.frequency.value = hz;
    node.Q.value = 0.6;
    node.connect(out);
    return node;
  }

  function init() {
    const Audio = window.AudioContext || window.webkitAudioContext;
    if (!Audio) return false;
    ctx = new Audio({latencyHint:'interactive'});
    const limiter = ctx.createDynamicsCompressor();
    limiter.threshold.value = -15;
    limiter.ratio.value = 5;
    limiter.connect(ctx.destination);
    master = gain(0.64, limiter);
    noise = makeNoise();

    water = filter('lowpass', 1900, gain(0.37, master));
    spray = gain(0.12, master);
    const surface = filter('bandpass', 1700, spray);
    const bed = ctx.createBufferSource();
    bed.buffer = noise;
    bed.loop = true;
    bed.connect(water);
    bed.connect(surface);
    bed.start();

    const swell = ctx.createOscillator();
    swell.frequency.value = 0.11;
    swell.connect(gain(0.025, spray.gain));
    swell.start();
    motor = gain(0.008, master);
    for (const hz of [88, 132]) {
      const engine = ctx.createOscillator();
      engine.frequency.value = hz;
      engine.connect(motor);
      engine.start();
    }
    return true;
  }

  function start() {
    if (!ctx && !init()) return false;
    unlocked = true;
    if (ctx.state !== 'running' && !document.hidden) ctx.resume().catch(()=>{});
    return true;
  }

  function mix(depth, moving) {
    if (!ctx) return;
    const z = Math.min(1, Math.log1p(depth / 130) / Math.log1p(8000 / 130));
    const zone = Math.round(z * 30) + '/' + moving;
    if (zone === lastZone) return;
    lastZone = zone;
    const now = ctx.currentTime;
    water.frequency.setTargetAtTime(1900 - z * 1490, now, 0.52);
    spray.gain.setTargetAtTime(0.12 * (1 - z) + 0.027, now, 0.6);
    motor.gain.setTargetAtTime(moving ? 0.064 : 0.009 + 0.013 * z, now, 0.25);
  }

  function note(freq, endFreq, offset, duration, level, type='sine') {
    const start = ctx.currentTime + offset;
    const osc = ctx.createOscillator();
    const env = gain(0.0001, master);
    osc.type = type;
    osc.frequency.setValueAtTime(freq, start);
    osc.frequency.exponentialRampToValueAtTime(endFreq, start + duration);
    env.gain.setValueAtTime(0.0001, start);
    env.gain.exponentialRampToValueAtTime(level, start + 0.012);
    env.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    osc.connect(env);
    osc.onended = () => { osc.disconnect(); env.disconnect(); };
    osc.start(start);
    osc.stop(start + duration + 0.02);
  }

  function wash() {
    const now = ctx.currentTime;
    const env = gain(0, master);
    const foam = filter('bandpass', 430, env);
    const source = ctx.createBufferSource();
    source.buffer = noise;
    source.connect(foam);
    foam.frequency.exponentialRampToValueAtTime(2300, now + 0.65);
    foam.frequency.exponentialRampToValueAtTime(440, now + 1.25);
    env.gain.linearRampToValueAtTime(0.38, now + 0.66);
    env.gain.exponentialRampToValueAtTime(0.0001, now + 1.30);
    source.onended = () => { source.disconnect(); foam.disconnect(); env.disconnect(); };
    source.start(now, 0, 1.32);
  }

  function cue(key) {
    if (!ctx || !unlocked) return false;
    if (document.hidden) return true;
    switch (key) {
      case 'wave': wash(); break;
      case 'splash': note(145, 66, 0, 0.6, 0.11); break;
      case 'descent': note(164, 83, 0, 0.75, 0.13, 'triangle'); break;
      case 'capture': note(750, 1150, 0, 0.12, 0.17); break;
      case 'sample': note(310, 490, 0, 0.14, 0.16,'triangle'); note(740,680,0.07,0.14,0.10); break;
      case 'ready': note(660,650,0,0.13,0.13); break;
      case 'go': note(990,970,0,0.24,0.16); break;
      case 'scan': note(880,640,0,0.17,0.10); break;
      case 'success':
        [392,494,587].forEach((hz,i) => note(hz,hz,i * 0.082,0.36,0.14));
        break;
      default: note(430,270,0,0.08,0.10,'triangle');
    }
    return true;
  }

  document.addEventListener('visibilitychange', () => {
    if (!ctx || !unlocked) return;
    if (document.hidden) ctx.suspend().catch(()=>{});
    else ctx.resume().catch(()=>{});
  });
  return {start,mix,cue};
})();
