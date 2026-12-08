/* Regler for hva som passer sammen (kompatibilitet og automatisk kabelvalg)
 * Oppsettbyggeren v2 – prototype for Multicom (IS-219 gruppe 9). Varer og priser er testdata. */

/* ---------- REGLER: HVA PASSER SAMMEN ----------
   I en ekte versjon ligger disse reglene i oppsettmalene til teknisk avdeling (K6). */
const catOf=x=>P[x.id].cat;
const findCat=(items,cat)=>items.find(x=>catOf(x)===cat);
const onCat=(items,cat)=>{const x=findCat(items,cat);return x&&x.on?x:null;};
const cabName=id=>P[id].name.replace('Deltaco ','').replace(/ 2 m.*$/,'');
const pcName=id=>P[id].name.split(' – ')[0];
const joinNo=a=>a.length<2?a.join(''):a.slice(0,-1).join(', ')+' og '+a[a.length-1];
const cap=t=>t.charAt(0).toUpperCase()+t.slice(1);
const signKr=d=>`${d>=0?'+':'−'}${krs(Math.abs(d))}`;

// Velger riktig kabel ut fra skjerm, PC og dokk. Returnerer det som ble endret automatisk.
function applyRules(items,use){
  const msgs=[],cab=findCat(items,'Kabel');if(!cab)return msgs;
  const mon=onCat(items,'Skjerm'),pc=onCat(items,'PC'),dock=onCat(items,'Dokk'),monAny=findCat(items,'Skjerm');
  let need=cab.id,on=true,why='';
  if(use==='gaming'){
    if(mon){need=P[mon.id].cab;why=need==='g_c3'?`${P[mon.id].rl} med ${P[mon.id].hz} Hz trenger DisplayPort 2.1 for full bildefrekvens`:'skjermen ikke trenger DisplayPort 2.1, og den kabelen er billigere';}
  }else if(use==='office'){
    if(dock){need='o_c2';why='dokken kobles til PC-en med USB-C, som også lader';}
    else if(mon){need=P[mon.id].port==='hdmi'?'o_c1':'o_c2';why=need==='o_c1'?'skjermen kobles med HDMI':'skjermen kobles med USB-C, som også lader PC-en';}
    on=!!(mon||dock||(monAny&&monAny.owned));
  }else{
    if(mon){const noHdmi=pc&&P[pc.id].hdmi===false;need=P[mon.id].port==='usbc'?'s_c3':(noHdmi?'s_c4':'s_c2');
      why=need==='s_c3'?'skjermen kobles med USB-C og lader PC-en':need==='s_c4'?`${pcName(pc.id)} ikke har HDMI-port`:'PC-en har HDMI-port';}
    on=!!mon;
  }
  if(need!==cab.id){const d=P[need].price-P[cab.id].price;
    msgs.push({t:`Kabelen er byttet til ${cabName(need)} fordi ${why} (${signKr(d)}).`,s:`Kabelen byttes til ${cabName(need)} (${signKr(d)})`});cab.id=need;}
  if(on!==cab.on){msgs.push(on?{t:'Kabelen er lagt inn igjen, fordi skjermen trenger den.',s:'Kabelen legges inn igjen'}:{t:'Kabelen er tatt ut, fordi du ikke trenger den uten skjerm.',s:'Kabelen tas ut'});cab.on=on;}
  cab.autoOff=!cab.on;
  return msgs;
}

// Sjekker hvordan delene passer sammen. l = ok, info eller warn.
function checks(items,use){
  const c=[],ok=t=>c.push({l:'ok',t}),info=t=>c.push({l:'info',t}),warn=(t,s,ids,fix)=>c.push({l:'warn',t,s,ids,fix});
  const mon=onCat(items,'Skjerm'),pc=onCat(items,'PC'),cab=onCat(items,'Kabel'),dock=onCat(items,'Dokk');
  const monOwned=!mon&&findCat(items,'Skjerm');
  const per=cats=>items.filter(x=>x.on&&cats.includes(catOf(x))).map(x=>catOf(x).toLowerCase());
  if(use==='gaming'){
    if(pc&&mon){const a=P[pc.id],m=P[mon.id];
      if(m.res>a.lvl)warn(`Skjermen (${m.rl}) kan kobles til, men skjermkortet (${a.gpu}) klarer ikke full bildefrekvens i ${m.rl} i nyere spill. Velg en skjerm i ${['','1080p','1440p'][a.lvl]}, eller en kraftigere PC.`,`PC-en klarer ikke full fart i ${m.rl}`,[pc.id,mon.id]);
      else if(m.res<a.lvl)info(`Skjermkortet (${a.gpu}) klarer mer enn ${m.rl}. Det passer, men du får ikke fullt utbytte av PC-en.`);
      else ok(`Skjermkortet (${a.gpu}) passer til skjermen: ${m.rl} med opptil ${m.hz} Hz.`);}
    if(cab&&mon)ok(`${cabName(cab.id)}en gir full ${P[mon.id].hz} Hz fra skjermkortet til skjermen.`);
    else if(cab)ok('Du har skjerm fra før: koble den til skjermkortet med DisplayPort-kabelen.');
    const p=per(['Tastatur','Mus','Headset']);if(p.length)ok(`${cap(joinNo(p))} kobles rett til PC-en. Ingen ekstra programvare trengs.`);
    if(pc)ok('Windows 11 Home er installert på PC-en.');
  }
  if(use==='office'){
    if(mon){const port=P[mon.id].port;
      if(port==='dual'){if(dock)ok('Dokken driver begge skjermene med én kabel fra PC-en.');
        else warn('To skjermer trenger to skjermutganger. Med en dokk kobler du begge skjermene til PC-en med én kabel.','Trenger dokk for to skjermer',[mon.id],{label:`Legg til ${P.o_d2.name} (+${krs(P.o_d2.price)})`,act:"addItem('o_d2')"});}
      else if(port==='usbc')ok(dock?'Skjermen kobles til dokken med USB-C.':'Skjermen kobles til PC-en med USB-C-kabelen og lader PC-en samtidig.');
      else ok(dock?'Skjermen kobles til dokken med HDMI.':'Skjermen kobles til PC-en med HDMI-kabelen i oppsettet.');}
    else if(monOwned)ok('Du har skjerm fra før. Kabelen i oppsettet kobler den til PC-en.');
    if(dock)ok('Dokken lader PC-en og gir skjerm, nettverk og USB gjennom én kabel.');
    const p=per(['Tastatur og mus','Webkamera','Headset']);if(p.length)ok(`${cap(joinNo(p))} kobles med USB eller trådløst og virker i Teams uten ekstra programvare.`);
    if(pc)ok(`${P[pc.id].os} er installert på PC-en.`);
  }
  if(use==='school'){
    if(mon&&pc){const port=P[mon.id].port;
      if(port==='usbc')ok('Skjermen kobles med USB-C og lader PC-en samtidig.');
      else if(P[pc.id].hdmi===false)ok(`${pcName(pc.id)} har ikke HDMI, så skjermen kobles med USB-C til HDMI-kabelen.`);
      else ok('Skjermen kobles til PC-en med HDMI-kabelen.');}
    const b=onCat(items,'Sekk'),nr=n=>String(n).replace('.',',');
    if(b&&pc){const inch=P[pc.id].inch,max=P[b.id].max;
      if(inch<=max)ok(`PC-en (${nr(inch)}") får plass i laptoprommet i sekken (opptil ${nr(max)}").`);
      else warn(`PC-en (${nr(inch)}") er for stor for sekken (opptil ${nr(max)}").`,'For stor for sekken',[pc.id,b.id]);}
    const p=per(['Mus','Headset']).map(x=>x==='headset'?'hodetelefonene':'musa');
    if(p.length&&pc)ok(`${cap(joinNo(p))} kobles med Bluetooth og virker med ${P[pc.id].os}.`);
    if(pc)ok(`${P[pc.id].os} er installert.`);
  }
  return c;
}
