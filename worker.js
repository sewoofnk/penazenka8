// Cloudflare Worker: editor pasu + podpis cez WalletWallet API (bezplatné polia).
// Potrebný Secret: WW_KEY (kľúč z walletwallet.dev)
const HTML = `<!doctype html><html lang="sk"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1"><title>Moja peňaženka</title>
<style>
*{box-sizing:border-box}
body{margin:0;font-family:-apple-system,system-ui,sans-serif;background:#f4f4f6;color:#17171a;padding:14px}
h1{font-size:20px;margin:0}
form{max-width:900px;margin:auto;display:grid;gap:14px;grid-template-columns:minmax(0,1fr)}
.head{display:flex;justify-content:space-between;align-items:center;gap:10px}
.go{background:#111;color:#fff;border:0;border-radius:99px;padding:12px 18px;font-size:15px;font-weight:700}
.panel{background:#fff;color:#17171a;border:1px solid #ddd;border-radius:16px;padding:14px}
.tabs{display:flex;gap:4px;border-bottom:1px solid #eee;margin-bottom:6px}
.tabs button{background:none;border:0;border-bottom:2px solid transparent;padding:10px 14px;font-size:15px;color:#777}
.tabs button.on{color:#111;border-color:#111;font-weight:700}
label,.lab{display:block;margin-top:14px;font-size:13px;font-weight:600}
.lab{display:flex;justify-content:space-between;align-items:center}
small.hint{display:block;color:#777;font-size:12px;margin-top:4px;font-weight:400}
input,select,textarea{width:100%;padding:11px 14px;border-radius:12px;border:0;background:#f1f1f3;color:#111;font:inherit;font-size:16px;margin-top:5px}
.row{display:grid;grid-template-columns:1fr 1fr 40px;gap:8px;align-items:center}
.ic{width:36px;height:36px;border-radius:50%;border:1px solid #ddd;background:#fff;color:#111;font-size:18px;margin-top:5px}
.lab .ic{margin:0}
.sw{display:flex;justify-content:space-between;margin-top:8px}
.sw input{-webkit-appearance:none;appearance:none;width:42px;height:42px;border-radius:50%;margin:0;padding:0;border:2px solid #fff;box-shadow:0 0 0 1px #ccc}
.sw input:checked{box-shadow:0 0 0 3px #111}
.check{display:flex;gap:8px;align-items:center}.check input{width:20px;height:20px;margin:0}
#bg{height:48px;padding:4px}
.sec{width:100%;margin-top:10px;padding:11px;border-radius:12px;border:1px solid #ddd;background:#fff;color:#111;font-weight:600}
.phone{width:100%;max-width:300px;margin:auto;border:8px solid #d9d9de;border-radius:40px;background:#fff;padding:14px 10px 24px}
.notch{width:90px;height:24px;border-radius:99px;background:#111;margin:0 auto 14px}
#card{border-radius:12px;padding:12px;min-height:350px;color:#fff;display:flex;flex-direction:column;gap:18px;overflow:hidden;overflow-wrap:anywhere}
.top,.fields{display:flex;justify-content:space-between;gap:8px}
#pt{font-weight:700;font-size:14px}
.f small{display:block;font-size:9px;font-weight:700;text-transform:uppercase;opacity:.8}
.f span{font-size:13px}#ph{display:flex;gap:10px;text-align:right}
#pp .f span{font-size:26px}#ps .f span{font-size:15px}#ps .f:last-child:not(:first-child){text-align:right}
.qr{background:#fff;color:#111;border-radius:8px;padding:10px;margin:auto auto 0;text-align:center;font-size:11px;max-width:100%}
.qr canvas{display:block;margin:0 auto 4px;max-width:100%;height:auto;max-height:130px}
#side{align-self:start}
@media(min-width:760px){form{grid-template-columns:minmax(0,1fr) 320px}.head{grid-column:1/-1}.panel{grid-column:1;grid-row:2}#side{grid-column:2;grid-row:2;position:sticky;top:14px}}
[hidden]{display:none!important}
</style></head><body>
<form method="post" action="/pass">
<div class="head"><h1>Upraviť pas</h1><button class="go">Pridať do Apple Wallet</button></div>
<div id="side">
<div class="phone"><div class="notch"></div><div id="card">
 <div class="top"><div id="pt"></div><div id="ph"></div></div>
 <div class="fields" id="pp"></div>
 <div class="fields" id="ps"></div>
 <div class="qr"><canvas id="qr"></canvas><span id="pc"></span></div>
</div></div>
<small class="hint" style="text-align:center">Náhľad je orientačný, presné rozloženie určuje Apple Wallet.</small>
</div>
<div class="panel">
<div class="tabs"><button type="button" class="on" data-t="t1">Obsah</button><button type="button" data-t="t2">Kód</button><button type="button" data-t="t3">Vzhľad</button></div>
<div id="t1">
<label>Šablóna<select id="tpl"><option value="match">Zápas</option><option value="concert">Koncert</option><option value="season">Permanentka</option><option value="loyalty">Vernostná karta</option><option value="contact">Vizitka</option></select></label>
<label>Text loga<input name="title" maxlength="30"><small class="hint">Text vľavo hore</small></label>
<label>Názov organizácie (nepovinné)<input name="org" maxlength="64"></label>
<div data-list="h" data-max="3" data-title="Polia vpravo hore"></div>
<div data-list="p" data-max="1" data-title="Hlavné pole (veľký text)"></div>
<div data-list="s" data-max="4" data-title="Vedľajšie polia"></div>
<div data-list="b" data-max="10" data-title="Zadná strana pasu"></div>
<label>Popis pre čítačku obrazovky<input name="desc" maxlength="128"></label>
<label class="check"><input type="checkbox" name="share" value="1">Povoliť zdieľanie pasu</label>
</div>
<div id="t2" hidden>
<label>Typ kódu<select name="format"><option value="QR">QR</option><option value="PDF417">PDF417</option><option value="Aztec">Aztec</option><option value="Code128">Code128 (čiarový)</option></select></label>
<label>Obsah kódu<textarea name="code" rows="3" maxlength="1024" required></textarea><small class="hint">Riadky ostanú zachované, napr. pre vizitku (vCard). Najviac 1024 znakov.</small></label>
<label class="check"><input type="checkbox" name="altOn" value="1" checked>Vlastný text pod kódom</label>
<input name="alt" maxlength="64" aria-label="Text pod kódom" placeholder="Prázdne = obsah kódu">
<button type="button" class="sec" id="gen">Vygenerovať náhodný kód</button>
<button type="button" class="sec" id="dl">Stiahnuť kód ako obrázok</button>
<label>Platnosť<select name="expmode"><option value="">Bez obmedzenia</option><option value="date">Do dátumu</option><option value="days">Počet dní</option></select></label>
<input type="date" name="expires" aria-label="Platí do" hidden>
<input type="number" name="days" min="1" max="3650" value="30" aria-label="Počet dní" hidden>
</div>
<div id="t3" hidden>
<div class="lab">Farba karty</div><div class="sw" id="sw"></div>
<label>Pozadie stránky (do Walletu sa neprenáša)<input type="color" id="bg" value="#f4f4f6"></label>
</div>
</div>
</form>
<script src="https://cdn.jsdelivr.net/npm/bwip-js@4.5.1/dist/bwip-js-min.js"></script>
<script>
const f=document.forms[0],$=id=>document.getElementById(id);
const C=[['orange','#e8953a','Oranžová'],['blue','#2563c9','Modrá'],['green','#23804a','Zelená'],['red','#c0392b','Červená'],['purple','#7141b5','Fialová'],['dark','#2a2a2e','Tmavá']];
function el(tag,props){return Object.assign(document.createElement(tag),props||{});}
C.forEach(c=>{const i=el('input',{type:'radio',name:'color',value:c[0],title:c[2]});i.setAttribute('aria-label',c[2]);i.style.background=c[1];$('sw').append(i);});
const lists={};
document.querySelectorAll('[data-list]').forEach(box=>{
const k=box.dataset.list,max=+box.dataset.max,head=el('div',{className:'lab',textContent:box.dataset.title}),rows=el('div');
const plus=el('button',{type:'button',className:'ic',textContent:'+'});plus.setAttribute('aria-label','Pridať pole: '+box.dataset.title);
head.append(plus);box.append(head,rows);
function add(l,v){if(rows.children.length>=max)return;const r=el('div',{className:'row'});
const a=el('input',{name:k+'l',placeholder:'Popis',value:l||'',maxLength:64}),b=el('input',{name:k+'v',placeholder:'Hodnota',value:v||'',maxLength:k==='b'?500:256});
const x=el('button',{type:'button',className:'ic',textContent:'×'});x.setAttribute('aria-label','Odstrániť pole');
x.onclick=()=>{r.remove();plus.disabled=false;u();};r.append(a,b,x);rows.append(r);plus.disabled=rows.children.length>=max;}
plus.onclick=()=>{add();u();};
lists[k]={add,rows,clear(){rows.textContent='';plus.disabled=false;}};});
// šablóna: názov, farba, popis čísla, číslo, popis 1, text 1, popis 2, text 2, predpona kódu
const T={
match:['Zápas','orange','Vstupenka č.','00001','Meno','Meno Priezvisko','Zápas','Domáci - Hostia','MATCH'],
concert:['Koncert','purple','Miesto','A-12','Meno','Meno Priezvisko','Koncert','Názov kapely','LIVE'],
season:['Permanentka','red','Číslo členstva','00170','Meno','Meno Priezvisko','Sezóna','2026/2027','PERM'],
loyalty:['Vernostná karta','green','Číslo karty','1000001','Meno','Meno Priezvisko','Úroveň','Zlatá','CARD'],
contact:['Vizitka','dark','Telefón','+421 900 000 000','Meno','Meno Priezvisko','Pozícia','Firma','WEB']};
function preview(k,id){$(id).textContent='';[...lists[k].rows.children].forEach(r=>{const i=r.querySelectorAll('input');
if(!i[1].value)return;const d=el('div',{className:'f'});d.append(el('small',{textContent:i[0].value}),el('span',{textContent:i[1].value}));$(id).append(d);});}
let ok=false;
function draw(){const v=f.elements.code.value,fmt=f.elements.format.value,c=$('qr');ok=false;
const on=f.elements.altOn.checked;f.elements.alt.hidden=!on;$('pc').textContent=on?(f.elements.alt.value||v):'';
const em=f.elements.expmode.value;f.elements.expires.hidden=em!=='date';f.elements.days.hidden=em!=='days';c.width=c.height=0;if(!v||!window.bwipjs)return;
try{bwipjs.toCanvas(c,{bcid:{QR:'qrcode',PDF417:'pdf417',Aztec:'azteccode',Code128:'code128'}[fmt],text:v,scale:4,paddingwidth:4,paddingheight:4,backgroundcolor:'FFFFFF'});ok=true;}
catch(e){c.width=c.height=0;$('pc').textContent='Tento text sa do kódu '+fmt+' nedá zapísať';}}
function u(){const col=C.find(c=>c[0]===f.elements.color.value)||C[5];$('card').style.background=col[1];
$('pt').textContent=f.elements.title.value;preview('h','ph');preview('p','pp');preview('s','ps');draw();}
function gen(){const a=crypto.getRandomValues(new Uint8Array(6));
f.elements.code.value=T[$('tpl').value][8]+'-'+Array.from(a,x=>'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[x%32]).join('');}
function apply(){const t=T[$('tpl').value];f.elements.title.value=t[0];f.elements.color.value=t[1];
Object.values(lists).forEach(l=>l.clear());lists.h.add(t[2],t[3]);lists.s.add(t[4],t[5]);lists.s.add(t[6],t[7]);gen();u();}
$('tpl').addEventListener('change',apply);
$('gen').addEventListener('click',()=>{gen();u();});
$('dl').addEventListener('click',()=>{if(!ok)return;const a=el('a',{href:$('qr').toDataURL('image/png'),download:'kod.png'});a.click();});
document.querySelectorAll('.tabs button').forEach(b=>b.onclick=()=>{document.querySelectorAll('.tabs button').forEach(x=>{x.classList.toggle('on',x===b);$(x.dataset.t).hidden=x!==b;});});
function bg(c){document.body.style.background=c;const n=parseInt(c.slice(1),16);
document.body.style.color=(0.299*(n>>16)+0.587*(n>>8&255)+0.114*(n&255))>150?'#17171a':'#fff';}
$('bg').addEventListener('input',e=>{bg(e.target.value);try{localStorage.setItem('bg',e.target.value)}catch(x){}});
try{const c=localStorage.getItem('bg');if(c){$('bg').value=c;bg(c)}}catch(x){}
f.addEventListener('input',e=>{if(e.target.id!=='tpl')u();});f.addEventListener('change',e=>{if(e.target.id!=='tpl')u();});
// kód môže byť na skrytej karte, preto prázdne pole otvorí kartu Kód
f.elements.code.addEventListener('invalid',()=>document.querySelector('[data-t=t2]').click());
apply();
</script></body></html>`;

const text = (status, msg) => new Response(msg, { status, headers: { 'content-type': 'text/plain; charset=utf-8' } });

export default {
  async fetch(req, env) {
    const path = new URL(req.url).pathname;
    if (req.method !== 'POST' || path !== '/pass')
      return new Response(HTML, { headers: { 'content-type': 'text/html; charset=utf-8' } });
    const f = await req.formData();
    const key = String(env.WW_KEY || '').trim();
    if (!key) return text(500, 'Worker nevidí WW_KEY. Pridaj ho v Runtime variables and secrets.');
    const v = (k, max) => String(f.get(k) || '').trim().slice(0, max);
    const fields = (k, max, size = 256) => {
      const labels = f.getAll(k + 'l'), values = f.getAll(k + 'v');
      return values.map((value, i) => ({ label: String(labels[i] || '').slice(0, 64), value: String(value).slice(0, size) }))
        .filter(x => x.value.trim()).slice(0, max);
    };
    const colors = ['orange', 'blue', 'green', 'red', 'purple', 'dark'];
    const formats = ['QR', 'PDF417', 'Aztec', 'Code128'];
    const code = v('code', 1024).split(String.fromCharCode(13)).join('') || 'DEMO';
    const body = {
      logoText: v('title', 30),
      colorPreset: colors.includes(v('color', 10)) ? v('color', 10) : 'dark',
      barcodeValue: code,
      barcodeFormat: formats.includes(v('format', 10)) ? v('format', 10) : 'QR',
      headerFields: fields('h', 3),
      primaryFields: fields('p', 1),
      secondaryFields: fields('s', 4),
      backFields: fields('b', 10, 500),
      sharingProhibited: f.get('share') !== '1',
    };
    if (v('org', 64)) body.organizationName = v('org', 64);
    if (v('desc', 128)) body.description = v('desc', 128);
    if (f.get('altOn') === '1') body.barcodeAltText = v('alt', 64) || code.slice(0, 64);
    const days = Math.floor(Number(v('days', 4)));
    if (v('expmode', 4) === 'days' && days >= 1 && days <= 3650) body.expirationDays = days;
    if (v('expmode', 4) === 'date' && /^\d{4}-\d{2}-\d{2}$/.test(v('expires', 10))) body.expirationDate = v('expires', 10) + 'T23:59:00Z';
    const r = await fetch('https://api.walletwallet.dev/api/passes', {
      method: 'POST',
      headers: { 'content-type': 'application/json', authorization: 'Bearer ' + key },
      body: JSON.stringify(body),
    });
    const data = await r.json().catch(() => ({}));
    if (!r.ok || !data.applePass) {
      const msg = String(data.error || data.message || '').slice(0, 300).split(key).join('***');
      return text(502, 'Pas sa nepodarilo vytvoriť (' + r.status + '). ' + msg);
    }
    const bytes = Uint8Array.from(atob(data.applePass), c => c.charCodeAt(0));
    return new Response(bytes, { headers: {
      'content-type': 'application/vnd.apple.pkpass',
      'content-disposition': 'attachment; filename="vstupenka.pkpass"',
    } });
  },
};
