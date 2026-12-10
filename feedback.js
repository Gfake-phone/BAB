/* Hoop Builder — feedback.
   Friends leave a rating, a category and a message from the menu or the settings. Each person writes only
   their own document (feedback/<id>); only the owner (and editors) can read everyone's, in the "Feedback
   received" screen, which appears only for them. Needs the artifact's shared database: when the game is
   opened outside Claude it says so instead of failing. */
const FBL=(it,en)=>P.lang==='it'?it:en;
const FB={db:null,user:null,ready:false,owner:false,st:'',stars:0,cat:'idea',inbox:null};
async function fbInit(){if(FB.ready)return;FB.ready=true;try{if(!window.claude||!window.claude.use)return;
  const [db,user]=await Promise.all([window.claude.use('db'),window.claude.use('user')]);FB.db=db;FB.user=user;
  FB.owner=!!(user&&((await user.canEdit().catch(()=>false))||(await user.isOwner().catch(()=>false))));if(ui.screen==='home'||ui.sets||ui.screen==='fb')render()}catch(e){}}
setTimeout(fbInit,400);
function fbOpen(){ui.sets=0;FB.st='';go('fb')}
function scFb(){const cats=[['idea',FBL('💡 Idea','💡 Idea')],['bug',FBL('🐞 Problema','🐞 Bug')],['love',FBL('❤️ Mi piace','❤️ Love it')],['other',FBL('💬 Altro','💬 Other')]];
 const avail=!!FB.db;
 return`${hdr(FBL('Feedback','Feedback'))}<p class="mute pad1">${FBL('Dimmi cosa ne pensi del gioco: cosa ti piace, cosa non funziona, cosa aggiungeresti. Lo legge solo chi ha creato il gioco.','Tell us what you think: what you like, what breaks, what you would add. Only the creator of the game reads it.')}</p>
 <section class="card fbc"><h3>${FBL('Voto al gioco','Rate the game')}</h3><div class="fbStars">${[1,2,3,4,5].map(i=>`<button class="${i<=FB.stars?'on':''}" onclick="FB.stars=${i};render()" aria-label="${i}">★</button>`).join('')}</div>
  <h3>${FBL('Di cosa si tratta?','What is it about?')}</h3><div class="segc fbCat">${cats.map(([k,l])=>`<button class="${FB.cat===k?'on':''}" onclick="FB.cat='${k}';render()">${l}</button>`).join('')}</div>
  <h3>${FBL('Il tuo messaggio','Your message')}</h3><textarea id="fbTx" class="inp fbTx" maxlength="1500" rows="6" oninput="ui.fbTx=this.value" placeholder="${esc(FBL('Scrivi qui…','Write here…'))}">${esc(ui.fbTx||'')}</textarea>
  <p class="mute small">${FBL('Insieme al messaggio vengono salvati il tuo account Claude, la data e la schermata del gioco in cui eri.','Along with the message we save your Claude account, the date and the screen of the game you were on.')}</p>
  ${FB.st?`<div class="fbSt ${FB.st==='ok'?'ok':'ko'}">${FB.st==='ok'?FBL('✓ Inviato, grazie!','✓ Sent, thank you!'):FB.st==='busy'?FBL('Invio in corso…','Sending…'):esc(FB.st)}</div>`:''}
  ${avail?'':`<div class="fbSt ko">${FBL('Il feedback funziona quando apri il gioco dal link di Claude con il tuo account. Da qui non si può inviare.','Feedback works when you open the game from the Claude link while signed in. It cannot be sent from here.')}</div>`}</section>
 ${FB.owner?`<button class="btn full ghost" onclick="go('fbin')">📬 ${FBL('Leggi i feedback ricevuti','Read received feedback')}</button>`:''}
 ${actions(`<button class="btn pri full" id="fbSend" ${avail?'':'disabled'} onclick="fbSend()">${FBL('Invia feedback','Send feedback')}</button>`)}`}
async function fbSend(){const tx=(document.getElementById('fbTx')||{}).value||'';ui.fbTx=tx;
 if(!FB.db){FB.st=FBL('Feedback non disponibile qui','Feedback not available here');return render()}
 if(!tx.trim()&&!FB.stars){FB.st=FBL('Scrivi un messaggio o dai un voto','Write a message or give a rating');return render()}
 FB.st='busy';render();
 try{const id=await FB.user.id(),ref=FB.db.doc('feedback/'+id);let items=[];
  try{const s=await ref.get();if(s.exists){const d=s.data();items=Array.isArray(d.items)?d.items.slice(-29):[]}}catch(e){}
  const where=C&&C.phase?(C.phase+(C.S?' · '+(C.S.k==='col'?'college':'NBA')+' G'+C.S.g:'')+(C.age?' · '+C.age+FBL(' anni',' y'):'')):'menu';
  items.push({t:Date.now(),s:FB.stars,c:FB.cat,m:tx.trim().slice(0,1500),w:where,l:P.lang});
  await ref.set({by:id,last:Date.now(),items});FB.st='ok';ui.fbTx='';FB.stars=0}
 catch(e){FB.st=FBL('Invio non riuscito: chiedi a chi ti ha mandato il link di darti il permesso di interagire con il gioco.','Could not send: ask whoever shared the link to let you interact with the game.')}
 render()}
/* ---------- owner inbox ---------- */
function scFbIn(){if(!FB.inbox&&FB.db&&!FB.loading)fbLoad();const L=FB.inbox;
 const catL={idea:'💡',bug:'🐞',love:'❤️',other:'💬'};
 let body;if(!FB.db)body=`<p class="mute pad1">${FBL('Apri il gioco dal link di Claude con il tuo account per leggere i feedback.','Open the game from the Claude link while signed in to read feedback.')}</p>`;else if(!FB.owner)body=`<p class="mute pad1">${FBL('Solo chi ha creato il gioco può leggere i feedback.','Only the creator of the game can read feedback.')}</p>`;
 else if(!L)body=`<p class="mute pad1">${FB.err?esc(FB.err):FBL('Carico i messaggi…','Loading messages…')}</p>`;
 else if(!L.length)body=`<p class="mute pad1">${FBL('Ancora nessun feedback. Condividi il link con i tuoi amici!','No feedback yet. Share the link with your friends!')}</p>`;
 else{const avg=L.filter(x=>x.s).map(x=>x.s),a=avg.length?(avg.reduce((p,q)=>p+q,0)/avg.length).toFixed(1):'–';
  body=`<section class="card"><div class="gmeR"><div><b>${L.length}</b><small>${FBL('messaggi','messages')}</small></div><div><b>${a}★</b><small>${FBL('voto medio','avg rating')}</small></div><div><b>${new Set(L.map(x=>x.by)).size}</b><small>${FBL('persone','people')}</small></div></div></section>
  <div class="stack">${L.map(x=>`<section class="card fbm"><div class="fbmH"><b class="fbN" data-uid="${esc(x.by)}">${esc(x.nm||FBL('Qualcuno','Someone'))}</b><span>${x.s?'★'.repeat(x.s)+'<i>'+'★'.repeat(5-x.s)+'</i>':''}</span></div>
   <div class="mute small">${catL[x.c]||'💬'} ${new Date(x.t).toLocaleString(P.lang)} · ${esc(x.w||'')}</div>${x.m?`<p class="fbmT">${esc(x.m)}</p>`:''}</section>`).join('')}</div>`}
 return`${hdr(FBL('Feedback ricevuti','Received feedback'))}${body}${actions(`<button class="btn pri full" onclick="FB.inbox=null;FB.err='';render()">↻ ${FBL('Aggiorna','Refresh')}</button>`)}`}
async function fbLoad(){FB.loading=true;const to=setTimeout(()=>{if(FB.loading){FB.err=FBL('Il caricamento ci mette troppo: riprova con Aggiorna.','Loading is taking too long: try Refresh.');FB.loading=false;render()}},10000);
 try{const snap=await FB.db.collection('feedback').get(),L=[];snap.docs.forEach(d=>{const v=d.data()||{};(v.items||[]).forEach(it=>L.push({...it,by:v.by||d.id}))});
  L.sort((a,b)=>b.t-a.t);const ids=[...new Set(L.map(x=>x.by))];
  try{const ps=await FB.user.profiles(ids);L.forEach(x=>{x.nm=(ps&&ps[x.by]&&ps[x.by].name)||''})}catch(e){}
  FB.inbox=L;FB.err=''}catch(e){FB.err=FBL('Non riesco a leggere i feedback: ','Cannot read feedback: ')+(e&&e.message||e)}
 clearTimeout(to);FB.loading=false;if(ui.screen==='fbin')render()}
