// Film a web page or browser game while a list of steps runs. Saves every painted frame with its time. Needs Node 22+ and Chrome or Chromium.
// node film.mjs <capture folder> <film.json>     (steps: see references/web.md and references/game.md)
import { spawn } from 'node:child_process';
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { pathToFileURL } from 'node:url';
const [out, file] = process.argv.slice(2);
if (!file) { console.error('usage: node film.mjs <capture folder> <film.json>'); process.exit(2); }
const film = JSON.parse(fs.readFileSync(file, 'utf8')), beside = f => path.resolve(path.dirname(file), f);
// a url without a scheme, and an init ending in .js, are files, found from where film.json lies
if (!/^[a-z][a-z0-9+.-]+:/i.test(film.url)) {
  const [, f, tail] = film.url.match(/^([^?#]*)(.*)$/);
  if (!fs.existsSync(beside(f))) { console.error(`no such file: ${beside(f)} (a web address needs https://)`); process.exit(2); }
  film.url = pathToFileURL(beside(f)).href + tail;
}
const init = /^\S+\.js$/.test(film.init ?? '') ? fs.readFileSync(beside(film.init), 'utf8') : film.init;
process.stdout.on('error', () => {}); // piped to head
const KNOWN = ['wheel', 'hover', 'drag', 'key', 'keys', 'js', 'click', 'text', 'anims', 'wait', 'until'];
const stop = m => { console.error(m); process.exit(2); };
for (const st of film.steps ??= []) for (const k of Object.keys(st)) if (!KNOWN.includes(k)) stop(`unknown step: ${k}`);
if (typeof WebSocket !== 'function') stop('Node 22 or newer is needed.');
if (fs.existsSync(out) && fs.readdirSync(out).length) stop(`${out} is not empty: choose a new folder`);
fs.mkdirSync(out, { recursive: true });
const exe = [process.env.CHROME, '/opt/pw-browsers/chromium', '/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', 'C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe'].find(p => p && fs.existsSync(p));
if (!exe) stop('No Chrome found. Set CHROME to its path.');
const w = film.w || 1280, h = film.h || 800, phone = w < 700, fps = film.fps;
const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'mimic-'));
const chrome = spawn(exe, [...(process.getuid?.() === 0 ? ['--no-sandbox'] : []), '--headless=new', '--remote-debugging-port=0', `--user-data-dir=${profile}`,
  '--no-first-run', '--hide-scrollbars', '--mute-audio', '--disable-extensions', '--disable-background-networking', '--disable-component-update', '--disable-sync', '--disable-default-apps', '--enable-unsafe-swiftshader',
  // headless Chrome says it has no mouse, which switches off hover styles
  ...(phone ? [] : ['--blink-settings=primaryHoverType=2,availableHoverTypes=2,primaryPointerType=4,availablePointerTypes=4']), 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] });
const log = []; let t0 = 0, done = false, said = '';
const finish = async code => {
  if (done) return; done = true;
  if (log.length) fs.writeFileSync(path.join(out, 'frames.json'), JSON.stringify(log));
  const gone = new Promise(r => chrome.once('exit', r));
  if (chrome.exitCode === null) { chrome.kill('SIGINT'); await Promise.race([gone, sleep(3000)]); chrome.kill('SIGKILL'); }
  // Chrome's helpers may still write for a moment after it has quit
  for (let i = 0; i < 15; i++) try { fs.rmSync(profile, { recursive: true, force: true }); break; } catch { await sleep(200); }
  process.exit(code);
};
const sleep = ms => new Promise(r => setTimeout(r, ms));
setTimeout(() => { console.log('stopped: the film passed its limit ("limit" in ms, 100000 by default)'); finish(1); }, film.limit ?? 100000);
for (const sig of ['SIGINT', 'SIGTERM', 'SIGHUP']) process.on(sig, () => finish(130));
process.on('uncaughtException', e => { console.error('film broke off: ' + e.message); finish(1); });
chrome.once('exit', c => { if (!done) { console.error(`Chrome quit (${c}): ${said.slice(-500)}`); finish(1); } });
const wsUrl = await new Promise(r => chrome.stderr.on('data', d => { said = (said + d).slice(-5000); const m = said.match(/ws:\/\/\S+/); if (m) r(m[0]); }));
const ws = new WebSocket(wsUrl); await new Promise(r => ws.addEventListener('open', r));
let id = 0; const pending = new Map();
const send = (method, params = {}, sessionId) => new Promise((ok, no) => { const i = ++id; pending.set(i, [ok, no]); ws.send(JSON.stringify({ id: i, method, params, sessionId })); });
ws.addEventListener('message', e => {
  const m = JSON.parse(e.data);
  if (pending.has(m.id)) { const [ok, no] = pending.get(m.id); pending.delete(m.id); m.error ? no(new Error(m.error.message)) : ok(m.result); }
  if (m.method === 'Page.javascriptDialogOpening') {
    console.log('   dialog closed: ' + m.params.message);
    send('Page.handleJavaScriptDialog', { accept: m.params.type === 'beforeunload' }, m.sessionId).catch(() => {});
  }
  if (m.method === 'Page.screencastFrame') {
    const name = `f${String(log.length).padStart(4, '0')}.jpg`, d = m.params.metadata;
    fs.writeFileSync(path.join(out, name), Buffer.from(m.params.data, 'base64'));
    log.push({ name, t: Math.round(d.timestamp * 1000 - t0), y: Math.round(d.scrollOffsetY) });
    send('Page.screencastFrameAck', { sessionId: m.params.sessionId }, m.sessionId).catch(() => {});
  }
});
const { targetId } = await send('Target.createTarget', { url: 'about:blank' });
const { sessionId: s } = await send('Target.attachToTarget', { targetId, flatten: true });
await send('Page.enable', {}, s); await send('Runtime.enable', {}, s);
await send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: phone }, s);
if (phone) await send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 }, s);
if (film.reducedMotion) await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] }, s);
// "fps": the page's own clock is stepped, so one saved frame is one game frame however slow this machine is
if (fps) await send('Page.addScriptToEvaluateOnNewDocument', { source: `(()=>{const real=requestAnimationFrame.bind(window),stop=cancelAnimationFrame.bind(window),pn=performance.now.bind(performance);let on=false,t=0,id=1e9,q=new Map();
  performance.now=()=>on?t:pn();window.requestAnimationFrame=f=>on?(q.set(++id,f),id):real(n=>on?q.set(++id,f):f(n));window.cancelAnimationFrame=i=>q.delete(i)||stop(i);
  window.__freeze=()=>{t=pn();on=true};window.__step=ms=>new Promise(r=>real(()=>{t+=ms;const a=q;q=new Map();for(const f of a.values())try{f(t)}catch(e){console.error(e)}r(Math.round(scrollY))}))})()` }, s);
if (init) await send('Page.addScriptToEvaluateOnNewDocument', { source: init }, s);
const nav = await send('Page.navigate', { url: film.url }, s);
if (nav.errorText) throw new Error(`could not open ${film.url}: ${nav.errorText}`);
await sleep(film.start ?? 4000);
let n = 0; // stepped frames so far
const now = () => fps ? Math.round(n * 1000 / fps) : Date.now() - t0;
const js = async x => { const r = await send('Runtime.evaluate', { expression: x, returnByValue: true, awaitPromise: true }, s); return r.exceptionDetails ? 'JS ERROR ' + (r.exceptionDetails.exception?.description ?? r.exceptionDetails.text) : r.result.value; };
const shot = async y => {
  const name = `f${String(log.length).padStart(4, '0')}.jpg`, r = await send('Page.captureScreenshot', { format: 'jpeg', quality: 70 }, s);
  fs.writeFileSync(path.join(out, name), Buffer.from(r.data, 'base64')); log.push({ name, t: now(), y });
};
// run [ms, action] pairs at their times, then go on until ms have passed
const play = async (acts, ms) => {
  acts.sort((a, b) => a[0] - b[0]);
  if (!fps) { const from = Date.now(), until = t => sleep(Math.max(0, from + t - Date.now())); for (const [t, act] of acts) { await until(t); await act(); } return until(ms); }
  const frames = t => Math.round(t * fps / 1000);
  for (let f = 0; ; f++) {
    while (acts.length && frames(acts[0][0]) <= f) await acts.shift()[1]();
    if (f >= frames(ms) && !acts.length) return;
    const y = await js(`__step(${1000 / fps})`); n++; await shot(y);
  }
};
if (fps) { await js('__freeze()'); await js(`__step(${1000 / fps})`); await shot(0); } // the first step evens out the clock
else for (let i = 0; ; i++) try { // just after the page is opened the new page may not be attached yet
  t0 = Date.now(); await send('Page.startScreencast', { format: 'jpeg', quality: 70, maxWidth: film.maxW || 960, maxHeight: film.maxW ? 16000 : 1000, everyNthFrame: 1 }, s); break;
} catch (e) { if (i > 100 || !/active page/.test(e.message)) throw e; await sleep(20); }
let pos = [w / 2, h / 2];
const mouse = (type, x, y, o = {}) => { pos = [x, y]; return send('Input.dispatchMouseEvent', { type, x, y, ...o }, s); };
const left = { button: 'left', buttons: 1, clickCount: 1 };
const CODES = { Space: [' ', 32], Enter: ['Enter', 13], Escape: ['Escape', 27], Tab: ['Tab', 9], Shift: ['Shift', 16, 'ShiftLeft'], ArrowLeft: ['ArrowLeft', 37], ArrowUp: ['ArrowUp', 38], ArrowRight: ['ArrowRight', 39], ArrowDown: ['ArrowDown', 40],
  Control: ['Control', 17, 'ControlLeft'], Alt: ['Alt', 18, 'AltLeft'], Backspace: ['Backspace', 8], Delete: ['Delete', 46], PageUp: ['PageUp', 33], PageDown: ['PageDown', 34], End: ['End', 35], Home: ['Home', 36] };
const BITS = { Alt: 1, Control: 2, Shift: 8 }; let modifiers = 0;
const key = (name, down) => { // "Mouse" holds the left button where the pointer is
  if (name === 'Mouse') return mouse(down ? 'mousePressed' : 'mouseReleased', ...pos, left);
  if (!CODES[name] && !/^[a-z0-9]$/i.test(name)) throw new Error('unknown key: ' + name);
  const [k, vk, code] = CODES[name] ?? [name, name.toUpperCase().charCodeAt(0), /^\d$/.test(name) ? 'Digit' + name : 'Key' + name.toUpperCase()];
  if (down) modifiers |= BITS[name] ?? 0; else modifiers &= ~(BITS[name] ?? 0);
  const o = { modifiers, key: k, code: code ?? name, windowsVirtualKeyCode: vk }, text = k === 'Enter' ? '\r' : k.length === 1 ? k : undefined;
  return send('Input.dispatchKeyEvent', down ? { type: text ? 'keyDown' : 'rawKeyDown', ...o, text } : { type: 'keyUp', ...o }, s);
};
const RUNNING = `(async()=>{const S=new Set();for(let i=0;i<14;i++){for(const a of document.getAnimations()){const f=a.effect,e=f?.target;if(!e)continue;const t=f.getTiming();
  const who=e.tagName.toLowerCase()+(e.id?'#'+e.id:'')+[...e.classList].slice(0,2).map(c=>'.'+c).join('')+(f.pseudoElement||'');
  const keys=f.getKeyframes().map(({offset,computedOffset,easing,composite,...p})=>Math.round(computedOffset*100)+'% '+Object.entries(p).map(([n,v])=>n+':'+v).join(';')+(easing!=='linear'?' ['+easing+']':'')).join(' -> ');
  const clock=a.timeline&&a.timeline!==document.timeline?a.timeline.constructor.name+' (tied to scroll, no duration)':Math.round(t.duration)+'ms delay '+Math.round(t.delay);
  S.add([who,a.transitionProperty||a.animationName||a.id||'waapi',clock,t.easing,keys].join(' | ').slice(0,500))}
  await new Promise(r=>setTimeout(r,50))}return [...S].slice(0,40)})()`;
for (const [i, st] of film.steps.entries()) {
  const at = now(); let note = '';
  if (st.until) { // go on in the frame where the expression turns true
    let v; const t = Date.now(), n0 = n;
    while (!(v = await js(`!!(${st.until})`)) && (fps ? n - n0 < 60 * fps : Date.now() - t < 60000)) { if (fps) await play([], 1000 / fps); else await sleep(4); }
    if (v !== true) throw new Error(`"until" did not come true in 60 s: ${st.until} ${v || ''}`);
    note = `true at ${now()} ms `;
  }
  if (st.wheel) { const [dy, k, ms] = st.wheel; await play(Array.from({ length: k }, (_, i) => [i * ms, () => mouse('mouseWheel', w / 2, h / 2, { deltaX: 0, deltaY: dy })]), k * ms); }
  if (st.hover) await mouse('mouseMoved', ...st.hover);
  if (st.drag) {
    const [x1, y1, x2, y2, ms] = st.drag, k = Math.max(2, Math.round(ms / 16));
    await mouse('mousePressed', x1, y1, left);
    await play(Array.from({ length: k }, (_, i) => [(i + 1) * ms / k, () => mouse('mouseMoved', x1 + (x2 - x1) * (i + 1) / k, y1 + (y2 - y1) * (i + 1) / k, { button: 'left', buttons: 1 })]), ms);
    await mouse('mouseReleased', x2, y2, left);
  }
  const held = [...(st.key ? [[st.key[0], 0, st.key[1] ?? 60]] : []), ...(st.keys ?? [])];
  if (held.length) { const first = Math.min(...held.map(k => k[1])); note += `first input at ${fps ? Math.round((n + Math.round(first * fps / 1000)) * 1000 / fps) : now() + first} ms `; }
  if (held.length) await play(held.flatMap(([k, from, ms]) => [[from, () => key(k, true)], [from + ms, () => key(k, false)]]), 0);
  if (st.js) note += JSON.stringify(await js(st.js)) ?? '';
  if (st.click || st.text) {
    const p = Array.isArray(st.click) ? st.click : await js(`(()=>{const q=${JSON.stringify(st.click || '')},t=${JSON.stringify((st.text || '').toLowerCase())};const e=q?document.querySelector(q):[...document.querySelectorAll('a,button,[role=tab],[role=button],label,summary')].find(e=>e.innerText?.trim().toLowerCase().startsWith(t)&&e.getBoundingClientRect().width>0);if(!e)return null;const mid=()=>{const r=e.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2,r.width&&r.height]};let m=mid();if(m[1]<0||m[1]>innerHeight||m[0]<0||m[0]>innerWidth){e.scrollIntoView({block:'center',behavior:'instant'});m=mid()}if(!m[2])return null;const top=document.elementFromPoint(m[0],m[1]);return [m[0],m[1],top&&(e.contains(top)||top.contains(e))?'':' BUT IT IS '+(top?'COVERED BY '+top.tagName+'.'+top.className:'OUTSIDE THE PICTURE')]})()`);
    if (!Array.isArray(p)) note += 'NOT FOUND';
    else { const over = p.splice(2)[0] ?? ''; await mouse('mouseMoved', ...p); await play([], 120); note += `pressed ${p.map(Math.round)} at ${now()} ms${over}`; await mouse('mousePressed', ...p, left); await mouse('mouseReleased', ...p, left); }
  }
  if (st.anims) console.log('   running animations:\n   ' + [await js(RUNNING)].flat().join('\n   '));
  await play([], st.wait ?? 0); console.log(`${at} ms ${JSON.stringify(st).slice(0, 90)} ${note.length > 6000 ? note.slice(0, 600) + ` ...ALL OF IT IN ${path.join(out, `step-${i}.txt`)}` : note}`);
  if (note.length > 6000) fs.writeFileSync(path.join(out, `step-${i}.txt`), note);
}
for (let i = 0; !log.length && i < 40; i++) await sleep(50); // a short film of a still page
const gaps = log.slice(1).map((f, i) => f.t - log[i].t).sort((a, b) => a - b);
console.log(`${log.length} frames, ${now()} ms, middle gap ${gaps[gaps.length >> 1] ?? '-'} ms${fps ? ' (stepped clock)' : ' (no frame is saved while nothing changes)'}`);
await finish(0);
