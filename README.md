# Barunky Knižní Archív

Osobní knihovna pro Barunku – 3D poličky, série s vlastními štítky, hodnocení hvězdičkami,
plamínky a slzičkami, roky 2024–2027, grafy, fotky obálek a ukládání do PostgreSQL.
Všechno v češtině, navržené jako aplikace do telefonu (PWA).

> **Proč nejde otevřít odkaz z náhledu v telefonu?**
> Náhled v této platformě je chráněný přístupovým tokenem, který se posílá jen uvnitř
> platformy. Na telefonu proto vrací `403 MISSING TRAFFIC ACCESS TOKEN`.
> Aby aplikace fungovala jako normální aplikace v telefonu, je potřeba ji jednou
> publikovat na internetu – nejjednodušeji zdarma přes **Vercel** + databázi **Neon**.

---

## 1) Co budete potřebovat

- Účet na [GitHubu](https://github.com) (zdarma) – úložiště kódu
- Účet na [Vercelu](https://vercel.com) (zdarma) – hostování aplikace, přihlaste se přes GitHub
- Účet na [Neonu](https://neon.tech) (zdarma) – PostgreSQL databáze
- ZIP s projektem (`barunky-knizni-archiv.zip`), který stáhnete v aplikaci v panelu ⓘ

Doba: ~10 minut. Vše zdarma.

## 2) Nahrajte kód na GitHub

1. Na GitHubu klikněte na **New repository**, název např. `barunky-knizni-archiv`,
   zvolte **Private** a potvrďte **Create repository**.
2. Na stránce prázdného repozitáře klikněte na **uploading an existing file**.
3. Rozbalte ZIP na počítači a přetáhněte do okna **všechny soubory a složky**
   (`src`, `public`, `package.json`, `package-lock.json`, `tsconfig.json`,
   `next.config.ts`, `postcss.config.mjs`, `eslint.config.mjs`,
   `drizzle.config.json`, `.env.example`, `README.md`).
4. Klikněte na **Commit changes**.

> Nevkládejte soubor `.env` ani `node_modules` – nejsou potřeba.

## 3) Vytvořte databázi na Neonu

1. Přihlaste se na [neon.tech](https://neon.tech) a klikněte na **Create project**.
2. Jméno např. `barunky`, region **Europe (Frankfurt)**.
3. Zkopírujte si **Connection string** (začíná `postgresql://...`).
   Pokud obsahuje `?sslmode=require`, nechte ho tam.

## 4) Nasaďte na Vercel

1. Na [vercel.com](https://vercel.com) klikněte na **Add New… → Project**.
2. Vyberte svůj GitHub repozitář `barunky-knizni-archiv` → **Import**.
3. V části **Environment Variables** přidejte:
   - **Name:** `DATABASE_URL`
   - **Value:** váš connection string z Neonu
4. Klikněte na **Deploy** a počkejte na „Congratulations“.
5. Zkopírujte si adresu aplikace, např. `https://barunky-knizni-archiv.vercel.app`.

## 5) Připravte databázové tabulky (jedno kliknutí)

Otevřete v prohlížeči:

```
https://VASE-ADRESA.vercel.app/api/setup
```

Uvidíte `{"ok":true,...}` – tabulky jsou vytvořené a je nahraná ukázková knihovna.
Kontrola: `https://VASE-ADRESA.vercel.app/api/health` musí vrátit `{"ok":true}`.

## 6) Nainstalujte aplikaci do telefonu (Android)

1. Otevřete adresu z Vercelu v **Chrome** (ne v prohlížeči Instagramu/Facebooku).
2. Klepněte na **⋮** vpravo nahoře.
3. Zvolte **Nainstalovat aplikaci** (nebo **Přidat na plochu**).
4. Potvrďte – na ploše se objeví zlatá ikona **Knížní Archív**.

Aplikace se otevře na celou obrazovku, bez adresního řádku, a funguje jako běžná aplikace.
Data jsou uložená v databázi, takže přežijí zavření aplikace i telefonu.

## 7) Přenesení knihovny z náhledu

V původní aplikaci (náhled tady v platformě) otevřete ⓘ → **Stáhnout zálohu knihovny**.
Získáte JSON se všemi knížkami a sériemi. Na nové adrese přidejte knížky ručně – ukázková
data se nahrají jen do úplně prázdné databáze, takže můžete klidně začít s čistou knihovnou.

---

## Lokální spuštění (pro vývojáře)

```bash
npm install
cp .env.example .env      # doplňte DATABASE_URL
npx drizzle-kit push      # vytvoří tabulky
npm run dev               # http://localhost:3000
```

Produkční build: `npm run build && npm start`.

## Technologie

Next.js 16 (App Router) · React 19 · TypeScript · Tailwind CSS 4 · Drizzle ORM · PostgreSQL
PWA: `manifest.webmanifest`, service worker `/sw.js`, instalace na plochu.

## Struktura

```
src/app/            stránky, API routes (/api/books, /api/series, /api/export, /api/setup)
src/components/     AppShell, knihovna, série, roky, grafy, formuláře, 3D knížky
src/lib/            typy, žánry, hledání, barvy z obálky, serverová logika
src/db/             Drizzle schéma a připojení
public/             ikony, obálky, lesní pozadí, service worker
```
