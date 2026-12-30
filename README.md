# penazenka8

Stránka na vytvorenie vlastnej vstupenky / karty a jej pridanie do Apple Wallet.
Beží ako jeden Cloudflare Worker (`worker.js`). Pas podpisuje služba WalletWallet.

## Spustenie
1. Zaregistruj sa na https://www.walletwallet.dev a získaj API kľúč.
2. V Cloudflare (Workers & Pages) vytvor Worker, vlož obsah `worker.js` a daj Deploy.
3. V nastaveniach Workera pridaj Secret `WW_KEY` s kľúčom. Kľúč nikdy nedávaj do repozitára.
4. Adresu Workera otvor na iPhone v Safari.

Na stránke sú šablóny a generátor QR kódu (knižnica qrcode-generator z cdnjs).

## Poznámky
- Bezplatný plán: 1000 pasov mesačne, obmedzený branding, iba prednastavené farby.
- Údaje z formulára sa posielajú do WalletWallet.
- Stránka nemá prihlásenie, kto pozná adresu, míňa tvoj limit.
- Vytvorená karta nenahrádza oficiálnu permanentku ani vstupenku.
- Zatiaľ otestované iba s napodobeným API, nie so skutočným kľúčom.
