/* Tilstand, visninger og navigasjon
 * Oppsettbyggeren v2 – prototype for Multicom (IS-219 gruppe 9). Varer og priser er testdata. */

/* ---------- STATE ---------- */
const S={use:'gaming',step:0,q2:null,own:[],budget:null,tier:1,setup:null,cart:[]};
const DISCOUNT=0.02;

/* ---------- HELPERS ---------- */
const $=id=>document.getElementById(id);
const kr=n=>Math.round(n).toLocaleString('nb-NO').replace(/\s/g,' ')+',-';
const krs=n=>Math.round(n).toLocaleString('nb-NO').replace(/\s/g,' ')+' kr';
const chk='<svg viewBox="0 0 24 24"><path d="M4 12l5 5L20 6"/></svg>';
const stockHtml=s=> s==='lev' ? `<div class="stock lev"><span class="dot">${chk}</span>Leverandørlager (6–10 arbeidsdager)</div>` : `<div class="stock"><span class="dot">${chk}</span>${s} lokalt lager</div>`;
const U=()=>USES[S.use];
function deliveryDate(days){const d=new Date();let n=0;while(n<days){d.setDate(d.getDate()+1);if(d.getDay()%6)n++;}return d.toLocaleDateString('nb-NO',{weekday:'long',day:'numeric',month:'numeric'});}
function toast(t){const e=$('toast');e.textContent=t;e.classList.add('on');clearTimeout(e._t);e._t=setTimeout(()=>e.classList.remove('on'),2200);}
function go(v){document.querySelectorAll('.view').forEach(x=>x.classList.remove('on'));$('v-'+v).classList.add('on');window.scrollTo(0,0);
  if(v==='cart')renderCart(); document.querySelectorAll('.rCrumb').forEach(e=>e.textContent=U().crumb);}
function ownedCats(){const u=U();return S.own.flatMap(i=>u.own[i][1]);}
function tierTotals(t,owned){const ids=U().tiers[t].items.filter(id=>!owned.includes(P[id].cat));const sum=ids.reduce((a,id)=>a+P[id].price,0);const disc=Math.round(sum*DISCOUNT/10)*10;return{ids,sum,disc,total:sum-disc};}

/* ---------- HOME ---------- */
function renderHome(){
  const u=U();
  $('hTitle').innerHTML=u.title; $('hLead').textContent=u.lead; $('hCrumb').textContent=u.crumb;
  const t=u.tiers[1];
  $('hArt').innerHTML=combo(P[t.items[1]].art==='monitor2'?'monitor2':P[t.items[1]].art, P[t.items[0]].art).replace('<svg ','<svg style="background:#fff;border-radius:6px;padding:10px" ');
  $('useTabs').innerHTML=Object.entries(USES).map(([k,v])=>`<button class="usetab ${k===S.use?'on':''}" onclick="setUse('${k}')">${v.icon}<b>${v.label}</b><small>${v.sub}</small></button>`).join('');
  const cards=u.pop.map(p=>{const tt=tierTotals(p.t,[]);const t=u.tiers[p.t];const main=P[t.items[0]],scr=t.items.find(i=>P[i].cat==='Skjerm');
    const old=tt.ids.reduce((a,id)=>a+(P[id].old||P[id].price),0);const pct=Math.round((1-tt.total/old)*100);
    return `<div class="pcard" onclick="openTier(${p.t},true)"><div class="img">${combo(scr?P[scr].art:'bag',main.art)}<span class="sticker">${p.stk}</span>${p.stk==='Black Weeks'?`<span class="disc">-${pct}%</span>`:''}</div>
      <div class="nm">${p.label} «${t.name}» – komplett oppsett</div><div class="sub">${t.items.length} deler · passer til ${t.fits}</div>
      ${stockHtml(t.items.some(i=>P[i].stock==='lev')?'lev':'5+')}
      <div class="bot"><div><span class="price ${p.stk==='Black Weeks'?'sale':''}">${kr(tt.total)}</span>${p.stk==='Black Weeks'?`<span class="old">${kr(old)}</span>`:''}</div><span class="cartsq"><svg viewBox="0 0 24 24"><path d="M2 3h3l2.5 12h11L21 7H6.2"/><circle cx="9" cy="19.5" r="1.5"/><circle cx="17" cy="19.5" r="1.5"/></svg></span></div></div>`;});
  // fourth card: a single bestseller product from the setups
  const best=P[u.tiers[1].items[1]];
  cards.push(`<div class="pcard" onclick="openTier(1,true)"><div class="img">${ART[best.art]}<span class="sticker">Bestselger</span>${best.old?`<span class="disc">-${Math.round((1-best.price/best.old)*100)}%</span>`:''}</div>
    <div class="nm">${best.name}</div><div class="sub">${best.spec}</div>${stockHtml(best.stock)}
    <div class="bot"><div><span class="price ${best.old?'sale':''}">${kr(best.price)}</span>${best.old?`<span class="old">${kr(best.old)}</span>`:''}</div><span class="cartsq"><svg viewBox="0 0 24 24"><path d="M2 3h3l2.5 12h11L21 7H6.2"/><circle cx="9" cy="19.5" r="1.5"/><circle cx="17" cy="19.5" r="1.5"/></svg></span></div></div>`);
  $('popRow').innerHTML=cards.join('');
}
function setUse(k){S.use=k;S.q2=null;S.own=[];S.budget=null;renderHome();}

/* ---------- QUIZ ---------- */
function startQuiz(){S.step=0;S.q2=null;S.own=[];S.budget=U().budget.def;$('qCrumb').textContent=U().crumb;renderQ();go('quiz');}
function skipQuiz(){S.q2=1;S.own=[];S.budget=U().budget.def;renderResults();go('results');}
function renderQ(){
  const u=U(), st=S.step;
  const bars=`<div class="qstep">SPØRSMÅL ${st+1} AV 4</div><div class="bars">${[0,1,2,3].map(i=>`<i class="${i<=st?'on':''}"></i>`).join('')}</div>`;
  const opt=(on,img,b,s,fn,radio)=>`<button class="opt ${radio?'radio':''} ${on?'on':''}" onclick="${fn}"><span class="oimg">${ART[img]}</span><span><b>${b}</b>${s?`<small>${s}</small>`:''}</span><span class="tick">${chk}</span></button>`;
  let body='',canNext=true;
  if(st===0){body=`<h2>Hva skal oppsettet brukes til?</h2><p class="hint">Velg ett alternativ.</p>`+Object.entries(USES).map(([k,v])=>opt(S.use===k,v.tiers[1].items[0]?P[v.tiers[1].items[0]].art:'pc',v.short,v.sub,`pickUse('${k}')`,1)).join('');}
  if(st===1){const ua=P[u.tiers[1].items[0]].art;
    body=`<h2>${u.q2.h}</h2><p class="hint">Velg det som passer best.</p><div class="helpbox"><b>Usikker?</b> ${u.q2.help}</div>`
      +u.q2.opts.map((o,i)=>opt(S.q2===i,o[2],o[0],o[1],`S.q2=${i};renderQ()`,1)).join('')
      +opt(S.q2===3,ua,'Usikker – anbefal for meg','Vi foreslår et nivå ut fra budsjettet ditt',`S.q2=3;renderQ()`,1);
    canNext=S.q2!==null;}
  if(st===2){body=`<h2>Hva har du fra før?</h2><p class="hint">Velg alt som passer. Det du har, tar vi ut av oppsettet.</p>`+u.own.map((o,i)=>opt(S.own.includes(i),o[2],o[0],'',`toggleOwn(${i})`)).join('')+opt(S.own.length===0,'bag','Ingenting av dette','Da tar vi med alt',`S.own=[];renderQ()`);}
  if(st===3){const b=u.budget;body=`<h2>Hvor mye vil du bruke totalt?</h2><div class="budget" id="bVal">${krs(S.budget)}</div><p class="hint" style="margin:0">Totalt for hele oppsettet, inkludert skjerm og utstyr.</p>
    <input type="range" min="${b.min}" max="${b.max}" step="${b.step}" value="${S.budget}" oninput="S.budget=+this.value;$('bVal').textContent=krs(S.budget)"><div class="rlab"><span>${krs(b.min)}</span><span>${krs(b.max)}</span></div>`;}
  const nav=`<div class="qnav"><button class="btn btn-ghost" onclick="qBack()">Tilbake</button><small>Du kan endre svarene senere.</small>
    ${st<3?`<button class="btn btn-lime" ${canNext?'':'disabled'} onclick="S.step++;renderQ()">Neste</button>`:`<button class="btn btn-lime" onclick="renderResults();go('results')">Vis forslag</button>`}</div>`;
  $('qBox').innerHTML=bars+body+nav;
}
function pickUse(k){if(S.use!==k){S.use=k;S.q2=null;S.own=[];S.budget=U().budget.def;renderHome();$('qCrumb').textContent=U().crumb;}renderQ();}
function toggleOwn(i){S.own=S.own.includes(i)?S.own.filter(x=>x!==i):[...S.own,i];renderQ();}
function qBack(){if(S.step===0)go('home');else{S.step--;renderQ();}}

/* ---------- RESULTS ---------- */
// «Usikker – anbefal for meg» (q2 = 3): det dyreste nivået som holder seg innenfor budsjettet (5 % slingring).
function recTier(){if(S.q2!==3)return S.q2??1;const owned=ownedCats();let r=0;[0,1,2].forEach(i=>{if(tierTotals(i,owned).total<=S.budget*1.05)r=i;});return r;}
function renderResults(){
  const u=U(),owned=ownedCats(),rec=recTier();
  const ownTxt=S.own.length?`du har ${S.own.map(i=>u.own[i][0].toLowerCase()).join(' og ')} fra før`:'du trenger alt';
  const q2txt=S.q2===3?'du var usikker, så vi anbefaler ut fra budsjettet':u.q2.opts[S.q2??1][0].toLowerCase();
  $('rLead').textContent=`Basert på svarene dine: ${q2txt}, ${ownTxt}, budsjett rundt ${krs(S.budget)}.`;
  $('tiers').innerHTML=u.tiers.map((t,i)=>{const tt=tierTotals(i,owned);const scr=tt.ids.find(id=>P[id].cat==='Skjerm');
    const lev=tt.ids.some(id=>P[id].stock==='lev');
    return `<div class="tier ${i===rec?'rec':''}">${i===rec?'<span class="recb">Anbefalt for deg</span>':''}
    <div class="img">${combo(scr?P[scr].art:(P[tt.ids[1]]?.art||'bag'),P[tt.ids[0]].art)}${P[tt.ids[0]].old?'<span class="sticker">Black Weeks</span>':''}</div>
    <div class="body"><h3>«${t.name}»</h3><div class="fits">Passer til: ${t.fits}</div><div class="gain">${t.gain}</div>
    <ul>${tt.ids.map(id=>`<li><span>${P[id].name}</span><span>${kr(P[id].price)}</span></li>`).join('')}</ul>
    <div class="pr"><span class="price" style="font-size:34px">${kr(tt.total)}</span><span class="save">du sparer ${krs(tt.disc)}</span></div>
    ${tt.total>S.budget*1.1?`<div class="warn">Litt over budsjettet ditt (${krs(S.budget)})</div>`:''}
    ${stockHtml(lev?'lev':'5+').replace('lokalt lager','lokalt lager · satt sammen av teknisk avdeling')}
    <button class="btn ${i===rec?'btn-lime':'btn-ghost'}" onclick="openTier(${i})">Se oppsettet</button></div></div>`;}).join('');
  const td=(c,i)=>`<td class="${i===rec?'rec':''}">${c}</td>`;
  $('cmpWrap').innerHTML=`<table class="cmp"><thead><tr><th>Sammenlign nivåene</th>${u.tiers.map((t,i)=>`<th class="${i===rec?'rec':''}">«${t.name}»${i===rec?' · anbefalt':''}</th>`).join('')}</tr></thead>
    <tbody>${u.cmp.map(r=>`<tr><td>${r[0]}</td>${r.slice(1).map(td).join('')}</tr>`).join('')}
    <tr><td>Pris</td>${u.tiers.map((t,i)=>td(`<b>${kr(tierTotals(i,owned).total)}</b>`,i)).join('')}</tr></tbody></table>`;
}

/* ---------- SETUP ---------- */
function openTier(t,fromHome){
  if(fromHome){S.own=[];S.q2=t;S.budget=S.budget||U().budget.def;}
  const owned=ownedCats();
  S.tier=t;
  S.setup={items:U().tiers[t].items.map(id=>({id,orig:id,on:!owned.includes(P[id].cat),owned:owned.includes(P[id].cat)})),extras:[],last:null};
  applyRules(S.setup.items,S.use);
  renderSetup();go('setup');
}
function calcFor(items,extras){const ids=items.filter(x=>x.on).map(x=>x.id).concat(extras);const sum=ids.reduce((a,id)=>a+P[id].price,0);const disc=Math.round(sum*DISCOUNT/10)*10;return{ids,sum,disc,total:sum-disc,lev:ids.some(id=>P[id].stock==='lev')};}
function setupCalc(){return calcFor(S.setup.items,S.setup.extras);}
const hasWarn=()=>checks(S.setup.items,S.use).some(c=>c.l==='warn');
function afterChange(t,idx){
  const m=applyRules(S.setup.items,S.use);S.setup.last={t,msgs:m,idx};renderSetup();
  const el=idx!=null?document.querySelector('.item.just'):$('sCompat');if(el)el.classList.add('flash');
  return hasWarn();
}
function removeItem(i){const x=S.setup.items[i];x.on=false;const w=afterChange(`Du fjernet ${catOf(x).toLowerCase()}.`,null);toast(w?'Fjernet. Sjekk punktet øverst i oppsettet.':'Fjernet. Resten passer fortsatt sammen.');}
function addBack(i){const x=S.setup.items[i];x.on=true;const w=afterChange(`Du la til ${catOf(x).toLowerCase()} igjen.`,null);toast(w?'Lagt til. Sjekk punktet øverst i oppsettet.':'Lagt til. Alt passer sammen.');}
function addItem(id){
  const items=S.setup.items,ex=items.findIndex(x=>catOf(x)===P[id].cat);
  if(ex>=0){items[ex].id=id;items[ex].on=true;}
  else{const after=items.findIndex(x=>catOf(x)==='Skjerm');items.splice(after+1,0,{id,orig:null,on:true,owned:false,added:true});}
  closeModal();const w=afterChange(`Du la til ${P[id].name}.`,null);toast(w?'Lagt til. Sjekk punktet øverst i oppsettet.':'Lagt til. Alt passer sammen.');
}
function renderSetup(){
  const u=U(),t=u.tiers[S.tier],items=S.setup.items,last=S.setup.last;
  const ch=checks(items,S.use),warns=ch.filter(c=>c.l==='warn'),warnIds=warns.flatMap(w=>w.ids||[]);
  $('sTitle').textContent=`${u.label}-oppsett «${t.name}»`;
  $('sLead').textContent=`Passer til ${t.fits}. Bytt ut eller fjern det du ikke trenger. Prisen oppdateres med en gang, og vi sjekker at resten fortsatt passer.`;
  // Kompatibilitet: hva som passer sammen, sjekket på nytt etter hver endring
  const icon={ok:'✓',info:'i',warn:'!'};
  const sCompat=$('sCompat');sCompat.className='compat'+(warns.length?' warn':'');
  sCompat.innerHTML=`<div class="ch"><span class="bd">${warns.length?'!':chk}</span><div>
      <h3>${warns.length?`Delene kan kobles sammen, men sjekk ${warns.length===1?'ett punkt':warns.length+' punkter'}`:'Garantert kompatibel: alt i oppsettet passer sammen'}</h3>
      <div class="chs">${last?'Sjekket på nytt etter siste endring. '+last.t:'Reglene er satt av teknisk avdeling. Vi sjekker oppsettet på nytt hver gang du bytter eller fjerner noe.'}</div></div></div>
    <ul>${ch.map(c=>`<li class="${c.l}"><i>${icon[c.l]}</i><span>${c.t}${c.fix?` <button class="fix" onclick="${c.fix.act}">${c.fix.label}</button>`:''}</span></li>`).join('')}</ul>
    ${last&&last.msgs.length?`<div class="auto">${last.msgs.map(m=>'<b>Endret automatisk:</b> '+m.t).join('<br>')}</div>`:''}`;
  $('sItems').innerHTML=items.map((x,i)=>{const p=P[x.id];
    if(!x.on){
      if(x.autoOff)return `<div class="owned"><span>Ikke nødvendig: <b style="color:#fff">kabel</b> (ingen skjerm i oppsettet)</span></div>`;
      return `<div class="owned"><span>${x.owned?'Du har fra før':'Fjernet'}: <b style="color:#fff">${p.cat.toLowerCase()}</b></span><button onclick="addBack(${i})">Legg til likevel (${kr(p.price)})</button></div>`;}
    const w=(p.cat==='Kabel'||x.id!==x.orig)?'':((u.why[p.cat]||[])[S.tier]||'');const canSwap=(u.alts[p.cat]||[]).length>1;
    const pill=warnIds.includes(x.id)?`<span class="okpill warn">! Sjekk</span>`:`<span class="okpill">${chk} Passer</span>`;
    const autoTxt=p.cat==='Kabel'?'<div class="why" style="color:#DDEFB0">Velges automatisk ut fra skjermen og PC-en</div>':'';
    const just=last&&last.idx===i;
    const re=just?`<div class="recheck ${warns.length?'warn':''}"><b>Sjekket på nytt:</b> ${warns.length?warns.map(z=>z.t).join(' '):'resten av oppsettet passer fortsatt sammen med det du valgte.'}${last.msgs.length?'<br>'+last.msgs.map(m=>m.t).join('<br>'):''}</div>`:'';
    return `<div class="item ${just?'just':''}"><div class="thumb">${ART[p.art]}</div>
      <div><div class="cat">${p.cat}${pill}</div><b>${p.name}</b><div class="why">${p.spec}${w&&w!==p.spec?' · <span style="color:#DDEFB0">'+w+'</span>':''}</div>${autoTxt}${stockHtml(p.stock)}</div>
      <div class="right"><div class="p">${kr(p.price)}</div>${p.old?`<div class="old" style="margin:0">${kr(p.old)}</div>`:''}
      <div class="acts">${canSwap?`<button class="sbtn" onclick="openSwap(${i})">⇄ Bytt ut</button>`:''}${p.fixed?'':`<button class="sbtn rm" onclick="removeItem(${i})">✕ Fjern</button>`}</div></div>${re}</div>`;}).join('');
  // «Har du husket?»: først det som er ordnet, så valgfrie tillegg for seg
  const cab=onCat(items,'Kabel');
  const fixedRows=u.remember.filter(r=>!r.opt).map(r=>{
    if(r.cable){if(!cab)return '';return `<div class="rem"><span class="cb on">${chk}</span><span><b>${cabName(cab.id)}</b><small>${r.s}</small></span><span class="tag">I oppsettet</span></div>`;}
    return `<div class="rem"><span class="cb on">${chk}</span><span><b>${r.t}</b><small>${r.s}</small></span><span class="tag">${r.tag}</span></div>`;}).join('');
  const optRows=u.remember.filter(r=>r.opt).map(r=>{const p=P[r.opt],on=S.setup.extras.includes(r.opt);
    return `<div class="rem"><span class="cb ${on?'on':''}" onclick="toggleExtra('${r.opt}')" style="cursor:pointer">${chk}</span><span><b>${p.name}</b><small>${r.s}</small></span><button class="tag" onclick="toggleExtra('${r.opt}')">${on?'Lagt til (fjern)':'Legg til '+krs(p.price)}</button></div>`;}).join('');
  $('sRem').innerHTML=`<h3>Har du husket?</h3><p>Dette er ordnet. Du trenger ikke kjøpe noe mer for at oppsettet skal virke.</p>${fixedRows}<div class="remsep">Valgfritt, ikke nødvendig</div>${optRows}`;
  const c=setupCalc();
  $('sSum').innerHTML=`<h3>Samlet pris</h3>
    <div class="sline"><span>Sum enkeltpriser (${c.ids.length} varer)</span><span>${kr(c.sum)}</span></div>
    <div class="savebox"><span>Du sparer 2 % som oppsett</span><span>− ${krs(c.disc)}</span></div>
    <div class="stot"><b>Totalt</b><span class="price">${kr(c.total)}</span></div>
    <p class="rabatt">Rabatten gjelder alt du kjøper i oppsettet. Bytter eller fjerner du deler, får du fortsatt rabatt på resten.</p>
    <div class="ship"><b>Sendes samlet fra lageret i Åmli</b>${c.lev?'En del er på leverandørlager. Alt sendes samlet, normalt innen 6–10 arbeidsdager.':`Alt er på lager. Levert hos deg ${deliveryDate(2)}`}</div>
    <div class="stock ${warns.length?'lev':''}"><span class="dot">${chk}</span>${warns.length?'Sjekk punktet øverst i oppsettet før du kjøper':'Garantert kompatibel: delene passer sammen'}</div>
    <button class="btn btn-lime" onclick="addToCart()" ${c.ids.length?'':'disabled'}>Legg hele oppsettet i handlevogna</button>
    <button class="btn btn-ghost" onclick="toast('Lenke til oppsettet er kopiert')">Del oppsettet (lenke)</button>
    <div class="ctr"><button class="link" onclick="openChat()">Usikker? Snakk med en tekniker</button></div>`;
}
function toggleExtra(id){const e=S.setup.extras;S.setup.extras=e.includes(id)?e.filter(x=>x!==id):[...e,id];renderSetup();}
function openSwap(i){
  const u=U(),x=S.setup.items[i],cat=P[x.id].cat;
  const base=calcFor(S.setup.items,S.setup.extras).sum;
  $('mbox').innerHTML=`<h3>Bytt ut: ${cat.toLowerCase()}</h3><p>Alle alternativene er godkjent av teknisk avdeling. Under hvert valg ser du hvordan det passer med resten av oppsettet ditt.</p>`+
    u.alts[cat].map(id=>{const p=P[id],cur=id===x.id;
      // Prøv byttet på en kopi av oppsettet og se hva som skjer med resten
      const sim=S.setup.items.map(y=>({...y}));sim[i].id=id;sim[i].on=true;
      const msgs=applyRules(sim,S.use),w=checks(sim,S.use).filter(c=>c.l==='warn'),diff=calcFor(sim,S.setup.extras).sum-base;
      const notes=[...w.map(z=>`<span class="fitnote warn">! ${z.s}</span>`),...(cur?[]:msgs.map(m=>`<span class="fitnote ok">✓ ${m.s}</span>`))];
      if(!notes.length&&!cur)notes.push('<span class="fitnote ok">✓ Passer med resten av oppsettet</span>');
      return `<div class="alt ${cur?'cur':''}"><div class="thumb">${ART[p.art]}</div><div><b>${p.name}</b><small>${p.spec}</small>${notes.join('')}${stockHtml(p.stock)}</div>
      <span class="pill ${w.length?'warn':''}">${w.length?'Passer, men …':'Passer'}</span><button class="btn ${cur?'':'btn-lime'}" ${cur?'':`onclick="doSwap(${i},'${id}')"`}>${cur?'Valgt':kr(p.price)+(diff?` <small style="font-weight:700;color:#3F5208">(${signKr(diff)})</small>`:'')}</button></div>`;}).join('')+
    `<div class="mfoot"><button class="btn btn-ghost" onclick="closeModal()">Lukk</button></div>`;
  $('modal').classList.add('on');
}
function doSwap(i,id){const x=S.setup.items[i];x.id=id;x.on=true;closeModal();const w=afterChange(`Du byttet ${P[id].cat.toLowerCase()} til ${P[id].name}.`,i);toast(w?'Byttet. Sjekk punktet i oppsettet.':'Byttet. Alt passer fortsatt sammen.');}
function openChat(){
  $('mbox').innerHTML=`<h3>Snakk med en tekniker</h3><p>I den ferdige løsningen åpnes chat med teknisk avdeling, med oppsettet ditt allerede vedlagt.</p>
  <div class="ship" style="margin:6px 0"><b>Tekniker Kari (Åmli):</b>Hei! Jeg ser du ser på «${U().tiers[S.tier].name}»-oppsettet. Hva lurer du på?</div>
  <div class="mfoot"><button class="btn btn-lime" onclick="closeModal()">OK</button></div>`;$('modal').classList.add('on');}
function openNews(){
  const rows=[
    ['Finne og starte','To trodde inngangen var et kampanjebanner.','Egen knapp «Bygg komplett pakke» i toppmenyen og ny tekst på forsiden.'],
    ['Svare på spørsmålene','To var usikre på hva de trengte, og én savnet et «vet ikke»-valg.','Hjelpetekst med eksempler og valget «Usikker – anbefal for meg».'],
    ['Velge nivå','Forskjellen mellom «God» og «Bedre» var for vag.','«Mot God: …» på hvert nivå og en tabell som sammenligner nivåene.'],
    ['Bytte og fjerne','To var redde for å velge noe som ikke passet, og én fant ikke «Fjern».','Hvert alternativ viser hvordan det passer før du bytter. Etter byttet sjekkes oppsettet på nytt, og kabelen byttes automatisk hvis skjermen trenger en annen. Egne knapper for «Bytt ut» og «Fjern».'],
    ['Windows og sjekklisten','To opplevde «Har du husket?» som mersalg.','Sjekklisten viser først det som er ordnet. Tilleggene står for seg som valgfrie, med nøytral tekst. Én setning forklarer når man trenger egen Windows-lisens.'],
    ['Pris og rabatt','To trodde rabatten forsvant hvis de fjernet en del.','«Du sparer» står rett over totalprisen, med en setning om at rabatten gjelder resten av oppsettet.']];
  $('mbox').innerHTML=`<h3>Hva er nytt i v2?</h3><p>Endringene bygger på brukertesten med seks deltakere (tabell 3 i rapporten).</p>
  <ul class="news">${rows.map(r=>`<li><b>${r[0]}</b><span>Funn: ${r[1]}</span>Endring: ${r[2]}</li>`).join('')}</ul>
  <div class="mfoot"><button class="btn btn-lime" onclick="closeModal()">OK</button></div>`;$('modal').classList.add('on');}
function closeModal(){$('modal').classList.remove('on');}

/* ---------- CART ---------- */
function addToCart(){const c=setupCalc();S.cart=[{title:`${U().label}-oppsett «${U().tiers[S.tier].name}»`,ids:c.ids,sum:c.sum,disc:c.disc,total:c.total,lev:c.lev,use:S.use,tier:S.tier}];
  $('cartN').textContent=c.ids.length;go('cart');toast('Oppsettet ligger i handlevogna');}
function renderCart(){
  if(!S.cart.length){$('cartBody').innerHTML=`<div class="empty">Handlevogna er tom.<br><br><button class="btn btn-lime" onclick="go('home')">Bygg et oppsett</button></div>`;return;}
  const o=S.cart[0];
  $('cartBody').innerHTML=`<div class="grid2"><div class="panel">
    <div class="pack"><div><b>${o.title}</b><small>${o.ids.length} varer, samlet som ett oppsett</small></div><button class="link" onclick="go('setup')">Endre oppsettet</button></div>
    ${o.ids.map(id=>`<div class="item"><div class="thumb">${ART[P[id].art]}</div><div><div class="cat">${P[id].cat}</div><b>${P[id].name}</b>${stockHtml(P[id].stock)}</div><div class="right"><div class="p" style="font-size:18px">${kr(P[id].price)}</div></div></div>`).join('')}
    <div class="cartline" style="color:var(--check);font-weight:700"><span>Oppsettrabatt (2 %)</span><span>− ${krs(o.disc)}</span></div>
    <div class="ship"><b>Én pakke, én leveringsdato.</b>${o.lev?'Hele oppsettet sendes samlet når alt er på lager, normalt innen 6–10 arbeidsdager.':`Hele oppsettet sendes samlet og er hos deg ${deliveryDate(2)}`}</div>
  </div>
  <aside class="sum"><div class="sline"><span>Varer</span><span>${kr(o.sum)}</span></div><div class="sline"><span>Frakt</span><span>0,-</span></div>
    <div class="savebox"><span>Du sparer 2 % som oppsett</span><span>− ${krs(o.disc)}</span></div>
    <div class="stot"><b>Totalt</b><span class="price">${kr(o.total)}</span></div><p style="font-size:12.5px;color:var(--muted2);margin-top:4px">Inkl. mva.</p>
    <p class="rabatt">Fjerner du en del, får du fortsatt rabatt på resten av oppsettet.</p>
    <button class="btn btn-lime" onclick="renderDone();go('done')">Gå til kassen</button>
    <p style="font-size:13px;color:var(--muted2);margin-top:12px">Angrerett: du kan returnere hele oppsettet eller enkeltdeler innen 14 dager.</p></aside></div>`;
}

/* ---------- DONE ---------- */
function renderDone(){
  const o=S.cart[0],u=USES[o.use];
  const scr=o.ids.map(id=>P[id]).find(p=>p.cat==='Skjerm');const hz=scr?(scr.name.match(/(\d+) Hz/)||[])[1]:null;
  const dock=o.ids.map(id=>P[id]).find(p=>p.cat==='Dokk');
  const steps=u.mail.map(s=>s.replace('{hz}',hz?hz+' Hz':'høyeste oppdateringsfrekvens').replace('{dock}',dock?'dokkingstasjonen':'skjermen'));
  $('doneBody').innerHTML=`<div class="panel" style="padding:26px"><h1>Takk for bestillingen!</h1>
    <p style="color:var(--muted2);margin-top:6px">Kassen er ikke med i prototypen. Slik ser e-posten ut som kommer når pakken er sendt (fase 2):</p>
    <div class="mail"><div class="mh"><span style="font-weight:700;font-size:16px"><span style="color:var(--lime)">~</span> multicom</span><span>Pakken din er på vei 📦</span></div>
      <div class="mb"><h3>Kom i gang med ${u.label.toLowerCase()}-oppsettet ditt</h3><ol>${steps.map(s=>`<li>${s}</li>`).join('')}</ol>
      <div class="mbtns"><span class="l">Se video-guide</span><span>Lagret oppsett: kjøp det samme igjen</span></div></div></div>
    <div style="margin-top:20px"><button class="btn btn-lime" onclick="restart()">Tilbake til start</button></div></div>`;
}
function restart(){S.cart=[];$('cartN').textContent='0';S.use='gaming';S.q2=null;S.own=[];S.budget=null;closeModal();renderHome();go('home');}

renderHome();
