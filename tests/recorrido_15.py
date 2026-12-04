"""Traverse both vehicles using UI controls; answer/target selection uses app data.
Not a human difficulty assessment or a physical mobile-device test.
"""
import os
import time
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT=Path(__file__).resolve().parent.parent
URL=os.getenv('ABISMO_URL',(ROOT/'index.html').as_uri())
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.getenv('ABISMO_CHROMIUM'))
    for vehicle in [0,1]:
        page=browser.new_page(viewport={'width':390 if not vehicle else 320,'height':844 if not vehicle else 568},has_touch=True,is_mobile=True,reduced_motion='no-preference' if not vehicle else 'reduce')
        page.set_default_timeout(15000)
        errors=[]
        page.on('pageerror',lambda e:errors.append(str(e)))
        page.goto(URL)
        page.locator('#name').fill('Exploración de prueba')
        page.locator('.vehicle').nth(vehicle).tap()
        page.locator('[onclick="startExpedition()"]').tap()
        for station in range(7):
            for card in range(2):
                next_button=page.locator('[onclick="nextCard()"]')
                next_button.wait_for()
                if station==0 and card==0:
                    line=page.locator('.bubble .sub')
                    assert line.get_attribute('data-typing') in ['on','done']
                    line.tap()
                    assert line.get_attribute('data-typing')=='done'
                next_button.tap()
            page.locator('[onclick="startQuiz()"]').tap()
            if station==0 and vehicle==0:
                assert page.evaluate("$('sceneVideo').dataset.hold==='true'&&$('sceneVideo').paused")
                assert page.evaluate("$('sceneVideo').currentTime>=13.9")
                assert page.locator('#livePressure').inner_text()=='21'
                print('Scene 02: decoded arrival, held final frame and 200 m pressure verified',flush=True)
            for question in range(3):
                if (station,question) not in [(0,2),(1,0),(5,0)]:
                    page.locator('.choice').first.wait_for()
                    choice=page.evaluate('order.indexOf(DATA.stages[stage].questions[question].correct)')
                    page.locator('.choice').nth(choice).tap()
                    page.locator('[onclick="advance()"]').tap()
                    continue
                page.get_by_role('button',name='Listo',exact=True).tap()
                page.locator('#countdown',has_text='3').wait_for()
                page.wait_for_function('field?.live')
                if station==0:
                    end=time.monotonic()+11
                    while page.evaluate('field.live') and time.monotonic()<end:
                        xy=page.evaluate("""()=>{
                          for(const n of document.querySelectorAll('.specimen[data-valid=yes]')){
                            const b=n.getBoundingClientRect(),x=b.x+b.width/2,y=b.y+b.height/2;
                            if(x>20&&x<innerWidth-20&&n.contains(document.elementFromPoint(x,y)))return [x,y];
                          }return null;
                        }""")
                        if xy:page.touchscreen.tap(*xy)
                        page.wait_for_timeout(60)
                    assert page.evaluate('field.hits>=5'),page.evaluate('field.hits')
                elif station==1:
                    end=time.monotonic()+45
                    while page.evaluate('field.live') and time.monotonic()<end:
                        x=page.evaluate("""()=>{
                          const items=[...document.querySelectorAll('.specimen[data-valid=yes]')].filter(n=>!n.spec.crossed);
                          items.sort((a,b)=>b.spec.y-a.spec.y);return items.length?items[0].spec.x:null;
                        }""")
                        if x is not None:
                            box=page.evaluate("()=>{const n=$('sampler');return n?n.getBoundingClientRect().toJSON():null}")
                            if box:
                                y=box['y']+box['height']/2
                                page.mouse.move(box['x']+box['width']/2,y);page.mouse.down()
                                page.mouse.move(x*page.viewport_size['width'],y);page.mouse.up()
                        page.wait_for_timeout(90)
                    assert page.evaluate('field.hits===5&&!field.live'),page.evaluate('field.hits')
                else:
                    pairs=page.evaluate('field.cards.map(c=>c.pair)')
                    for pair in range(6):
                        for index in [i for i,p in enumerate(pairs) if p==pair]:
                            page.locator('.memory-card').nth(index).tap()
                page.get_by_role('button',name='Continuar →',exact=True).tap()
            print(f'Vehicle {vehicle}: station {station+1}/7 completed',flush=True)
        page.locator('[onclick="diploma()"]').wait_for()
        page.wait_for_function('!waveBusy')
        assert page.evaluate('[completed,depth,notes.length]')==[21,8000,14]
        with page.expect_download() as result:
            page.locator('[onclick="diploma()"]').tap()
        assert Path(result.value.path()).stat().st_size>10000
        page.locator('#restart').tap()
        page.locator('#name').wait_for()
        assert page.evaluate('state==="menu"&&completed===0')
        assert not errors,errors
        print(f'PASS vehicle {vehicle}: 7 stations / 14 discoveries / 21 challenges, diploma and reset',flush=True)
        page.close()
    browser.close()
