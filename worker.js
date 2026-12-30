// Cloudflare Worker: stránka + podpis pasu cez WalletWallet API.
// Potrebný Secret: WW_KEY (kľúč z walletwallet.dev)
const HTML = `<!doctype html><html lang="sk"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1"><title>Moja vstupenka</title>
<style>
*{box-sizing:border-box}body{margin:0;font-family:-apple-system,system-ui,sans-serif;background:#111;color:#fff;padding:16px}
main{max-width:380px;margin:auto}
#card{color:#fff;border-radius:16px;padding:18px;min-height:440px;display:flex;flex-direction:column;justify-content:space-between;color:#fff}
small{display:block;font-weight:700;font-size:12px;text-transform:uppercase}
.row{display:flex;justify-content:space-between;gap:12px;font-size:21px}.row div:last-child,.top{text-align:right}
.qr{background:#fff;color:#000;border-radius:10px;padding:12px;margin:auto;text-align:center;font-weight:600;font-size:13px}
.qr .ph{width:150px;height:150px;margin:0 auto 6px}.ph svg{width:100%;height:100%}.qr{max-width:100%;overflow-wrap:anywhere}
.two{display:flex;gap:8px}.two button{margin-top:8px;background:#333;color:#fff;font-size:14px}
#tpl{margin:0 0 14px}
.sw{display:flex;justify-content:space-between;margin-top:6px}.sw input{-webkit-appearance:none;appearance:none;width:44px;height:44px;border-radius:50%;margin:0;padding:0;border:2px solid #888;cursor:pointer}
.sw input:checked{border:3px solid #fff;box-shadow:0 0 0 3px #888}
#bg{height:48px;padding:4px}label{color:inherit!important;opacity:.75}
label{display:block;margin-top:12px;font-size:13px;color:#aaa}
input,select,button{width:100%;padding:12px;border-radius:10px;border:0;font-size:16px;margin-top:4px}
button{background:#fff;color:#000;font-weight:700;margin-top:18px}
</style></head><body><main>
<label style="margin-top:0">Šablóna<select id="tpl">
<option value="match">Zápas</option><option value="concert">Koncert</option><option value="season">Permanentka</option>
<option value="loyalty">Vernostná karta</option><option value="contact">Vizitka</option></select></label>
<div id="card">
 <div class="top"><div style="float:left;font-weight:700" id="pt"></div><small id="pnl"></small><span id="pn"></span></div>
 <div class="row"><div><small id="pml"></small><span id="pm"></span></div><div><small id="pzl"></small><span id="pz"></span></div></div>
 <div class="qr"><div class="ph" id="qr"></div><span id="pc"></span></div>
</div>
<form method="post" action="/pass">
<label>Názov<input name="title" value="Moja vstupenka" maxlength="30"></label>
<label>Farba karty</label><div class="sw"><input type="radio" name="color" value="orange" aria-label="Oranžová" title="Oranžová" style="background:#e8953a"><input type="radio" name="color" value="blue" aria-label="Modrá" title="Modrá" style="background:#2563c9"><input type="radio" name="color" value="green" aria-label="Zelená" title="Zelená" style="background:#23804a"><input type="radio" name="color" value="red" aria-label="Červená" title="Červená" style="background:#c0392b"><input type="radio" name="color" value="purple" aria-label="Fialová" title="Fialová" style="background:#7141b5"><input type="radio" name="color" value="dark" aria-label="Tmavá" title="Tmavá" style="background:#2a2a2e"></div>
<label>Pozadie stránky (do Walletu sa neprenáša)<input type="color" id="bg" value="#111111"></label>
<label>Popis čísla<input name="l1" value="Vstupenka č." maxlength="20"></label>
<label><span>Číslo</span><input name="number" value="00001" maxlength="20"></label>
<label>Popis 1. poľa<input name="l2" value="Meno" maxlength="20"></label>
<label><span>Text 1. poľa</span><input name="name" value="Meno Priezvisko" maxlength="40"></label>
<label>Popis 2. poľa<input name="l3" value="Zápas" maxlength="20"></label>
<label><span>Text 2. poľa</span><input name="event" value="Domáci - Hostia" maxlength="40"></label>
<label>Obsah QR kódu<input name="code" value="DEMO-00001" maxlength="200" required></label>
<div class="two"><button type="button" id="gen">Vygenerovať kód</button><button type="button" id="dl">Stiahnuť QR</button></div>
<button>Pridať do Apple Wallet</button>
</form></main>
<script src="https://cdnjs.cloudflare.com/ajax/libs/qrcode-generator/1.4.4/qrcode.min.js"></script>
<script>
const f=document.forms[0],C={orange:'#e8953a',blue:'#2563c9',green:'#23804a',red:'#c0392b',purple:'#7141b5',dark:'#2a2a2e'};
const $=id=>document.getElementById(id);
// šablóna: názov, farba, popis čísla, číslo, popis 1, text 1, popis 2, text 2, predpona kódu
const T={
match:['Zápas','orange','Vstupenka č.','00001','Meno','Meno Priezvisko','Zápas','Domáci - Hostia','MATCH'],
concert:['Koncert','purple','Miesto','A-12','Meno','Meno Priezvisko','Koncert','Názov kapely','LIVE'],
season:['Permanentka','red','Číslo členstva','00170','Meno','Meno Priezvisko','Sezóna','2026/2027','PERM'],
loyalty:['Vernostná karta','green','Číslo karty','1000001','Meno','Meno Priezvisko','Úroveň','Zlatá','CARD'],
contact:['Vizitka','dark','Telefón','+421 900 000 000','Meno','Meno Priezvisko','Pozícia','Firma','WEB']};
const KEYS=['title','color','l1','number','l2','name','l3','event'];
let qr=null;
function u(){const v=n=>f.elements[n].value;$('card').style.background=C[v('color')];
$('pt').textContent=v('title');$('pnl').textContent=v('l1');$('pn').textContent=v('number');
$('pml').textContent=v('l2');$('pm').textContent=v('name');$('pzl').textContent=v('l3');$('pz').textContent=v('event');$('pc').textContent=v('code');
qr=null;$('qr').textContent='';
if(window.qrcode&&v('code')){try{qrcode.stringToBytes=qrcode.stringToBytesFuncs['UTF-8'];
const q=qrcode(0,'M');q.addData(v('code'));q.make();qr=q;$('qr').innerHTML=q.createSvgTag({scalable:true,margin:0});}
catch(e){$('qr').textContent='Text je pridlhý';}}}
function gen(prefix){const a=crypto.getRandomValues(new Uint8Array(6));
f.elements.code.value=prefix+'-'+Array.from(a,x=>'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[x%32]).join('');}
function apply(){const t=T[$('tpl').value];KEYS.forEach((k,i)=>f.elements[k].value=t[i]);gen(t[8]);u();}
$('tpl').addEventListener('change',apply);
$('gen').addEventListener('click',()=>{gen(T[$('tpl').value][8]);u();});
$('dl').addEventListener('click',()=>{if(!qr)return;const n=qr.getModuleCount(),m=10,c=document.createElement('canvas');
c.width=c.height=(n+8)*m;const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height);g.fillStyle='#000';
for(let y=0;y<n;y++)for(let x=0;x<n;x++)if(qr.isDark(y,x))g.fillRect((x+4)*m,(y+4)*m,m,m);
const a=document.createElement('a');a.href=c.toDataURL('image/png');a.download='qr-kod.png';a.click();});
function bg(c){document.body.style.background=c;const n=parseInt(c.slice(1),16);
document.body.style.color=(0.299*(n>>16)+0.587*(n>>8&255)+0.114*(n&255))>150?'#000':'#fff';}
$('bg').addEventListener('input',e=>{bg(e.target.value);try{localStorage.setItem('bg',e.target.value)}catch(x){}});
try{const c=localStorage.getItem('bg');if(c){$('bg').value=c;bg(c)}}catch(x){}
f.addEventListener('input',u);f.addEventListener('change',u);apply();
</script></body></html>`;

export default {
  async fetch(req, env) {
    const path = new URL(req.url).pathname;
    if (req.method !== 'POST' || path !== '/pass')
      return new Response(HTML, { headers: { 'content-type': 'text/html; charset=utf-8' } });
    const f = await req.formData();
    const key = String(env.WW_KEY || '').trim();
    const v = (k, max = 40) => String(f.get(k) || '').slice(0, max);
    const colors = ['orange', 'blue', 'green', 'red', 'purple', 'dark'];
    const field = (label, value) => [{ label, value: value || '-' }];
    const r = await fetch('https://api.walletwallet.dev/api/passes', {
      method: 'POST',
      headers: { 'content-type': 'application/json', authorization: 'Bearer ' + key },
      body: JSON.stringify({
        logoText: v('title', 30),
        colorPreset: colors.includes(v('color')) ? v('color') : 'dark',
        barcodeValue: v('code', 200) || 'DEMO',
        barcodeFormat: 'QR',
        barcodeAltText: v('code', 200),
        headerFields: field(v('l1', 20), v('number', 20)),
        secondaryFields: [...field(v('l2', 20), v('name')), ...field(v('l3', 20), v('event'))],
      }),
    });
    const data = await r.json().catch(() => ({}));
    if (!r.ok || !data.applePass) {
      const info = !key ? 'Worker nevidí WW_KEY.'
        : 'Kľúč: dĺžka ' + key.length + ', začína na ww_live_: ' + (key.startsWith('ww_live_') ? 'áno' : 'NIE') + '.';
      const msg = String(data.error || data.message || '').slice(0, 200).split(key || '\\0').join('***');
      return new Response('Pas sa nepodarilo vytvoriť (' + r.status + '). ' + info + ' ' + msg,
        { status: 502, headers: { 'content-type': 'text/plain; charset=utf-8' } });
    }
    const bytes = Uint8Array.from(atob(data.applePass), c => c.charCodeAt(0));
    return new Response(bytes, { headers: {
      'content-type': 'application/vnd.apple.pkpass',
      'content-disposition': 'attachment; filename="vstupenka.pkpass"',
    } });
  },
};
