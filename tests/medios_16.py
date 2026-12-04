"""Video clock, decoded visor clips, holds, visibility, fallback and audio checks."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT=Path(__file__).resolve().parent.parent
URL=os.getenv('ABISMO_URL',(ROOT/'index.html').as_uri())
OUT=ROOT.parent/'16_PULIDO_FINAL'/'qa'
OUT.mkdir(parents=True,exist_ok=True)
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.getenv('ABISMO_CHROMIUM'))
    page=browser.new_page(viewport={'width':390,'height':844},is_mobile=True,has_touch=True,device_scale_factor=2)
    errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
    page.add_init_script("""(()=>{
      const original=AudioContext.prototype.createDynamicsCompressor;
      AudioContext.prototype.createDynamicsCompressor=function(){
        const node=original.call(this);window.qaAudio=this;window.qaAnalyser=this.createAnalyser();
        node.connect(window.qaAnalyser);return node;
      };
    })()""")
    page.goto(URL)
    page.locator('#name').tap()
    assert page.locator('.brand-logo').get_attribute('src').endswith('.png')
    page.evaluate("()=>{document.activeElement.blur();stage=1;depth=200;card=0;state='learn';render(false)}")
    page.wait_for_function("$('sceneVideo').dataset.key==='journey'&&$('sceneVideo').readyState>=2&&$('sceneVideo').paused")
    assert page.locator('.counter').count()==0
    page.locator('[onclick="nextCard()"]').tap()
    page.wait_for_function("state==='descent'&&depth>220")
    sample=page.evaluate("[depth,$('sceneVideo').currentTime]")
    assert abs(sample[0]-(200+400*sample[1]/4.7))<10,sample
    # Deterministically exercise the visibility handler; no simulated elapsed progress.
    page.evaluate("()=>{Object.defineProperty(document,'hidden',{configurable:true,get:()=>true});document.dispatchEvent(new Event('visibilitychange'))}")
    held=page.evaluate("$('sceneVideo').currentTime")
    page.wait_for_timeout(350)
    assert abs(page.evaluate("$('sceneVideo').currentTime")-held)<.1
    page.evaluate("()=>{delete document.hidden;document.dispatchEvent(new Event('visibilitychange'))}")
    page.wait_for_function("state==='learn'&&depth===600")
    assert page.evaluate("$('sceneVideo').paused&&$('sceneVideo').dataset.hold==='true'")
    held=page.evaluate("$('sceneVideo').currentTime")
    page.locator('.bubble h2').tap();page.wait_for_timeout(300)
    assert abs(page.evaluate("$('sceneVideo').currentTime")-held)<.1
    print('Film clock: depth synchronized, pause/resume and intentional reading hold passed',flush=True)
    for metres in [1000,4000,6000,7680,7902,8000]:
        page.evaluate("d=>{depth=d;stage=DATA.stages.findIndex(s=>s.depth===d);card=0;state='learn';render(false)}",metres)
        page.wait_for_function("$('sceneVideo').readyState>=2&&!$('sceneVideo').seeking&&Math.abs($('sceneVideo').currentTime-journeyTime(depth))<.1")
        assert page.evaluate("$('sceneVideo').paused")
        if metres in [1000,8000]:
            page.wait_for_timeout(700);page.screenshot(path=str(OUT/f'profundidad-{metres}.png'))
    assert page.evaluate("Number($('app').style.getPropertyValue('--ocean-light'))")<.6
    print('All six deep stations seek to their film cues; depth grading verified',flush=True)
    for station in [0,1,5]:
        page.evaluate("i=>{stage=i;depth=DATA.stages[i].depth;question=DATA.stages[i].mini.slot;state='quiz';render(false)}",station)
        video=page.locator('#visorVideo');assert video.count()==1
        page.wait_for_function("$('visorVideo').readyState>=2&&$('visorVideo').currentTime>.15")
        before=video.evaluate('v=>v.currentTime');page.wait_for_timeout(350)
        assert video.evaluate('v=>v.currentTime')>before
        assert video.evaluate('v=>v.muted&&v.playsInline')
        assert page.evaluate("$('sceneVideo').paused")
        page.screenshot(path=str(OUT/f'visor-{station}.png'))
        print(f'Visor {station}: actual MP4 decoded and advancing, main film held',flush=True)
    page.evaluate("()=>{stage=5;depth=7902;question=1;state='quiz';nextQ()}")
    page.wait_for_function('!waveBusy&&!field')
    page.wait_for_function("$('sceneVideo').readyState>=2&&!$('sceneVideo').seeking&&Math.abs($('sceneVideo').currentTime-33.8)<.1")
    assert page.locator('#visorVideo').count()==0
    assert page.evaluate("$('sceneVideo').paused")
    peak=page.evaluate("()=>{const samples=new Float32Array(qaAnalyser.fftSize);qaAnalyser.getFloatTimeDomainData(samples);return Math.max(...samples.map(Math.abs))}")
    assert 0<peak<1,peak
    print('Visor return preserves film position; audio signal active without clipping at sample:',round(peak,4),flush=True)
    assert not errors,errors
    page.close()
    # A failed film must not block the educational progression.
    fallback=browser.new_page()
    fallback.goto(URL)
    fallback.evaluate("()=>{PREVIEW_SCENES.journey.src='Arte/missing-qa.mp4';stage=1;depth=200;card=0;state='learn';render(false);nextCard()}")
    fallback.wait_for_function("state==='learn'&&depth===600",timeout=12000)
    assert fallback.evaluate("!!$('sceneVideo').error&&$('sceneVideo').dataset.active==='false'")
    print('Missing video: image fallback keeps progression usable',flush=True)
    browser.close()
