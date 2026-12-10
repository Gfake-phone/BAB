// Feedback button: testers send a bug report, an idea or a note.
// Messages go to the owner's email through Web3Forms (free, no server needed).
// Put the access key from https://web3forms.com here (it is safe to be public).
const FB_KEY = '';
const FB_URL = 'https://api.web3forms.com/submit';

Object.assign(I18N.en, {fbBtn:'Feedback', fbT:'Send feedback', fbSub:'Found a bug, have an idea or something to say? Write it here, it goes straight to the developer.',
 fbK:['Bug','Idea','Other'], fbMsg:'What happened? What were you doing?', fbName:'Your name (optional)', fbSend:'Send', fbSending:'Sending…',
 fbOk:'Thanks! Feedback sent.', fbErr:'Could not send it right now. Copy the text and send it another way.', fbCopy:'Copy text', fbCopied:'Copied', fbEmpty:'Write a message first', fbCtx:'Game info (screen, season, device) is attached to help find the problem.'});
Object.assign(I18N.it, {fbBtn:'Feedback', fbT:'Invia un feedback', fbSub:'Hai trovato un bug, hai un\'idea o vuoi dire qualcosa? Scrivilo qui, arriva direttamente allo sviluppatore.',
 fbK:['Bug','Idea','Altro'], fbMsg:'Cosa è successo? Cosa stavi facendo?', fbName:'Il tuo nome (facoltativo)', fbSend:'Invia', fbSending:'Invio…',
 fbOk:'Grazie! Feedback inviato.', fbErr:'Non riesco a inviarlo ora. Copia il testo e mandalo in un altro modo.', fbCopy:'Copia testo', fbCopied:'Copiato', fbEmpty:'Scrivi prima un messaggio', fbCtx:'Vengono allegate le info di gioco (schermata, stagione, dispositivo) per trovare il problema.'});

const FBI = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" d="M4 5.5A2.5 2.5 0 0 1 6.5 3h11A2.5 2.5 0 0 1 20 5.5v8a2.5 2.5 0 0 1-2.5 2.5H10l-4.5 4v-4h0A2.5 2.5 0 0 1 4 13.5z"/><path fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" d="M8.5 8.5h7M8.5 11.5h4.5"/></svg>';

function fbCtx() {
  const o = {screen: ui.screen + (ui.sets ? '+settings' : ''), lang: P.lang};
  try { if (C) { o.player = C.name; o.age = C.age; o.level = C.lvl; o.phase = C.phase;
    if (C.nba && typeof T !== 'undefined' && T[C.nba.t]) o.team = T[C.nba.t].name; else if (C.col) o.team = C.col;
    if (C.S) o.season = (C.S.w != null ? C.S.w + '-' + C.S.l : '') + (C.S.g != null ? ' g' + C.S.g : ''); } } catch (e) {}
  o.device = navigator.userAgent; o.view = innerWidth + 'x' + innerHeight + ' @' + (devicePixelRatio || 1);
  o.url = location.href.split('#')[0]; o.when = new Date().toString();
  return o;
}

let fbKind = 0;
function openFB() {
  closeFB();
  const k = t('fbK');
  const ov = document.createElement('div');
  ov.className = 'fbov'; ov.id = 'fbOv';
  ov.innerHTML = `<div class="dlg fbdlg" role="dialog" aria-label="${t('fbT')}"><h3>${t('fbT')}</h3><p class="mute small">${t('fbSub')}</p>
   <div class="segc fbk">${k.map((x, i) => `<button type="button" data-k="${i}" class="${i === fbKind ? 'on' : ''}">${x}</button>`).join('')}</div>
   <textarea id="fbMsg" rows="5" maxlength="3000" placeholder="${t('fbMsg')}"></textarea>
   <input id="fbName" maxlength="60" placeholder="${t('fbName')}" autocomplete="name">
   <p class="mute small fbctx">${t('fbCtx')}</p><p class="err" id="fbErr"></p>
   <div class="row2"><button class="btn" type="button" id="fbX">${t('cancel')}</button><button class="btn pri" type="button" id="fbGo">${t('fbSend')}</button></div></div>`;
  document.body.appendChild(ov);
  ov.addEventListener('click', e => { if (e.target === ov) closeFB(); });
  ov.querySelectorAll('.fbk button').forEach(b => b.onclick = () => { fbKind = +b.dataset.k; ov.querySelectorAll('.fbk button').forEach(x => x.classList.toggle('on', x === b)); });
  ov.querySelector('#fbX').onclick = closeFB;
  ov.querySelector('#fbGo').onclick = sendFB;
  try { const n = localStorage.getItem('hb_fbname'); if (n) ov.querySelector('#fbName').value = n; } catch (e) {}
  setTimeout(() => { const m = document.getElementById('fbMsg'); if (m) m.focus(); }, 50);
}
function closeFB() { const o = document.getElementById('fbOv'); if (o) o.remove(); }

function fbText(msg, name, ctx) {
  return `[${t('fbK')[fbKind]}] ${msg}\n\n— ${name || 'anon'}\n` + Object.entries(ctx).filter(e => e[1] != null && e[1] !== '').map(e => `${e[0]}: ${e[1]}`).join('\n');
}

async function sendFB() {
  const m = document.getElementById('fbMsg'), nm = document.getElementById('fbName'), er = document.getElementById('fbErr'), go = document.getElementById('fbGo');
  const msg = (m.value || '').trim(), name = (nm.value || '').trim();
  if (!msg) { er.textContent = t('fbEmpty'); m.focus(); return; }
  try { localStorage.setItem('hb_fbname', name); } catch (e) {}
  const ctx = fbCtx(), kind = I18N.en.fbK[fbKind];
  go.disabled = true; go.textContent = t('fbSending'); er.textContent = '';
  let ok = false;
  if (FB_KEY) {
    try {
      const ac = new AbortController(), tm = setTimeout(() => ac.abort(), 15000);
      const r = await fetch(FB_URL, {method: 'POST', signal: ac.signal, headers: {'Content-Type': 'application/json', Accept: 'application/json'},
        body: JSON.stringify(Object.assign({access_key: FB_KEY, subject: `Hoop Builder feedback: ${kind}`, from_name: name ? `${name} (Hoop Builder)` : 'Hoop Builder tester',
          type: kind, message: msg, name: name || '-'}, ctx))});
      clearTimeout(tm);
      const j = await r.json().catch(() => ({}));
      ok = r.ok && j.success !== false;
    } catch (e) { ok = false; }
  }
  if (ok) { closeFB(); toast(t('fbOk')); return; }
  // Fallback: let the tester copy the report and send it by other means.
  go.disabled = false; go.textContent = t('fbSend');
  er.textContent = t('fbErr');
  const txt = fbText(msg, name, ctx);
  let cp = document.getElementById('fbCp');
  if (!cp) { cp = document.createElement('button'); cp.id = 'fbCp'; cp.type = 'button'; cp.className = 'btn ghost full'; cp.style.marginTop = '8px'; go.parentNode.after(cp); }
  cp.textContent = t('fbCopy');
  cp.onclick = async () => {
    try { await navigator.clipboard.writeText(txt); cp.textContent = t('fbCopied'); }
    catch (e) { m.value = txt; m.select(); try { document.execCommand('copy'); cp.textContent = t('fbCopied'); } catch (e2) {} }
  };
}

// Show the button: next to the gear on the home screen, beside the floating buttons elsewhere.
(function () {
  const orr = render;
  render = function () {
    const r = orr.apply(this, arguments);
    try {
      const hero = document.querySelector('.hm-hero');
      if (hero && !hero.querySelector('.hm-fb')) {
        const b = document.createElement('button'); b.className = 'hm-gear hm-fb'; b.setAttribute('aria-label', t('fbT')); b.innerHTML = FBI; b.onclick = openFB; hero.appendChild(b);
      } else if (document.getElementById('gearFab') && !document.getElementById('fbFab')) {
        const b = document.createElement('button'); b.className = 'homefab fbfab'; b.id = 'fbFab'; b.setAttribute('aria-label', t('fbT')); b.innerHTML = FBI; b.onclick = openFB;
        document.getElementById('gearFab').after(b);
      }
    } catch (e) {}
    return r;
  };
  render();
})();
