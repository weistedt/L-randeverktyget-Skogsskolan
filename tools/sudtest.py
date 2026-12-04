"""Löser varje sida i sudokuböckerna i appen, som ett barn: trycker i rutorna, skriver med tangentbordet
och trycker på rätt bild. Kontrollerar att sidan bockas av (eller att alla svar blir gröna på blandade sidor),
att fel svar markeras, att två tecken i en ruta blir det senaste, piltangenterna och omladdning med boken öppen.

    python3 tools/sudtest.py [bokid …]
"""
import pathlib, sys, json
from playwright.sync_api import sync_playwright
R = pathlib.Path(__file__).resolve().parent.parent; U = f"file://{R}/dist/local.html"
ids = sys.argv[1:] or ['m14', 'm15', 'm16', 's12', 's13', 's14', 'e6', 'e7']
fel = []
with sync_playwright() as p:
    b = p.chromium.launch(); x = b.new_page(viewport={'width': 900, 'height': 1150}); errs = []
    x.on('pageerror', lambda e: errs.append(str(e)))
    x.goto(U); x.wait_for_timeout(700); x.evaluate("localStorage.clear();state.done={};state.work={};famClose()")
    def open_(bid, pg):
        x.evaluate(f"closeBook&&R.b&&closeBook();openBook('{bid}',{pg})"); x.wait_for_timeout(900)
        return x.locator(f'#stage .page[data-idx="{pg}"]').first
    tot = 0
    for bid in ids:
        n = x.evaluate(f"BOOKS.find(b=>b.id==='{bid}').pages.length")
        for k in range(n):
            idx = k + 2; page = open_(bid, idx)
            kind = page.locator('.pg').first.get_attribute('data-check')
            ins = page.locator('input[data-a]'); m = ins.count()
            oks = page.locator('.sel[data-ok]'); o = oks.count()
            if not m and not o: continue
            tot += 1
            for i in range(m):
                el = ins.nth(i); a = el.get_attribute('data-a')
                el.click(); x.keyboard.type(a.lower() if i % 2 else a)
            for i in range(o): oks.nth(i).click()
            x.wait_for_timeout(250)
            bad = page.locator('input[data-a]:not(.ok)').count()
            if bad: fel.append(f'{bid} s{idx}: {bad} rutor blev inte gröna')
            if kind == 'auto':
                done = x.evaluate(f"doneSet(state.kid,'{bid}').includes({k})")
                if not done: fel.append(f'{bid} s{idx}: sidan bockades inte av')
    # fel svar, två tecken, pilar (Sudokuskogen s9: första 6×6)
    page = open_('m14', 9); el = page.locator('.sdk input[data-a]').first; a = el.get_attribute('data-a')
    el.fill(''); el.click(); x.keyboard.type('9'); el.press('Enter'); x.wait_for_timeout(150)
    if 'no' not in (el.get_attribute('class') or ''): fel.append('fel svar markeras inte')
    el.click(); x.keyboard.type(a); x.wait_for_timeout(100)
    if el.input_value() != a: fel.append(f'två tecken: rutan har {el.input_value()!r}, väntat {a!r}')
    el.click(); x.keyboard.press('ArrowRight')
    moved = x.evaluate("document.activeElement&&document.activeElement.matches('.sdk input')&&document.activeElement!==document.querySelectorAll('#stage .page[data-idx=\"9\"] .sdk input')[0]")
    if not moved: fel.append('piltangent flyttar inte')
    # omladdning med boken öppen, två gånger (varm cache)
    x.evaluate("openBook('m16',4)"); x.wait_for_timeout(800)
    for _ in range(2): x.reload(); x.wait_for_timeout(1500)
    if not x.evaluate("!!(R.b&&R.b.id==='m16')"): fel.append('boken öppnades inte igen efter omladdning')
    # mobil: 390 px, inget sticker ut och rutorna går att trycka i
    m = b.new_page(viewport={'width': 390, 'height': 844}, device_scale_factor=2, is_mobile=True, has_touch=True)
    m.on('pageerror', lambda e: errs.append('mobil ' + str(e)))
    m.goto(U); m.wait_for_timeout(700); m.evaluate("localStorage.clear();famClose&&famClose()")
    for bid, pg in [('m15', 10), ('e7', 3), ('s13', 3), ('m16', 5)]:
        m.evaluate(f"closeBook&&R.b&&closeBook();openBook('{bid}',{pg})"); m.wait_for_timeout(1000)
        g = m.locator(f'#stage .page[data-idx="{pg}"] .sdk, #stage .page[data-idx="{pg}"] .sdf').first
        pgbox = m.locator(f'#stage .page[data-idx="{pg}"] .pg').first.bounding_box(); gb = g.bounding_box()
        if gb['x'] < pgbox['x'] - 1 or gb['x'] + gb['width'] > pgbox['x'] + pgbox['width'] + 1: fel.append(f'mobil {bid} s{pg}: rutnätet sticker ut')
        el = m.locator(f'#stage .page[data-idx="{pg}"] input[data-a]').first; el.tap(); m.keyboard.type(el.get_attribute('data-a')); m.wait_for_timeout(150)
        if 'ok' not in (el.get_attribute('class') or ''): fel.append(f'mobil {bid} s{pg}: tryck + skriv fungerar inte')
    print(json.dumps({'sidor lösta': tot, 'fel': fel, 'js-fel': errs[:10]}, ensure_ascii=False, indent=1))
    b.close()
