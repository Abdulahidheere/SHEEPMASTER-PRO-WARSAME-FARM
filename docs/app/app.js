const LOGO="logo.jpg";
let lang='so';try{lang=localStorage.getItem('sm_lang')||'so'}catch(e){}
const L=(s,e)=>lang==='so'?s:e;
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const today=()=>{const d=new Date();return new Date(d-d.getTimezoneOffset()*6e4).toISOString().slice(0,10)};
const days=d=>Math.round((Date.parse(d)-Date.parse(today()))/864e5);
const addDays=(d,n)=>new Date(Date.parse(d)+n*864e5).toISOString().slice(0,10);
const money=n=>(n<0?'-$':'$')+Math.abs(n).toLocaleString('en-US',{maximumFractionDigits:2});
const O={ // value:[so,en]
cat:{ram:['Wan','Ram'],ewe:['Lax','Ewe'],lamb:['Nayl','Lamb']},
sex:{m:['Lab','Male'],f:['Dhaddig','Female']},
ast:{alive:['Caafimaad qaba','Healthy'],sick:['Xanuunsan','Sick'],sold:['La iibiyey','Sold'],dead:['Dhintay','Dead']},
bst:{mated:['La abqaalay','Mated'],pregnant:['Uur leh','Pregnant'],lambed:['Dhashay','Lambed'],failed:['Ma rimin / dhicis','Failed']},
ht:{vaccine:['Tallaal','Vaccination'],deworm:['Gooryaan-dile','Deworming'],illness:['Xanuun','Illness'],treat:['Daaweyn','Treatment'],recovered:['Bogsaday','Recovered']},
cur:{usd:['Dollar (USD)','US dollar'],local:['Shilin','Local shilling']},
grp:{all:['Dhammaan','All animals'],ram:['Wanan','Rams'],ewe:['Laxo','Ewes'],lamb:['Nayl','Lambs']},
gt:{vaccine:['Tallaal','Vaccination'],deworm:['Gooryaan-dile','Deworming'],treat:['Daaweyn','Treatment']},
mt:{income:['Dakhli','Income'],expense:['Kharash','Expense']},
dt:{receivable:['Qof ayaan ku leeyahay','Owed to me'],payable:['Qof ayaa igu leh','I owe']},
ds:{open:['Weli lama bixin','Unpaid'],paid:['La bixiyey','Paid']},
pay2:{now:['Hadda ayaa la bixiyey','Paid now'],credit:['Deyn','On credit']},
mc:{buy:['Soo iibsi xoolo','Animal purchase'],sale:['Iib xoolo','Animal sale'],milk:['Caano / wax soo saar','Milk / produce'],feed:['Cunto','Feed'],med:['Daawo','Medicine'],pay:['Mushahar','Wages'],other:['Kale','Other']},
sk:{feed:['Cunto','Feed'],med:['Daawo','Medicine'],tool:['Qalab','Equipment'],other:['Kale','Other']}};
const F=(k,so,en,type,x={})=>({k,so,en,type,...x});
const M={
animals:{t:['Xoolaha','Animals'],f:[F('tag','Lambarka (Tag)','Tag number','text',{req:1}),F('name','Magaca','Name','text'),F('cat','Nooca','Category','sel',{o:'cat'}),F('sex','Jinsiga','Sex','sel',{o:'sex'}),F('breed','Isirka','Breed','text'),F('born','Taariikhda dhalashada','Birth date','date'),F('status','Xaaladda','Status','sel',{o:'ast'}),F('mother','Hooyada (tag)','Mother tag','animal'),F('father','Aabaha (tag)','Father tag','animal'),F('died','Taariikhda dhimashada','Date of death','date'),F('cause','Sababta dhimashada','Cause of death','text')]},
breeding:{t:['Dhalmada','Breeding'],f:[F('ewe','Laxda (tag)','Ewe tag','animal',{req:1}),F('ram','Wanka (tag)','Ram tag','animal'),F('date','Taariikhda abqaalka','Mating date','date',{req:1}),F('status','Xaaladda','Status','sel',{o:'bst'}),F('due','Dhalmada la filayo (150 maalmood)','Expected lambing (150 days)','date'),F('lambed','Taariikhda dhalmada dhabta ah','Actual lambing date','date'),F('m_lambs','Nayl lab ah','Male lambs','number'),F('f_lambs','Nayl dhaddig ah','Female lambs','number')]},
weights:{t:['Miisaanka','Weights'],f:[F('animal','Neefka (tag)','Animal tag','animal',{req:1}),F('date','Taariikhda','Date','date',{req:1}),F('kg','Miisaanka (kg)','Weight (kg)','number',{req:1})]},
health:{t:['Caafimaadka','Health'],f:[F('animal','Neefka (tag) ama koox','Animal tag or group','animal',{req:1}),F('type','Nooca','Type','sel',{o:'ht'}),F('date','Taariikhda','Date','date',{req:1}),F('med','Daawada / sharaxaad','Medicine / notes','text'),F('next','Mar kale (taariikh)','Next due','date'),F('meat_days','Hilibka ha la sugo (maalmood)','Meat withdrawal (days)','number'),F('milk_days','Caanaha ha la sugo (maalmood)','Milk withdrawal (days)','number'),F('cost','Kharashka ($)','Cost ($)','number')]},
feeding:{t:['Quudinta','Feeding'],f:[F('date','Taariikhda','Date','date',{req:1}),F('group','Kooxda','Group','text',{req:1}),F('feed','Nooca cuntada','Feed type','text',{req:1}),F('kg','Miisaanka (kg)','Quantity (kg)','number'),F('cost','Qiimaha ($)','Cost ($)','number')]},
finance:{t:['Maaliyadda','Finance'],f:[F('date','Taariikhda','Date','date',{req:1}),F('type','Nooca','Type','sel',{o:'mt'}),F('cat','Qaybta','Category','sel',{o:'mc'}),F('amount','Lacagta','Amount','number',{req:1}),F('currency','Nooca lacagta','Currency','sel',{o:'cur'}),F('note','Faahfaahin','Details','text')]},
debts:{t:['Deymaha','Debts'],f:[F('date','Taariikhda','Date','date',{req:1}),F('type','Nooca','Type','sel',{o:'dt'}),F('person','Qofka','Person','text',{req:1}),F('amount','Lacagta','Amount','number',{req:1}),F('currency','Nooca lacagta','Currency','sel',{o:'cur'}),F('due','Waqtiga bixinta','Due date','date'),F('status','Xaaladda','Status','sel',{o:'ds'}),F('paid_on','La bixiyey (taariikh)','Paid on','date'),F('note','Faahfaahin','Details','text')]},
inventory:{t:['Kaydka','Inventory'],f:[F('item','Alaabta','Item','text',{req:1}),F('kind','Nooca','Kind','sel',{o:'sk'}),F('qty','Tirada','Quantity','number',{req:1}),F('unit','Halbeeg (kg, xabo)','Unit (kg, pcs)','text'),F('min','Digniin marka ay ka yaraato','Low-stock level','number')]},
employees:{t:['Shaqaalaha','Employees'],f:[F('name','Magaca','Name','text',{req:1}),F('role','Shaqada','Role','text'),F('phone','Telefoonka','Phone','text'),F('salary','Mushaharka bishii ($)','Monthly salary ($)','number')]}};
const PAGES={dash:['Guud-mar','Dashboard'],...Object.fromEntries(Object.entries(M).map(([k,m])=>[k,m.t])),reports:['Warbixinnada','Reports'],alerts:['Digniinaha','Notifications'],settings:['Dejinta iyo Kaydinta','Settings & Backup'],more:['Dheeraad','More']};
const COLS=[...Object.keys(M),'photos','settings'];
const empty=()=>Object.fromEntries(COLS.map(k=>[k,{}]));
let data=empty(),demo=null,msg='',edit=null,page='dash',query='',qr=null,pending=null,confirmDel=null;
const src=()=>demo||data;
const list=c=>Object.entries(src()[c]).map(([id,v])=>({...v,id}));
async function put(c,id,v){if(demo){demo[c][id]=v;return}commit(c,id,v,false)}
async function del(c,id){if(demo){delete demo[c][id];return}commit(c,id,data[c][id],true)}
const fail=e=>{msg=L('Lama keydin. Kaydka qalabkan waa buuxsamay ama waa xiran yahay.','Not saved. This device storage is full or blocked.');render()};
const nid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);
const opt=(o,v)=>O[o][v]?O[o][v][lang==='so'?0:1]:v;
const alive=()=>list('animals').filter(a=>a.status!=='sold'&&a.status!=='dead');
function alerts(){const r=[];
 list('health').forEach(h=>{if(!h.next)return;const newer=list('health').some(x=>x.animal===h.animal&&x.type===h.type&&x.date>=h.next);const d=days(h.next);if(!newer&&d<=14)r.push([d,`${opt('ht',h.type)}: ${h.animal}`,h.next])});
 list('breeding').forEach(b=>{if((b.status==='pregnant'||b.status==='mated')&&b.due&&days(b.due)<=30)r.push([days(b.due),L('Dhalmo la filayo: ','Lambing due: ')+b.ewe,b.due])});
 list('inventory').forEach(i=>{if(i.min!==''&&i.min!=null&&+i.qty<=+i.min)r.push([0,L('Kaydku waa yar yahay: ','Low stock: ')+i.item,`${i.qty} ${i.unit||''}`])});
 return r.sort((a,b)=>a[0]-b[0])}
const alertList=a=>a.length?'<ul>'+a.map(([d,t,w])=>`<li><span>${esc(t)}</span><span class="mut" ${d<0?'style="color:var(--bad)"':''}>${esc(w)}</span></li>`).join('')+'</ul>':`<p class="mut">${L('Wax digniin ah ma jiraan.','No alerts.')}</p>`;
function months(n){const t=today(),y=+t.slice(0,4),m=+t.slice(5,7)-1;return [...Array(n)].map((_,i)=>new Date(Date.UTC(y,m-n+1+i,1)).toISOString().slice(0,7))}
const sum=(ym,type)=>list('finance').filter(x=>x.type===type&&(x.date||'').startsWith(ym)).reduce((s,x)=>s+usd(x),0);
function chart(){const ms=months(6),a=ms.map(m=>sum(m,'income')),b=ms.map(m=>sum(m,'expense')),max=Math.max(1,...a,...b),X=i=>55+i*60,Y=v=>140-v/max*120;
 const line=(v,c)=>`<polyline fill="none" stroke="var(${c})" stroke-width="2.5" points="${v.map((n,i)=>X(i)+','+Y(n)).join(' ')}"/>`+v.map((n,i)=>`<circle cx="${X(i)}" cy="${Y(n)}" r="3" fill="var(${c})"><title>${ms[i]}: ${money(n)}</title></circle>`).join('');
 return `<svg viewBox="0 0 380 165" width="100%" role="img" aria-label="${L('Dakhliga iyo kharashka','Income and expenses')}">${[0,.5,1].map(f=>`<line x1="50" x2="365" y1="${Y(max*f)}" y2="${Y(max*f)}" stroke="var(--line)"/><text x="46" y="${Y(max*f)+3}" text-anchor="end">${money(Math.round(max*f))}</text>`).join('')}${line(a,'--c1')}${line(b,'--c3')}${ms.map((m,i)=>`<text x="${X(i)}" y="158" text-anchor="middle">${m.slice(5)}/${m.slice(2,4)}</text>`).join('')}</svg><div class="row mut"><span style="color:var(--c1)">● ${L('Dakhli','Income')}</span><span style="color:var(--c3)">● ${L('Kharash','Expenses')}</span></div>`}
function donut(){const al=alive(),parts=['ram','ewe','lamb'].map((c,i)=>[opt('cat',c),al.filter(a=>a.cat===c).length,['--c1','--c2','--c3'][i]]),t=parts.reduce((s,p)=>s+p[1],0);if(!t)return `<p class="mut">${L('Weli xoolo lama diiwaangelin.','No animals recorded yet.')}</p>`;let off=25;
 return `<div class="row"><svg viewBox="0 0 42 42" width="140" role="img" aria-label="categories">${parts.map(p=>{const pc=p[1]/t*100,s=`<circle cx="21" cy="21" r="15.915" fill="none" stroke="var(${p[2]})" stroke-width="7" stroke-dasharray="${pc} ${100-pc}" stroke-dashoffset="${off}"/>`;off-=pc;return s}).join('')}</svg><div>${parts.map(p=>`<div style="color:var(${p[2]})">● ${p[0]}: ${p[1]}</div>`).join('')}</div></div>`}
function dash(){const an=list('animals'),al=alive(),preg=new Set(list('breeding').filter(b=>b.status==='pregnant').map(b=>b.ewe)).size,ym=today().slice(0,7),inc=sum(ym,'income'),ex=sum(ym,'expense');
 const st=[[L('Wadarta idaha','Total sheep'),al.length],[L('Wanan','Rams'),al.filter(a=>a.cat==='ram').length],[L('Laxo','Ewes'),al.filter(a=>a.cat==='ewe').length],[L('Nayl','Lambs'),al.filter(a=>a.cat==='lamb').length],[L('Uur leh','Pregnant'),preg],[L('Xanuunsan','Sick'),al.filter(a=>a.status==='sick').length],[L('La iibiyey','Sold'),an.filter(a=>a.status==='sold').length],[L('Dhintay','Dead'),an.filter(a=>a.status==='dead').length]];
 const recent=Object.keys(M).filter(canRead).flatMap(c=>list(c).map(r=>({c,r}))).filter(x=>x.r.at).sort((a,b)=>b.r.at-a.r.at).slice(0,5);
 return `<div class="stats">${st.map(s=>`<div class="card">${s[0]}<b>${s[1]}</b></div>`).join('')}</div>
 <div class="card"><h2>${L('Ficil degdeg ah','Quick actions')}</h2><div class="row">${[['animals',L('Ku dar neef','Add sheep')],['breeding',L('Diiwaangeli abqaal / dhalmo','Record breeding')],['health',L('Tallaal / daawo','Vaccination')],['finance',L('Dakhli / kharash','Income / expense')]].filter(a=>canWrite(a[0])).map(a=>`<button data-add="${a[0]}">+ ${a[1]}</button>`).join('')}</div></div>
 ${canRead('finance')?`<div class="card"><h2>${L('Bishan','This month')}</h2><div class="row" style="gap:28px"><span>${L('Dakhli','Income')}<br><b>${money(inc)}</b></span><span>${L('Kharash','Expenses')}<br><b>${money(ex)}</b></span><span>${L('Faa’iido','Profit')}<br><b style="color:var(${inc-ex<0?'--bad':'--brand'})">${money(inc-ex)}</b></span></div></div>`:''}
 <div class="cols">${canRead('finance')?`<div class="card"><h2>${L('Dakhli iyo kharash (6 bilood)','Income vs expenses (6 months)')}</h2>${chart()}</div>`:''}<div class="card"><h2>${L('Idaha sida ay u qaybsan yihiin','Sheep by category')}</h2>${donut()}</div>
 <div class="card"><h2>${L('Digniinaha','Notifications')}</h2>${alertList(alerts().slice(0,5))}</div><div class="card"><h2>${L('Dhaqdhaqaaqii u dambeeyey','Recent activity')}</h2>${recent.length?'<ul>'+recent.map(x=>`<li><span>${M[x.c].t[lang==='so'?0:1]}: ${esc(x.r[M[x.c].f.find(f=>f.req).k])}</span><span class="mut">${new Date(x.r.at).toLocaleDateString('en-GB')}</span></li>`).join('')+'</ul>':`<p class="mut">${L('Weli waxba ma jiraan.','Nothing yet.')}</p>`}</div></div>`}
function field(f,v){const lab=L(f.so,f.en),req=f.req?'required':'',a=`id="f_${f.k}" name="${f.k}" ${req}`;let i;
 if(f.type==='sel')i=`<select ${a}>${Object.keys(O[f.o]).map(k=>`<option value="${k}" ${v===k?'selected':''}>${opt(f.o,k)}</option>`).join('')}</select>`;
 else if(f.type==='animal')i=`<input ${a} list="tags" value="${esc(v)}">`;
 else i=`<input ${a} type="${f.type}" ${f.type==='number'?'min="0" step="any"':''} value="${esc(v??(f.k==='date'?today():''))}">`;
 return `<label>${lab}${f.req?' *':''}${i}</label>`}
function table(c,rows,actions){const m=M[c];return `<div class="scroll"><table><thead><tr>${m.f.map(f=>`<th>${L(f.so,f.en)}</th>`).join('')}${actions?'<th></th>':''}</tr></thead><tbody>${rows.map(r=>`<tr>${m.f.map(f=>`<td>${c==='animals'&&f.k==='tag'&&actions?`<button data-prof="${esc(r.id)}"><b>${esc(r.tag)}</b> ›</button>`:esc(f.type==='sel'?opt(f.o,r[f.k]):r[f.k])}</td>`).join('')}${actions?`<td>${canWrite(c)?`<button data-edit="${esc(r.id)}">${L('Beddel','Edit')}</button> `:''}${c==='animals'?`<button data-qr="${esc(r.id)}">QR</button> `:''}${canWrite(c)?`<button class="del" data-del="${esc(r.id)}">${confirmDel===r.id?L('Hubaal tirtir?','Confirm delete?'):L('Tirtir','Delete')}</button>`:''}</td>`:''}</tr>`).join('')}</tbody></table></div>`}
function module(c){if(c==='animals'&&prof&&!edit&&!qr&&src().animals[prof])return profile();const m=M[c],cur=edit&&edit!=='new'?src()[c][edit]||{}:{};let rows=list(c).sort((a,b)=>(b.at||0)-(a.at||0));
 return `<div class="row">${canWrite(c)?`<button class="pri" data-add="${c}">+ ${L('Ku dar','Add')}</button>`:''}<input id="search" style="max-width:260px" placeholder="${L('Raadi…','Search…')}" value="${esc(query)}"></div>
 ${edit?`<div class="card"><h2>${edit==='new'?L('Diiwaan cusub','New record'):L('Wax ka beddel','Edit record')}</h2><form id="form">${m.f.map(f=>field(f,cur[f.k])).join('')}<div class="row" style="grid-column:1/-1"><button class="pri">${L('Keydi','Save')}</button><button type="button" data-cancel>${L('Ka noqo','Cancel')}</button></div></form><datalist id="tags">${list('animals').map(a=>`<option value="${esc(a.tag)}">`).join('')}</datalist></div>`:''}
 ${qr?`<div class="card"><h2>QR: ${esc(qr.tag)}</h2><div id="qrbox" style="background:#fff;padding:12px;width:max-content"></div><p class="mut">${L('Sawir (screenshot) ka qaad si aad u daabacdo.','Take a screenshot to print it.')}</p><button data-cancel>${L('Xir','Close')}</button></div>`:''}
 ${c==='animals'?animalTools():''}<div class="card" id="tbl">${tbl(c)}</div>`}
function tbl(c){let r=list(c).sort((a,b)=>(b.at||0)-(a.at||0));const q=query.toLowerCase();if(q)r=r.filter(x=>M[c].f.some(f=>String(f.type==='sel'?opt(f.o,x[f.k]):x[f.k]??'').toLowerCase().includes(q)));
 return r.length?table(c,r,true):`<p class="mut">${q?L('Wax lama helin.','No matches.'):L('Weli diiwaan ma jiro. Riix "Ku dar".','No records yet. Press "Add".')}</p>`}
function reports(){const ms=months(12).reverse();const cats=Object.keys(O.mc).map(k=>[opt('mc',k),list('finance').filter(x=>x.type==='expense'&&x.cat===k).reduce((s,x)=>s+usd(x),0)]);
 return `${canRead('finance')?`<div class="card"><h2>${L('Warbixinta bil walba','Monthly report')}</h2><div class="scroll"><table><tr><th>${L('Bisha','Month')}</th><th>${L('Dakhli','Income')}</th><th>${L('Kharash','Expenses')}</th><th>${L('Faa’iido','Profit')}</th></tr>${ms.map(m=>`<tr><td>${m}</td><td>${money(sum(m,'income'))}</td><td>${money(sum(m,'expense'))}</td><td>${money(sum(m,'income')-sum(m,'expense'))}</td></tr>`).join('')}</table></div></div>
 <div class="card"><h2>${L('Kharashka oo qaybsan','Expenses by category')}</h2><ul>${cats.map(c=>`<li><span>${c[0]}</span><b>${money(c[1])}</b></li>`).join('')}</ul></div>`:''}
 <div class="card"><h2>${L('La deg faylka Excel (CSV)','Download for Excel (CSV)')}</h2><div class="row">${Object.keys(M).filter(canRead).map(c=>`<button data-csv="${c}">${M[c].t[lang==='so'?0:1]}</button>`).join('')}</div></div>`}
function settings(){const n=Object.keys(S.outbox).length;
 return currencyCard()+`<div class="card"><h2>${L('Akoonkaaga','Your account')}</h2><p>${esc(showName(S.email))} · ${ROLES[S.role]?ROLES[S.role][lang==='so'?0:1]:''}</p><p class="mut">${L('Wax aan weli la dirin','Changes waiting to sync')}: ${n}</p><div class="row"><button class="pri" data-sync>${L('Isku waafaji hadda','Sync now')}</button><button class="del" data-logout>${confirmOut?L('Wax aan la dirin way lumayaan. Hubaal?','Unsynced changes will be lost. Sure?'):L('Ka bax','Sign out')}</button></div></div>
 ${S.rejected.length?`<div class="card"><h2>${L('Server-ku wuu diiday','Rejected by the server')}</h2><ul>${S.rejected.map(r=>`<li><span>${esc(r.collection)}: ${esc(JSON.stringify(r.data))}</span></li>`).join('')}</ul><button data-clear>${L('Tirtir liiskan','Clear this list')}</button></div>`:''}
 ${S.role==='admin'?`<div class="card"><h2>${L('Kayd (Backup)','Backup')}</h2><button class="pri" data-backup>${L('La deg kaydka','Download backup')}</button></div>
 <div class="card"><h2>${L('Soo celi (Restore)','Restore')}</h2><p class="mut">${L('Diiwaannada isku aqoonsiga ah waa la beddelayaa; kuwa kale way sii jirayaan.','Records with the same ID are overwritten; others are kept.')}</p><input type="file" id="file" accept=".json">${pending?`<p>${pending.n} ${L('diiwaan ayaa la helay.','records found.')}</p><button class="pri" data-restore>${L('Soo celi hadda','Restore now')}</button>`:''}</div>`:''}`}
function render(){
 if(!S.token){loginView();return}
 if(!S.role){noAccess();return}
 app.className='';tabs.hidden=false;side.hidden=false;
 if(!allowed(page))page='dash';
 const nm=k=>PAGES[k][lang==='so'?0:1],cur=k=>page===k?'aria-current="page"':'';
 side.innerHTML=`<div class="logo"><img src="${LOGO}" alt=""><span>SHEEPMASTER PRO<br><small>WARSAME-FARM</small></span></div>`+Object.keys(PAGES).filter(k=>k!=='more'&&allowed(k)).map(k=>`<a href="#${k}" ${cur(k)}>${nm(k)}</a>`).join('');
 tabs.innerHTML=['dash','animals','health','finance','more'].filter(allowed).map(k=>`<a href="#${k}" ${cur(k)}>${nm(k)}</a>`).join('');
 const waiting=Object.keys(S.outbox).length,status=(!navigator.onLine||offline?L('○ Offline: waa la keydinayaa','○ Offline: saving on this device'):syncing?L('Waa la isku waafajinayaa…','Syncing…'):L('● Online','● Online'))+(waiting?` · ${waiting} ${L('sugaya','waiting')}`:'')+(S.rejected.length?` · ${S.rejected.length} ${L('la diiday','rejected')}`:'');
 let body=page==='dash'?dash():M[page]?module(page):page==='reports'?reports():page==='alerts'?shareBar()+`<div class="card">${alertList(alerts())}</div>`:page==='settings'?settings():`<div class="card"><div class="row">${Object.keys(PAGES).filter(k=>k!=='more'&&allowed(k)).map(k=>`<button data-go="${k}">${nm(k)}</button>`).join('')}</div></div>`;
 main.innerHTML=`<header><div><h1>${nm(page)}</h1><div class="mut">SheepMaster Pro · Warsame-Farm · ${status}</div></div><div class="row"><button data-demo>${demo?L('Ka bax tusaalaha','Exit example'):L('Eeg tusaale','View example')}</button><button data-lang>${lang==='so'?'English':'Soomaali'}</button></div></header>
 ${demo?`<div class="note">${L('TUSAALE: xogtan ma aha mid dhab ah, lamana keydinayo.','EXAMPLE: this data is not real and is not saved.')}</div>`:''}${msg?`<div class="note" role="alert">${esc(msg)}</div>`:''}${body}`;
 if(qr&&window.QRCode&&document.getElementById('qrbox'))new QRCode(qrbox,{text:`WARSAME-FARM | TAG ${qr.tag} | ${qr.cat} | ${qr.born||''}`,width:180,height:180});
 else if(qr&&document.getElementById('qrbox'))qrbox.textContent='QR unavailable'}
function sample(){const d=empty(),t=today(),n=Date.now();
 [['R-01','ram','m','alive'],['E-01','ewe','f','alive'],['E-02','ewe','f','alive'],['E-03','ewe','f','sick'],['L-01','lamb','f','alive'],['L-02','lamb','m','sold']].forEach((a,i)=>d.animals['d'+i]={tag:a[0],cat:a[1],sex:a[2],status:a[3],breed:'Somali Blackhead',at:n-i});
 d.breeding.b={ewe:'E-01',ram:'R-01',date:addDays(t,-130),status:'pregnant',due:addDays(t,20),at:n};
 d.health.h={animal:'E-02',type:'vaccine',date:addDays(t,-180),next:addDays(t,3),med:'PPR',at:n};
 d.inventory.i={item:'Hay',kind:'feed',qty:4,unit:'bales',min:5,at:n};
 months(6).forEach((m,i)=>{d.finance['i'+i]={date:m+'-01',type:'income',cat:'sale',amount:[300,420,380,510,470,620][i],at:n-9-i};d.finance['e'+i]={date:m+'-01',type:'expense',cat:'feed',amount:[180,210,200,260,230,280][i],at:n-20-i}});
 return d}
function go(p){page=PAGES[p]?p:'dash';prof=null;form2=null;edit=null;qr=null;query='';msg='';confirmDel=null;render()}
const ROLES={admin:['Maamule','Admin'],worker:['Shaqaale','Worker'],vet:['Dhakhtar xoolaad','Vet'],finance:['Xisaabiye','Accountant']};
const WRITE={admin:COLS,worker:['animals','breeding','health','feeding','inventory','weights','photos'],vet:['animals','breeding','health','weights','photos'],finance:['finance','feeding','inventory','debts']};
// these only shape the screen; the database policies are what enforce access
function canWrite(c){return !!WRITE[S.role]?.includes(c)||(['worker','vet','finance'].includes(S.role)&&(S.extra||[]).includes(c))}
function canRead(c){return canWrite(c)||(!!S.role&&c==='settings')||(S.role==='finance'&&['animals','weights','photos'].includes(c))}
function allowed(p){return !M[p]||canRead(p)}
addEventListener('hashchange',()=>go(location.hash.slice(1)));
document.addEventListener('click',async e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
 if('sync'in d){sync();return}
 if('clear'in d){S.rejected=[];persist();render();return}
 if('logout'in d){if(Object.keys(S.outbox).length&&!confirmOut){confirmOut=true;render();return}logout();return}
 if('lang'in d){lang=lang==='so'?'en':'so';try{localStorage.setItem('sm_lang',lang)}catch(_){}render()}
 else if('demo'in d){demo=demo?null:sample();prof=null;form2=null;edit=null;qr=null;msg='';render()}
 else if(d.add){if(page!==d.add){page=d.add;try{history.replaceState(null,'','#'+page)}catch(_){}}edit='new';qr=null;query='';msg='';render()}
 else if(d.go){location.hash=d.go;go(d.go)}
 else if('cancel'in d){edit=null;qr=null;render()}
 else if(d.edit){edit=d.edit;qr=null;render();scrollTo(0,0)}
 else if(d.qr){qr=src().animals[d.qr];edit=null;render();scrollTo(0,0)}
 else if(d.del){if(confirmDel!==d.del){confirmDel=d.del;render();return}confirmDel=null;try{await del(page,d.del);render()}catch(x){fail(x)}}
 else if(d.csv){const m=M[d.csv],q=v=>{let s=String(v??'');if(/^[=+\-@]/.test(s))s="'"+s;return '"'+s.replace(/"/g,'""')+'"'};
  save(d.csv+'.csv','﻿'+[m.f.map(f=>q(L(f.so,f.en))),...list(d.csv).map(r=>m.f.map(f=>q(f.type==='sel'?opt(f.o,r[f.k]):r[f.k])))].map(r=>r.join(',')).join('\n'))}
 else if('backup'in d)save(`sheepmaster-${today()}.json`,JSON.stringify(data,null,1));
 else if('restore'in d){if(demo){msg=L('Marka hore ka bax tusaalaha.','Exit the example first.');render();return}b.disabled=true;
  try{for(const c of COLS)for(const[id,v]of Object.entries(pending.d[c]||{}))if(/^[\w-]+$/.test(id)&&v&&typeof v==='object')await basePut(c,id,v);pending=null;msg=L('Waa la soo celiyey.','Restored.');render()}catch(x){fail(x)}}});
function save(filename,d){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([d]));a.download=filename;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)}
document.addEventListener('submit',async e=>{e.preventDefault();if(e.target.id==='login'){signIn(e.target);return}if(e.target.id==='signup'){signUp(e.target);return}if(e.target.id!=='form'&&e.target.id!=='login'){extraSubmit(e.target,e.submitter);return}const v=Object.fromEntries(new FormData(e.target)),c=page,id=edit==='new'?nid():edit;
 if(c==='animals'&&list(c).some(a=>a.id!==id&&a.tag.trim().toLowerCase()===v.tag.trim().toLowerCase())){msg=L('Lambarkan hore ayaa loo isticmaalay.','That tag number is already used.');
  document.querySelector('[role=alert]')?.remove();e.target.insertAdjacentHTML('beforebegin',`<div class="note" role="alert">${msg}</div>`);msg='';return}
 if(c==='breeding'&&!v.due)v.due=addDays(v.date,150);
  if(c==='animals'){if(v.cat==='ram')v.sex='m';if(v.cat==='ewe')v.sex='f'}
 if(c==='breeding'&&(+v.m_lambs||+v.f_lambs))v.status='lambed';
 if((c==='finance'||c==='debts')&&!withRate(v,src()[c][id])){msg='';e.target.insertAdjacentHTML('beforebegin',`<div class="note" role="alert">${noRate()}</div>`);return}
 v.at=Date.now();e.submitter&&(e.submitter.disabled=true);
 try{await put(c,id,v);msg='';if(c==='breeding')await makeLambs(id,v);
  if(c==='health'&&(v.type==='illness'||v.type==='recovered')){const a=list('animals').find(a=>a.tag===v.animal&&(a.status==='alive'||a.status==='sick'));if(a){const{id:aid,...r}=a;await put('animals',aid,{...r,status:v.type==='illness'?'sick':'alive'})}}
  edit=null;render()}catch(x){fail(x)}});
document.addEventListener('input',e=>{if(e.target.id==='search'){query=e.target.value;document.getElementById('tbl').innerHTML=tbl(page)}});
document.addEventListener('change',async e=>{if(e.target.id!=='file'||!e.target.files[0])return;try{const d=JSON.parse(await e.target.files[0].text());const n=COLS.reduce((s,c)=>s+Object.keys(d[c]||{}).length,0);if(!n)throw 0;pending={d,n};msg=''}catch(x){pending=null;msg=L('Faylkani ma aha kayd sax ah.','That is not a valid backup file.')}render()});
// ---------- weights, profile, auto lambs, sale, group care, currency, scan, photo, share ----------
var prof=null,form2=null;
const can=c=>typeof canWrite==='function'?canWrite(c):true,see=c=>typeof canRead==='function'?canRead(c):true;
const conf=()=>src().settings.main||{name:'Shilin',rate:0};
const usd=x=>x.currency==='local'?(+x.rate?(+x.amount||0)/x.rate:0):(+x.amount||0);
const note=t=>{msg=t;render();scrollTo(0,0)};
const okImg=v=>typeof v==='string'&&v.startsWith('data:image/jpeg;base64,');
const byTag=t=>list('animals').find(a=>String(a.tag).trim().toLowerCase()===String(t).trim().toLowerCase());
const sel=(k,so,en,o)=>field(F(k,so,en,'sel',{o}),'');
const inp=(k,so,en,type,req,v)=>field(F(k,so,en,type,{req}),v);
const formBox=(id,title,inner)=>`<div class="card"><h2>${title}</h2><form id="${id}">${inner}<div class="row" style="grid-column:1/-1"><button class="pri">${L('Keydi','Save')}</button><button type="button" data-cancel2>${L('Ka noqo','Cancel')}</button></div></form></div>`;
function animalTools(){
 return `<div class="row">${can('health')?`<button data-group>${L('Tallaal koox dhan','Treat a whole group')}</button>`:''}<label class="btn">${L('Sawir QR-ka si aad u furto','Photograph a QR tag')}<input id="scan" type="file" accept="image/*" capture="environment" hidden></label></div>
 ${form2==='group'?formBox('group',L('Tallaal / daawo kooxeed','Group treatment'),sel('group','Kooxda','Group','grp')+sel('type','Nooca','Type','gt')+inp('date','Taariikhda','Date','date',1)+inp('med','Daawada','Medicine','text')+inp('next','Mar kale (taariikh)','Next due','date')+inp('meat_days','Hilibka ha la sugo (maalmood)','Meat withdrawal (days)','number')+inp('milk_days','Caanaha ha la sugo (maalmood)','Milk withdrawal (days)','number')+inp('cost','Kharashka neefkiiba ($)','Cost per animal ($)','number')):''}`}
function weightChart(w){if(w.length<2)return '';const v=w.map(x=>+x.kg),max=Math.max(...v),min=Math.min(...v),t=w.map(x=>Date.parse(x.date)),span=t.at(-1)-t[0]||1,X=i=>10+(t[i]-t[0])/span*320,Y=n=>90-(n-min)/(max-min||1)*70;
 return `<svg viewBox="0 0 340 105" width="100%" style="max-width:460px" role="img" aria-label="${L('Kororka miisaanka','Weight over time')}"><polyline fill="none" stroke="var(--c1)" stroke-width="2.5" points="${v.map((n,i)=>X(i)+','+Y(n)).join(' ')}"/>${v.map((n,i)=>`<circle cx="${X(i)}" cy="${Y(n)}" r="3" fill="var(--c1)"><title>${esc(w[i].date)}: ${n} kg</title></circle>`).join('')}<text x="10" y="102">${esc(w[0].date)}</text><text x="330" y="102" text-anchor="end">${esc(w.at(-1).date)}</text></svg>`}
const lines=(rows,fn)=>rows.length?'<ul>'+rows.map(fn).join('')+'</ul>':`<p class="mut">${L('Weli ma jiro.','None yet.')}</p>`;
const li=(a,b)=>`<li><span>${esc(a)}</span><span class="mut">${esc(b)}</span></li>`;
function profile(){const a=src().animals[prof];if(!a){prof=null;return ''}
 const byDate=(x,y)=>String(x.date).localeCompare(String(y.date)),t=a.tag;
 const w=list('weights').filter(x=>x.animal===t).sort(byDate),h=list('health').filter(x=>x.animal===t).sort(byDate).reverse(),br=list('breeding').filter(x=>x.ewe===t||x.ram===t).sort(byDate).reverse(),kids=list('animals').filter(x=>x.mother===t||x.father===t);
 const img=src().photos[prof]?.img,diff=w.length>1?+(w.at(-1).kg-w.at(-2).kg).toFixed(2):null,live=a.status!=='sold'&&a.status!=='dead';
 return `<div class="row"><button data-back>← ${L('Liiska','Back to list')}</button>${can('weights')?`<button data-weigh>+ ${L('Miisaan','Weight')}</button>`:''}${live&&can('animals')&&can('finance')?`<button class="pri" data-sale>${L('Iibi neefkan','Sell this animal')}</button>`:''}</div>
 ${form2==='sale'?formBox('sale',L('Iibinta ','Sell ')+esc(t),inp('amount','Qiimaha','Price','number',1)+sel('currency','Lacagta','Currency','cur')+inp('date','Taariikhda','Date','date',1)+inp('buyer','Iibsadaha','Buyer','text')+sel('paid','Lacag bixinta','Payment','pay2')+inp('due','Waqtiga bixinta (haddii deyn)','Due date (if on credit)','date')):''}
 ${form2==='weigh'?formBox('weigh',L('Miisaan cusub ','New weight ')+esc(t),inp('kg','Miisaanka (kg)','Weight (kg)','number',1)+inp('date','Taariikhda','Date','date',1)):''}
 <div class="card"><div class="row" style="align-items:flex-start;gap:16px">${okImg(img)?`<img src="${esc(img)}" alt="${esc(t)}" style="width:160px;border-radius:10px">`:''}<div><h2>${esc(t)} ${esc(a.name)}</h2><div>${esc(opt('cat',a.cat))} · ${esc(opt('sex',a.sex))} · ${esc(opt('ast',a.status))}</div><div class="mut">${L('Isir','Breed')}: ${esc(a.breed||'-')} · ${L('Dhashay','Born')}: ${esc(a.born||'-')}<br>${L('Hooyo','Mother')}: ${esc(a.mother||'-')} · ${L('Aabe','Father')}: ${esc(a.father||'-')}</div>${can('photos')?`<label class="btn" style="margin-top:8px">${L('Geli sawir','Add photo')}<input id="photo" type="file" accept="image/*" hidden></label>`:''}</div></div></div>
 <div class="cols"><div class="card"><h2>${L('Miisaanka','Weight')}${diff===null?'':` <span style="color:var(${diff<0?'--bad':'--brand'})">${diff>0?'+':''}${diff} kg</span>`}</h2>${weightChart(w)}${lines([...w].reverse(),x=>li(x.kg+' kg',x.date))}</div>
 ${see('health')?`<div class="card"><h2>${L('Caafimaadka','Health')}</h2>${lines(h,x=>li(opt('ht',x.type)+' '+(x.med||''),x.date))}</div>`:''}
 ${see('breeding')?`<div class="card"><h2>${L('Dhalmada','Breeding')}</h2>${lines(br,x=>li(x.ewe+' × '+(x.ram||'?')+' · '+opt('bst',x.status),x.date))}</div>`:''}
 <div class="card"><h2>${L('Ubadkiisa','Offspring')}</h2>${lines(kids,x=>li(x.tag+' · '+opt('sex',x.sex),x.born||''))}</div></div>`}
async function makeLambs(bid,v){if(v.status!=='lambed'||!can('animals'))return;
 const born=v.lambed||today(),used=new Set(list('animals').map(a=>String(a.tag).toLowerCase()));let n=1,made=0;
 for(const sex of['m','f'])for(let i=0;i<Math.min(+v[sex+'_lambs']||0,6);i++){const id=`lamb-${bid}-${sex}${i}`;if(src().animals[id])continue;
  let tag;do tag=`${v.ewe}-${born.slice(2).replace(/-/g,'')}-${n++}`;while(used.has(tag.toLowerCase()));used.add(tag.toLowerCase());
  await put('animals',id,{tag,name:'',cat:'lamb',sex,breed:byTag(v.ewe)?.breed||'',born,status:'alive',mother:v.ewe,father:v.ram||'',at:Date.now()});made++}
 if(made)msg=L(`${made} nayl ayaa Xoolaha lagu daray.`,`${made} lambs added to Animals.`)}
// returns false when a shilling amount has no exchange rate yet
function withRate(v,old){if(v.currency!=='local'){delete v.rate;return true}v.rate=old?.currency==='local'&&old.rate?old.rate:+conf().rate;return v.rate>0}
const noRate=()=>L('Marka hore sarrifka ku qor Dejinta.','Set the exchange rate in Settings first.');
async function extraSubmit(f,btn){const v=Object.fromEntries(new FormData(f));if(btn)btn.disabled=true;
 try{
  if(f.id==='sale'){const a=src().animals[prof];if(!(+v.amount>0))return note(L('Qiimaha qor.','Enter a price.'));if(!withRate(v))return note(noRate());
   const money_={date:v.date,amount:v.amount,currency:v.currency,...(v.rate?{rate:v.rate}:{}),at:Date.now()};
   if(v.paid==='credit'){if(!v.buyer.trim())return note(L('Deyn: magaca iibsadaha qor.','On credit: enter the buyer name.'));await put('debts','sale-'+prof,{...money_,type:'receivable',person:v.buyer,due:v.due,status:'open',note:a.tag})}
   else await put('finance','sale-'+prof,{...money_,type:'income',cat:'sale',note:`${a.tag} ${v.buyer||''}`.trim()});
   await put('animals',prof,{...a,status:'sold'});msg=L('Iibka iyo dakhliga waa la diiwaangeliyey.','Sale and income recorded.')}
  else if(f.id==='buy'){const a=src().animals[prof];if(!(+v.amount>0))return note(L('Qiimaha qor.','Enter a price.'));if(!withRate(v))return note(noRate());await put('finance','buy-'+prof,{date:v.date,type:'expense',cat:'buy',amount:v.amount,currency:v.currency,...(v.rate?{rate:v.rate}:{}),note:a.tag,at:Date.now()});msg=''}
  else if(f.id==='weigh'){if(!(+v.kg>0))return note(L('Miisaanka qor.','Enter a weight.'));await put('weights',nid(),{animal:src().animals[prof].tag,date:v.date,kg:v.kg,at:Date.now()});msg=''}
  else if(f.id==='group'){const rows=alive().filter(a=>v.group==='all'||a.cat===v.group);if(!rows.length)return note(L('Kooxdan neef kuma jiro.','No animals in this group.'));
   const batch=nid();for(const a of rows)await put('health',`g${batch}-${a.id}`,{animal:a.tag,type:v.type,date:v.date,med:v.med,next:v.next,meat_days:v.meat_days,milk_days:v.milk_days,cost:v.cost,at:Date.now()});
   msg=L(`${rows.length} neef ayaa loo diiwaangeliyey.`,`Recorded for ${rows.length} animals.`)}
  else if(f.id==='cur'){if(!(+v.rate>0))return note(L('Sarrifka qor.','Enter a rate.'));await put('settings','main',{name:v.name||'Shilin',rate:+v.rate});msg=L('Waa la keydiyey.','Saved.')}
  form2=null;render()}catch(x){fail(x)}}
function currencyCard(){const c=conf();return !see('finance')?'':`<div class="card"><h2>${L('Lacagta Shilin','Local currency')}</h2>${can('settings')?`<form id="cur"><label>${L('Magaca lacagta','Currency name')}<input id="cname" name="name" value="${esc(c.name)}"></label><label>${L('Immisa ayaa 1 dollar ah?','How many per 1 US dollar?')}<input id="crate" name="rate" type="number" min="0" step="any" value="${c.rate||''}" required></label><button class="pri">${L('Keydi','Save')}</button></form>`:`<p>1 USD = ${esc(c.rate||'-')} ${esc(c.name)}</p>`}<p class="mut">${L('Diiwaan kasta wuxuu hayaa sarrifkii maalinta la qoray.','Each record keeps the rate used when it was entered.')}</p></div>`}
const shareText=()=>'Warsame-Farm\n'+alerts().map(([d,t,w])=>`- ${t} (${w})`).join('\n');
function shareBar(){if(!alerts().length)return '';const q=encodeURIComponent(shareText());
 return `<div class="row"><a class="btn" target="_blank" rel="noopener" href="https://wa.me/?text=${q}">${L('U dir WhatsApp','Send by WhatsApp')}</a><a class="btn" href="sms:${/iPhone|iPad|iPod/.test(navigator.userAgent)?'&':'?'}body=${q}">SMS</a><button data-copy>${L('Nuqul ka qaad','Copy')}</button></div>`}
// tapping the current menu item again returns to that page's list
document.addEventListener('click',e=>{const a=e.target.closest('nav a,aside a');if(a&&a.getAttribute('href')==='#'+page)go(page)});
document.addEventListener('click',async e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
 if(d.prof){prof=d.prof;form2=null;edit=null;qr=null;msg='';render();scrollTo(0,0)}
 else if('back'in d){prof=null;form2=null;msg='';render()}
 else if('sale'in d||'weigh'in d||'group'in d){form2='sale'in d?'sale':'weigh'in d?'weigh':'group';msg='';render()}
 else if('cancel2'in d){form2=null;msg='';render()}
 else if('copy'in d){try{await navigator.clipboard.writeText(shareText());b.textContent=L('Waa la qaaday','Copied')}catch(x){note(shareText())}}});
async function picture(file,max){const url=URL.createObjectURL(file);try{const im=new Image();im.src=url;await im.decode();const k=Math.min(1,max/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=Math.round(im.width*k);c.height=Math.round(im.height*k);c.getContext('2d').drawImage(im,0,0,c.width,c.height);return c}finally{URL.revokeObjectURL(url)}}
document.addEventListener('change',async e=>{const id=e.target.id,file=e.target.files?.[0];if(!file||(id!=='photo'&&id!=='scan'))return;
 try{if(id==='photo'){const c=await picture(file,320);await put('photos',prof,{img:c.toDataURL('image/jpeg',.65),at:Date.now()});msg='';render();return}
  if(!window.jsQR)return note(L('Akhriyaha QR lama soo rarin. Hubi internetka.','The QR reader did not load. Check your internet.'));
  const c=await picture(file,1000),px=c.getContext('2d').getImageData(0,0,c.width,c.height),code=jsQR(px.data,c.width,c.height);
  const tag=code&&/TAG ([^|]+)/.exec(code.data)?.[1],a=tag&&byTag(tag);
  if(!a)return note(L('QR lama aqoonsan. U soo dhowee oo mar kale sawir.','No matching tag found. Move closer and try again.'));
  prof=a.id;form2=null;msg='';render()}catch(x){id==='photo'?fail(x):note(L('Sawirka lama akhrin karo.','Could not read that picture.'))}});
// ---------- relatives, withdrawal days, deaths, debts, animal profit, CSV import ----------
var ack='',csvRows=null;
const warnBox=(f,t)=>{f.parentElement.querySelector('[role=alert]')?.remove();f.insertAdjacentHTML('beforebegin',`<div class="note" role="alert">${esc(t)}</div>`)};
function relation(a,b){const x=byTag(a),y=byTag(b);if(!x||!y)return '';
 const k=t=>String(t||'').trim().toLowerCase(),parents=n=>[k(n?.mother),k(n?.father)].filter(Boolean),grand=n=>parents(n).flatMap(t=>parents(byTag(t)));
 const px=parents(x),py=parents(y);
 if(px.includes(k(y.tag))||py.includes(k(x.tag)))return L('waalid iyo ilmihiis','parent and offspring');
 if(px.some(p=>py.includes(p)))return L('walaalo (hooyo ama aabe wadaaga)','siblings (shared parent)');
 if(grand(x).includes(k(y.tag))||grand(y).includes(k(x.tag)))return L('awoowe/ayeeyo iyo ubadkiisa','grandparent and grandchild');
 return ''}
// last day on which meat or milk should still not be used
function holds(tag){const out={};list('health').filter(h=>h.animal===tag).forEach(h=>['meat','milk'].forEach(k=>{if(+h[k+'_days']>0){const until=addDays(h.date,+h[k+'_days']);if(until>=today()&&(!out[k]||until>out[k]))out[k]=until}}));return out}
const holdName=k=>k==='meat'?L('Hilibka','Meat'):L('Caanaha','Milk');
// warn once; pressing Save again with the same values goes ahead
document.addEventListener('submit',e=>{const f=e.target;let key='',text='';
 if(f.id==='form'&&page==='breeding'){const v=Object.fromEntries(new FormData(f)),r=relation(v.ewe,v.ram);if(r){key=`b|${v.ewe}|${v.ram}`;text=L(`DIGNIIN ISKU-DHAL: ${v.ewe} iyo ${v.ram} waa ${r}. Mar kale riix Keydi haddii aad weli rabto.`,`INBREEDING WARNING: ${v.ewe} and ${v.ram} are ${r}. Press Save again to keep it anyway.`)}}
 if(f.id==='sale'){const h=holds(src().animals[prof]?.tag);if(h.meat){key='s|'+prof;text=L(`DIGNIIN: neefkan daawo ayuu ku jiraa. Hilibkiisa yaan la isticmaalin ilaa ${h.meat} kadib. U sheeg iibsadaha. Mar kale riix Keydi si aad u iibiso.`,`WARNING: meat from this animal should not be used until after ${h.meat}. Tell the buyer. Press Save again to sell.`)}}
 if(key&&ack!==key){ack=key;e.preventDefault();e.stopImmediatePropagation();warnBox(f,text)}},true);
// saving a paid debt records the money; reopening it removes that entry
const basePut=put;
put=async function(c,id,v){
 if(c==='animals'&&(v.cause||v.died))v={...v,status:'dead',died:v.died||today()};
 if(c==='debts'&&v.status==='paid'&&!v.paid_on)v={...v,paid_on:today()};
 await basePut(c,id,v);
 if(c==='debts'&&can('finance')){const fid='debt-'+id;
  if(v.status==='paid')await basePut('finance',fid,{date:v.paid_on,type:v.type==='payable'?'expense':'income',cat:id.startsWith('sale-')?'sale':'other',amount:v.amount,currency:v.currency||'usd',...(v.rate?{rate:v.rate}:{}),note:v.person,at:Date.now()});
  else if(src().finance[fid])await del('finance',fid)}};
const baseAlerts=alerts;
alerts=function(){const r=baseAlerts();
 if(see('debts'))list('debts').forEach(d=>{if(owed(d)>0&&d.due&&days(d.due)<=7)r.push([days(d.due),(d.type==='payable'?L('Deyn aad bixinayso: ','You owe: '):L('Deyn lagugu leeyahay: ','Owed to you: '))+d.person,d.due])});
 alive().forEach(a=>Object.entries(holds(a.tag)).forEach(([k,until])=>r.push([days(until),`${holdName(k)} ${a.tag}: ${L('ha isticmaalin','do not use')}`,until])));
 return r.sort((a,b)=>a[0]-b[0])};
function profitCard(id,a){if(!see('finance'))return '';
 const buy=src().finance['buy-'+id],sale=src().finance['sale-'+id]||src().debts['sale-'+id],care=list('health').filter(h=>h.animal===a.tag).reduce((s,h)=>s+(+h.cost||0),0),b=buy?usd(buy):0,s=sale?usd(sale):0,net=s-b-care;
 return `<div class="card"><h2>${L("Faa'iidada neefkan",'Profit on this animal')}</h2><ul>${li(L('Lagu soo iibsaday','Purchase'),money(b))}${li(L('Daawo iyo daaweyn','Treatment'),money(care))}${li(L('Lagu iibiyey','Sale')+(src().debts['sale-'+id]&&src().debts['sale-'+id].status!=='paid'?L(' (weli lama bixin)',' (not paid yet)'):''),money(s))}${sale?li(L("Faa'iido / khasaare",'Profit / loss'),money(net)):''}</ul><p class="mut">${L('Cuntada iyo mushaharka kuma jiraan.','Feed and wages are not included.')}</p>
 ${!buy&&can('finance')?`<button data-buy>+ ${L('Qiimaha lagu soo iibsaday','Purchase price')}</button>`:''}</div>
 ${form2==='buy'?formBox('buy',L('Soo iibsashada','Purchase'),inp('amount','Qiimaha','Price','number',1)+sel('currency','Lacagta','Currency','cur')+inp('date','Taariikhda','Date','date',1)):''}`}
const baseProfile=profile;
profile=function(){const html=baseProfile();if(!html)return html;const a=src().animals[prof],h=see('health')?Object.entries(holds(a.tag)):[];
 return (h.length?`<div class="note">${h.map(([k,u])=>`${holdName(k)}: ${L('ha isticmaalin ilaa kadib','do not use until after')} ${esc(u)}`).join('<br>')}</div>`:'')+(a.status==='dead'?`<div class="note">${L('Dhintay','Died')} ${esc(a.died||'')} · ${L('Sababta','Cause')}: ${esc(a.cause||'-')}</div>`:'')+html+profitCard(prof,a)};
const baseReports=reports;
reports=function(){const dead=list('animals').filter(a=>a.status==='dead'),by={};dead.forEach(a=>{const c=String(a.cause||'').trim()||L('Lama qorin','Not recorded');by[c]=(by[c]||0)+1});
 const open=t=>list('debts').filter(d=>d.type===t).reduce((s,d)=>s+usd({...d,amount:owed(d)}),0);
 return baseReports()+`<div class="card"><h2>${L('Sababaha dhimashada','Causes of death')}</h2>${lines(Object.entries(by).sort((a,b)=>b[1]-a[1]),([c,n])=>li(c,n))}</div>`+(see('debts')?`<div class="card"><h2>${L('Deymaha furan','Open debts')}</h2><ul>${li(L('Laguugu leeyahay','Owed to you'),money(open('receivable')))}${li(L('Lagaa leeyahay','You owe'),money(open('payable')))}</ul></div>`:'')};
const CSVH=['tag','name','category','sex','breed','born','status','mother','father'];
function parseCSV(t){t=t.replace(/^﻿/,'');const first=t.split(/\r?\n/)[0],d=first.split(';').length>first.split(',').length?';':',',rows=[[]];let cell='',q=false;
 for(let i=0;i<t.length;i++){const c=t[i];if(q){if(c==='"'){if(t[i+1]==='"'){cell+='"';i++}else q=false}else cell+=c}else if(c==='"'&&!cell)q=true;else if(c===d){rows.at(-1).push(cell);cell=''}else if(c==='\n'){rows.at(-1).push(cell.replace(/\r$/,''));cell='';rows.push([])}else cell+=c}
 rows.at(-1).push(cell.replace(/\r$/,''));return rows.filter(r=>r.some(x=>x.trim()))}
function readAnimals(text){const [head,...body]=parseCSV(text),col=head.map(h=>h.trim().toLowerCase());if(!col.includes('tag'))return null;
 const used=new Set(list('animals').map(a=>String(a.tag).trim().toLowerCase())),good=[],bad=[];
 const pick=(o,v,def)=>{v=v.trim().toLowerCase();if(!v)return def;return Object.keys(O[o]).find(k=>k===v||O[o][k].some(n=>n.toLowerCase()===v))||null};
 const date=v=>{v=v.trim();if(!v)return '';let m=/^(\d{4})-(\d\d?)-(\d\d?)$/.exec(v),y,mo,d;if(m)[,y,mo,d]=m;else if(m=/^(\d\d?)[\/.-](\d\d?)[\/.-](\d{4})$/.exec(v))[,d,mo,y]=m;else return null;const s=`${y}-${mo.padStart(2,'0')}-${d.padStart(2,'0')}`,x=new Date(s);return !isNaN(x)&&x.toISOString().startsWith(s)?s:null};
 body.forEach((r,i)=>{const g=n=>(r[col.indexOf(n)]||'').trim(),tag=g('tag'),cat=pick('cat',g('category'),'ewe'),sex=pick('sex',g('sex'),cat==='ram'?'m':'f'),status=pick('ast',g('status'),'alive'),born=date(g('born'));
  const why=!tag?L('tag ma leh','no tag'):used.has(tag.toLowerCase())?L('tag hore u jira','tag already exists'):!cat?'category':!sex?'sex':!status?'status':born===null?'born':'';
  if(why)return bad.push(`${L('Saf','Row')} ${i+2}: ${why}`);used.add(tag.toLowerCase());
  good.push({tag,name:g('name'),cat,sex:cat==='ram'?'m':cat==='ewe'?'f':sex,breed:g('breed'),born,status,mother:g('mother'),father:g('father')})});
 return {good,bad}}
const baseTools=animalTools;
animalTools=function(){return baseTools()+(!can('animals')?'':`<div class="card"><h2>${L('Ka soo geli Excel (CSV)','Import from Excel (CSV)')}</h2><p class="mut">${L('Excel ku keydi "CSV UTF-8". Safka koowaad:','In Excel, save as "CSV UTF-8". First row:')} <code style="word-break:break-all">${CSVH.join(',')}</code><br>category: ram, ewe, lamb · sex: m, f · born: 2026-03-15</p><div class="row"><label class="btn">${L('Dooro faylka','Choose file')}<input id="csv" type="file" accept=".csv,text/csv" hidden></label><button data-template>${L('La deg tusaalaha','Download template')}</button></div>
 ${csvRows?`<p>${csvRows.good.length} ${L('neef oo diyaar ah','animals ready')}, ${csvRows.bad.length} ${L('saf oo la iska dhaafay','rows skipped')}</p>${csvRows.bad.length?`<p class="mut">${csvRows.bad.slice(0,8).map(esc).join('<br>')}</p>`:''}${csvRows.good.length?`<button class="pri" data-import>${L('Soo geli hadda','Import now')}</button>`:''}`:''}</div>`)};
document.addEventListener('change',async e=>{if(e.target.id!=='csv'||!e.target.files[0])return;try{csvRows=readAnimals(await e.target.files[0].text())}catch(x){csvRows=null}if(!csvRows)return note(L('Faylka waa inuu leeyahay tiir "tag" la yiraahdo.','The file needs a column called "tag".'));msg='';render()});
document.addEventListener('click',async e=>{const b=e.target.closest('button');if(!b)return;
 if('buy'in b.dataset){form2='buy';msg='';render()}
 else if('template'in b.dataset){try{await save('xoolaha-tusaale.csv','﻿'+CSVH.join(',')+'\nE-100,,ewe,f,Somali Blackhead,2026-03-15,alive,,\n')}catch(x){note(L('Faylka lama dejin karin.','Could not download.'))}}
 else if('import'in b.dataset&&csvRows){b.disabled=true;let n=0;const rows=csvRows.good;
  try{for(const r of rows){await put('animals','imp-'+nid(),{...r,at:Date.now()});n++}csvRows=null;note(L(`${n} neef ayaa la soo geliyey.`,`${n} animals imported.`))}
  catch(x){csvRows=null;note(L(`${n} ka mid ah ${rows.length} ayaa galay. Mar kale dooro isla faylka; kuwii galay waa la iska dhaafayaa.`,`${n} of ${rows.length} imported. Choose the same file again; those already added are skipped.`))}}});
// ---------- part payments on debts ----------
var payId=null;
const paysOf=id=>list('finance').filter(f=>f.debt===id||f.id==='debt-'+id);
// remaining amount in the debt's own currency
const owed=(d,skip)=>Math.max(0,Math.round(((+d.amount||0)-paysOf(d.id).filter(f=>f.id!==skip).reduce((s,f)=>s+(+f.amount||0),0))*100)/100);
const inCur=(n,c)=>c==='local'?`${Number(n).toLocaleString('en-US')} ${conf().name}`:money(+n);
async function settle(id){const d=src().debts[id];if(!d)return;const status=owed({...d,id})>0?'open':'paid';
 if(d.status!==status){const next={...d,status};if(status==='paid')next.paid_on=today();else delete next.paid_on;await basePut('debts',id,next)}}
const payPut=put,payDel=del;
put=async function(c,id,v){
 if(c==='finance'){const link=v.debt||src().finance[id]?.debt||(id.startsWith('debt-')?id.slice(5):'');if(link){v={...v,debt:link};await basePut(c,id,v);return settle(link)}}
 if(c==='debts'){const part=paysOf(id).filter(f=>f.id!=='debt-'+id),old=src().debts[id];
  if(part.length&&old)v={...v,currency:old.currency,...(old.rate?{rate:old.rate}:{})};
  if(v.status==='paid'&&!v.paid_on)v={...v,paid_on:today()};
  await basePut(c,id,v);if(!can('finance'))return;
  const fid='debt-'+id,rest=owed({...v,id},fid);
  if(v.status==='paid'&&rest>0)await basePut('finance',fid,{date:v.paid_on,type:v.type==='payable'?'expense':'income',cat:id.startsWith('sale-')?'sale':'other',amount:rest,currency:v.currency||'usd',...(v.rate?{rate:v.rate}:{}),note:v.person,debt:id,at:Date.now()});
  else{if(src().finance[fid])await payDel('finance',fid);if(v.status!=='paid')await settle(id)}
  return}
 return payPut(c,id,v)};
del=async function(c,id){const link=c==='finance'?src().finance[id]?.debt||(id.startsWith('debt-')?id.slice(5):''):'';await payDel(c,id);if(link)await settle(link)};
function debtCard(){const ds=list('debts').map(d=>({...d,left:owed(d)})).filter(d=>d.left>0);
 const d=payId&&ds.find(x=>x.id===payId);
 return `${form2==='pay'&&d?formBox('pay',L('Bixin: ','Payment: ')+esc(d.person)+' · '+L('haray ','left ')+esc(inCur(d.left,d.currency)),inp('amount','Lacagta la bixiyey','Amount paid','number',1)+inp('date','Taariikhda','Date','date',1)):''}
 <div class="card"><h2>${L('Haraaga deymaha','Outstanding balances')}</h2>${ds.length?'<ul>'+ds.map(x=>`<li style="flex-wrap:wrap;align-items:center"><span>${esc(x.person)} · ${esc(opt('dt',x.type))}<br><span class="mut">${L('Haray','Left')} <b>${esc(inCur(x.left,x.currency))}</b> / ${esc(inCur(x.amount,x.currency))}${paysOf(x.id).map(p=>` · ${esc(p.date)}: ${esc(inCur(p.amount,p.currency))}`).join('')}</span></span>${can('finance')&&can('debts')?`<button data-pay="${esc(x.id)}">+ ${L('Bixin','Payment')}</button>`:''}</li>`).join('')+'</ul>':`<p class="mut">${L('Deyn furan ma jirto.','No open debts.')}</p>`}</div>`}
const payModule=module;
module=function(c){return c==='debts'?debtCard()+payModule(c):payModule(c)};
document.addEventListener('click',e=>{const b=e.target.closest('[data-pay]');if(!b)return;payId=b.dataset.pay;form2='pay';edit=null;msg='';render();scrollTo(0,0)});
document.addEventListener('submit',async e=>{const f=e.target;if(f.id!=='pay')return;e.preventDefault();e.stopImmediatePropagation();
 const v=Object.fromEntries(new FormData(f)),row=src().debts[payId];if(!row)return;const d={...row,id:payId},left=owed(d),n=+v.amount;
 if(!(n>0)||n>left)return warnBox(f,L(`Geli lacag ka weyn 0 oo aan ka badnayn ${left}.`,`Enter an amount above 0 and no more than ${left}.`));
 const m={date:v.date,amount:v.amount,currency:d.currency||'usd'};if(m.currency==='local'){m.rate=+conf().rate||d.rate;if(!m.rate)return warnBox(f,noRate())}
 e.submitter&&(e.submitter.disabled=true);
 try{await put('finance','pay-'+nid(),{...m,type:d.type==='payable'?'expense':'income',cat:payId.startsWith('sale-')?'sale':'other',note:d.person,debt:payId,at:Date.now()});form2=null;msg=L('Bixinta waa la diiwaangeliyey.','Payment recorded.');render()}catch(x){fail(x)}},true);
// ---------- feed and wages shared out per animal ----------
// each cost is split equally among the animals on the farm that day
function stay(a){const sale=src().finance['sale-'+a.id]||src().debts['sale-'+a.id],buy=src().finance['buy-'+a.id];
 const end=a.status==='dead'?a.died:a.status==='sold'?sale?.date:'9999-12-31';return end?[a.born||buy?.date||'',end]:null}
function shares(id){const herd=list('animals').map(a=>({a,s:stay(a)})).filter(x=>x.s),me=herd.find(x=>x.a.id===id);let feed=0,wages=0;if(!me)return null;
 const here=(x,d)=>d>=x.s[0]&&d<=x.s[1],catOf=g=>Object.keys(O.cat).find(k=>[k,k+'s',...O.cat[k],...O.grp[k]].some(n=>n.toLowerCase()===String(g).trim().toLowerCase()));
 const part=(cost,date,cat)=>{if(!(cost>0)||!here(me,date)||(cat&&me.a.cat!==cat))return 0;const n=herd.filter(x=>here(x,date)&&(!cat||x.a.cat===cat)).length;return n?cost/n:0};
 list('feeding').forEach(f=>feed+=part(+f.cost,f.date,catOf(f.group)));
 list('finance').filter(f=>f.type==='expense'&&f.cat==='pay').forEach(f=>wages+=part(usd(f),f.date));
 return {feed:Math.round(feed*100)/100,wages:Math.round(wages*100)/100}}
profitCard=function(id,a){if(!see('finance'))return '';
 const buy=src().finance['buy-'+id],debt=src().debts['sale-'+id],sale=src().finance['sale-'+id]||debt,care=list('health').filter(h=>h.animal===a.tag).reduce((s,h)=>s+(+h.cost||0),0),sh=shares(id),b=buy?usd(buy):0,s=sale?usd(sale):0,cost=b+care+(sh?sh.feed+sh.wages:0),left=debt?owed({...debt,id:'sale-'+id}):0;
 return `<div class="card"><h2>${L("Faa'iidada neefkan",'Profit on this animal')}</h2><ul>${li(L('Lagu soo iibsaday','Purchase'),money(b))}${li(L('Daawo iyo daaweyn','Treatment'),money(care))}${sh?li(L('Saamiga cuntada','Share of feed'),money(sh.feed))+li(L('Saamiga mushaharka','Share of wages'),money(sh.wages)):''}${li(L('Wadarta kharashka','Total cost'),money(cost))}${li(L('Lagu iibiyey','Sale'),money(s))}${left?li(L('Weli lama bixin','Still unpaid'),inCur(left,debt.currency)):''}${sale?li(L("Faa'iido / khasaare",'Profit / loss'),money(s-cost)):''}</ul>
 <p class="mut">${sh?L('Cuntada iyo mushaharka waa qiyaas: kharash kasta si siman ayaa loogu qaybiyaa neefafka joogay maalintaas.','Feed and wages are estimates: each cost is split equally among the animals present that day.'):L('Taariikhda dhimashada ama iibka ma jirto, marka cunto iyo mushahar lama xisaabin.','No death or sale date, so feed and wages are not counted.')}</p>
 ${!buy&&can('finance')?`<button data-buy>+ ${L('Qiimaha lagu soo iibsaday','Purchase price')}</button>`:''}</div>
 ${form2==='buy'?formBox('buy',L('Soo iibsashada','Purchase'),inp('amount','Qiimaha','Price','number',1)+sel('currency','Lacagta','Currency','cur')+inp('date','Taariikhda','Date','date',1)):''}`};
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
