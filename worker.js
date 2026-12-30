// Cloudflare Worker: stránka + podpis pasu cez WalletWallet API.
// Potrebný Secret: WW_KEY (kľúč z walletwallet.dev)
const HTML = `<!doctype html><html lang="sk"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1"><title>Moja vstupenka</title>
<style>
*{box-sizing:border-box}body{margin:0;font-family:-apple-system,system-ui,sans-serif;background:#111;color:#fff;padding:16px}
main{max-width:380px;margin:auto}
#card{border-radius:16px;padding:18px;min-height:440px;display:flex;flex-direction:column;justify-content:space-between;color:#fff}
small{display:block;font-weight:700;font-size:12px;text-transform:uppercase}
.row{display:flex;justify-content:space-between;gap:12px;font-size:21px}.row div:last-child,.top{text-align:right}
.qr{background:#fff;color:#000;border-radius:10px;padding:12px;margin:auto;text-align:center;font-weight:600;font-size:13px}
.qr .ph{width:130px;height:130px;display:grid;place-items:center;border:2px dashed #999;margin:0 auto 6px}
label{display:block;margin-top:12px;font-size:13px;color:#aaa}
input,select,button{width:100%;padding:12px;border-radius:10px;border:0;font-size:16px;margin-top:4px}
button{background:#fff;color:#000;font-weight:700;margin-top:18px}
</style></head><body><main>
<div id="card">
 <div class="top"><div style="float:left;font-weight:700" id="pt"></div><small id="pnl"></small><span id="pn"></span></div>
 <div class="row"><div><small id="pml"></small><span id="pm"></span></div><div><small id="pzl"></small><span id="pz"></span></div></div>
 <div class="qr"><div class="ph">QR kód</div><span id="pc"></span></div>
</div>
<form method="post" action="/pass">
<label>Názov<input name="title" value="Moja vstupenka" maxlength="30"></label>
<label>Farba<select name="color"><option value="orange">Oranžová</option><option value="blue">Modrá</option><option value="green">Zelená</option><option value="red">Červená</option><option value="purple">Fialová</option><option value="dark">Tmavá</option></select></label>
<label>Číslo<input name="number" value="00001" maxlength="20"></label>
<label>Meno<input name="name" value="Meno Priezvisko" maxlength="40"></label>
<label>Udalosť<input name="event" value="Názov udalosti" maxlength="40"></label>
<label>Obsah QR kódu<input name="code" value="DEMO-00001" maxlength="200" required></label>
<button>Pridať do Apple Wallet</button>
</form></main>
<script>
const f=document.forms[0],C={orange:'#e8953a',blue:'#2563c9',green:'#23804a',red:'#c0392b',purple:'#7141b5',dark:'#2a2a2e'};
const $=id=>document.getElementById(id);
function u(){const v=n=>f.elements[n].value;$('card').style.background=C[v('color')];
$('pt').textContent=v('title');$('pnl').textContent='Číslo';$('pn').textContent=v('number');
$('pml').textContent='Meno';$('pm').textContent=v('name');$('pzl').textContent='Udalosť';$('pz').textContent=v('event');$('pc').textContent=v('code')}
f.addEventListener('input',u);u();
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
        headerFields: field('Číslo', v('number', 20)),
        secondaryFields: [...field('Meno', v('name')), ...field('Udalosť', v('event'))],
      }),
    });
    const data = await r.json().catch(() => ({}));
    if (!r.ok || !data.applePass) {
      const names = Object.keys(env).map(n => n.includes('ww_') ? '(kľúč je vložený v názve!)' : JSON.stringify(n));
      const info = !key ? 'Worker nevidí WW_KEY. Premenné, ktoré vidí: ' + (names.join(', ') || 'žiadne') + '.'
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
