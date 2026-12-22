// Interaction sweep: every screen, every clickable element, phone viewport, CPU throttled.
// Per element: console errors, uncaught exceptions, unhandled rejections, failed requests,
// long tasks over 200 ms, and the longest gap with no frame produced (a user-visible freeze).
// Resumable: writes JSONL and takes --start/--limit, so a long sweep can run in chunks.
//
//   node tools/sweep_interactions.mjs --url http://127.0.0.1:8087/index.html \
//        --screen map --start 0 --limit 40 --out /workspace/sweep/results.jsonl [--video DIR]
import { spawn } from 'node:child_process';
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path';

const args = process.argv.slice(2);
const get = (n, d) => { const i = args.indexOf('--' + n); return i >= 0 ? args[i + 1] : d; };
const url = get('url');
const screenName = get('screen', 'map');
const start = parseInt(get('start', '0'), 10);
const limit = parseInt(get('limit', '40'), 10);
const out = get('out', '/workspace/sweep/results.jsonl');
const videoDir = get('video', null);
const cpu = parseFloat(get('cpu', '4'));
const width = parseInt(get('width', '390'), 10), height = parseInt(get('height', '844'), 10);
const menuPath = { map: null, viewer: /3D anatomy/i }[screenName];
if (menuPath === undefined) { console.error('unknown screen ' + screenName); process.exit(2); }
fs.mkdirSync(path.dirname(out), { recursive: true });
const say = (...a) => console.log(a.join(' '));
const port = 9500 + Math.floor(Math.random() * 300);
const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'cdpsw-'));
const chrome = spawn('/usr/bin/google-chrome', ['--headless=new', '--remote-debugging-port=' + port, '--user-data-dir=' + profile,
  '--no-sandbox', '--disable-dev-shm-usage', '--hide-scrollbars', '--mute-audio', '--use-gl=angle', '--use-angle=swiftshader',
  '--enable-unsafe-swiftshader', '--enable-precise-memory-info', '--js-flags=--max-old-space-size=512',
  `--window-size=${width},${height}`, 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let ws, nextId = 1, S = null; const pending = new Map();
let consoleErrs = [], exceptions = [], rejections = [], netFails = [];
async function getJSON(p) { for (let i = 0; i < 200; i++) { try { const r = await fetch(`http://127.0.0.1:${port}${p}`); if (r.ok) return await r.json(); } catch {} await sleep(100); } throw new Error('devtools'); }
function send(m, p = {}, s) { const id = nextId++; ws.send(JSON.stringify({ id, method: m, params: p, ...(s ? { sessionId: s } : {}) })); return new Promise((res, rej) => { pending.set(id, { res, rej }); setTimeout(() => { if (pending.has(id)) { pending.delete(id); rej(new Error('timeout ' + m)); } }, 30000); }); }
async function ev(expr) { const r = await send('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true, userGesture: true }, S); if (r.exceptionDetails) return { __err: (r.exceptionDetails.exception && r.exceptionDetails.exception.description) || r.exceptionDetails.text }; return r.result && r.result.value; }
async function timed(expr) { const t = Date.now(); const v = await ev(expr); return { ms: Date.now() - t, v }; }
async function tapAt(x, y) { await send('Input.dispatchMouseEvent', { type: 'mousePressed', x, y, button: 'left', clickCount: 1 }, S); await send('Input.dispatchMouseEvent', { type: 'mouseReleased', x, y, button: 'left', clickCount: 1 }, S); }

const INSTRUMENT = `
(() => {
  const S = window.__sw = { longTasks: [], gaps: [], errs: [], rej: [], maxGap: 0, last: performance.now(), reset: function(){ this.longTasks.length=0; this.gaps.length=0; this.errs.length=0; this.rej.length=0; this.maxGap=0; this.last=performance.now(); } };
  try { new PerformanceObserver((l) => { l.getEntries().forEach((e) => S.longTasks.push({ d: Math.round(e.duration), n: e.name })); }).observe({ entryTypes: ['longtask'] }); } catch (e) {}
  const loop = (t) => { const g = t - S.last; if (g > 120) { S.gaps.push(Math.round(g)); if (g > S.maxGap) S.maxGap = Math.round(g); } S.last = t; requestAnimationFrame(loop); };
  requestAnimationFrame(loop);
  window.addEventListener('error', (e) => S.errs.push(String((e && e.message) || 'error').slice(0, 160)));
  window.addEventListener('unhandledrejection', (e) => S.rej.push(String((e && e.reason && (e.reason.message || e.reason)) || 'rejection').slice(0, 160)));
})();`;

async function settle(ms = 900) { await sleep(ms); }
async function state() { return await ev(`({layer:[...document.querySelectorAll('.layer')].filter(function(l){return l.classList.contains('active')}).map(function(l){return l.id})[0]||null, msheets:document.querySelectorAll('.msheet').length, hash:location.hash})`); }

// Open the target screen from a freshly entered app.
async function openScreen() {
  await ev(`(function(){var i=document.getElementById('intro'); var e=document.getElementById('enter'); if(i && i.classList.contains('active') && e) e.click(); return 1;})()`);
  await settle(1200);
  if (!menuPath) return true;
  await ev(`(function(){var b=[...document.querySelectorAll('#open-menu')].find(function(x){return x.getBoundingClientRect().width>0}); if(b) b.click(); return 1;})()`);
  await settle(700);
  const tapped = await ev(`(function(){var b=[...document.querySelectorAll('.mpanel button')].find(function(x){return ${menuPath}.test(x.textContent||'')}); if(!b) return 0; b.scrollIntoView({block:'center'}); b.click(); return 1;})()`);
  await settle(screenName === 'viewer' ? 6000 : 1500);
  return tapped === 1;
}

// Hard recovery: reload the app and re-open the target screen. A click can navigate to a
// sub-screen or open a sheet, and index-based or in-place recovery silently loses elements.
async function recover() {
  await send('Page.navigate', { url }, S);
  await sleep(3500);
  await openScreen();
  return true;
}

// Visible clickables on the active screen, with a stable description.
const ENUM = `(function(){
  var layer=[...document.querySelectorAll('.layer')].filter(function(l){return l.classList.contains('active')})[0];
  if(!layer) return [];
  var sel='button, a[href], [role=button], input[type=checkbox], input[type=radio], input[type=range], select';
  return [...layer.querySelectorAll(sel)].filter(function(el){
    var b=el.getBoundingClientRect();
    if(b.width<4||b.height<4) return false;
    if(el.disabled) return false;
    var cs=getComputedStyle(el); if(cs.visibility==='hidden'||cs.display==='none'||cs.opacity==='0') return false;
    return true;
  }).map(function(el,i){
    var b=el.getBoundingClientRect();
    return {i:i, tag:el.tagName.toLowerCase(), type:(el.getAttribute('type')||''), id:el.id||'', cls:String(el.getAttribute('class')||'').slice(0,40),
      label:((el.getAttribute('aria-label')||el.textContent||el.value||'').trim().replace(/\\s+/g,' ').slice(0,48)),
      href:el.getAttribute('href')||'', w:Math.round(b.width), h:Math.round(b.height), y:Math.round(b.top+window.scrollY)};
  });
})()`;

try {
  const v = await getJSON('/json/version');
  ws = new WebSocket(v.webSocketDebuggerUrl);
  await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });
  let frameNo = 0;
  ws.onmessage = (e) => {
    const m = JSON.parse(e.data);
    if (m.id && pending.has(m.id)) { const { res, rej } = pending.get(m.id); pending.delete(m.id); m.error ? rej(new Error(JSON.stringify(m.error))) : res(m.result); return; }
    if (m.method === 'Runtime.consoleAPICalled' && m.params.type === 'error') consoleErrs.push(((m.params.args || []).map((a) => a.value !== undefined ? String(a.value) : a.description).join(' ')).slice(0, 200));
    if (m.method === 'Runtime.exceptionThrown') { const d = m.params.exceptionDetails || {}; exceptions.push((((d.exception && (d.exception.description || d.exception.value)) || d.text || '')).slice(0, 240)); }
    if (m.method === 'Network.loadingFailed') netFails.push(((m.params.errorText || '') + ' ' + (m.params.type || '')).slice(0, 120));
    if (m.method === 'Page.screencastFrame') {
      if (videoDir) { try { fs.writeFileSync(path.join(videoDir, 'f' + String(++frameNo).padStart(6, '0') + '.jpg'), Buffer.from(m.params.data, 'base64')); fs.writeFileSync(path.join(videoDir, 't' + String(frameNo).padStart(6, '0') + '.txt'), String(m.params.metadata.timestamp)); } catch {} }
      send('Page.screencastFrameAck', { sessionId: m.params.sessionId }, S).catch(() => {});
    }
  };
  const { targetId } = await send('Target.createTarget', { url: 'about:blank' });
  const at = await send('Target.attachToTarget', { targetId, flatten: true }); S = at.sessionId;
  await send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: true }, S);
  await send('Emulation.setCPUThrottlingRate', { rate: cpu }, S);
  await send('Runtime.enable', {}, S); await send('Page.enable', {}, S); await send('Network.enable', {}, S);
  await send('Page.addScriptToEvaluateOnNewDocument', { source: INSTRUMENT }, S);
  if (videoDir) { fs.mkdirSync(videoDir, { recursive: true }); await send('Page.startScreencast', { format: 'jpeg', quality: 62, maxWidth: 390, maxHeight: 844, everyNthFrame: 1 }, S); }
  await send('Page.navigate', { url }, S);
  await sleep(3500);
  await openScreen();
  let list = await ev(ENUM);
  if (!list || list.__err) throw new Error('enumeration failed ' + JSON.stringify(list));
  const key = (e) => [e.tag, e.type, e.id, e.cls, e.label, e.href].join('|');
  const keys = list.map(key);
  say('screen=' + screenName + ' clickables=' + list.length + ' start=' + start + ' limit=' + limit);
  const rows = [];
  const record = (o) => { rows.push(o); fs.appendFileSync(out, JSON.stringify(o) + '\n'); say(o.result + '\t' + o.screen + '\t' + o.index + '\t' + o.element + '\t' + (o.reason || '')); };
  for (let k = start; k < Math.min(keys.length, start + limit); k++) {
    const want = keys[k];
    // clean state: reset counters, dismiss any sheet, and make sure we are on the target screen
    await ev(`(function(){ if(window.__sw) window.__sw.reset(); document.querySelectorAll('.msheet').forEach(function(m){ m.remove(); }); document.querySelectorAll('.hide').forEach(function(m){ if(m.classList.contains('msheet')) m.remove(); }); return 1; })()`);
    consoleErrs = []; exceptions = []; rejections = []; netFails = [];
    const before = await state();
    await recover();
    // re-enumerate each time and match by identity, because the DOM changes as screens open and close
    const now = await ev(ENUM);
    let el = now && !now.__err ? now.find((e) => key(e) === want) : null;
    if (!el) { await recover(); const again = await ev(ENUM); el = again && !again.__err ? again.find((e) => key(e) === want) : null; }
    if (!el) { const miss = { screen: screenName, index: k, element: want.split('|').slice(4, 5)[0] || want, result: 'skip', reason: 'not present after returning to the screen (the screen rebuilds its list; needs a fresh load)' }; rows.push(miss); fs.appendFileSync(out, JSON.stringify(miss) + '\n'); say('skip\t' + screenName + '\t' + k + '\t(absent)'); continue; }
    const origin = new URL(url).origin;
    const isExternal = /^https?:/i.test(el.href) && !el.href.startsWith(origin);
    const pt = await ev(`(function(){var want=${JSON.stringify(want)};
      var layer=[...document.querySelectorAll('.layer')].filter(function(l){return l.classList.contains('active')})[0]; if(!layer) return null;
      var sel='button, a[href], [role=button], input[type=checkbox], input[type=radio], input[type=range], select';
      var kf=function(e){return [e.tagName.toLowerCase(),(e.getAttribute('type')||''),e.id||'',String(e.getAttribute('class')||'').slice(0,40),((e.getAttribute('aria-label')||e.textContent||e.value||'').trim().replace(/\s+/g,' ').slice(0,48)),e.getAttribute('href')||''].join('|');};
      var els=[...layer.querySelectorAll(sel)].filter(function(e){var b=e.getBoundingClientRect(); return b.width>=4&&b.height>=4&&!e.disabled&&getComputedStyle(e).visibility!=='hidden'&&getComputedStyle(e).display!=='none';});
      var e=els.find(function(x){return kf(x)===want}) || els[${k}]; if(!e) return null; e.scrollIntoView({block:'center'});
      var b=e.getBoundingClientRect(); var x=b.left+b.width/2, y=b.top+b.height/2; var t=document.elementFromPoint(x,y);
      return {x:x,y:y,hit:!!(t&&(t===e||e.contains(t))), top:t?t.tagName+'.'+String(t.className||'').slice(0,24):null};})()`);
    const label = `${el.tag}${el.type ? '[' + el.type + ']' : ''} "${el.label}"`;
    if (isExternal) { record({ screen: screenName, index: k, element: label, result: 'skip-external', reason: 'leaves the site: ' + el.href.slice(0, 80) }); continue; }
    if (!pt) { record({ screen: screenName, index: k, element: label, result: 'skip', reason: 'no geometry' }); continue; }
    let jsClick = false;
    if (!pt.hit) {
      // the shape is overlapped by another SVG region, so a mouse tap at its centre would hit the
      // neighbour. Dispatch the click on the element itself and record that it was script-dispatched.
      const ok = await ev(`(function(){var layer=[...document.querySelectorAll('.layer')].filter(function(l){return l.classList.contains('active')})[0]; if(!layer) return 0;
        var sel='button, a[href], [role=button], input[type=checkbox], input[type=radio], input[type=range], select';
        var els=[...layer.querySelectorAll(sel)].filter(function(e){var b=e.getBoundingClientRect(); return b.width>=4&&b.height>=4&&!e.disabled;});
        var e=els[${k}]; if(!e) return 0; e.click(); return 1;})()`);
      if (ok !== 1) { record({ screen: screenName, index: k, element: label, result: 'skip-covered', reason: 'covered by ' + pt.top }); continue; }
      jsClick = true;
    }
    if (!jsClick) await tapAt(pt.x, pt.y);
    const lat = await timed(`1+1`);
    await settle(lat.ms > 1500 ? 3000 : 800);
    const m = await ev(`({long:(window.__sw?window.__sw.longTasks:[]), maxGap:(window.__sw?window.__sw.maxGap:0), errs:(window.__sw?window.__sw.errs:[]), rej:(window.__sw?window.__sw.rej:[])})`);
    const after = await state();
    const longMax = m && m.long ? Math.max(0, ...m.long.map((t) => t.d)) : 0;
    const fails = [];
    if (lat.ms > 1500) fails.push('main thread blocked ' + lat.ms + ' ms (no response to a 1+1 evaluate)');
    if (m && m.maxGap > 1000) fails.push('no frame for ' + m.maxGap + ' ms');
    if (longMax > 200) fails.push('long task ' + longMax + ' ms');
    if (exceptions.length) fails.push('exception: ' + exceptions[0]);
    if (m && m.errs && m.errs.length) fails.push('window error: ' + m.errs[0]);
    if (m && m.rej && m.rej.length) fails.push('unhandled rejection: ' + m.rej[0]);
    if (consoleErrs.length) fails.push('console.error: ' + consoleErrs[0]);
    if (netFails.length) fails.push('failed request: ' + netFails[0]);
    let result = fails.some((f) => /blocked|no frame/.test(f)) ? 'FREEZE' : fails.length ? 'error' : 'ok';
    if (jsClick) result += '+jsclick';
    const row = { screen: screenName, index: k, element: label, result, evalMs: lat.ms, maxFrameGap: m ? m.maxGap : null, longTaskMax: longMax, layerAfter: after ? after.layer : null, reason: fails.join(' | ') || '' };
    rows.push(row);
    fs.appendFileSync(out, JSON.stringify(row) + '\n');
    say(`${result}\t${screenName}\t${k}\t${label}\t${row.reason}`);
    if (after && after.layer !== screenName) { await recover(); }
  }
  say('DONE chunk ' + start + '..' + Math.min(list.length, start + limit) + ' of ' + list.length);
} catch (e) { say('ERROR ' + String(e && e.stack || e)); }
finally { try { chrome.kill('SIGKILL'); } catch {} await sleep(200); try { fs.rmSync(profile, { recursive: true, force: true }); } catch {} }
