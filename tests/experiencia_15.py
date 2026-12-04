"""Integration checks: scoring, collection, memory, instruments and mobile layout.

Requires Pillow, Playwright and ABISMO_CHROMIUM (optional browser executable).
Uses test state setup to reach activities; not a physical-phone test.
"""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
URL = os.getenv('ABISMO_URL', (ROOT / 'index.html').as_uri())
OUT = Path(os.getenv('ABISMO_QA_OUT', str(ROOT.parent / '14_IDENTIDAD_15' / 'qa')))
OUT.mkdir(parents=True, exist_ok=True)


def field_at(page, stage):
    page.evaluate("""i=>{
      stage=i;depth=DATA.stages[i].depth;question=DATA.stages[i].mini.slot;
      state='quiz';render(false);field.live=true;
    }""", stage)


with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv('ABISMO_CHROMIUM'))
    page = browser.new_page(viewport={'width':390,'height':844}, has_touch=True, is_mobile=True,device_scale_factor=2)
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.goto(URL)
    assert page.locator('meta[name=application-version]').get_attribute('content') == '1.7.0'
    for width, height in [(320,568),(360,640),(390,844),(430,932),(768,1024),(844,390)]:
        page.set_viewport_size({'width':width,'height':height})
        page.evaluate("()=>{state='menu';render(false)}")
        page.wait_for_function("document.querySelector('.brand-logo').naturalWidth>0")
        for selector in ['.hero','#name','.select','[onclick="startExpedition()"]']:
            box = page.locator(selector).bounding_box()
            assert box and box['y'] >= 0 and box['y']+box['height'] <= height+1, (width,height,selector,box)
        if width == 390:
            page.wait_for_timeout(650)
            page.screenshot(path=str(OUT/'portada.png'))
        page.evaluate("()=>{depth=8000;stage=6;state='learn';card=0;render(false)}")
        assert page.locator('#liveDepth').inner_text() == '8.000'
        assert page.locator('#livePressure').inner_text() == '805'
        assert page.locator('#depthZone').inner_text() == 'Hadal'
        hud=page.locator('.dive-console').bounding_box()
        dialog=page.locator('.bubble').bounding_box()
        assert hud['y']+hud['height'] <= dialog['y'] or hud['x']+hud['width'] <= dialog['x'], (width,height,hud,dialog)
        assert page.evaluate('[scrollX,scrollY]') == [0,0]
        if width == 390:
            page.wait_for_timeout(650)
            page.screenshot(path=str(OUT/'instrumento-8000m.png'))
        print(f'{width} x {height}: menu and instrument fit', flush=True)

    page.set_viewport_size({'width':390,'height':844})
    pressures=page.evaluate('[0,200,1000,8000].map(d=>pressureAtDepth(d).bar)')
    for actual, expected in zip(pressures, [1.01325,21.1168825,101.5314125,805.15855]):
        assert abs(actual-expected) < 0.00001, (actual,expected)
    assert page.evaluate('pressureAtDepth(0).atm') == 1
    print('Pressure units, surface and depth checkpoints verified', flush=True)

    field_at(page,0)
    result=page.evaluate("""()=>{
      const f=field;f.hits=2;
      const wrong={valid:false,label:'Plástico',x:.5,y:.5};
      const node=document.createElement('button');$('targets').append(node);
      catchPlankton(f,wrong,node);const once=f.hits;catchPlankton(f,wrong,node);
      const twice=f.hits;
      for(let i=0;i<3;i++){const n=document.createElement('button');$('targets').append(n);catchPlankton(f,wrong,n)}
      return [once,twice,f.hits,$('hits').textContent];
    }""")
    assert result == [1,1,0,'0 / 5'], result
    page.evaluate("""()=>{
      field.hits=5;const n=document.createElement('button');$('targets').append(n);
      catchPlankton(field,{valid:false,label:'Roca',x:.5,y:.5},n);finishField(field.hits>=5);
    }""")
    assert page.get_by_role('button',name='Volver a intentar').count() == 1
    print('Plankton: -1, no double counting, floor 0, threshold after penalty verified', flush=True)

    field_at(page,1)
    page.evaluate("()=>{$('gate').hidden=true;deployNet(field)}")
    result=page.evaluate("""()=>{
      const f=field;f.hits=2;f.samples=['detrito','muda'];
      const bad={valid:false,label:'Roca'};
      const n=document.createElement('div');$('targets').append(n);catchSnow(f,bad,n);
      const once=[f.hits,[...f.samples]];catchSnow(f,bad,n);
      const twice=f.hits;
      for(let i=0;i<3;i++){const el=document.createElement('div');$('targets').append(el);catchSnow(f,bad,el)}
      return [once,twice,f.hits,f.samples.length,$('collection').querySelectorAll('.filled').length];
    }""")
    assert result == [[1,['detrito']],1,0,0,0],result
    # Move by dragging the basket itself, as on a touch screen.
    net=page.locator('#sampler').bounding_box()
    page.mouse.move(net['x']+net['width']/2,net['y']+net['height']/2)
    page.mouse.down();page.mouse.move(270,net['y']+net['height']/2,steps=8);page.mouse.up()
    assert page.evaluate('field.net') > .6
    page.evaluate("""()=>{
      for(let i=0;i<5;i++){const n=document.createElement('div');$('targets').append(n);catchSnow(field,{valid:true,key:'muda',label:'Muda'},n)}
    }""")
    assert page.get_by_role('button',name='Continuar →').count()==1
    print('Basket: -1 removes a sample, floor 0, direct drag and five-sample finish verified',flush=True)

    field_at(page,5)
    page.evaluate("()=>{$('gate').hidden=true;showMemory()}")
    assert page.locator('.memory-card').count()==12
    assert page.evaluate("getComputedStyle(document.querySelector('.memory-back')).backgroundColor") == 'rgb(255, 255, 255)'
    page.wait_for_function("[...document.querySelectorAll('.memory-back img')].every(i=>i.complete&&i.naturalWidth>0)")
    page.screenshot(path=str(OUT/'memorice-blanco.png'))
    cards=page.evaluate('field.cards.map(c=>c.pair)')
    mismatch=next(i for i,pair in enumerate(cards) if pair != cards[0])
    page.locator('.memory-card').nth(0).click()
    page.locator('.memory-card').nth(0).click()
    assert page.evaluate('field.openCards.length')==1
    page.locator('.memory-card').nth(mismatch).click()
    page.wait_for_function('!field.locked')
    assert page.evaluate('field.hits')==0
    for pair in range(6):
        for index in [i for i,p in enumerate(cards) if p==pair]:
            page.locator('.memory-card').nth(index).click()
    assert page.get_by_role('button',name='Continuar →').count()==1
    assert page.evaluate('field.hits')==6
    print('Memory: white backs, 12 cards, mismatch, repeated tap and six pairs verified',flush=True)
    page.evaluate("()=>{state='end';stage=6;depth=8000;name='Exploradora del océano';render(false)}")
    with page.expect_download() as download:
        page.locator('[onclick="diploma()"]').click()
    download.value.save_as(str(OUT/'diploma-transparente.png'))
    print('Diploma with transparent new logo exported',flush=True)
    assert not errors, errors
    browser.close()
    print('No JavaScript page errors. Screenshots: '+str(OUT),flush=True)
