// ---------- Supabase login + offline-first sync ----------
var S,syncing=false,offline=false,confirmOut=false,again=false;
const CFG=window.SM_CONFIG,KEY='sm_state';
const blank=()=>({token:null,refresh:null,uid:null,email:'',role:null,extra:[],outbox:{},rejected:[],data:empty()});
// Login lives only as long as the browser tab/app stays open (sessionStorage), so closing the
// page signs the person out. Farm data and unsent changes stay on the device (localStorage).
// Set sessionOnly:false in config.js to keep people signed in between visits.
const AK='sm_auth',SESSION_ONLY=CFG.sessionOnly!==false;
// Each tab keeps its OWN sign-in (who, role, token); the farm data cache is kept per person, so an admin
// tab and a worker tab in the same browser never mix.
const AS=SESSION_ONLY?sessionStorage:localStorage,CK=u=>KEY+':'+u;
function readCache(uid){if(!uid)return{};try{const c=JSON.parse(localStorage.getItem(CK(uid)));if(c)return c}catch(e){}
 try{const o=JSON.parse(localStorage.getItem(KEY));if(o&&o.uid===uid)return o}catch(e){}return{}}
function load(){let a=null;try{a=JSON.parse(AS.getItem(AK))}catch(e){}
 a=a||{};const c=readCache(a.uid);
 S={...blank(),outbox:c.outbox||{},rejected:c.rejected||[],data:c.data||empty(),pv:c.pv,uid:a.uid||null,email:a.email||'',role:a.role||null,extra:a.extra||[],token:a.token||null,refresh:a.refresh||null};
 data={...empty(),...S.data};S.data=data}
function persist(){S.data=data;
 try{AS.setItem(AK,JSON.stringify({token:S.token,refresh:S.refresh,uid:S.uid,email:S.email,role:S.role,extra:S.extra}))}catch(e){}
 if(S.uid){const{token,refresh,...rest}=S;localStorage.setItem(CK(S.uid),JSON.stringify(rest))}}
function commit(c,id,v,deleted){const k=c+'/'+id,old=data[c][id],prev=S.outbox[k];
 if(deleted)delete data[c][id];else data[c][id]=v;
 S.outbox[k]={collection:c,id,data:v,deleted,n:nid()};
 try{persist()}catch(e){if(old)data[c][id]=old;else delete data[c][id];if(prev)S.outbox[k]=prev;else delete S.outbox[k];throw e}
 setTimeout(sync,0)}
const api=(path,o={})=>fetch(CFG.url+path,{...o,signal:AbortSignal.timeout(20000),headers:{apikey:CFG.key,'Content-Type':'application/json',...(S.token?{Authorization:'Bearer '+S.token}:{}),...o.headers}});
async function authed(path,o){let r=await api(path,o);if(r.status!==401)return r;
 const t=await fetch(CFG.url+'/auth/v1/token?grant_type=refresh_token',{method:'POST',headers:{apikey:CFG.key,'Content-Type':'application/json'},body:JSON.stringify({refresh_token:S.refresh})});
 if(!t.ok){if(t.status===400||t.status===401||t.status===403){S.token=null;persist();msg=L('Fadlan mar kale gal. Xogta aan la dirin way kuu keydsan tahay.','Please sign in again. Unsynced changes are kept.')}throw Error('auth')}
 const j=await t.json();S.token=j.access_token;S.refresh=j.refresh_token;persist();return api(path,o)}
async function sync(){
 if(syncing){again=true;return}
 if(!S.token||!navigator.onLine)return refresh();
 syncing=true;const uid=S.uid;refresh();
 try{
  let r=await authed('/rest/v1/profiles?select=role,extra&user_id=eq.'+encodeURIComponent(uid));if(!r.ok)throw Error(r.status);
  const prof0=(await r.json())[0]||{},role=prof0.role||null;if(S.uid!==uid)return;S.extra=Array.isArray(prof0.extra)?prof0.extra:[];
  if(role&&wantAs){const isA=role==='admin',pick=wantAs;wantAs=null;if(pick==='admin'&&!isA){logout();msg=L('Akoonkan ma aha Admin. Dooro "Shaqaale".','This account is not an Admin. Choose "Worker".');render();return}if(pick==='worker'&&isA){logout();msg=L('Akoonkan waa Admin. Dooro "Admin".','This account is an Admin. Choose "Admin".');render();return}}
  S.role=role;if(!role){data=empty();persist();return}
  for(const[k,op]of Object.entries(S.outbox)){
   r=await authed('/rest/v1/records?on_conflict=collection,id',{method:'POST',headers:{Prefer:'resolution=merge-duplicates,return=minimal'},body:JSON.stringify({collection:op.collection,id:op.id,data:op.data,deleted:op.deleted})});
   if(S.uid!==uid)return;
   if(!r.ok){if(r.status!==400&&r.status!==403)throw Error(r.status);S.rejected.push(op)}
   if(S.outbox[k]?.n===op.n)delete S.outbox[k];persist()}
  const pages=async q=>{const all=[];for(let from=0;;){r=await authed(`/rest/v1/records?${q}&limit=1000&offset=${from}`);if(!r.ok)throw Error(r.status);const rows=await r.json();if(!rows.length)return all;all.push(...rows);from+=rows.length}};
  const fresh=empty();
  for(const x of await pages('select=collection,id,data,deleted&collection=neq.photos&order=collection,id'))if(fresh[x.collection]&&!x.deleted)fresh[x.collection][x.id]=x.data;
  // photos are big, so only download the ones that changed
  const seen={},want=[];
  for(const x of await pages('select=id,updated_at,deleted&collection=eq.photos&order=id')){if(x.deleted)continue;seen[x.id]=x.updated_at;if(S.pv?.[x.id]===x.updated_at&&data.photos[x.id])fresh.photos[x.id]=data.photos[x.id];else want.push(x.id)}
  for(let i=0;i<want.length;i+=50)for(const x of await pages(`select=id,data&collection=eq.photos&id=in.(${want.slice(i,i+50).map(encodeURIComponent).join(',')})&order=id`))fresh.photos[x.id]=x.data;
  if(S.uid!==uid)return;S.pv=seen;
  for(const op of Object.values(S.outbox)){if(op.deleted)delete fresh[op.collection][op.id];else fresh[op.collection][op.id]=op.data}
  data=fresh;offline=false;persist();if(S.role==='admin'){loadReq();loadUsers();loadGone();loadResets()}loadTasks();touchSeen();
 }catch(e){offline=true}
 finally{syncing=false;refresh();if(again){again=false;sync()}}}
function solo(html){app.className='solo';tabs.hidden=true;side.hidden=true;main.innerHTML=`<div class="login"><img src="${LOGO}" alt="Warsame-Farm">${html}</div>`;decorate(true)}
// every tab has its own field names, so the browser keeps the saved logins of Admin, Worker and New apart
const fv=f=>{const o=Object.fromEntries(new FormData(f)),r={};for(const[k,x]of Object.entries(o)){if(k.startsWith('u_'))r.email=x;else if(k.startsWith('p_')&&k.endsWith('2'))r.password2=x;else if(k.startsWith('p_'))r.password=x;else r[k]=x}return r};
var newAcct=false,okText='',mode='worker',wantAs=null;
function loginView(){const tg=`<div class="seg three" role="tablist"><button type="button" role="tab" aria-selected="${mode==='admin'}" data-acct="admin">Admin</button><button type="button" role="tab" aria-selected="${mode==='worker'}" data-acct="worker">${L('Shaqaale','Worker')}</button><button type="button" role="tab" aria-selected="${mode==='new'}" data-acct="new">${L('Cusub','New')}</button></div>`;
 const note=msg?`<div class="note${msg===okText?' ok':''}" role="alert">${esc(msg)}</div>`:'';
 solo(`<h1>SheepMaster Pro</h1><p class="sub">Warsame-Farm · ${newAcct?L('Codso gelitaan','Request access'):mode==='admin'?L('Gelitaanka maamulaha (Admin)','Admin sign-in'):L('Gelitaanka shaqaalaha','Staff sign-in')}</p>${tg}${note}`+(newAcct?
 `<form id="signup"><p class="mut">${L('Geli lambarkaaga ama Gmail-kaaga iyo fure cusub. Maamuluhu wuu helayaa codsigaaga, markuu oggolaadona waad geli kartaa.','Enter your number or Gmail and choose a password. The admin receives your request, and you can sign in once it is approved.')}</p><label>${L('Email ama lambarka telefoonka','Email or phone number')}<input id="email" name="u_new" type="text" required autocomplete="off" autocapitalize="none" spellcheck="false" placeholder="0617537152"></label><label>${L('Furaha sirta (ugu yaraan 8 xaraf)','Password (at least 8 characters)')}<input id="password" name="p_new" type="password" minlength="8" required autocomplete="new-password"></label><label>${L('Ku celi furaha sirta','Repeat password')}<input id="password2" name="p_new2" type="password" minlength="8" required autocomplete="new-password"></label><button class="pri">${L('Dir codsiga','Send request')}</button></form>`:
 `<form id="login"><label>${L('Email ama lambarka telefoonka','Email or phone number')}<input id="email" name="u_${mode}" type="text" required autocomplete="username" autocapitalize="none" spellcheck="false" placeholder="${mode==='admin'?'name@gmail.com':'0617537152 / name@gmail.com'}"></label><label>${L('Furaha sirta','Password')}<input id="password" name="p_${mode}" type="password" required autocomplete="current-password"></label><button class="pri">${L('Gal','Sign in')}</button></form><p class="mut hint">${L('Haddii aad cusub tahay, dooro "Cusub".','New here? Choose "New".')}</p>`)+`<button data-lang class="lg">${lang==='so'?'English':'Soomaali'}</button>`)}
async function signUp(form){const v=fv(form),b=form.querySelector('button'),who=loginName(v.email);
 if(!who){msg=badNum();return render()}
 if(String(v.password).length<8){msg=L('Furuhu waa inuu ahaadaa ugu yaraan 8 xaraf.','Password must be at least 8 characters.');return render()}
 if(v.password!==v.password2){msg=L('Labada fure isku mid ma aha.','The two passwords do not match.');return render()}
 b.disabled=true;
 try{const r=await fetch(CFG.url+'/auth/v1/signup',{method:'POST',headers:{apikey:CFG.key,'Content-Type':'application/json'},body:JSON.stringify({email:who,password:v.password})});
  if(!r.ok){const j=await r.json().catch(()=>({}));msg=/registered|exists/i.test(j.msg||j.message||'')?L('Akoonkan hore ayuu u jiray. Dooro "Admin" ama "Shaqaale" oo gal.','This account already exists. Choose "Admin" or "Worker" and sign in.'):L('Codsiga lama gudbin. Hubi lambarka iyo furaha, ama maamuluhu wuu xiray diiwaangelinta.','Request not sent. Check the number and password, or the admin has closed sign-ups.');return render()}
  newAcct=false;msg=okText=L('Codsigaaga waa la diray. Marka maamuluhu oggolaado, halkan ka gal.','Request sent. Once the admin approves it, sign in here.');render()}
 catch(e){msg=L('Server-ka lama gaari karo. Hubi internetka.','Cannot reach the server. Check your internet.');render()}}
document.addEventListener('click',e=>{const b=e.target.closest('[data-acct]');if(!b||S.token)return;mode=b.dataset.acct;newAcct=mode==='new';if(msg!==okText)msg='';render()});
var reqState=null,waitTimer=null;
function checkWait(){if(!S.token||S.role||!navigator.onLine)return;authed('/rest/v1/rpc/my_request_status',{method:'POST',body:'{}'}).then(r=>r.ok?r.json():null).then(v=>{const ch=v&&v!==reqState;if(v)reqState=v;if(S.token&&!S.role){if(v==='approved')sync();else if(ch)render()}}).catch(()=>{})}
function noAccess(){
 if(!waitTimer)waitTimer=setInterval(()=>{if(S.token&&!S.role&&!syncing)checkWait()},8000);
 if(reqState===null&&!syncing)checkWait();
 const denied=reqState==='denied';
 solo(`<div class="wait">${denied?'<div class="big">✕</div>':'<div class="spin" aria-hidden="true"></div>'}<h1>${denied?L('Codsigaaga waa la diiday','Your request was declined'):L('Sug oggolaanshaha','Waiting for approval')}</h1><p>${denied?L('Mahadsanid, laakiin maamuluhu ma oggolaan gelitaankan. Haddii ay cilad jirto, la xiriir qaybta farsamada.','Thank you, but the admin did not approve this access. If there is a problem, contact the technical department.'):L('Codsigaaga waa la helay. Sug inta maamuluhu ka oggolaanayo. Bogga isla markiiba wuu furmayaa marka la oggolaado.','Your request was received. Please wait while the admin approves it. This page opens by itself once approved.')}</p><p class="mut">${esc(showName(S.email||''))}</p>${denied?'':`<p><b>${L('Mahadsanid.','Thank you.')}</b></p>`}${offline||!navigator.onLine?`<div class="note">${L('Internet ayaa loo baahan yahay.','Internet is needed.')}</div>`:''}${denied?`<button class="pri" data-again>${L('Codso mar kale','Request again')}</button>`:''}<button data-sync>${L('Hubi hadda','Check now')}</button><button class="del" data-logout>${L('Ka bax','Sign out')}</button></div>`)}
// people without email sign in with a phone number (with country code).
// It is stored as <number>@phone.example.com, a reserved domain that receives no mail.
const PHONE='@phone.example.com';
function loginName(t){t=String(t).trim();if(t.includes('@'))return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(t)?t:null;
 const raw=t.replace(/[\s().-]/g,'');if(!/^\+?\d+$/.test(raw))return null;
 let n;if(raw.startsWith('+'))n=raw.slice(1);else if(raw.startsWith('00'))n=raw.slice(2);else if(raw.startsWith('0'))n='252'+raw.slice(1);else if(raw.startsWith('252'))n=raw;else return null;
 if(n.startsWith('252')?!/^252\d{8,9}$/.test(n):!/^[1-9]\d{7,14}$/.test(n))return null;return n+PHONE}
const badNum=()=>L('Lambarka ama email-ku waa khalad. Lambarka ku bilow 0 (tusaale 0617537152) ama koodhka dalka (tusaale +252617537152).','Invalid number or email. Start the number with 0 (e.g. 0617537152) or the country code (e.g. +252617537152).');
const showName=e=>e.endsWith(PHONE)?'+'+e.slice(0,-PHONE.length):e;
const LK='sm_lock';
function lockGet(){try{return JSON.parse(localStorage.getItem(LK))||{}}catch(e){return{}}}
function lockSet(o){try{localStorage.setItem(LK,JSON.stringify(o))}catch(e){}}
const lockMsg=u=>L(`Waxaad ku cilcilay user ama furaha qaldan. Fadlan ku soo noqo ${Math.max(1,Math.ceil((u-Date.now())/60000))} daqiiqo kadib.`,`Too many wrong attempts. Please come back in ${Math.max(1,Math.ceil((u-Date.now())/60000))} minutes.`);
async function signIn(form){const v=fv(form),b=form.querySelector('button'),who=loginName(v.email);
 {const lk=lockGet()[String(who||v.email).toLowerCase()];if(lk&&lk.until>Date.now()){msg=lockMsg(lk.until);return render()}}
 if(!who){msg=badNum();return render()}
 b.disabled=true;
 try{const r=await fetch(CFG.url+'/auth/v1/token?grant_type=password',{method:'POST',headers:{apikey:CFG.key,'Content-Type':'application/json'},body:JSON.stringify({email:who,password:v.password})});
  if(!r.ok){if(r.status===429){msg=L('Isku day badan. Wax yar sug oo isku day mar kale.','Too many tries. Wait a little and try again.');return render()}
   const all=lockGet(),k=String(who).toLowerCase(),e=all[k]&&!(all[k].until&&all[k].until<=Date.now())?all[k]:{n:0};e.n=(e.n||0)+1;
   if(e.n>=3){e.until=Date.now()+15*60000;e.n=0;all[k]=e;lockSet(all);msg=lockMsg(e.until)}else{all[k]=e;lockSet(all);msg=L(`Email/lambar ama furaha sirta waa khalad. (${e.n}/3)`,`Wrong email, number or password. (${e.n}/3)`)}
   return render()}
  {const all=lockGet();delete all[String(who).toLowerCase()];lockSet(all)}
  const j=await r.json();
  {const c=readCache(j.user.id);S=blank();S.outbox=c.outbox||{};S.rejected=c.rejected||[];S.pv=c.pv;data={...empty(),...(c.data||{})};S.data=data;S.role=c.role||null;S.extra=c.extra||[]}
  wantAs=mode;Object.assign(S,{token:j.access_token,refresh:j.refresh_token,uid:j.user.id,email:j.user.email});msg='';persist();render();sync()}
 catch(e){msg=L('Server-ka lama gaari karo. Hubi internetka iyo config.js.','Cannot reach the server. Check your internet and config.js.');render()}}
function logout(){const lastUid=S&&S.uid;reqState=null;S=blank();data=empty();demo=null;edit=null;qr=null;prof=null;form2=null;pending=null;msg='';confirmOut=false;try{if(lastUid)localStorage.removeItem(CK(lastUid));localStorage.removeItem(KEY)}catch(e){}try{AS.removeItem(AK)}catch(e){}render()}
// change history, written by the database itself; only admins can read it
var history_=null;
const baseSettings=settings;
settings=function(){const names={add:L('Ku daray','Added'),edit:L('Beddelay','Changed'),delete:L('Tiray','Deleted')};
 return baseSettings()+(S.role!=='admin'?'':`<div class="card"><h2>${L('Taariikhda isbeddelka','Change history')}</h2><button data-history>${L('Soo qaad 100-kii ugu dambeeyey','Load the last 100')}</button>${history_?`<div class="scroll"><table><tr><th>${L('Goorma','When')}</th><th>${L('Yaa','Who')}</th><th>${L('Ficil','Action')}</th><th>${L('Qayb','Section')}</th><th>${L('Kahor','Before')}</th><th>${L('Kadib','After')}</th></tr>${history_.map(h=>{const t=d=>d?esc(Object.entries(d).filter(([k])=>k!=='at').map(([k,v])=>k+': '+v).join(', ')):'';return `<tr><td>${esc(new Date(h.at).toLocaleString('en-GB'))}</td><td>${esc(h.who||'?')}</td><td>${esc(names[h.action]||h.action)}</td><td>${esc(h.collection)}</td><td>${t(h.old)}</td><td>${t(h.new)}</td></tr>`}).join('')}</table></div>`:''}</div>`)};
document.addEventListener('click',async e=>{if(!e.target.closest('[data-history]'))return;try{const r=await authed('/rest/v1/audit?select=at,who,action,collection,old,new&order=id.desc&limit=100');if(!r.ok)throw 0;history_=await r.json();msg=''}catch(x){msg=L('Internet ayaa loo baahan yahay.','Internet is needed for the history.')}render()});
// ---------- admin: approve or deny new accounts ----------
var reqs=null;
function loadReq(){authed('/rest/v1/access_requests?select=user_id,email,created_at,status&order=created_at.desc').then(r=>r.ok?r.json():null).then(j=>{if(j){reqs=j.sort((a,b)=>(a.status==='pending'?0:1)-(b.status==='pending'?0:1)||String(b.created_at).localeCompare(String(a.created_at)));refresh()}}).catch(()=>{})}
const REQ_ROLES=['worker','vet','finance','backup','admin'];
const roleName=r=>({worker:L('Shaqaale (worker)','Worker'),vet:L('Dhakhtar xoolaad (vet)','Vet'),finance:L('Maaliyad (finance)','Finance'),backup:L('Kaydin (backup)','Backup'),admin:'Admin'}[r]);
const reqStatus=s=>({pending:L('Wuu sugayaa','Waiting'),approved:L('La oggolaaday','Approved'),denied:L('La diiday','Denied')}[s]||s);
var delAsk=null;
const delBtn=u=>`<button class="del" data-deluser="${esc(u)}">${delAsk===u?L('Hubi: tirtir? Riix mar kale','Sure? Tap again'):L('Tirtir akoonka','Delete account')}</button>`;
const reqSettings=settings;
settings=function(){
 if(S.role!=='admin')return reqSettings();
 const rows=(reqs||[]).map(x=>`<tr><td>${esc(x.email)}</td><td>${esc((x.created_at||'').slice(0,10))}</td><td>${reqStatus(x.status)}</td><td>${x.user_id===S.uid?'':`<select id="rl_${esc(x.user_id)}">${REQ_ROLES.map(r=>`<option value="${r}">${roleName(r)}</option>`).join('')}</select> <button class="pri" data-approve="${esc(x.user_id)}">${L('Oggolow','Approve')}</button> <button class="del" data-deny="${esc(x.user_id)}">${L('Diid','Deny')}</button> ${delBtn(x.user_id)}`}</td></tr>`).join('');
 return reqSettings()+`<div class="card"><h2>${L('Codsiyada gelitaanka','Access requests')}</h2><p class="mut">${L('Akoon cusub ma arki karo xog ilaa aad door siiso. Dooro door, kadibna riix Oggolow, ama Diid.','A new account sees no data until you give it a role. Choose a role, then Approve, or Deny.')}</p>${reqs===null?`<p class="mut">${L('Waa la soo rarayaa…','Loading…')}</p>`:reqs.length?`<div class="scroll"><table><tr><th>Email / ${L('Lambar','Phone')}</th><th>${L('Taariikh','Date')}</th><th>${L('Xaalad','Status')}</th><th></th></tr>${rows}</table></div>`:`<p class="mut">${L('Codsi ma jiro.','No requests.')}</p>`}</div>`};
const reqDash=dash;
dash=function(){const pend=(reqs||[]).filter(x=>x.status==='pending'),n=pend.length,names=pend.slice(0,3).map(x=>esc(showName(x.email||''))).join(', ')+(n>3?' +'+(n-3):'');
 return (S.role==='admin'&&n?`<div class="note"><a href="#settings" style="color:inherit">${L(`Akoon cusub ayaa codsaday: ${names}. Riix halkan si aad u oggolaato ama u diido.`,`New account requested: ${names}. Tap here to approve or deny.`)}</a></div>`:'')+reqDash()};
document.addEventListener('click',async e=>{const b=e.target.closest('[data-approve],[data-deny]');if(!b||S.role!=='admin')return;
 const uid=b.dataset.approve||b.dataset.deny,role=b.dataset.approve?document.getElementById('rl_'+uid).value:null;b.disabled=true;
 try{const r=await authed('/rest/v1/rpc/review_request',{method:'POST',body:JSON.stringify({uid,new_role:role})});if(!r.ok)throw 0;msg=role?L('Waa la oggolaaday.','Approved.'):L('Waa la diiday.','Denied.');loadReq();render()}
 catch(x){msg=L('Lama dhammaystirin. Hubi internetka.','Could not finish. Check your internet.');render()}});
// ---------- people list, per-person extra sections, last seen ----------
var users=null,lastTouch=0;
function touchSeen(){if(Date.now()-lastTouch<120000||!S.token||!S.role)return;lastTouch=Date.now();authed('/rest/v1/rpc/touch_seen',{method:'POST',body:'{}'}).catch(()=>{})}
function loadUsers(){authed('/rest/v1/rpc/admin_users',{method:'POST',body:'{}'}).then(r=>r.ok?r.json():null).then(j=>{if(j){users=j;refresh()}}).catch(()=>{})}
const SECTIONS=()=>[['finance',L('Lacagta','Finance')],['debts',L('Deymaha','Debts')],['animals',L('Xoolaha','Animals')],['breeding',L('Taranka','Breeding')],['health',L('Caafimaadka','Health')],['feeding',L('Quudinta','Feeding')],['inventory',L('Bakhaarka','Inventory')],['weights',L('Miisaanka','Weights')]];
const ago=t=>{if(!t)return L('weli ma gelin','never signed in');const m=Math.round((Date.now()-new Date(t))/60000);if(m<3)return L('● hadda online','● online now');if(m<60)return L(`${m} daqiiqo kahor`,`${m} min ago`);if(m<1440)return L(`${Math.round(m/60)} saac kahor`,`${Math.round(m/60)} h ago`);return new Date(t).toLocaleDateString()+' '+new Date(t).toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'})};
const seenOf=u=>{const a=u.last_seen&&new Date(u.last_seen),b=u.last_sign_in_at&&new Date(u.last_sign_in_at);return a&&b?(a>b?u.last_seen:u.last_sign_in_at):(u.last_seen||u.last_sign_in_at)};
const who=u=>esc(showName(u.email||''));
const statusOf=u=>!u.role?(u.status==='denied'?L('La diiday','Declined'):L('Sugaya oggolaansho','Waiting approval')):ago(seenOf(u));
const usersDash=dash;
dash=function(){const list=(users||[]).filter(u=>u.user_id!==S.uid).slice(0,8);
 const card=S.role==='admin'&&users?`<div class="card"><h2>${L('Dadka iyo xaaladdooda','People and their status')}</h2>${list.length?`<div class="scroll"><table><tr><th>${L('Qofka','Person')}</th><th>${L('Door','Role')}</th><th>${L('Xaalad / markii ugu dambeysay','Status / last seen')}</th></tr>${list.map(u=>`<tr><td>${who(u)}</td><td>${u.role?roleName(u.role):'—'}</td><td>${statusOf(u)}</td></tr>`).join('')}</table></div>`:`<p class="mut">${L('Qof kale weli ma jiro.','No other people yet.')}</p>`}</div>`:'';
 return usersDash()+card};
const usersSettings=settings;
settings=function(){const base=usersSettings();if(S.role!=='admin'||!users)return base;
 const rows=users.filter(u=>u.role&&u.user_id!==S.uid).map(u=>u.is_owner?`<tr><td>${who(u)}<br><span class="mut">${statusOf(u)}</span></td><td>🔒 ${L('Mulkiilaha (la ilaaliyey)','Owner (protected)')}</td><td></td></tr>`:`<tr><td>${who(u)}<br><span class="mut">${statusOf(u)}</span></td><td><select id="ur_${esc(u.user_id)}">${REQ_ROLES.map(r=>`<option value="${r}"${r===u.role?' selected':''}>${roleName(r)}</option>`).join('')}</select><details><summary>${L('Qaybo dheeraad ah','Extra sections')}${(u.extra||[]).length?` (${u.extra.length})`:''}</summary>${SECTIONS().map(([k,n])=>`<label class="chk"><input type="checkbox" id="ux_${esc(u.user_id)}_${k}"${(u.extra||[]).includes(k)?' checked':''}> ${n}</label>`).join('')}</details></td><td><button class="pri" data-saveuser="${esc(u.user_id)}">${L('Keydi','Save')}</button> ${delBtn(u.user_id)}</td></tr>`).join('');
 return base+`<div class="card"><h2>${L('Maamulka dadka','Manage people')}</h2><p class="mut">${L('Beddel doorka qof, ama u fur qayb xasaas ah (tusaale lacagta) qof gaar ah oo keliya. Dadka kale ma arkaan.','Change a person\'s role, or open a sensitive section (e.g. finance) for one person only. Others will not see it.')}</p>${rows?`<div class="scroll"><table><tr><th>${L('Qofka','Person')}</th><th>${L('Door iyo qaybo','Role and sections')}</th><th></th></tr>${rows}</table></div>`:`<p class="mut">${L('Qof kale weli ma jiro.','No other people yet.')}</p>`}</div>`};
document.addEventListener('click',async e=>{const b=e.target.closest('[data-saveuser]');if(!b||S.role!=='admin')return;
 const uid=b.dataset.saveuser,role=document.getElementById('ur_'+uid).value,extra=SECTIONS().map(x=>x[0]).filter(k=>document.getElementById('ux_'+uid+'_'+k)?.checked);b.disabled=true;
 try{const r=await authed('/rest/v1/rpc/set_user_access',{method:'POST',body:JSON.stringify({uid,new_role:role,new_extra:extra})});if(!r.ok)throw 0;msg=L('Waa la keydiyey.','Saved.');await new Promise(res=>{loadUsers();setTimeout(res,300)});render()}
 catch(x){msg=L('Lama keydin. Hubi internetka.','Could not save. Check your internet.');render()}});
document.addEventListener('click',async e=>{const b=e.target.closest('[data-deluser]');if(!b||S.role!=='admin')return;const uid=b.dataset.deluser;
 if(delAsk!==uid){delAsk=uid;render();return}
 b.disabled=true;delAsk=null;
 try{const r=await authed('/rest/v1/rpc/delete_user',{method:'POST',body:JSON.stringify({uid})});if(!r.ok)throw 0;msg=L('Akoonka waa la tirtiray.','Account deleted.');loadUsers();loadReq();render()}
 catch(x){msg=L('Lama tirtiri karo (mulkiilaha iyo adiga laftaada looma ogola), ama hubi internetka.','Could not delete (the owner and yourself cannot be deleted), or check your internet.');render()}});
setInterval(()=>{if(S.role==='admin'&&S.token&&!document.hidden){loadUsers();loadReq();loadResets()}},60000);
// ---------- tasks the admin gives to people, and deleted records the admin can restore ----------
document.addEventListener('click',async e=>{const b=e.target.closest('[data-again]');if(!b)return;b.disabled=true;try{await authed('/rest/v1/rpc/request_again',{method:'POST',body:'{}'});reqState='pending';render()}catch(x){b.disabled=false}});
var tasks=null,gone=null,taskMsg='';
function loadTasks(){if(!S.token||!S.role)return;authed('/rest/v1/tasks?select=id,title,notes,due,assigned_to,status,done_at,created_at&order=status.desc,created_at.desc&limit=100').then(r=>r.ok?r.json():null).then(j=>{if(j){tasks=j;refresh()}}).catch(()=>{})}
function loadGone(){if(S.role!=='admin')return;Promise.all([authed('/rest/v1/records?select=collection,id,data,updated_at&deleted=eq.true&order=updated_at.desc&limit=30').then(r=>r.ok?r.json():null),authed('/rest/v1/audit?select=at,who,collection,record_id,old&action=eq.delete&order=id.desc&limit=150').then(r=>r.ok?r.json():[])]).then(([recs,aud])=>{if(!recs)return;gone=recs.map(x=>{const a=(aud||[]).find(y=>y.collection===x.collection&&y.record_id===x.id);const d=x.data&&Object.keys(x.data).length?x.data:(a&&a.old)||{};return{collection:x.collection,id:x.id,data:d,at:a?a.at:x.updated_at,who:a?a.who:null}});refresh()}).catch(()=>{})}
const brief=d=>Object.entries(d||{}).filter(([k,v])=>(typeof v==='string'||typeof v==='number')&&v!==''&&!/^(at|photo|id)$/.test(k)).slice(0,4).map(([k,v])=>esc(String(v).slice(0,40))).join(' · ')||'—';
const fmtDT=t=>t?new Date(t).toLocaleDateString()+' '+new Date(t).toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'}):'';
const nameOfUid=id=>{const u=(users||[]).find(x=>x.user_id===id);return u?who(u):L('qof','person')};
const tasksDash=dash;
dash=function(){let out=tasksDash();if(!S.role)return out;const isA=S.role==='admin',all=tasks||[],open=all.filter(t=>t.status==='open'),today=new Date().toISOString().slice(0,10);
 const row=t=>`<tr><td><b>${esc(t.title)}</b>${t.notes?`<br><span class="mut">${esc(t.notes)}</span>`:''}</td>${isA?`<td>${nameOfUid(t.assigned_to)}</td>`:''}<td>${t.due?esc(t.due):'—'}${t.status==='open'&&t.due&&t.due<today?` <b style="color:var(--bad)">${L('dib u dhacay','overdue')}</b>`:''}</td><td>${t.status==='done'?`✔ ${L('La dhammeeyey','Done')}<br><span class="mut">${fmtDT(t.done_at)}</span>`:L('Furan','Open')}</td><td>${t.status==='open'?`<button class="pri" data-taskdone="${esc(t.id)}">${L('Waan dhammeeyay','Mark done')}</button>`:isA?`<button data-taskopen="${esc(t.id)}">${L('Dib u fur','Reopen')}</button>`:''}${isA?` <button class="del" data-taskdel="${esc(t.id)}">${L('Tirtir','Delete')}</button>`:''}</td></tr>`;
 const people=(users||[]).filter(u=>u.role),form=isA?`<form id="taskform" class="row" style="align-items:flex-end"><label>${L('Shaqada','Task')}<input name="title" required maxlength="200"></label><label>${L('Qofka','Person')}<select name="who" required>${people.map(u=>`<option value="${esc(u.user_id)}">${who(u)} (${roleName(u.role)})</option>`).join('')}</select></label><label>${L('Taariikhda dhamaadka','Due date')}<input name="due" type="date"></label><label style="flex:1 1 220px">${L('Faahfaahin (ikhtiyaar)','Details (optional)')}<input name="notes" maxlength="1000"></label><button class="pri">${L('+ U dir shaqo','+ Assign task')}</button></form>${people.length?'':`<p class="mut">${L('Weli qof door leh ma jiro.','No person with a role yet.')}</p>`}`:'';
 out+=`<div class="card"><h2>${isA?L('Shaqooyinka dadka','Tasks for people'):L('Shaqooyinkayga','My tasks')}${open.length?` <span class="mut">(${open.length} ${L('furan','open')})</span>`:''}</h2>${taskMsg?`<div class="note">${esc(taskMsg)}</div>`:''}${form}${tasks===null?`<p class="mut">${L('Waa la soo rarayaa…','Loading…')}</p>`:all.length?`<div class="scroll"><table><tr><th>${L('Shaqo','Task')}</th>${isA?`<th>${L('Qofka','Person')}</th>`:''}<th>${L('Dhamaad','Due')}</th><th>${L('Xaalad','Status')}</th><th></th></tr>${all.map(row).join('')}</table></div>`:`<p class="mut">${L('Shaqo ma jirto.','No tasks.')}</p>`}</div>`;
 if(isA&&gone&&gone.length)out+=`<div class="card"><h2>${L('Wixii la tirtiray (la soo celin karo)','Deleted items (can be restored)')}</h2><p class="mut">${L('Kaliya adiga ayaa arki kara. Hubi haddii ay muhiim yihiin, kadibna soo celi.','Only you can see this. Check if they matter, then restore.')}</p><div class="scroll"><table><tr><th>${L('Waxa','Item')}</th><th>${L('Qaybta','Section')}</th><th>${L('Yaa tirtiray','Deleted by')}</th><th>${L('Goorma','When')}</th><th></th></tr>${gone.map((g,i)=>`<tr><td>${brief(g.data)}</td><td>${esc(g.collection)}</td><td>${esc(g.who||'?')}</td><td>${fmtDT(g.at)}</td><td><button class="pri" data-restore="${i}">${L('Soo celi','Restore')}</button></td></tr>`).join('')}</table></div></div>`;
 return out};
document.addEventListener('submit',async e=>{const f=e.target;if(f.id!=='taskform')return;e.preventDefault();e.stopImmediatePropagation();
 const v=Object.fromEntries(new FormData(f)),btn=e.submitter;btn&&(btn.disabled=true);
 try{const r=await authed('/rest/v1/rpc/create_task',{method:'POST',body:JSON.stringify({p_title:v.title,p_notes:v.notes||null,p_due:v.due||null,p_assignee:v.who})});if(!r.ok)throw 0;taskMsg=L('Shaqada waa la diray.','Task assigned.');f.reset();loadTasks();render()}
 catch(x){taskMsg=L('Lama diri karin. Hubi internetka.','Could not assign. Check your internet.');render()}},true);
document.addEventListener('click',async e=>{const b=e.target.closest('[data-taskdone],[data-taskopen],[data-taskdel],[data-restore]');if(!b)return;const d=b.dataset;b.disabled=true;
 try{
  if(d.taskdone||d.taskopen){const r=await authed('/rest/v1/rpc/set_task_done',{method:'POST',body:JSON.stringify({tid:d.taskdone||d.taskopen,is_done:!!d.taskdone})});if(!r.ok)throw 0;taskMsg=d.taskdone?L('Mahadsanid, waa la dhammeeyey.','Thank you, marked done.'):'';loadTasks()}
  else if(d.taskdel){const r=await authed('/rest/v1/rpc/delete_task',{method:'POST',body:JSON.stringify({tid:d.taskdel})});if(!r.ok)throw 0;taskMsg='';loadTasks()}
  else if(d.restore!==undefined&&S.role==='admin'){const g=gone[+d.restore];const r=await authed('/rest/v1/records?on_conflict=collection,id',{method:'POST',headers:{Prefer:'resolution=merge-duplicates,return=minimal'},body:JSON.stringify({collection:g.collection,id:g.id,data:g.data,deleted:false})});if(!r.ok)throw 0;taskMsg=L('Waa la soo celiyey.','Restored.');gone=gone.filter((_,i)=>i!==+d.restore);sync()}
  render()}catch(x){taskMsg=L('Lama dhammaystirin. Hubi internetka.','Could not finish. Check your internet.');render()}});
setInterval(()=>{if(S.token&&S.role&&!document.hidden){loadTasks();if(S.role==='admin')loadGone()}},60000);
// ---------- day/night + language switch, and contact footer ----------
try{const t=localStorage.getItem('sm_theme');if(t==='dark'||t==='light')document.documentElement.dataset.theme=t}catch(e){}
const isDark=()=>(document.documentElement.dataset.theme||(matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'))==='dark';
const ICON={moon:'<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>',sun:'<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>',pin:'<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21s7-6.2 7-11a7 7 0 1 0-14 0c0 4.8 7 11 7 11z"/><circle cx="12" cy="10" r="2.5"/></svg>',phone:'<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8.1 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z"/></svg>',chat:'<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a8 8 0 0 1-11.5 7.2L3 21l1.8-6.1A8 8 0 1 1 21 12z"/></svg>'};
const toolsHTML=()=>`<div class="tools"><button type="button" class="ib" data-daynight aria-label="${L('Habeen / Maalin','Night / Day')}">${isDark()?ICON.sun:ICON.moon}</button><div class="seg2" role="group" aria-label="Language"><button type="button" data-setlang="so" aria-pressed="${lang==='so'}">SO</button><button type="button" data-setlang="en" aria-pressed="${lang!=='so'}">EN</button></div></div>`;
const footHTML=()=>`<footer class="contact"><div class="crow"><span>${ICON.pin} Mogadishu</span><a href="tel:+252613777988">${ICON.phone} +252 61 3777988</a></div><a href="https://wa.me/252613777988" target="_blank" rel="noopener">${ICON.chat} ${L('Walaal, maxaan ku caawiyaa?','Brother, how can I help?')}</a></footer>`;
function decorate(solo){try{const host=solo?main.querySelector('.login'):main;if(!host)return;
  if(solo){host.insertAdjacentHTML('afterbegin',toolsHTML());host.insertAdjacentHTML('beforeend',footHTML())}
  else{const row=main.querySelector('header .row');if(row)row.insertAdjacentHTML('afterbegin',toolsHTML());main.insertAdjacentHTML('beforeend',footHTML())}}catch(e){}}
document.addEventListener('click',e=>{const t=e.target.closest('[data-daynight],[data-setlang]');if(!t)return;
 if(t.dataset.daynight!==undefined){const n=isDark()?'light':'dark';document.documentElement.dataset.theme=n;try{localStorage.setItem('sm_theme',n)}catch(x){}render();return}
 if(t.dataset.setlang&&t.dataset.setlang!==lang){lang=t.dataset.setlang;try{localStorage.setItem('sm_lang',lang)}catch(x){}render()}});
// ---------- forgot password without email: write the new password, the admin confirms ----------
const reqLogin=loginView;
loginView=function(){
 if(!resetWho||recovery)return reqLogin();
 solo(`<h1>${L('Furaha cusub','New password')}</h1><p class="mut">${L('Qor lambarkaaga iyo furaha cusub ee aad rabto. Waxaa loo diraa maamulaha; markuu xaqiijiyo, ku gal furahan cusub.','Enter your number and the new password you want. It goes to the admin; once confirmed, sign in with this new password.')}</p>${msg?`<div class="note" role="alert">${esc(msg)}</div>`:''}<form id="pwreq"><label>${L('Lambarkaaga ama email-kaaga','Your number or email')}<input id="rq_login" name="login" type="text" required value="${esc(resetWho)}" autocomplete="off" autocapitalize="none" spellcheck="false"></label><label>${L('Furaha cusub ee aad rabto (ugu yaraan 8)','New password you want (at least 8)')}<input id="rq_pw1" name="pw1" type="password" minlength="8" required autocomplete="new-password"></label><label>${L('Ku celi furaha cusub','Repeat new password')}<input id="rq_pw2" name="pw2" type="password" minlength="8" required autocomplete="new-password"></label><button class="pri">${L('U dir maamulaha','Send to admin')}</button></form><button data-cancelrq>${L('Ka noqo','Cancel')}</button>`)};
document.addEventListener('click',e=>{if(e.target.closest('[data-cancelrq]')){resetWho=null;msg='';render()}});
document.addEventListener('submit',async e=>{const f=e.target;if(f.id!=='pwreq')return;e.preventDefault();e.stopImmediatePropagation();
 const v=Object.fromEntries(new FormData(f)),btn=e.submitter,stop=t=>{btn&&(btn.disabled=false);warnBox(f,t)},who=loginName(v.login);
 if(!who)return stop(badNum());
 if(v.pw1.length<8)return stop(L('Furuhu waa inuu ahaadaa ugu yaraan 8 xaraf.','The password must be at least 8 characters.'));
 if(v.pw1!==v.pw2)return stop(L('Labada furaha cusub isma laha.','The two new passwords do not match.'));
 btn&&(btn.disabled=true);
 try{const r=await fetch(CFG.url+'/rest/v1/rpc/request_password_reset',{method:'POST',signal:AbortSignal.timeout(20000),headers:{apikey:CFG.key,'Content-Type':'application/json'},body:JSON.stringify({p_login:who,p_new:v.pw1})});
  if(!r.ok)return stop(L('Lama diri karin. Isku day mar kale.','Could not send. Try again.'));
  resetWho=null;mode='worker';newAcct=false;msg=okText=L('Codsigaaga waa la diray. Maamuluhu wuu xaqiijin doonaa, kadibna ku gal furahaaga cusub. Haddii ay cilad jirto, la xiriir qaybta farsamada.','Your request was sent. The admin will confirm it, then sign in with your new password. If there is a problem, contact the technical department.');render()}
 catch(x){stop(L('Internet ayaa loo baahan yahay.','Internet is needed.'))}},true);
// admin: see and approve these requests
var resets=null;
function loadResets(){authed('/rest/v1/rpc/admin_reset_requests',{method:'POST',body:'{}'}).then(r=>r.ok?r.json():null).then(j=>{if(j){resets=j;refresh()}}).catch(()=>{})}
const rsSettings=settings;
settings=function(){const base=rsSettings();if(S.role!=='admin'||!resets||!resets.length)return base;
 const rows=resets.map(x=>`<tr><td>${esc(showName(x.email))}</td><td>${fmtDT(x.created_at)}</td><td>${x.status==='pending'?L('Wuu sugayaa','Waiting'):x.status==='approved'?L('Furaha waa la badalay','Password changed'):L('La diiday','Denied')}</td><td>${x.status==='pending'?`<button class="pri" data-rsok="${esc(x.user_id)}">${L('Oggolow','Approve')}</button> <button class="del" data-rsno="${esc(x.user_id)}">${L('Diid','Deny')}</button>`:''}</td></tr>`).join('');
 return base+`<div class="card"><h2>${L('Codsiyada furaha cusub','New password requests')}</h2><p class="mut">${L('Hubi qofka (wac ama la hadal) ka hor intaadan oggolaan. Furaha cusub adigu ma arkaysid, wuxuu geli doonaa isagoo isticmaalaya furaha uu doortay.','Confirm the person (call them) before approving. You cannot see the new password; they will sign in with the one they chose.')}</p><div class="scroll"><table><tr><th>${L('Qofka','Person')}</th><th>${L('Goorma','When')}</th><th>${L('Xaalad','Status')}</th><th></th></tr>${rows}</table></div></div>`};
const rsDash=dash;
dash=function(){const p=(resets||[]).filter(x=>x.status==='pending');
 return (S.role==='admin'&&p.length?`<div class="note"><a href="#settings" style="color:inherit">${L(`Furo cusub ayaa codsaday: ${esc(p.slice(0,3).map(x=>showName(x.email)).join(', '))}. Riix halkan si aad u xaqiijiso.`,`New password requested: ${esc(p.slice(0,3).map(x=>showName(x.email)).join(', '))}. Tap here to confirm.`)}</a></div>`:'')+rsDash()};
document.addEventListener('click',async e=>{const b=e.target.closest('[data-rsok],[data-rsno]');if(!b||S.role!=='admin')return;b.disabled=true;
 try{const ok=!!b.dataset.rsok,who=showName((resets||[]).find(x=>x.user_id===(b.dataset.rsok||b.dataset.rsno))?.email||''),r=await authed('/rest/v1/rpc/review_reset',{method:'POST',body:JSON.stringify({uid:b.dataset.rsok||b.dataset.rsno,approve:ok})});if(!r.ok)throw 0;msg=ok?L(`Furaha ${who} waa la badalay. Wuu geli karaa isagoon sugin ogolaansho kale.`,`${who}'s password was changed. They can sign in now with no further approval.`):L(`Codsiga ${who} waa la diiday.`,`${who}'s request was denied.`);loadResets();render()}
 catch(x){msg=L('Lama dhammaystirin. Hubi internetka.','Could not finish. Check your internet.');render()}});
// ---------- sign out after 15 minutes without use ----------
const IDLE_MS=(+CFG.idleMinutes||15)*60000;var lastAct=Date.now();
['pointerdown','keydown','scroll','touchstart','mousemove'].forEach(ev=>addEventListener(ev,()=>{lastAct=Date.now()},{passive:true,capture:true}));
function idleCheck(){if(!S.token||Date.now()-lastAct<IDLE_MS)return;
 // lock only: the farm data and any unsent changes stay on this device and sync after the next sign-in
 S.token=null;S.refresh=null;persist();edit=null;qr=null;form2=null;reqState=null;newAcct=false;mode='worker';msg=L('Waa laguu xiray sababtoo ah 15 daqiiqo lama isticmaalin. Mar kale gal.','You were signed out after 15 minutes of no use. Please sign in again.');render()}
setInterval(idleCheck,30000);document.addEventListener('visibilitychange',()=>{if(!document.hidden)idleCheck()});
// ---------- change and recover password ----------
var recovery=null,resetWho=null;
const authCall=(path,body,token,method='POST')=>fetch(CFG.url+'/auth/v1/'+path,{method,signal:AbortSignal.timeout(20000),headers:{apikey:CFG.key,'Content-Type':'application/json',...(token?{Authorization:'Bearer '+token}:{})},body:JSON.stringify(body)});
const pw=(id,so,en,auto)=>`<label>${L(so,en)}<input id="${id}" name="${id}" type="password" ${id==='current'?'':'minlength="8"'} required autocomplete="${auto}"></label>`;
const newPw=()=>pw('pw1','Furaha cusub (ugu yaraan 8)','New password (at least 8)','new-password')+pw('pw2','Ku celi furaha cusub','Repeat new password','new-password');
const passSettings=settings;
settings=function(){return passSettings()+`<div class="card"><h2>${L('Beddel furaha sirta','Change password')}</h2><form id="chpw">${pw('current','Furaha hadda','Current password','current-password')}${newPw()}<button class="pri">${L('Beddel','Change')}</button></form></div>`};
const passLogin=loginView;
loginView=function(){
 if(recovery)return solo(`<h1>${L('Furaha cusub','New password')}</h1>${msg?`<div class="note" role="alert">${esc(msg)}</div>`:''}<form id="resetpw">${newPw()}<button class="pri">${L('Keydi','Save')}</button></form><button data-cancelreset>${L('Ka noqo','Cancel')}</button>`);
 passLogin();if(resetWho)return;main.querySelector('.login').insertAdjacentHTML('beforeend',`<button data-forgot>${L('Ma illowday furaha?','Forgot password?')}</button>`)};
const passRender=render;
render=function(){if(recovery){loginView();return}passRender();if(S.token&&S.role){decorate(false);const lo=`<button class="del" data-logout>${confirmOut?L('Xog lama dirin! Riix mar kale','Unsent data! Tap again'):L('Ka bax','Sign out')}</button>`;
  if(!side.hidden&&!side.querySelector('[data-logout]'))side.insertAdjacentHTML('beforeend',`<div class="sideout">${lo}</div>`);
  const more=main.querySelector('.card .row [data-go]');if(more&&!main.querySelector('.card .row [data-logout]'))more.parentElement.insertAdjacentHTML('beforeend',lo)}};
const say=t=>{msg=t;render();scrollTo(0,0)};
document.addEventListener('click',async e=>{const b=e.target.closest('button');if(!b)return;
 if('cancelreset'in b.dataset){recovery=null;say('')}
 else if('forgot'in b.dataset){const email=document.getElementById('email').value.trim();if(!email)return say(L('Marka hore email-kaaga qor, kadib mar kale riix.','Type your email first, then press again.'));
  const who=loginName(email);if(!who)return say(badNum());if(who.endsWith(PHONE)){resetWho=showName(who);msg='';return render()}
  b.disabled=true;
  try{const r=await authCall('recover?redirect_to='+encodeURIComponent(location.origin+location.pathname),{email});if(r.ok){otpPhone=who;otpKind='email';otpToken=null;msg='';render()}else say(L('Lama diri karin. Wax yar sug oo isku day mar kale.','Could not send. Wait a little and try again.'))}
  catch(x){say(L('Internet ayaa loo baahan yahay.','Internet is needed.'))}}});
document.addEventListener('submit',async e=>{const f=e.target;if(f.id!=='chpw'&&f.id!=='resetpw')return;e.preventDefault();e.stopImmediatePropagation();
 const v=Object.fromEntries(new FormData(f));
 if(v.pw1!==v.pw2)return warnBox(f,L('Labada furaha cusub isma laha.','The two new passwords do not match.'));
 e.submitter&&(e.submitter.disabled=true);const fail_=t=>{e.submitter&&(e.submitter.disabled=false);warnBox(f,t)};
 try{let token=recovery;
  if(f.id==='chpw'){const l=await authCall('token?grant_type=password',{email:S.email,password:v.current});if(!l.ok)return fail_(L('Furaha hadda waa khalad.','Current password is wrong.'));const j=await l.json();token=j.access_token;S.token=j.access_token;S.refresh=j.refresh_token;persist()}
  const r=await authCall('user',{password:v.pw1},token,'PUT');
  if(!r.ok)return fail_(L('Lama beddeli karin. Isticmaal furo ka adag oo ka duwan kii hore.','Could not change it. Use a stronger password that differs from the old one.'));
  recovery=null;f.reset();say(L('Furaha sirta waa la beddelay.','Password changed.'))}
 catch(x){fail_(L('Internet ayaa loo baahan yahay.','Internet is needed.'))}},true);
// a reset link from the email opens the app with a one-time token in the address
{const h=new URLSearchParams(location.hash.slice(1));
 if(h.get('type')==='recovery'&&h.get('access_token')){recovery=h.get('access_token');history.replaceState(null,'',location.pathname)}
 else if(h.get('error_description')){msg=L('Link-gu wuu dhacay ama waa la isticmaalay. Mid cusub codso.','That link has expired or was already used. Request a new one.');history.replaceState(null,'',location.pathname)}}
// ---------- password reset by SMS code (needs an SMS provider set up in Supabase) ----------
var otpPhone=null,otpKind='sms';
const otpLogin=loginView;
loginView=function(){
 if(!otpPhone||recovery)return otpLogin();
 solo(`<h1>${L('Furaha cusub','New password')}</h1><p>${otpKind==='email'?L('Haddii email-kaas diiwaangashan yahay, email ayaa loo diray (eeg Spam sidoo kale). Riix linkiga ku jira emailka; haddii koodka uu ku jiro, halkan geli','If that email is registered, an email was sent (check Spam too). Tap the link in it; if it has a code, enter it here'):L('Haddii lambarkaas diiwaangashan yahay, kood SMS ah ayaa loo diray','If that number is registered, a code was sent by SMS to')} <b>${esc(otpPhone)}</b></p>${msg?`<div class="note" role="alert">${esc(msg)}</div>`:''}<form id="otpform"><label>${otpKind==='email'?L('Koodka email-ka','Email code'):L('Koodka SMS-ka','SMS code')}<input id="otp" name="otp" inputmode="numeric" autocomplete="one-time-code" pattern="[0-9]{4,10}" required></label>${newPw()}<button class="pri">${L('Keydi','Save')}</button></form><button data-cancelotp>${L('Ka noqo','Cancel')}</button>`)};
var otpToken=null;
document.addEventListener('click',async e=>{const b=e.target.closest('button');if(!b)return;
 if('cancelotp'in b.dataset){otpPhone=null;otpToken=null;msg='';render();return}
 if(!('forgot'in b.dataset)||!CFG.sms)return;
 const who=loginName(document.getElementById('email').value);if(!who||!who.endsWith(PHONE))return;
 e.stopImmediatePropagation();b.disabled=true;const phone=showName(who);
 try{const r=await authCall('otp',{phone,create_user:false});
  if(r.status===429||r.status>=500)return say(L('Koodka lama diri karin. Wax yar sug ama maamulaha weydii.','Could not send the code. Wait a little or ask the admin.'));
  otpPhone=phone;otpKind='sms';otpToken=null;msg='';render()}
 catch(x){say(L('Internet ayaa loo baahan yahay.','Internet is needed.'))}},true);
document.addEventListener('submit',async e=>{const f=e.target;if(f.id!=='otpform')return;e.preventDefault();e.stopImmediatePropagation();
 const v=Object.fromEntries(new FormData(f)),btn=e.submitter,stop=t=>{btn&&(btn.disabled=false);warnBox(f,t)};
 if(v.pw1!==v.pw2)return stop(L('Labada furaha cusub isma laha.','The two new passwords do not match.'));
 btn&&(btn.disabled=true);
 try{
  // a code works once, so keep the session if only the new password is refused
  if(!otpToken){const r=await authCall('verify',otpKind==='email'?{type:'recovery',email:otpPhone,token:v.otp.trim()}:{type:'sms',phone:otpPhone,token:v.otp.trim()});if(!r.ok)return stop(L('Koodku waa khalad ama wuu dhacay.','The code is wrong or has expired.'));otpToken=(await r.json()).access_token}
  const r=await authCall('user',{password:v.pw1},otpToken,'PUT');
  if(!r.ok)return stop(L('Isticmaal furo ka adag oo ka duwan kii hore.','Use a stronger password that differs from the old one.'));
  otpPhone=null;otpToken=null;say(L('Furaha waa la beddelay. Hadda gal.','Password changed. Sign in now.'))}
 catch(x){stop(L('Internet ayaa loo baahan yahay.','Internet is needed.'))}},true);
// don't redraw over a form the user is filling in
function refresh(){if(document.getElementById('otpform')||document.getElementById('resetpw'))return;if(S.token&&(edit||qr||form2||document.activeElement?.id==='search'||document.activeElement?.closest?.('#taskform')))return;if(!S.token&&(document.getElementById('login')||document.getElementById('signup')))return;if(document.activeElement?.type==='password')return;render()}
load();go(location.hash.slice(1));sync();
navigator.storage?.persist?.().catch(()=>{}); // ask the browser not to clear unsent records
addEventListener('online',sync);addEventListener('offline',refresh);
addEventListener('storage',e=>{if(S&&S.uid&&e.key===CK(S.uid)){const t=S.token,r=S.refresh;load();S.token=t;S.refresh=r;refresh()}});
document.addEventListener('visibilitychange',()=>{if(!document.hidden)sync()});
setInterval(()=>{if(!document.hidden)sync()},300000);
if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js');

// ---------- monthly report as PDF (browser print -> Save as PDF) ----------
const pdfReports=reports;
reports=function(){return `<div class="card noprint"><h2>${L('Warbixin PDF ah','PDF report')}</h2><p class="mut">${L('Riix badhanka, kadib dooro "Save as PDF" (Kaydi PDF).','Tap the button, then choose "Save as PDF".')}</p><button class="pri" data-pdf>${L('Daabac / PDF','Print / PDF')}</button></div><div class="printhead"><h1>SheepMaster Pro \u2013 Warsame-Farm</h1><p>${new Date().toISOString().slice(0,10)}</p></div>`+pdfReports()};
document.addEventListener('click',e=>{if(e.target.closest('[data-pdf]'))window.print()});
