import re,base64
from PIL import Image,ImageDraw
s=open('src.html').read()
def rep(a,b,count=1):
    global s
    assert a in s,a[:60]; s=s.replace(a,b,count)
style=s[s.index('<style>'):s.index('</style>')+8]
body=s[s.index('<div id="app">'):s.index('<script src=')]
s=s[s.index('<script>\n')+9:s.rindex('</script>')]
rep('const LOGO="data:image/jpeg;base64,__LOGO__";','const LOGO="logo.jpg";')
rep("demo=null,db=null,dl=null,mode='loading'","demo=null")
# storage layer -> local-first with sync
a=s.index('const saveLocal=');b=s.index('const fail=')
s=s[:a]+'''async function put(c,id,v){if(demo){demo[c][id]=v;return}commit(c,id,v,false)}
async function del(c,id){if(demo){delete demo[c][id];return}commit(c,id,data[c][id],true)}
'''+s[b:]
rep("L('Lama keydin. Hubi internetka iyo in aad leedahay ogolaansho wax-qorid, kadib isku day mar kale.','Not saved. Check your connection and that you have edit access, then try again.')",
    "L('Lama keydin. Kaydka qalabkan waa buuxsamay ama waa xiran yahay.','Not saved. This device storage is full or blocked.')")
# role-aware views
rep("${st.map(s=>","${st.map(s=>") 
rep("].map(a=>`<button data-add=","].filter(a=>canWrite(a[0])).map(a=>`<button data-add=")
rep(' <div class="card"><h2>${L(\'Bishan\'',' ${canRead(\'finance\')?`<div class="card"><h2>${L(\'Bishan\'')
rep("money(inc-ex)}</b></span></div></div>","money(inc-ex)}</b></span></div></div>`:''}")
rep(' <div class="cols"><div class="card">',' <div class="cols">${canRead(\'finance\')?`<div class="card">')
rep('${chart()}</div>','${chart()}</div>`:\'\'}')
rep("actions?`<td><button data-edit=","actions?`<td>${canWrite(c)?`<button data-edit=")
rep("""${L('Beddel','Edit')}</button> ${c==='animals'""","""${L('Beddel','Edit')}</button> `:''}${c==='animals'""")
rep("""QR</button> `:''}<button class="del\"""","""QR</button> `:''}${canWrite(c)?`<button class="del\"""")
rep("""L('Tirtir','Delete')}</button></td>`""","""L('Tirtir','Delete')}</button>`:''}</td>`""")
rep('<button class="pri" data-add="${c}">+ ${L(\'Ku dar\',\'Add\')}</button>','${canWrite(c)?`<button class="pri" data-add="${c}">+ ${L(\'Ku dar\',\'Add\')}</button>`:\'\'}')
rep("Object.keys(O.mc).map","Object.keys(O.mc).map")
a=s.index('function reports(){');b=s.index('function settings(){')
r=s[a:b]
r=r.replace('return `<div class="card"><h2>${L(\'Warbixinta','return `${canRead(\'finance\')?`<div class="card"><h2>${L(\'Warbixinta')
r=r.replace('<b>${money(c[1])}</b></li>`).join(\'\')}</ul></div>','<b>${money(c[1])}</b></li>`).join(\'\')}</ul></div>`:\'\'}')
r=r.replace('${dl?`<div class="row">${Object.keys(M).map','<div class="row">${Object.keys(M).filter(canRead).map')
r=re.sub(r"join\(''\)\}</div>`:`<p class=\"mut\">\$\{L\('Degsashada.*?</p>`\}</div>`\}","join('')}</div></div>`}",r)
s=s[:a]+r+s[b:]
a=s.index('function settings(){');b=s.index('function render(){')
s=s[:a]+'''function settings(){const n=Object.keys(S.outbox).length;
 return currencyCard()+`<div class="card"><h2>${L('Akoonkaaga','Your account')}</h2><p>${esc(showName(S.email))} · ${ROLES[S.role]?ROLES[S.role][lang==='so'?0:1]:''}</p><p class="mut">${L('Wax aan weli la dirin','Changes waiting to sync')}: ${n}</p><div class="row"><button class="pri" data-sync>${L('Isku waafaji hadda','Sync now')}</button><button class="del" data-logout>${confirmOut?L('Wax aan la dirin way lumayaan. Hubaal?','Unsynced changes will be lost. Sure?'):L('Ka bax','Sign out')}</button></div></div>
 ${S.rejected.length?`<div class="card"><h2>${L('Server-ku wuu diiday','Rejected by the server')}</h2><ul>${S.rejected.map(r=>`<li><span>${esc(r.collection)}: ${esc(JSON.stringify(r.data))}</span></li>`).join('')}</ul><button data-clear>${L('Tirtir liiskan','Clear this list')}</button></div>`:''}
 ${S.role==='admin'?`<div class="card"><h2>${L('Kayd (Backup)','Backup')}</h2><button class="pri" data-backup>${L('La deg kaydka','Download backup')}</button></div>
 <div class="card"><h2>${L('Soo celi (Restore)','Restore')}</h2><p class="mut">${L('Diiwaannada isku aqoonsiga ah waa la beddelayaa; kuwa kale way sii jirayaan.','Records with the same ID are overwritten; others are kept.')}</p><input type="file" id="file" accept=".json">${pending?`<p>${pending.n} ${L('diiwaan ayaa la helay.','records found.')}</p><button class="pri" data-restore>${L('Soo celi hadda','Restore now')}</button>`:''}</div>`:''}`}
'''+s[b:]
rep("function render(){\n","function render(){\n if(!S.token){loginView();return}\n if(!S.role){noAccess();return}\n app.className='';tabs.hidden=false;side.hidden=false;\n if(!allowed(page))page='dash';\n")
rep("Object.keys(PAGES).filter(k=>k!=='more').map(k=>`<a","Object.keys(PAGES).filter(k=>k!=='more'&&allowed(k)).map(k=>`<a")
rep("['dash','animals','health','finance','more'].map","['dash','animals','health','finance','more'].filter(allowed).map")
a=s.index(" const status={loading");b=s.index(" let body=page===")
s=s[:a]+''' const waiting=Object.keys(S.outbox).length,status=(!navigator.onLine||offline?L('○ Offline: waa la keydinayaa','○ Offline: saving on this device'):syncing?L('Waa la isku waafajinayaa…','Syncing…'):L('● Online','● Online'))+(waiting?` · ${waiting} ${L('sugaya','waiting')}`:'')+(S.rejected.length?` · ${S.rejected.length} ${L('la diiday','rejected')}`:'');
'''+s[b:]
rep("Object.keys(PAGES).filter(k=>k!=='more').map(k=>`<button","Object.keys(PAGES).filter(k=>k!=='more'&&allowed(k)).map(k=>`<button")
rep("Object.keys(M).flatMap","Object.keys(M).filter(canRead).flatMap")
rep("addEventListener('hashchange'","""const ROLES={admin:['Maamule','Admin'],worker:['Shaqaale','Worker'],vet:['Dhakhtar xoolaad','Vet'],finance:['Xisaabiye','Accountant']};
const WRITE={admin:COLS,worker:['animals','breeding','health','feeding','inventory','weights','photos'],vet:['animals','breeding','health','weights','photos'],finance:['finance','feeding','inventory','debts']};
// these only shape the screen; the database policies are what enforce access
function canWrite(c){return !!WRITE[S.role]?.includes(c)||(['worker','vet','finance'].includes(S.role)&&(S.extra||[]).includes(c))}
function canRead(c){return canWrite(c)||(!!S.role&&c==='settings')||(S.role==='finance'&&['animals','weights','photos'].includes(c))}
function allowed(p){return !M[p]||canRead(p)}
addEventListener('hashchange'""")
rep("document.addEventListener('click',async e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;\n if(",
"""document.addEventListener('click',async e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
 if('sync'in d){sync();return}
 if('clear'in d){S.rejected=[];persist();render();return}
 if('logout'in d){if(Object.keys(S.outbox).length&&!confirmOut){confirmOut=true;render();return}logout();return}
 if(""")
rep("document.addEventListener('submit',async e=>{e.preventDefault();","document.addEventListener('submit',async e=>{e.preventDefault();if(e.target.id==='login'){signIn(e.target);return}if(e.target.id==='signup'){signUp(e.target);return}")
rep("if(mode==='loading'&&!demo)return;\n","")
rep("async function save(filename,d){try{await dl.save({filename,data:d})}catch(x){if(x.code!=='declined'){msg=L('Faylka lama dejin karin.','Could not download the file.');render()}}}",
"function save(filename,d){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([d]));a.download=filename;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)}")
# replace the artifact boot code
a=s.index("// ---------- weights, profile")
s=s[:a]+open('features.js').read()+open('sync.js').read()
open('prod/web/app.js','w').write(s)
head='''<!doctype html><html lang="so"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>SheepMaster Pro</title><link rel="manifest" href="manifest.webmanifest"><meta name="theme-color" content="#0f4a22"><link rel="icon" href="icon-192.png"><link rel="apple-touch-icon" href="icon-192.png">
'''
extra='<style>body{margin:0}[hidden]{display:none!important}#app.solo{display:block}.login{max-width:340px;margin:8vh auto;display:flex;flex-direction:column;gap:12px}.login form{grid-template-columns:1fr}.login img{align-self:center;width:132px;border-radius:12px}.login h1{text-align:center;margin:4px 0 0}.login .sub{text-align:center;margin:0;color:var(--mut)}.login .seg{display:grid;grid-template-columns:1fr 1fr;gap:4px;padding:4px;background:var(--card);border:1px solid var(--line);border-radius:12px}.login .wait{text-align:center;display:flex;flex-direction:column;gap:10px;align-items:stretch}.wait .spin{width:46px;height:46px;border-radius:50%;border:4px solid var(--line);border-top-color:var(--acc);margin:6px auto;animation:sp 1s linear infinite}.wait .big{font-size:40px;color:var(--bad)}@keyframes sp{to{transform:rotate(360deg)}}@media(prefers-reduced-motion:reduce){.wait .spin{animation:none}}.tools{display:flex;gap:8px;align-items:center;justify-content:flex-end}.tools .ib{width:38px;height:38px;border-radius:50%;padding:0;display:grid;place-items:center}.seg2{display:flex;background:var(--card);border:1px solid var(--line);border-radius:999px;padding:3px}.seg2 button{border:0;background:transparent;border-radius:999px;padding:6px 12px;font-weight:700;color:var(--mut);min-height:30px}.seg2 button[aria-pressed=true]{background:var(--acc);color:#fff}[data-lang]{display:none!important}footer.contact{text-align:center;color:var(--mut);margin:28px 0 10px;display:grid;gap:8px;font-size:13px}footer.contact a{color:inherit;text-decoration:none}footer.contact svg{vertical-align:-3px}@media(max-width:760px){main>footer.contact{margin-bottom:76px}}footer.contact .crow{display:flex;gap:18px;justify-content:center;flex-wrap:wrap}.login .tools{margin-bottom:4px}.printhead{display:none}@media print{aside,nav,#tabs,#side,.noprint,.row button,[data-csv],.tabs{display:none!important}.printhead{display:block}body{background:#fff}.card{break-inside:avoid;box-shadow:none}}.sideout{margin-top:10px;padding:0 4px}.sideout button{width:100%}.chk{display:flex;gap:6px;align-items:center;margin:4px 0}details summary{cursor:pointer;color:var(--mut);margin-top:4px}.login .seg.three{grid-template-columns:1fr 1fr 1fr}.login .seg button{border:0;background:transparent;border-radius:8px;padding:10px;font-weight:600;color:var(--mut)}.login .seg button[aria-selected=true]{background:var(--acc);color:#fff}.login .note.ok{border-color:var(--acc);color:var(--brand)}.login .hint{text-align:center;margin:0}.login .lg{align-self:center;border:0;background:transparent;color:var(--mut);text-decoration:underline}.login label{display:flex;flex-direction:column;gap:4px;font-size:12px;color:var(--mut)}</style>'
open('prod/web/index.html','w').write(head+style+extra+'</head><body>\n'+body+'<script src="https://cdnjs.cloudflare.com/ajax/libs/qrcodejs/1.0.0/qrcode.min.js"></script>\n<script src="https://cdn.jsdelivr.net/npm/jsqr@1.4.0/dist/jsQR.js"></script>\n<script src="config.js"></script>\n<script src="app.js"></script>\n</body></html>\n')
lg=base64.b64decode(open('logo.txt').read()); open('prod/web/logo.jpg','wb').write(lg)
im=Image.open('prod/web/logo.jpg')
for n in (192,512):
    c=Image.new('RGB',(n,n),'white'); w=int(n*.74); x=im.resize((w,int(w*im.height/im.width)),Image.LANCZOS)
    c.paste(x,((n-w)//2,(n-x.height)//2)); c.save(f'prod/web/icon-{n}.png')
