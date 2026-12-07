#!/usr/bin/env python3
"""Plays the whole game in a 390x760 phone viewport with Playwright and fails on any console error.

  python3 tests/play.py            # full run (timers sped up 4x with ?fast)
  python3 tests/play.py --real     # real-time timers
  python3 tests/play.py --levels 3 # only the first 3 levels of the main run
  python3 tests/play.py --shots DIR  # also save a screenshot of every level

It steers Magical onto stars by reading their positions, taps each level's data-hit targets (checking
each target is really tappable at that spot), makes one deliberate miss per level, names every baby,
and checks the celebration, naming, castle, party, replay, migration, grown-up and reduced-motion paths.
"""
import re
import argparse, math, os, shutil, socket, struct, subprocess, sys, time, wave
from playwright.sync_api import sync_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
NAMES = ['Sunny', 'Rosie', 'Bao', 'Tall', 'Gem', 'Zip', 'Stripe', 'Snow', 'Spot', 'Luna']
ap = argparse.ArgumentParser()
ap.add_argument('--real', action='store_true')
ap.add_argument('--levels', type=int, default=10)
ap.add_argument('--headed', action='store_true')
ap.add_argument('--shots', default='')
args = ap.parse_args()

def free_port():
    s = socket.socket(); s.bind(('127.0.0.1', 0)); p = s.getsockname()[1]; s.close(); return p

PORT = free_port()
URL = f'http://localhost:{PORT}/?debug' + ('' if args.real else '&fast')
errors, checks = [], []

def ok(cond, msg):
    checks.append(msg)
    if not cond:
        raise AssertionError(msg)
    print('  ok:', msg)

def launch(p):
    try:
        return p.chromium.launch(headless=not args.headed)
    except Exception:
        return p.chromium.launch(headless=not args.headed, executable_path=os.environ.get('CHROME', '/opt/pw-browsers/chromium'))

def new_page(browser, **kw):
    ctx = browser.new_context(viewport={'width': 390, 'height': 760}, **kw)
    pg = ctx.new_page()
    pg.on('console', lambda m: m.type == 'error' and errors.append(m.text))
    pg.on('pageerror', lambda e: errors.append('pageerror: ' + str(e)))
    return pg

def js(pg, code, arg=None):
    return pg.evaluate(code, arg)

def scene(pg):
    return js(pg, '__game.G.cur')

def wait_for(pg, cond, timeout=30, what='condition'):
    t0 = time.time()
    while time.time() - t0 < timeout:
        if js(pg, cond):
            return
        pg.wait_for_timeout(100)
    raise AssertionError(f'timed out waiting for {what}')

def wait_scene(pg, name, timeout=30):
    wait_for(pg, f"__game.G.cur === '{name}' && !document.getElementById('fade').classList.contains('on')", timeout, f'scene {name}')
    pg.wait_for_timeout(150)

def caption(pg):
    return js(pg, "document.getElementById('cap').textContent")

def tap_point(pg, selector, hit_id=None):
    """A point inside the element where a tap really reaches it (nothing covering it), or None."""
    return js(pg, """([sel, id]) => {
      const el = document.querySelector(sel); if (!el) return null;
      const r = el.getBoundingClientRect(), W = innerWidth, H = innerHeight;
      const fr = [[.5,.5],[.5,.35],[.5,.65],[.35,.5],[.65,.5],[.3,.3],[.7,.3],[.3,.7],[.7,.7],[.5,.2],[.5,.8]];
      for (const [fx, fy] of fr) {
        const x = r.left + r.width * fx, y = r.top + r.height * fy;
        if (x < 2 || y < 2 || x > W - 2 || y > H - 2) continue;
        const e = document.elementFromPoint(x, y); if (!e) continue;
        if (id) { const h = e.closest('[data-hit]'); if (h && h.dataset.hit === id) return [x, y]; }
        else if (e === el || el.contains(e)) return [x, y];
      }
      return null; }""", [selector, hit_id])

def tap(pg, selector, hit_id=None):
    pt = tap_point(pg, selector, hit_id)
    if not pt:
        raise AssertionError(f'{selector} is not tappable (covered or off screen)')
    pg.mouse.click(pt[0], pt[1])

def empty_point(pg):
    return js(pg, """() => {
      for (let y = 140; y < innerHeight - 120; y += 23) for (let x = 20; x < innerWidth - 20; x += 23) {
        const e = document.elementFromPoint(x, y);
        if (e && e.closest('#level') && !e.closest('[data-hit]')) return [x, y];
      } return null; }""")

# ---------------------------------------------------------------- flight
def fly(pg, timeout=120):
    wait_scene(pg, 'fly')
    t0 = time.time()
    pg.mouse.move(120, 380); pg.mouse.down()
    while scene(pg) == 'fly' and time.time() - t0 < timeout:
        aim = js(pg, """() => {
          const r = document.getElementById('flyRider').getBoundingClientRect(), rs = r.width, rh = rs * 200 / 240;
          const stars = [...document.querySelectorAll('#flyField .star')].map(s => s.getBoundingClientRect())
            .map(b => [b.left + b.width / 2, b.top + b.height / 2]).filter(p => p[0] > rs * .3).sort((a, b) => a[0] - b[0]);
          if (!stars.length) return null;
          const [sx, sy] = stars[0];
          return [Math.max(10, sx - .2 * rs), sy + .35 * rh]; }""")
        if aim:
            pg.mouse.move(aim[0], aim[1], steps=2)
        pg.wait_for_timeout(40)
    pg.mouse.up()
    ok(time.time() - t0 < timeout, 'caught all the stars')

# ---------------------------------------------------------------- a rescue level
def play_level(pg, lid, shots=''):
    wait_scene(pg, 'level', 20)
    t0, missed, taps = time.time(), False, 0
    while time.time() - t0 < 150:
        if js(pg, "document.getElementById('yay').classList.contains('on')"):
            break
        st = js(pg, "(() => { const c = __game.ctx; return c ? [c.phase, c.target, c.misses] : null; })()")
        if st and st[0] == 'wait' and st[1]:
            if not missed:
                pt = empty_point(pg)
                if pt:
                    before = st[2]
                    pg.mouse.click(pt[0], pt[1]); pg.wait_for_timeout(120)
                    ok(js(pg, '__game.ctx.misses') == before + 1, f'{lid}: a miss tap boops and counts')
                missed = True
                continue
            tap(pg, f'#world [data-hit="{st[1]}"]', st[1]); taps += 1
            if shots and taps == 2:
                pg.screenshot(path=os.path.join(shots, f'{lid}.png'))
            pg.wait_for_timeout(180)
        else:
            pg.wait_for_timeout(100)
    ok(js(pg, "document.getElementById('yay').classList.contains('on')"), f'{lid}: celebration shows ({taps} taps)')

def name_baby(pg, name):
    wait_scene(pg, 'naming')
    ok(js(pg, "document.getElementById('nDone').disabled"), 'Done is disabled while the name is empty')
    for i, ch in enumerate(name.upper()):
        pg.click(f'#abc [data-key="{ch}"]')
    ok(js(pg, "document.getElementById('nInput').value") == name, f'ABC keys typed {name}')
    pg.click('#nDone')
    wait_scene(pg, 'castle')
    ok(js(pg, "document.getElementById('cName').textContent") == name, f'castle name tag says {name}')

def main_run(pg):
    print('main run: new game, every level in order')
    pg.goto(URL); pg.evaluate('localStorage.clear()'); pg.reload()
    pg.wait_for_timeout(500)
    pg.click('#play', force=True)
    wait_scene(pg, 'map')
    ok(js(pg, "document.querySelector('.isle[data-id=jaguar]').dataset.state") == 'open', 'jaguar island is open')
    ok(js(pg, "document.querySelector('.isle[data-id=flamingo]').dataset.state") == 'locked', 'flamingo island starts locked')
    pg.click('.isle[data-id=flamingo]', force=True); pg.wait_for_timeout(200)
    ok('help the baby jaguar first' in caption(pg), 'locked island says to help the jaguar first')
    levels = js(pg, '__game.LEVELS.map(l => l.id)')
    for i, lid in enumerate(levels[:args.levels]):
        print(f'level {i + 1}: {lid}')
        if i > 0:
            pg.click('#btnMap'); wait_scene(pg, 'map')
            wait_for(pg, f"document.querySelector('.isle[data-id={lid}]').dataset.state === 'open'", 5, f'{lid} open')
            pg.wait_for_timeout(1000)
            ok(js(pg, '__game.save.seenUnlock') == i + 1, f'unlock moment shown for {lid}')
            if i + 1 < len(levels):
                ok(js(pg, f"document.querySelector('.isle[data-id={levels[i + 1]}]').dataset.state") == 'locked', f'{levels[i + 1]} still locked')
        pg.click(f'.isle[data-id={lid}]', force=True)
        fly(pg)
        play_level(pg, lid, args.shots)
        ok(js(pg, "document.getElementById('yayLabel').textContent") == 'Name me!', f'{lid}: button says Name me!')
        ok(lid in js(pg, '__game.save.rescued'), f'{lid}: saved as rescued')
        pg.click('#yayGo')
        name_baby(pg, NAMES[i])
        ok(js(pg, "document.querySelectorAll('#friends button svg circle[fill=\"#efe4fb\"]').length") == len(levels) - i - 1, 'friends row shows the rescued faces')
        if lid == 'cheetah':
            ok(js(pg, '__game.save.bandage') in ('stars', 'hearts', 'rainbow'), 'cheetah bandage choice saved')
    return levels

def castle_checks(pg, levels):
    print('castle: friends, eat/pet/play/nap, rename')
    if scene(pg) == 'party':
        pg.click('#btnHome')
    wait_scene(pg, 'castle')
    for lid in [l for l in levels[:args.levels]][-3:]:
        pg.click(f'#friends [data-f={lid}]'); pg.wait_for_timeout(150)
        for a in ['eat', 'pet', 'play']:
            pg.click(f'#cActions [data-act={a}]')
            pg.wait_for_timeout(900 if args.real else 400)
            if a == 'play' and lid == 'seal':
                ok(js(pg, "document.getElementById('cBall').classList.contains('balance')"), 'seal balances the ball on its nose')
            pg.wait_for_timeout(3200 if args.real else 900)
    pg.click('#cActions [data-act=nap]'); pg.wait_for_timeout(300)
    ok(js(pg, "document.querySelector('#cBaby .baby').classList.contains('sleepy')"), 'nap closes the eyes')
    pg.wait_for_timeout(6000 if args.real else 1700)
    pg.click('#cRename'); wait_scene(pg, 'naming')
    pg.fill('#nInput', '<img src=x onerror=alert(1)>Max')
    # The field's maxlength may cut the text before it is cleaned, so either order is fine; no markup may survive.
    v = js(pg, "document.getElementById('nInput').value")
    raw = '<img src=x onerror=alert(1)>Max'
    clean = lambda t: re.sub(r"[^\w '\-]", '', t)
    ok(v in (clean(raw[:16]), clean(raw)[:16]), f'names keep only letters, digits, spaces, apostrophes and dashes (got {v!r})')
    pg.fill('#nInput', " Max  O'Neil-Jo ")   # 16 characters: the field's maxlength
    pg.click('#nDone'); wait_scene(pg, 'castle')
    ok(js(pg, "document.getElementById('cName').textContent") == "Max O'Neil-Jo", 'rename trims and collapses spaces')
    ok(js(pg, "document.querySelectorAll('#castle img').length") == 0, 'a typed name never becomes HTML')

def party_checks(pg):
    print('party finale')
    wait_scene(pg, 'party', 15)
    ok(js(pg, "document.querySelectorAll('#crowd [data-p]').length") == 10, 'all ten babies at the party')
    tap(pg, '#crowd [data-p=seal]', 'p-seal')
    wait_for(pg, "!document.getElementById('sticker').hidden", 10, 'party sticker')
    ok(js(pg, '__game.save.partySeen'), 'party marked as seen')
    pg.click('#btnHome'); wait_scene(pg, 'castle')
    ok(js(pg, "!!document.querySelector('#cActions [data-act=party]')"), 'Party button appears in the castle')

def replay_check(pg):
    print('replay: rescuing the jaguar again changes nothing')
    before = js(pg, 'JSON.stringify([__game.save.rescued, __game.save.unlocked, __game.save.names])')
    pg.click('#btnMap'); wait_scene(pg, 'map')
    pg.click('.isle[data-id=jaguar]', force=True)
    fly(pg); play_level(pg, 'jaguar')
    ok(js(pg, "document.getElementById('yayLabel').textContent") == 'Go home', 'replay button says Go home')
    pg.click('#yayGo'); wait_scene(pg, 'castle')
    ok(js(pg, 'JSON.stringify([__game.save.rescued, __game.save.unlocked, __game.save.names])') == before, 'replay did not change progress')

def migration_check(browser):
    print('save migration from v1')
    pg = new_page(browser)
    pg.goto(URL); pg.evaluate("localStorage.setItem('rainbow-rescue', JSON.stringify({rescued:['jaguar']}))"); pg.reload()
    pg.wait_for_timeout(400)
    s = js(pg, '__game.save')
    ok(s['v'] == 2 and s['unlocked'] == 2 and s['rescued'] == ['jaguar'] and s['names'] == {}, 'v1 save becomes v2 with the flamingo unlocked')
    pg.click('#play', force=True); wait_scene(pg, 'map')
    wait_for(pg, '__game.save.seenUnlock === 2', 5, 'cloud lift')
    wait_for(pg, "document.querySelector('.isle[data-id=flamingo]').classList.contains('go')", 8, 'flamingo bounce')
    ok(True, 'flamingo island bounces after the cloud floats away')
    pg.click('.isle[data-id=castle]', force=True); wait_scene(pg, 'castle')
    ok(js(pg, "document.getElementById('cTag').classList.contains('ask')"), 'castle asks to name the unnamed jaguar')
    pg.click('#cName', force=True); wait_scene(pg, 'naming')
    pg.click('#nSkip'); wait_scene(pg, 'castle')
    ok(js(pg, "document.getElementById('cName').textContent") == 'Baby Jaguar', 'Skip names it Baby Jaguar')
    pg.close()

def grownup_check(browser):
    print('grown-up settings and storage-free play')
    pg = new_page(browser)
    pg.goto(URL); pg.wait_for_timeout(400)
    box = pg.locator('#grown').bounding_box()
    pg.mouse.move(box['x'] + 20, box['y'] + 10); pg.mouse.down(); pg.wait_for_timeout(2200); pg.mouse.up()
    ok(js(pg, "!document.getElementById('gp').hidden"), 'holding the grown-up button opens settings')
    pg.click('#gpEasier')
    ok(js(pg, '__game.save.easier') is True, 'Easier switch saves')
    pg.click('#gpEasier'); pg.click('#gpClose')
    pg.close()

def reduced_motion_check(browser):
    print('reduced motion: level 1 still playable')
    pg = new_page(browser, reduced_motion='reduce')
    pg.goto(URL); pg.evaluate('localStorage.clear()'); pg.reload(); pg.wait_for_timeout(300)
    pg.click('#play'); wait_scene(pg, 'map')
    pg.click('.isle[data-id=jaguar]'); fly(pg); play_level(pg, 'jaguar')
    pg.close()

def easier_check(browser):
    print('easier: taps anywhere count')
    pg = new_page(browser)
    pg.goto(URL); pg.evaluate('localStorage.clear()'); pg.reload(); pg.wait_for_timeout(300)
    js(pg, "__game.save.easier = true; __game.setLevel(2)")
    js(pg, "__game.go('level', 'flamingo')"); wait_scene(pg, 'level')
    t0 = time.time()
    while time.time() - t0 < 60 and not js(pg, "document.getElementById('yay').classList.contains('on')"):
        if js(pg, "__game.ctx.phase === 'wait'"):
            pt = empty_point(pg)
            if pt: pg.mouse.click(pt[0], pt[1])
        pg.wait_for_timeout(200)
    ok(js(pg, "document.getElementById('yay').classList.contains('on')"), 'flamingo level finished by tapping empty space')
    pg.close()

def preload_check():
    print('index.html preloads every module')
    html = open(os.path.join(ROOT, 'index.html'), encoding='utf-8').read()
    listed = set(re.findall(r'<link rel="modulepreload" href="([^"]+)">', html))
    files = {os.path.relpath(os.path.join(d, f), ROOT).replace(os.sep, '/')
             for d, _, fs in os.walk(os.path.join(ROOT, 'js')) for f in fs if f.endswith('.js')} - {'js/main.js'}
    ok(listed == files, 'the modulepreload list matches js/' + ('' if listed == files else
       f" (missing: {sorted(files - listed)}, extra: {sorted(listed - files)})"))

# ---------------------------------------------------------------- voice clips
def voice_coverage_check(pg):
    print('voice clips: every line spoken with default words is in the clip list')
    r = js(pg, """async () => {
      const { voiceList } = await import('./js/voice-list.js');
      const ids = new Set(voiceList().map(c => c.id)), log = window.__voiceLog || [];
      const plain = log.filter(l => !(l.named && l.vars && l.vars._custom));
      const missing = [...new Set(plain.filter(l => !ids.has(l.id)).map(l => l.key + ': ' + l.text))];
      return { spoken: log.length, keys: new Set(log.map(l => l.key)).size, typed: log.length - plain.length, missing };
    }""")
    print(f"  ({r['spoken']} lines spoken, {r['keys']} different lines, {r['typed']} with a typed name)")
    ok(r['spoken'] > 100 and r['typed'] > 0, 'the playthrough spoke plenty of lines, some with typed names')
    ok(not r['missing'], 'no spoken line is missing from the clip list' + ('' if not r['missing'] else ': ' + '; '.join(r['missing'][:8])))

def beep_wav(path, secs=.25):
    with wave.open(path, 'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(22050)
        w.writeframes(b''.join(struct.pack('<h', int(6000 * math.sin(2 * math.pi * 440 * i / 22050))) for i in range(int(22050 * secs))))

def voice_clip_check(browser):
    print('voice clips: a clip plays, a broken clip falls back to the phone voice')
    fix = os.path.join(ROOT, 'tests', '_voicefix')
    shutil.rmtree(fix, ignore_errors=True); os.makedirs(fix)
    pg = new_page(browser)
    pg.add_init_script("""(() => {                 // note where each clip starts and the volumes it ramps to
      const st = AudioBufferSourceNode.prototype.start, rp = AudioParam.prototype.linearRampToValueAtTime;
      AudioBufferSourceNode.prototype.start = function (w, o) { (window.__starts = window.__starts || []).push(o || 0); return st.apply(this, arguments); };
      AudioParam.prototype.linearRampToValueAtTime = function (v) { (window.__ramps = window.__ramps || []).push(v); return rp.apply(this, arguments); };
    })()""")
    try:
        pg.goto(URL); pg.evaluate('localStorage.clear()')
        ids = js(pg, """async () => {
          const v = await import('./js/voice.js'), { LEVELS } = await import('./js/levels.js');
          const j = v.babyWords(LEVELS[0], '');
          return { hi: v.clipId('hi', v.fill('hi')), next: v.clipId('map_next', v.fill('map_next', j)) };
        }""")
        beep_wav(os.path.join(fix, ids['hi'] + '.mp3'), .6)
        with open(os.path.join(fix, ids['next'] + '.mp3'), 'wb') as f:
            f.write(b'this is not audio' * 40)
        with open(os.path.join(fix, 'manifest.json'), 'w') as f:
            f.write('{"v": "t1", "voice": "test", "clips": ["%s", "%s"], "adj": {"%s": [-6, 0.2]}}' % (ids['hi'], ids['next'], ids['hi']))
        pg.goto(URL + '&audio=tests/_voicefix'); pg.wait_for_timeout(400)
        pg.click('#play', force=True); wait_scene(pg, 'map')
        wait_for(pg, "(window.__voiceLog || []).some(l => l.key === 'map_next' && l.via.includes('>'))", 10, 'map_next fallback')
        log = js(pg, "window.__voiceLog.map(l => [l.key, l.via])")
        ok(['hi', 'clip'] in log, 'the hello line plays its clip')
        ok(['map_next', 'clip>tts'] in log, 'a clip that will not decode falls back to the phone voice')
        ok(0.2 in js(pg, "window.__starts || []") and any(abs(v - 0.501) < .01 for v in js(pg, "window.__ramps || []")),
           'a clip plays at its own volume and from its own start point (manifest adj)')
        pg.click('#btnSay'); pg.wait_for_timeout(300)
        ok(js(pg, "window.__voiceLog.filter(l => l.key === 'hi').map(l => l.via).join()") == 'clip,clip', 'the say-again button plays the clip again')
        js(pg, "__game.setLevel(2); __game.save.names.jaguar = 'Snow'; __game.go('castle', {sel: 'jaguar'})"); wait_scene(pg, 'castle'); pg.wait_for_timeout(400)
        typed = js(pg, "window.__voiceLog.filter(l => l.text.includes('Snow')).map(l => l.via)")
        ok(typed and all(v == 'tts' for v in typed), 'lines with a typed name use the phone voice')
        js(pg, """async () => {                    // the page goes into the background, then a timer says a line
          const c = await import('./js/core.js');
          window.__hid = true; Object.defineProperty(document, 'hidden', { configurable: true, get: () => window.__hid });
          document.dispatchEvent(new Event('visibilitychange'));
          window.__voiceLog.length = 0; c.say('hi'); }""")
        pg.wait_for_timeout(700)
        ok(js(pg, "window.__voiceLog.length") == 0, 'a hidden page stays quiet: the line waits')
        js(pg, "window.__hid = false; document.dispatchEvent(new Event('visibilitychange'))")
        wait_for(pg, "window.__voiceLog.some(l => l.key === 'hi')", 4, 'the waiting line')
        ok(js(pg, "window.__voiceLog.map(l => l.key + ':' + l.via).join()") == 'hi:clip', 'the waiting line plays its clip when the page comes back')
        pg.close()

        print('voice clips: a stalled download, the iPhone speech unlock, and the test-only folder switch')
        pg = new_page(browser)
        pg.add_init_script("""if (window.speechSynthesis) {      // note whether each speak() runs during a click handler
          let inClick = false; document.addEventListener('click', () => { inClick = true; setTimeout(() => { inClick = false; }, 0); }, true);
          const sp = speechSynthesis.speak.bind(speechSynthesis);
          window.__speakInTap = []; speechSynthesis.speak = u => { __speakInTap.push(inClick); return sp(u); }; }""")
        held = []
        pg.route('**/' + ids['hi'] + '.mp3*', lambda r: held.append(r))         # this download never answers (until the end)
        pg.goto(URL + '&audio=tests/_voicefix'); pg.evaluate('localStorage.clear()'); pg.reload(); pg.wait_for_timeout(400)
        t0 = time.time()
        pg.click('#play', force=True)
        wait_for(pg, "(window.__voiceLog || []).some(l => l.key === 'map_next')", 6, 'the line after a stalled clip')
        ok(time.time() - t0 < 5 and js(pg, "window.__voiceLog.find(l => l.key === 'hi').via") == 'clip>tts',
           'a clip that never downloads falls back after 2.5 s and the next line still plays')
        if js(pg, "!!window.speechSynthesis"):
            ok(js(pg, "window.__speakInTap[0] === true"), 'the Play tap speaks once inside the tap, so iPhone allows the phone voice later')
        for r in held:                                                   # answer it now, so no route is left hanging
            try: r.continue_()
            except Exception: pass
        pg.unroute_all(behavior='ignoreErrors')
        pg.close()
        pg = new_page(browser)
        seen = []
        pg.on('request', lambda r: seen.append(r.url) if 'manifest.json' in r.url else None)
        pg.goto(URL + '&audio=//127.0.0.1:%d/tests/_voicefix' % PORT); pg.wait_for_timeout(500)
        ok(seen and all(u.startswith('http://localhost:%d/audio/' % PORT) for u in seen), 'the test-only audio folder switch never loads from another site')
    finally:
        pg.close()
        shutil.rmtree(fix, ignore_errors=True)

def run():
    srv = subprocess.Popen([sys.executable, '-m', 'http.server', str(PORT)], cwd=ROOT, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    time.sleep(.7)
    if args.shots:
        os.makedirs(args.shots, exist_ok=True)
    try:
        preload_check()
        with sync_playwright() as p:
            browser = launch(p)
            pg = new_page(browser)
            levels = main_run(pg)
            if args.levels >= 10:
                party_checks(pg)
            castle_checks(pg, levels)
            replay_check(pg)
            voice_coverage_check(pg)
            pg.close()
            voice_clip_check(browser)
            migration_check(browser)
            grownup_check(browser)
            easier_check(browser)
            reduced_motion_check(browser)
            browser.close()
    finally:
        srv.terminate()
    if errors:
        print('\nCONSOLE ERRORS:'); [print('  ', e) for e in errors]
        sys.exit(1)
    print(f'\nPASS: {len(checks)} checks, no console errors')

if __name__ == '__main__':
    try:
        run()
    except AssertionError as e:
        print('\nFAIL:', e)
        if errors:
            print('console errors:'); [print('  ', x) for x in errors]
        sys.exit(1)
