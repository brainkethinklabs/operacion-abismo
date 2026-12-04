"""Original MP4 painted without native controls; Edge and desktop WebKit.
Desktop WebKit with a touch viewport is not a physical Safari/iPhone test.
"""
import os
import threading
from functools import partial
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT=Path(__file__).resolve().parent.parent
URL=os.getenv('ABISMO_URL',(ROOT/'index.html').as_uri())
server=None
if not os.getenv('ABISMO_URL'):
    class QuietHandler(SimpleHTTPRequestHandler):
        def log_message(self,*args):pass
    server=ThreadingHTTPServer(('127.0.0.1',0),partial(QuietHandler,directory=str(ROOT)))
    threading.Thread(target=server.serve_forever,daemon=True).start()
    URL=f'http://127.0.0.1:{server.server_port}/'
OUT=ROOT.parent/'17_INMERSION_DIPLOMA'/'qa-172'
OUT.mkdir(parents=True,exist_ok=True)
with sync_playwright() as pw:
    for engine in os.getenv('ABISMO_ENGINES','chromium,webkit').split(','):
        args={'executable_path':os.getenv('ABISMO_CHROMIUM')} if engine=='chromium' else {}
        browser=getattr(pw,engine).launch(**args)
        page=browser.new_page(viewport={'width':390,'height':844},has_touch=True,is_mobile=True)
        errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
        page.goto(URL,wait_until='domcontentloaded')
        page.wait_for_function("$('sceneVideo').dataset.key==='menu'&&$('sceneVideo').currentTime>.3&&!$('sceneVideo').paused")
        assert page.evaluate("$('sceneVideo').getAttribute('src')==='Arte/preview-videos/01-menu-pacifico.mp4'&&!$('sceneVideo').controls&&!$('menuSurface').hidden")
        first=page.locator('#menuSurface').screenshot()
        page.wait_for_timeout(500)
        assert first!=page.locator('#menuSurface').screenshot(),'Video frames not advancing on surface'
        page.screenshot(path=str(OUT/(engine+'-portada-mp4.png')))
        assert page.locator('#menuLoop').count()==0
        for selector in ['link[rel=apple-touch-icon]','link[rel=icon][type="image/png"]','link[rel=icon][type="image/svg+xml"]']:
            assert 'v172' in page.locator(selector).get_attribute('href')
        # Simulate a denied play request. The original MP4 stays in place.
        page.evaluate("""()=>{
          const v=$('sceneVideo');window.realPlay=v.play.bind(v);v.pause();
          v.play=()=>Promise.reject(new DOMException('Blocked for test','NotAllowedError'));resumeSceneVideo();
        }""")
        page.wait_for_timeout(300)
        assert page.evaluate("$('sceneVideo').paused&&!$('menuSurface').hidden&&$('sceneVideo').getAttribute('src').endsWith('.mp4')")
        page.evaluate("$('sceneVideo').play=window.realPlay")
        page.locator('#name').tap()
        page.wait_for_function("!$('sceneVideo').paused")
        page.evaluate("()=>{document.activeElement.blur();stage=2;depth=4000;card=0;state='learn';render(false)}")
        page.wait_for_function("$('sceneVideo').readyState>=2&&!$('sceneVideo').seeking")
        assert page.evaluate("$('menuSurface').hidden&&$('sceneVideo').paused")
        page.locator('.bubble .sub').tap()
        page.screenshot(path=str(OUT/(engine+'-particulas.png')))
        page.evaluate('reset()')
        page.wait_for_function("!$('menuSurface').hidden&&$('sceneVideo').dataset.key==='menu'&&!$('sceneVideo').paused")
        assert not errors,errors
        print(engine+': original MP4 animated, native surface covered, denied play recovers on touch, new icons, hold and reset passed',flush=True)
        browser.close()
if server:server.shutdown()
