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
