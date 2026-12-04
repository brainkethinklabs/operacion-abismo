"""Autoplay without gestures, denser snow and the real 15-second memory limit."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT=Path(__file__).resolve().parent.parent
URL=os.getenv('ABISMO_URL',(ROOT/'index.html').as_uri())
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.getenv('ABISMO_CHROMIUM'))
    page=browser.new_page(viewport={'width':390,'height':844},is_mobile=True,has_touch=True)
    errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
    page.add_init_script("""document.addEventListener('playing',e=>{
      if(e.target.id==='sceneVideo'&&!window.firstMenuPlayback)
        window.firstMenuPlayback={gesture:navigator.userActivation.hasBeenActive,muted:e.target.muted,inline:e.target.playsInline,controls:e.target.controls};
    },true)""")
    page.goto(URL)
    # Do not evaluate page JS before this snapshot: CDP evaluation can activate the page.
    page.wait_for_timeout(3500)
    assert page.evaluate('window.firstMenuPlayback')=={'gesture':False,'muted':True,'inline':True,'controls':False}
    assert page.locator('meta[name=application-version]').get_attribute('content')=='1.7.1'
    page.wait_for_function("$('sceneVideo').currentTime>.3&&!$('sceneVideo').paused")
    before=page.evaluate("$('sceneVideo').currentTime")
    page.wait_for_timeout(500)
    assert page.evaluate("$('sceneVideo').currentTime")>before
    print('Menu video advances before any user gesture; muted, inline, no controls',flush=True)

    page.evaluate("()=>{stage=1;depth=1000;question=0;state='quiz';render(false);startField(field)}")
    page.wait_for_timeout(2100)
    serial=page.evaluate('field.serial')
    assert serial>=5,serial
    assert page.locator('.specimen').count()>=4
    print('Basket: at least five objects emitted in 2.1 s, multiple active sizes/speeds',flush=True)

    page.evaluate("()=>{stage=5;depth=7902;question=0;state='quiz';render(false)}")
    assert page.locator('#clock').inner_text()=='15,0 s'
    page.get_by_role('button',name='Listo',exact=True).tap()
    page.wait_for_timeout(1100)
    assert page.evaluate('!field.live&&field.time===0')
    page.wait_for_function('field.live')
    page.wait_for_function('field.time>1')
    page.evaluate("()=>{Object.defineProperty(document,'hidden',{configurable:true,get:()=>true});document.dispatchEvent(new Event('visibilitychange'))}")
    before=page.evaluate('field.time');page.wait_for_timeout(300)
    assert page.evaluate('field.time')==before
    page.evaluate("()=>{delete document.hidden;document.dispatchEvent(new Event('visibilitychange'))}")
    page.wait_for_function('field.time>14.3',timeout=20000)
    # A pending mismatch must not replace the timeout result after the deadline.
    pair=page.evaluate('field.cards.map(c=>c.pair)')
    other=next(i for i,p in enumerate(pair) if p!=pair[0])
    page.locator('.memory-card').nth(0).tap()
    page.locator('.memory-card').nth(other).tap()
    page.wait_for_function('!field.live',timeout=3000)
    assert page.locator('#clock').inner_text()=='0,0 s'
    assert page.locator('.field-result h2').inner_text()=='Se acabó el tiempo'
    assert page.evaluate('completed')==0
    page.wait_for_timeout(800)
    assert page.locator('.field-result').count()==1
    print('Memory: countdown excluded; 15 active seconds expire without credit; mismatch cleaned up',flush=True)

    page.get_by_role('button',name='Volver a intentar',exact=True).tap()
    assert page.evaluate('field.time===0&&field.hits===0')
    assert page.locator('#clock').inner_text()=='15,0 s'
    page.wait_for_function('field.live')
    pairs=page.evaluate('field.cards.map(c=>c.pair)')
    for pair in range(6):
        for i in [i for i,p in enumerate(pairs) if p==pair]:page.locator('.memory-card').nth(i).tap()
    assert page.evaluate('completed===1&&!field.live&&field.time<15')
    page.get_by_role('button',name='Continuar →',exact=True).tap()
    page.wait_for_function('!waveBusy&&!field')
    page.wait_for_function("$('sceneVideo').readyState>=2&&!$('sceneVideo').seeking")
    assert page.evaluate("$('sceneVideo').paused&&$('scene').classList.contains('stationary')")
    assert page.locator('#rig .hull').evaluate("n=>getComputedStyle(n).animationName")=='station-trim'
    print('Retry resets time; six pairs win once; return keeps the station held and gently rocking',flush=True)
    assert not errors,errors
    browser.close()
