'use strict';
const $=s=>document.querySelector(s),qa=s=>[...document.querySelectorAll(s)],E=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';'),p2=n=>String(n).padStart(2,'0'),rf=f=>requestAnimationFrame(()=>requestAnimationFrame(f)),rm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const iso=d=>d.getFullYear()+'-'+p2(d.getMonth()+1)+'-'+p2(d.getDate()),today=()=>iso(new Date()),
addM=(m,k)=>{const d=new Date(m+'-01T00:00');d.setMonth(d.getMonth()+k);return iso(d).slice(0,7)},
L=(m,o)=>new Date(m+'-01T00:00').toLocaleDateString('ar-u-nu-latn',o),mn=m=>L(m,{month:'long',year:'numeric'}),ms=m=>L(m,{month:'short'}),
uid=()=>Date.now().toString(36)+crypto.getRandomValues(new Uint32Array(1))[0].toString(36),
fm=n=>(+n||0).toLocaleString('en-US',{maximumFractionDigits:2}),
sx=(v,n)=>String(v??'').slice(0,n),sid=v=>sx(v,40).replace(/[^\w-]/g,'')||uid(),nm=v=>Math.min(1e12,Math.max(0,+v||0)),ym=v=>/^(19|2\d)\d\d-(0[1-9]|1[0-2])$/.test(v),ld=m=>new Date(+m.slice(0,4),+m.slice(5),0).getDate(),onDay=(m,d)=>m+'-'+p2(Math.min(d,ld(m))),
isD=v=>{const s=String(v),m=s.slice(0,7),d=+s.slice(8);return /^\d{4}-\d{2}-\d{2}$/.test(s)&&ym(m)&&d>0&&d<=ld(m)},dt=v=>isD(v)?String(v):today(),
mi=m=>+m.slice(0,4)*12+ +m.slice(5,7),vb=v=>Math.max(-1e12,Math.min(1e12,+v||0)),ar=v=>Array.isArray(v)?v.filter(x=>x&&typeof x==='object'):[];
let S,Q=Promise.resolve(),IP,DAY=today(),V={m:today().slice(0,7),p:'d'};
const DEF=()=>({tx:[],inst:[],goals:[],rec:[],vault:null,cats:'طعام,مواصلات,فواتير,سكن,صحة,ترفيه,تسوق,تعليم,أقساط,راتب,دخل إضافي,أخرى'.split(',').map(n=>({n,b:0})),set:{cur:'ج.م',th:'auto',ac:'#14b8a6',an:1,hd:0,bk:''}});
const cu=()=>'<small>'+E(S.set.cur)+'</small>';
function clean(o){o=o||{};const D=DEF(),s=o.set||{},c=ar(o.cats).map(x=>({n:sx(x.n,40),b:nm(x.b)})).filter(x=>x.n);
return{tx:ar(o.tx).map(x=>({id:sid(x.id),t:x.t==='i'?'i':'e',c:sx(x.c,40),a:nm(x.a),n:sx(x.n,200),d:dt(x.d),...(x.rid?{rid:sid(x.rid)}:{})})),
inst:ar(o.inst).map(x=>{const k=Math.max(1,Math.min(600,+x.k|0));return{id:sid(x.id),n:sx(x.n,60),a:nm(x.a),k,s:dt(x.s),p:Math.max(0,Math.min(k,+x.p|0))}}),
goals:ar(o.goals).map(x=>({id:sid(x.id),n:sx(x.n,60),g:nm(x.g)||1,s:nm(x.s)})),
rec:ar(o.rec).map(x=>({id:sid(x.id),t:x.t==='i'?'i':'e',c:sx(x.c,40),a:nm(x.a),n:sx(x.n,200),day:Math.max(1,Math.min(31,(+x.day|0)||1)),from:ym(x.from)?x.from:today().slice(0,7),last:ym(x.last)?x.last:''})),
vault:o.vault&&isD(o.vault.d)?{b:vb(o.vault.b),d:o.vault.d}:null,cats:c.length?c:D.cats,set:{cur:sx(s.cur||D.set.cur,8),th:['auto','light','dark'].includes(s.th)?s.th:'auto',ac:/^#[0-9a-f]{6}$/i.test(s.ac)?s.ac:D.set.ac,an:s.an===0?0:1,hd:s.hd?1:0,bk:sx(s.bk,40)}}}
/* ===== التخزين المحلي ===== */
const idb=()=>new Promise((o,x)=>{const r=indexedDB.open('mashroa-local',1);r.onupgradeneeded=()=>r.result.createObjectStore('kv');r.onsuccess=()=>o(r.result);r.onerror=()=>x(r.error)});
const db=async(f)=>{const d=await idb();return new Promise((o,x)=>{const t=d.transaction('kv','readwrite',{durability:'strict'});let out;f(t.objectStore('kv'),v=>out=v);t.oncomplete=()=>{d.close();o(out)};t.onerror=t.onabort=()=>{d.close();x(t.error)}})};
/* نافذة نشطة واحدة: آخر نافذة تُفتح تصبح هي المالكة، ولا تكتب غيرها شيئًا */
const ME=uid(),BC='BroadcastChannel' in window?new BroadcastChannel('mashroa'):null;
const claim=()=>db((s,ret)=>{s.put(ME,'owner');const q=s.get('data');q.onsuccess=()=>ret(q.result)});
/* التحقق من الملكية والكتابة يتمّان في عملية واحدة */
const mine=f=>db((s,ret)=>{const q=s.get('owner');q.onsuccess=()=>{const ok=q.result===ME;ok&&f&&f(s);ret(ok)}});
const save=()=>{const d=S;return Q=Q.then(async()=>{if(d&&!await mine(s=>s.put(d,'data')))away()}).catch(()=>toast('تعذّر الحفظ'))};
const check=async()=>{try{if(await mine())return true;away()}catch{}return false};
BC&&(BC.onmessage=check);
function notice(m,btns){const l=$('#ld'),p=document.createElement('p');l.hidden=false;l.className='nt';p.textContent=m;l.replaceChildren(p,...btns.map(([t,f,c])=>{const b=document.createElement('button');b.className='b'+(c?' '+c:'');b.textContent=t;b.onclick=f;return b}))}
function away(){if(!S)return;S=null;qa('.ov,#up').forEach(e=>e.remove());$('main').innerHTML='';$('#app').hidden=true;notice('التطبيق مفتوح في نافذة أخرى. حتى لا تضيع بياناتك تعمل نافذة واحدة فقط.',[['استخدمه هنا',()=>location.reload()]])}
const wipe=async()=>{await Q;if(await mine(s=>s.clear()))location.reload();else if(S)away();else location.reload()};
/* ===== أدوات الواجهة ===== */
const toast=m=>{const e=document.createElement('div');e.className='ts';e.textContent=m;document.body.append(e);setTimeout(()=>e.remove(),2600)};
const dl=(n,d,t)=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([d],{type:t}));a.download=n;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),6e4)};
function modal(t,body,btns){const o=document.createElement('div');o.className='ov';o.innerHTML='<form class="md" autocomplete="off"><h3>'+t+'</h3>'+body+'<div class="ac"></div></form>';const f=o.firstChild;
const go=async b=>{if(b.f){const v=Object.fromEntries(new FormData(f));f.querySelectorAll('[type=checkbox]').forEach(c=>v[c.name]=c.checked);if(await b.f(v)===false)return}o.remove()};
btns.forEach((b,i)=>{const e=document.createElement('button');e.type=i?'button':'submit';e.className='b'+(b.c?' '+b.c:i?' s':'');e.textContent=b.l;e.onclick=()=>i&&go(b);f.lastChild.append(e)});
f.onsubmit=e=>{e.preventDefault();go(btns[0])};o.onclick=e=>{if(e.target===o&&!f.querySelector('input,select'))o.remove()};document.body.append(o);const i=f.querySelector('input,select');i&&i.focus()}
const fld=x=>`<label>${x.l}${x.t==='select'?`<select name="${x.k}">${x.o.map(o=>`<option${o===x.v?' selected':''}>${E(o)}</option>`).join('')}</select>`:`<input name="${x.k}" type="${x.t||'text'}" value="${E(x.v??'')}"${x.t==='number'?' step="any" min="0" max="1000000000000" inputmode="decimal"':''}${x.t==='date'?' min="1900-01-01" max="2999-12-31"':''}${x.m?` minlength="${x.m}"`:''}${x.t==='checkbox'?(x.v?' checked':''):x.q?'':' required'}>`}</label>`;
const form=(t,fs,f,ok='حفظ')=>modal(t,fs.map(fld).join(''),[{l:ok,f},{l:'إلغاء'}]),cf=(m,f)=>modal('تأكيد','<p>'+m+'</p>',[{l:'نعم',c:'d',f},{l:'إلغاء'}]);
/* ===== العمليات ===== */
const mt=m=>S.tx.filter(x=>x.d.startsWith(m)),sm=(a,t)=>a.filter(x=>x.t===t).reduce((s,x)=>s+x.a,0),
pb=(p,g)=>`<div class="pb"><i data-w="${Math.min(100,Math.max(0,p||0))}" class="${g?(p>=100?'ok':''):p>=100?'no':p>=80?'wn':''}"></i></div>`,
due=i=>onDay(addM(i.s.slice(0,7),i.p),+i.s.slice(8)),
mh=()=>`<div class="mh"><button class="b s" data-a="mp" aria-label="الشهر السابق">›</button><b>${mn(V.m)}</b><button class="b s" data-a="mn" aria-label="الشهر التالي">‹</button></div>`,
CI=new Map([['طعام','🍽️'],['مواصلات','🚗'],['فواتير','🧾'],['سكن','🏠'],['صحة','💊'],['ترفيه','🎬'],['تسوق','🛍️'],['تعليم','🎓'],['أقساط','📅'],['راتب','💼'],['دخل إضافي','💰'],['أخرى','📦']]),ci=n=>CI.get(n)||'🏷️',
gt=()=>{const h=new Date().getHours();return h<5?'ليلة هادئة 🌙':h<12?'صباح الخير ☀️':h<18?'نهارك سعيد 👋':'مساء الخير 🌆'},
sv=q=>`<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${q}</svg>`,
dlb=(a,i)=>`<button class="ic dl" data-a="${a}" data-i="${i}" aria-label="حذف">${sv('<path d="M3 6h18"/><path d="M8 6V4h8v2"/><path d="M19 6l-1 14H6L5 6"/>')}</button>`,
row=(x,ed)=>`<div class="rw tx"><div class="ia ${x.t==='i'?'in':'out'}">${ci(x.c)}</div><div class="tb"><b>${E(x.c)}</b><small class="mu">${E(x.n)} ${x.d}</small></div><div class="ta"><span class="am ${x.t==='i'?'ok':'no'}">${x.t==='i'?'+':'−'}${fm(x.a)}</span>${ed?`<button class="ic" data-a="edit" data-i="${E(x.id)}" aria-label="تعديل">${sv('<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>')}</button>${dlb('del',E(x.id))}`:''}</div></div>`;
/* الخزنة: المبلغ المضبوط في يوم الضبط + دخل − مصروف لكل العمليات من ذلك اليوم حتى اليوم */
const vbal=()=>{const v=S.vault;if(!v)return null;let b=v.b;for(const x of S.tx)if(x.d>=v.d&&x.d<=today())b+=x.t==='i'?x.a:-x.a;return b};
const vcard=()=>{const v=vbal();return v===null?'<p class="mu">لم تُضبط بعد</p><div class="ac"><button class="b sm" data-a="vset">ضبط الخزنة</button></div>':`<h2 class="am ${v<0?'no':''}"><b class="cu" data-v="${v}">0</b> ${cu()}</h2>`};
function gen(){const cm=today().slice(0,7),have=new Set(S.tx.map(x=>x.id));let ch=0;for(const r of S.rec){let m=r.last?addM(r.last,1):r.from;const end=cm>r.from?cm:r.from;for(let n=0;m<=end&&n<600;n++,m=addM(m,1)){const id=m.replace('-','')+'-'+r.id.slice(0,30);have.has(id)||S.tx.push({id,t:r.t,c:r.c,a:r.a,n:r.n,d:onDay(m,r.day),rid:r.id});r.last=m;ch=1}}ch&&save()}
function txForm(x){x=x||{};form(x.id?'تعديل عملية':'عملية جديدة',[{k:'t',l:'النوع',t:'select',o:['مصروف','دخل'],v:x.t==='i'?'دخل':'مصروف'},{k:'a',l:'المبلغ',t:'number',v:x.a},{k:'c',l:'التصنيف',t:'select',o:[...new Set([...S.cats.map(c=>c.n),x.c].filter(Boolean))],v:x.c},{k:'d',l:'التاريخ',t:'date',v:x.d||today()},{k:'n',l:'ملاحظة',q:1,v:x.n},...(x.id?[]:[{k:'r',l:'تكرار شهري تلقائي',t:'checkbox'}])],v=>{const o={t:v.t==='دخل'?'i':'e',c:v.c,a:Math.abs(+v.a)||0,n:v.n.slice(0,200),d:v.d};if(!(o.a>0&&o.a<=1e12)){toast('أدخل مبلغًا صحيحًا');return false}if(!isD(o.d)){toast('تاريخ غير صالح');return false}if(v.r&&mi(today())-mi(o.d)>120){toast('بداية التكرار لا تسبق 10 سنوات');return false}
if(x.id)Object.assign(x,o);else if(v.r){S.rec.push({id:uid(),t:o.t,c:o.c,a:o.a,n:o.n,day:+o.d.slice(8),from:o.d.slice(0,7),last:''});gen()}else S.tx.push({id:uid(),...o});save();go()})}
/* ===== الصفحات ===== */
function dash(){const a=mt(V.m),I=sm(a,'i'),X=sm(a,'e'),rem=S.inst.reduce((s,i)=>s+(i.k-i.p)*i.a,0),by=Object.create(null);a.filter(x=>x.t==='e').forEach(x=>by[x.c]=(by[x.c]||0)+x.a);
const es=Object.entries(by).sort((p,q)=>q[1]-p[1]),col=i=>`hsl(${(i*47+170)%360} 70% 55%)`;let off=0;
const dn='<circle cx="21" cy="21" r="15.9155" fill="none" stroke="var(--bd)" stroke-width="5"/>'+es.map(([,v],i)=>{const p=v/X*100,s=`<circle class="sg" cx="21" cy="21" r="15.9155" fill="none" stroke="${col(i)}" stroke-width="5" stroke-dashoffset="${-off}" data-d="${p} ${100-p}"/>`;off+=p;return s}).join('');
const m6=[0,1,2,3,4,5].map(k=>addM(V.m,k-5)).map(m=>{const t=mt(m);return{m,i:sm(t,'i'),e:sm(t,'e')}}),mx=Math.max(1,...m6.flatMap(x=>[x.i,x.e]));
const lim=iso(new Date(Date.now()+6048e5)),dl7=S.inst.filter(i=>i.p<i.k&&due(i)<=lim),old=!S.set.bk||Date.now()-new Date(S.set.bk)>12096e5,sp=I>0?Math.round(X/I*100):0;
return `${mh()}<div class="hero"><small class="hg">${gt()}</small><span class="hl">رصيد ${mn(V.m)}</span><h1 class="am"><b class="cu" data-v="${I-X}">0</b> ${cu()}</h1>${I>0?`<div class="hb"><i data-w="${Math.min(100,sp)}"></i></div><small class="hn">صرفت ${sp}% من دخل الشهر</small>`:''}<div class="hs"><div><span class="ia in">↓</span><div><small>الدخل</small><b class="am"><b class="cu" data-v="${I}">0</b> ${cu()}</b></div></div><div><span class="ia out">↑</span><div><small>المصروفات</small><b class="am"><b class="cu" data-v="${X}">0</b> ${cu()}</b></div></div></div></div>${S.tx.length&&old?'<div class="c wb"><span>💾 لم تأخذ نسخة احتياطية مؤخرًا</span><button class="b sm" data-a="bk">نسخ الآن</button></div>':''}${dl7.map(i=>`<div class="c wb"><span>⏰ قسط «${E(i.n)}» ${due(i)<today()?'متأخر':'مستحق'} بتاريخ ${due(i)} (<span class="am">${fm(i.a)}</span>)</span></div>`).join('')}
<div class="g"><div class="c st"><div class="si">🔐</div><div><small class="mu">الخزنة</small>${vcard()}</div></div><div class="c st"><div class="si">📅</div><div><small class="mu">أقساط متبقية</small><h2 class="am"><b class="cu" data-v="${rem}">0</b> ${cu()}</h2></div></div></div>
<div class="cols"><div class="c"><h3>توزيع المصروفات</h3>${X?`<div class="dn"><div class="dw"><svg viewBox="0 0 42 42">${dn}</svg><div class="dc"><small class="mu">المصروف</small><b class="am">${fm(X)}</b></div></div><div class="lg2">${es.slice(0,6).map(([n,v],i)=>`<div><i class="dt" style="background:${col(i)}"></i>${ci(n)} ${E(n)} <small class="mu">${Math.round(v/X*100)}%</small></div>`).join('')}</div></div>`:'<div class="em"><i>🍩</i><b>لا مصروفات هذا الشهر</b></div>'}</div>
<div class="c"><div class="rw"><h3>آخر 6 شهور</h3><span class="lg"><span><i class="dt" style="background:var(--ok)"></i>دخل</span><span><i class="dt" style="background:var(--no)"></i>مصروف</span></span></div><div class="bc">${m6.map(x=>`<div class="col"><div class="bg"><i class="i" data-h="${x.i/mx*100}"></i><i class="e" data-h="${x.e/mx*100}"></i></div><small>${ms(x.m)}</small></div>`).join('')}</div></div>
${S.cats.some(c=>c.b>0)?`<div class="c"><h3>الميزانيات</h3>${S.cats.filter(c=>c.b>0).map(c=>{const s=by[c.n]||0,p=s/c.b*100;return `<div class="bu"><div class="rw nb"><span>${ci(c.n)} ${E(c.n)}${p>=100?' 🚨':p>=80?' ⚠️':''}</span><span class="am">${fm(s)} / ${fm(c.b)}</span></div>${pb(p)}</div>`}).join('')}</div>`:''}
<div class="c"><h3>آخر العمليات</h3>${a.sort((p,q)=>q.d.localeCompare(p.d)).slice(0,5).map(x=>row(x)).join('')||'<div class="em"><i>🧾</i><b>لا توجد عمليات</b><small>أضف أول عملية من تبويب العمليات</small></div>'}</div></div>`}
function tr(){const a=mt(V.m).sort((p,q)=>q.d.localeCompare(p.d)),I=sm(a,'i'),X=sm(a,'e');return `${mh()}<div class="sum"><div><small>دخل</small> <b class="am ok">${fm(I)}</b></div><div><small>مصروف</small> <b class="am no">${fm(X)}</b></div><div><small>رصيد</small> <b class="am">${fm(I-X)}</b></div></div><div class="tl nopr"><button class="b s sm" data-a="csv">CSV</button><button class="b s sm" data-a="pr">PDF</button></div><div class="c">${a.map(x=>row(x,1)).join('')||'<div class="em"><i>🧾</i><b>لا توجد عمليات في هذا الشهر</b><small>اضغط + لإضافة أول عملية</small></div>'}</div><button class="b fab nopr" data-a="add" aria-label="عملية جديدة">+</button>`}
function ins(){return `<div class="sh"><h2 class="pt">الأقساط</h2><button class="b sm" data-a="addI">+ قسط</button></div>${S.inst.map(i=>{const d=i.p<i.k?due(i):0;return `<div class="c"><div class="ch"><div class="si">📅</div><div class="tb"><b>${E(i.n)}</b><small class="mu">${i.p}/${i.k} مدفوع · المتبقي <span class="am">${fm((i.k-i.p)*i.a)}</span>${d?' · القادم '+d:' · ✅ مكتمل'}</small></div><span class="am ta">${fm(i.a)} ${cu()}</span></div>${pb(i.p/i.k*100,1)}<div class="ac">${d?`<button class="b" data-a="pay" data-i="${E(i.id)}">دفع قسط</button>`:''}<button class="b s" data-a="delI" data-i="${E(i.id)}">حذف</button>${d&&d<today()?'<span class="chip no">متأخر</span>':''}</div></div>`}).join('')||'<div class="c em"><i>📅</i><b>لا توجد أقساط</b><small>أضف قسطًا لتتابع المتبقي وتواريخ الاستحقاق</small></div>'}
<div class="sh"><h2 class="pt">أهداف الادخار</h2><button class="b sm" data-a="addG">+ هدف</button></div>${S.goals.map(g=>`<div class="c"><div class="ch"><div class="si">🎯</div><div class="tb"><b>${E(g.n)}</b><small class="mu">${Math.min(100,Math.round(g.s/g.g*100))}% من الهدف</small></div><span class="am ta">${fm(g.s)} / ${fm(g.g)}</span></div>${pb(g.s/g.g*100,1)}<div class="ac"><button class="b" data-a="dep" data-i="${E(g.id)}">+ إيداع</button><button class="b s" data-a="delG" data-i="${E(g.id)}">حذف</button></div></div>`).join('')||'<div class="c em"><i>🎯</i><b>لا توجد أهداف</b><small>حدّد هدفًا وأودع فيه كلما استطعت</small></div>'}`}
function set(){const s=S.set,op=(c,v,l)=>`<option value="${v}"${v==c?' selected':''}>${l}</option>`;return `<h2 class="pt">الإعدادات</h2>
<div class="c"><h3>🎨 عام والمظهر</h3><label>رمز العملة<input data-s="cur" value="${E(s.cur)}" maxlength="8"></label><label>السمة<select data-s="th">${op(s.th,'auto','تلقائي')}${op(s.th,'light','فاتح')}${op(s.th,'dark','داكن')}</select></label><div class="rw"><span>اللون</span><span class="sws">${['#14b8a6','#6366f1','#f59e0b','#ec4899','#22c55e'].map(c=>`<button class="sw${c===s.ac.toLowerCase()?' on':''}" style="background:${c}" data-a="ac" data-i="${c}" aria-label="لون"></button>`).join('')}</span></div><label class="rw"><span>الأنيميشن</span><input type="checkbox" data-s="an"${s.an?' checked':''}></label></div>
<div class="c"><div class="rw"><h3>🏷️ التصنيفات والميزانية الشهرية</h3><button class="b sm" data-a="addC">+</button></div>${S.cats.map((c,i)=>`<div class="rw"><span>${ci(c.n)} ${E(c.n)}</span><span class="bx"><input class="bi" type="number" min="0" step="any" data-cb="${i}" value="${c.b||''}" placeholder="ميزانية"> ${dlb('delC',i)}</span></div>`).join('')}</div>
${S.rec.length?`<div class="c"><h3>🔁 العمليات المتكررة</h3>${S.rec.map(r=>`<div class="rw"><span>${ci(r.c)} ${E(r.c)} ${E(r.n)} <small class="mu">يوم ${r.day}</small></span><span><span class="am">${fm(r.a)}</span> ${dlb('delR',E(r.id))}</span></div>`).join('')}</div>`:''}
<div class="c"><h3>🔐 الخزنة</h3><small class="mu">الخزنة هي المال الذي معك الآن. الدخل يُضاف إليها، والمصروف والأقساط المدفوعة تُخصم منها، لكل عملية بتاريخ يوم الضبط أو بعده.</small><div class="ac"><button class="b" data-a="vset">${S.vault?'ضبط الرصيد':'ضبط الخزنة'}</button>${S.vault?'<button class="b s" data-a="vdel">إلغاء الخزنة</button>':''}</div></div>
<div class="c"><h3>👁️ الخصوصية</h3><label class="rw"><span>إخفاء الأرصدة</span><input type="checkbox" data-s="hd"${s.hd?' checked':''}></label></div>
<div class="c"><h3>📱 التطبيق</h3><small class="mu">العمل دون إنترنت: ${V.off?'جاهز ✅':'غير جاهز بعد (افتحه مرة وأنت متصل)'}</small>${IP?'<div class="ac"><button class="b" data-a="inst">تثبيت على الشاشة الرئيسية</button></div>':''}</div>
<div class="c"><h3>💾 البيانات</h3><small class="mu">بياناتك محفوظة على هذا الجهاز فقط، وملف النسخة الاحتياطية غير مشفّر.<br>آخر تنزيل لنسخة: ${s.bk?E(s.bk.slice(0,10))+' (تأكد من وجود الملف في «التنزيلات»)':'لا يوجد'} · التخزين الدائم: ${V.ps?'مفعّل':'غير مفعّل'}</small><div class="ac"><button class="b" data-a="bk">نسخة احتياطية</button><button class="b s" data-a="rs">استرجاع</button><button class="b s" data-a="csv">CSV</button><button class="b d" data-a="rst">مسح الكل</button></div></div>
<div class="c ab"><b>مصروفى</b><small class="mu">الإصدار 3 · بياناتك تبقى على جهازك فقط، دون خوادم أو حسابات.</small></div>`}
function cnt(){qa('.cu').forEach(e=>{const v=+e.dataset.v;if(!S.set.an||rm){e.textContent=fm(v);return}const t0=performance.now();(function f(t){const p=Math.min(1,(t-t0)/800);e.textContent=fm(v*(1-Math.pow(1-p,3)));p<1&&requestAnimationFrame(f)})(t0)})}
function go(){if(!S)return;qa('nav button').forEach(b=>b.classList.toggle('on',b.dataset.p===V.p));const m=$('main');m.innerHTML={d:dash,t:tr,i:ins,s:set}[V.p]();[...m.children].forEach((e,i)=>e.style.animationDelay=i*70+'ms');cnt();rf(()=>{qa('[data-w]').forEach(e=>e.style.width=e.dataset.w+'%');qa('[data-h]').forEach(e=>e.style.height=e.dataset.h+'%');qa('.sg').forEach(e=>e.style.strokeDasharray=e.dataset.d)})}
/* ===== الإجراءات ===== */
const mg=(a,b)=>{for(const k of['tx','inst','goals','rec']){const ids=new Set(a[k].map(x=>x.id));b[k].forEach(x=>ids.has(x.id)||a[k].push(x))}b.rec.forEach(x=>{const y=a.rec.find(r=>r.id===x.id);if(y&&x.last>y.last)y.last=x.last});b.cats.forEach(c=>a.cats.some(y=>y.n===c.n)||a.cats.push(c));a.vault||(a.vault=b.vault)};
const cs=s=>{s=String(s).replace(/([;\t\r\n][\s"]*)(?=[=+\-@\uFF1D\uFF0B\uFF0D\uFF20])/g,"$1'");if(/^(?:[\s"]*[=+\-@\uFF1D\uFF0B\uFF0D\uFF20]|[\t\r])/.test(s))s="'"+s;return '"'+s.replace(/"/g,'""')+'"'};
const A={nav:b=>{V.p=b.dataset.p;go()},mp:()=>{V.m=addM(V.m,-1);go()},mn:()=>{V.m=addM(V.m,1);go()},add:()=>txForm(),edit:b=>txForm(S.tx.find(x=>x.id===b.dataset.i)),
del:b=>cf('حذف هذه العملية؟',()=>{S.tx=S.tx.filter(x=>x.id!==b.dataset.i);save();go()}),
addI:()=>form('قسط جديد',[{k:'n',l:'اسم القسط'},{k:'a',l:'قيمة القسط الشهري',t:'number'},{k:'k',l:'عدد الأقساط',t:'number'},{k:'s',l:'تاريخ أول قسط',t:'date',v:today()}],v=>{const k=Math.min(600,+v.k|0),a=+v.a;if(!(k>0&&a>0&&a<=1e12&&isD(v.s))){toast('تحقق من القيم والتاريخ');return false}S.inst.push({id:uid(),n:v.n.slice(0,60),a,k,s:v.s,p:0});save();go()}),
pay:b=>{const i=S.inst.find(x=>x.id===b.dataset.i);if(!i||i.p>=i.k)return;const p=i.p;modal('تأكيد دفع القسط',`<p>دفع قسط «${E(i.n)}» بمبلغ <b class="am">${fm(i.a)}</b> ${cu()}</p><small class="mu">استحقاق ${due(i)} · يُسجَّل مصروفًا بتاريخ اليوم ${today()}</small>`,[{l:'تأكيد الدفع',f:()=>{if(i.p!==p||!S.inst.includes(i))return;S.tx.push({id:uid(),t:'e',c:'أقساط',a:i.a,n:i.n,d:today()});i.p++;save();go();toast('تم تسجيل القسط')}},{l:'إلغاء'}])},
delI:b=>cf('حذف هذا القسط؟',()=>{S.inst=S.inst.filter(x=>x.id!==b.dataset.i);save();go()}),
addG:()=>form('هدف ادخار',[{k:'n',l:'اسم الهدف'},{k:'g',l:'المبلغ المستهدف',t:'number'}],v=>{if(!(+v.g>0&&+v.g<=1e12))return false;S.goals.push({id:uid(),n:v.n.slice(0,60),g:+v.g,s:0});save();go()}),
dep:b=>form('إيداع في الهدف',[{k:'a',l:'المبلغ',t:'number'}],v=>{const g=S.goals.find(x=>x.id===b.dataset.i);if(!g||!(+v.a>0&&g.s+ +v.a<=1e12))return false;g.s+=+v.a;save();go()}),
delG:b=>cf('حذف هذا الهدف؟',()=>{S.goals=S.goals.filter(x=>x.id!==b.dataset.i);save();go()}),
addC:()=>form('تصنيف جديد',[{k:'n',l:'الاسم'},{k:'b',l:'الميزانية الشهرية (اختياري)',t:'number',q:1}],v=>{S.cats.push({n:v.n.slice(0,40),b:nm(v.b)});save();go()}),
delC:b=>S.cats.length>1&&cf('حذف هذا التصنيف؟',()=>{S.cats.splice(+b.dataset.i,1);save();go()}),
delR:b=>cf('إيقاف هذه العملية المتكررة؟ (العمليات السابقة تبقى)',()=>{S.rec=S.rec.filter(x=>x.id!==b.dataset.i);save();go()}),
ac:b=>{if(/^#[0-9a-f]{6}$/i.test(b.dataset.i)){S.set.ac=b.dataset.i;theme();save()}},
eye:()=>{S.set.hd^=1;theme();save()},pr:()=>print(),rs:()=>$('#fi').click(),reload:()=>Q.then(()=>location.reload()),
inst:async()=>{const p=IP;if(!p)return;IP=null;p.prompt();await p.userChoice;go()},
bk:()=>{S.set.bk=new Date().toISOString();dl('masroufi-backup-'+today()+'.json',JSON.stringify({app:'mashroa',v:2,data:S}),'application/json');save();go();toast('تأكد من وجود الملف في «التنزيلات»')},
csv:()=>dl('masroufi.csv','\ufeff'+[['التاريخ','النوع','التصنيف','المبلغ','ملاحظة'],...[...S.tx].sort((p,q)=>p.d.localeCompare(q.d)).map(x=>[x.d,x.t==='i'?'دخل':'مصروف',x.c,x.a,x.n])].map(l=>l.map(cs).join(',')).join('\r\n'),'text/csv'),
rst:()=>cf('سيتم حذف كل البيانات نهائيًا. هل أنت متأكد؟',wipe),
vset:()=>form('ضبط رصيد الخزنة',[{k:'a',l:'رصيدك الآن',t:'number',v:vbal()??''}],v=>{const a=+v.a;if(!(a>=0&&a<=1e12)){toast('أدخل مبلغًا صحيحًا');return false}S.vault={b:a,d:today()};save();go()}),
vdel:()=>cf('إلغاء الخزنة؟ العمليات تبقى، ويختفي الرصيد فقط.',()=>{S.vault=null;save();go()})};
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');b&&S&&A[b.dataset.a]&&A[b.dataset.a](b)});
$('main').addEventListener('change',e=>{const t=e.target,k=t.dataset.s;if(t.dataset.cb!=null){S.cats[+t.dataset.cb].b=nm(t.value);save()}else if(k){S.set[k]=t.type==='checkbox'?+t.checked:sx(t.value,8)||'ج.م';theme();save()}});
/* حدود تفوق أي استعمال شخصي: أقصى عدد للعناصر، وأقصى عمليات متكررة تُولَّد دفعة واحدة */
const MAX={tx:2e5,inst:1e3,goals:1e3,rec:500,cats:500};
const pend=rs=>{const cm=today().slice(0,7);return rs.reduce((n,r)=>n+Math.max(0,mi(cm>r.from?cm:r.from)-mi(r.last?addM(r.last,1):r.from)+1),0)};
$('#fi').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f||!S)return;let o,j;const big=()=>toast('محتوى الملف أكبر من المعقول، فلم يُسترجع');
try{if(f.size>6e7)return big();j=JSON.parse(await f.text());if(j.app!=='mashroa'||j.v!==2||!Array.isArray(j.data?.tx))throw 0;if(Object.keys(MAX).some(k=>j.data[k]?.length>MAX[k]))return big();o=clean(j.data);if(pend(o.rec)>5000)return big()}catch{return toast(j?.app==='mashroa'&&j.v===1?'نسخة قديمة مشفّرة، وهذا الإصدار لا يفتحها':'ملف غير صالح')}
if(!S)return;
const done=()=>{if(!S)return;gen();save();theme();go();toast('تم الاسترجاع')};
modal('معاينة النسخة',`<p>${o.tx.length} عملية · ${o.inst.length} قسط · ${o.goals.length} هدف</p><small class="mu">«استبدال الكل» يمسح الحالي ويضع محتوى النسخة. «دمج» يضيف الناقص فقط.</small>`,[{l:'دمج مع الحالي',f:()=>{S&&mg(S,o);done()}},{l:'استبدال الكل',c:'d',f:()=>{S=o;done()}},{l:'إلغاء'}])};
/* ===== الثيم ===== */
function theme(){const s=S?S.set:DEF().set,d=document.documentElement;d.dataset.t=s.th==='auto'?(matchMedia('(prefers-color-scheme:light)').matches?'light':'dark'):s.th;d.style.setProperty('--ac',s.ac);document.body.classList.toggle('na',!s.an);document.body.classList.toggle('hd',!!s.hd);$('meta[name=theme-color]').content=d.dataset.t==='light'?'#f2f5fb':'#0a0f1c'}
matchMedia('(prefers-color-scheme:light)').addEventListener('change',theme);
/* ===== العمل دون إنترنت والتثبيت ===== */
const rr=()=>{S&&V.p==='s'&&!$('.ov')&&go()};
addEventListener('beforeinstallprompt',e=>{e.preventDefault();IP=e;rr()});addEventListener('appinstalled',()=>{IP=null;rr()});
function upd(){if($('#up'))return;const e=document.createElement('div');e.id='up';e.className='ts';e.innerHTML='<span>تم تنزيل تحديث</span><button class="b" data-a="reload">تطبيقه الآن</button>';document.body.append(e)}
if('serviceWorker' in navigator){const w=navigator.serviceWorker;w.addEventListener('message',e=>e.data==='updated'&&upd());w.startMessages();w.register('sw.js').catch(()=>{});w.ready.then(()=>{V.off=1;rr()})}
/* ===== التشغيل ===== */
/* التطبيق يبقى مفتوحًا في الخلفية على الهاتف، فنتحقق من الملكية ونحدّث المتكرر والتاريخ عند العودة إليه */
document.addEventListener('visibilitychange',async()=>{if(!S||document.visibilityState!=='visible'||!await check()||!S)return;const t=today();if(t===DAY)return;if(V.m===DAY.slice(0,7))V.m=t.slice(0,7);DAY=t;gen();go()});
/* بيانات تالفة: لا نكتب فوقها شيئًا، ونتيح تصديرها أولًا */
function rescue(r){notice('⚠️ بياناتك المحفوظة تالفة ولا يمكن فتحها. لم يتغيّر فيها شيء. صدّر نسخة منها قبل أي خطوة.',[['تصدير البيانات التالفة',()=>{try{dl('masroufi-damaged-'+today()+'.json',JSON.stringify({app:'mashroa',v:2,data:r}),'application/json')}catch{toast('تعذّر التصدير')}}],['مسح والبدء من جديد',()=>cf('ستُحذف البيانات التالفة نهائيًا. هل صدّرتها وتريد المتابعة؟',wipe),'d']])}
const shape=r=>!!r&&typeof r==='object'&&['tx','inst','goals','rec'].every(k=>Array.isArray(r[k]));
async function boot(){let r,o;try{r=await claim()}catch{notice('⚠️ تعذّر فتح التخزين المحلي (لا يعمل في الوضع الخاص أحيانًا). لم يتغيّر شيء من بياناتك.',[['إعادة المحاولة',()=>location.reload()]]);return}
BC&&BC.postMessage(ME);
try{if(r!==undefined&&!shape(r))throw 0;o=r===undefined?DEF():clean(r)}catch{return rescue(r)}
S=o;$('#ld').hidden=true;$('#app').hidden=false;gen();theme();go();check();Promise.resolve(navigator.storage?.persist?.()).then(p=>{V.ps=p;rr()}).catch(()=>{})}
theme();
if(!window.indexedDB)$('#ld').textContent='⚠️ المتصفح لا يدعم التخزين المطلوب.';else boot();
