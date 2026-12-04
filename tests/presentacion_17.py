"""Full text layout, live held water, and wave swap coverage in Chromium.
Uses explicit state setup; this is not a physical-phone validation.
"""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT=Path(__file__).resolve().parent.parent
URL=os.getenv('ABISMO_URL',(ROOT/'index.html').as_uri())
OUT=ROOT.parent/'17_INMERSION_DIPLOMA'/'qa'
OUT.mkdir(parents=True,exist_ok=True)
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.getenv('ABISMO_CHROMIUM'))
    page=browser.new_page(viewport={'width':390,'height':844},is_mobile=True,has_touch=True)
    errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
    page.goto(URL)
    for width,height in [(320,568),(360,640),(390,844),(430,932),(844,390)]:
        page.set_viewport_size({'width':width,'height':height})
        for station in range(7):
            for card in range(2):
                page.evaluate("""([s,c])=>{stage=s;card=c;depth=DATA.stages[s].depth;state='learn';render(false)}""",[station,card])
                page.locator('.bubble .sub').tap()
                assert page.locator('.bubble .sub').inner_text()==page.evaluate('DATA.stages[stage].cards[card].text')
                sizes=page.evaluate("""()=>{
                  const selectors=['.bubble','.bubble .sub','.guide-actions','.dive-console'];
                  return selectors.map(s=>{const el=document.querySelector(s),r=el.getBoundingClientRect();return {x:r.x,y:r.y,w:r.width,h:r.height,scroll:el.scrollHeight,client:el.clientHeight}});
                }""")
                bubble,text,action,hud=sizes
                for item in sizes:
                    assert item['y']>=-1 and item['y']+item['h']<=height+1,(width,height,station,card,item)
                assert text['w']>=bubble['w']*.8,(width,station,text,bubble)
                assert action['y']>=bubble['y']+bubble['h']-1
                assert text['scroll']<=text['client']+1
                assert hud['y']+hud['h']<=bubble['y'] or hud['x']+hud['w']<=bubble['x']
        print(f'{width}x{height}: 14 complete texts visible; separate actions and HUD fit',flush=True)
    page.set_viewport_size({'width':390,'height':844})
    page.evaluate("()=>{stage=1;card=1;depth=600;state='learn';render(false)}")
    page.wait_for_function("$('sceneVideo').readyState>=2&&!$('sceneVideo').seeking")
    page.locator('.bubble .sub').tap()
    before=page.evaluate("[$('marineParticles').toDataURL(),$('sceneVideo').currentTime]")
    page.wait_for_timeout(600)
    after=page.evaluate("[$('marineParticles').toDataURL(),$('sceneVideo').currentTime]")
    assert before[0]!=after[0] and abs(before[1]-after[1])<.1
    page.screenshot(path=str(OUT/'lectura-ancha.png'))
    print('Held film keeps its timestamp while suspended particles move',flush=True)
    for fallback in [False,True]:
        if fallback:page.evaluate("$('breaker').canPlayType=()=>''")
        page.evaluate("""()=>{window.swaps=0;window.coverAtSwap=0;washInto(()=>{window.swaps++;window.coverAtSwap=Number(getComputedStyle($('washVeil')).opacity)});washInto(()=>window.swaps++)}""")
        assert page.evaluate("waveBusy&&$('app').inert")
        page.wait_for_function('!waveBusy')
        assert page.evaluate('window.swaps')==1
        assert page.evaluate('window.coverAtSwap')>.98
        assert page.evaluate("!$('app').inert&&$('wash').hidden")
        print(f'Wave fallback={fallback}: opaque swap, repeated tap guarded, UI unlocked',flush=True)
    assert not errors,errors
    browser.close()
