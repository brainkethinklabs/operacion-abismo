"""Prueba de regresión para las esquinas, los controles y los gestos del visor."""
import os
from io import BytesIO
from pathlib import Path

from PIL import Image
from playwright.sync_api import sync_playwright


TAMANOS = [(320, 568), (360, 640), (390, 844), (430, 932), (768, 1024), (844, 390)]
JUEGO = (Path(__file__).resolve().parent.parent / "index.html").as_uri()


def comprobar_visor(pagina, estacion):
    pagina.evaluate("""i => {
        stage=i; depth=DATA.stages[i].depth; question=DATA.stages[i].mini.slot;
        state='quiz'; render(false);
    }""", estacion)
    pagina.wait_for_function("document.querySelector('.coach img')?.naturalWidth > 0")
    ancho, alto = pagina.evaluate("[innerWidth, innerHeight]")
    # Se cambia el agua a verde para detectar si atraviesa alguna esquina.
    tinte = pagina.add_style_tag(content="#glass{background:lime!important}.optics{visibility:hidden}")
    imagen = Image.open(BytesIO(pagina.screenshot())).convert("RGB")
    tinte.evaluate("n=>n.remove()")
    for x in (1, ancho - 2):
        for y in (1, alto - 2):
            rojo, verde, azul = imagen.getpixel((x,y))
            assert verde <= max(rojo, azul) + 60, (estacion, ancho, alto, x, y)

    indicadores = pagina.locator(".readout").bounding_box()
    tarjeta = pagina.locator(".coach").bounding_box()
    listo = pagina.get_by_role("button", name="Listo").bounding_box()
    assert indicadores and tarjeta and listo
    assert (indicadores["y"] + indicadores["height"] <= tarjeta["y"] + 1
            or indicadores["x"] + indicadores["width"] <= tarjeta["x"] + 1)
    assert 0 <= listo["x"] and listo["x"] + listo["width"] <= ancho + 1
    assert 0 <= listo["y"] and listo["y"] + listo["height"] <= alto + 1


def comprobar_gestos(pagina, ancho, alto):
    cdp = pagina.context.new_cdp_session(pagina)
    centro = {"x": ancho//2, "y": alto//2, "gestureSourceType": "touch"}
    cdp.send("Input.synthesizePinchGesture", {**centro, "scaleFactor": 1.7})
    cdp.send("Input.synthesizeScrollGesture", {**centro, "yDistance": -120})
    assert pagina.evaluate("[visualViewport.scale, scrollX, scrollY]") == [1, 0, 0]


if __name__ == "__main__":
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(executable_path=os.getenv("ABISMO_CHROMIUM"))
        for ancho, alto in TAMANOS:
            pagina = browser.new_page(viewport={"width": ancho, "height": alto}, is_mobile=True,
                                      has_touch=True, reduced_motion="reduce", device_scale_factor=1)
            pagina.goto(os.getenv("ABISMO_URL", JUEGO))
            for estacion in [0, 1, 5]:
                comprobar_visor(pagina, estacion)
            comprobar_gestos(pagina, ancho, alto)
            pagina.close()
            print(f"{ancho} × {alto}: tres visores verificados", flush=True)
        browser.close()
