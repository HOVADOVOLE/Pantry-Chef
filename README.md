# PantryChef 🍳

**PantryChef** je inteligentní kulinářský ekosystém poháněný umělou inteligencí, který transformuje vaše domácí suroviny v profesionální recepty. Aplikace kombinuje multimodální analýzu obrazu s pokročilou orchestrací LLM pro maximální efektivitu v kuchyni.

## ✨ Klíčové funkce

- 🤖 **AI Recipe Generation:** Generování personalizovaných receptů na základě aktuálních zásob pomocí **Gemini 2.5 Flash**.
- 📸 **AI Vision (Multimodalita):** Automatické rozpoznávání surovin z fotografie lednice nebo nákupu.
- ⚡ **Semantic Cache:** Inteligentní kešování receptů pro bleskovou odezvu a úsporu API limitů.
- 📱 **Kitchen-Ready UI:** Speciální "Step-by-Step" režim s implementovaným **Wake Lock API**, které udrží displej zapnutý během vaření.
- 🍏 **Chytrá Spíž:** Kategorizace surovin, sledování množství a správa zásob v reálném čase.
- 👥 **Komunitní Inspirace:** Veřejný feed receptů s možností lajkování a realtime synchronizací.
- 🌙 **Moderní Dark Mode:** Plně optimalizované rozhraní v břidlicových tónech pro pohodlné používání v jakýchkoli světelných podmínkách.

## 🛠️ Technologický Stack

- **Frontend:** React 19, TypeScript, Vite
- **Styling:** Tailwind CSS, DaisyUI (Custom Themes)
- **Backend & Auth:** Supabase (PostgreSQL, Edge Functions, RLS)
- **AI Orchestrace:** Google Gemini 2.5 Flash SDK
- **State Management:** Zustand (s persistencí)
- **Ikony:** Lucide-react
- **Lokalizace:** i18next (CZ / EN)

## 🚀 Rychlý Start

### Prerekvizity
- Node.js (v18+)
- Supabase CLI
- Google Gemini API Key

### Instalace

1. **Klonování repozitáře:**
   ```bash
   git clone https://github.com/vinsdominik/PantryChef.git
   cd PantryChef
   ```

2. **Instalace závislostí:**
   ```bash
   npm install
   ```

3. **Konfigurace prostředí:**
   Vytvořte soubor `.env.local` a doplňte své Supabase údaje:
   ```env
   VITE_SUPABASE_URL=vase_url
   VITE_SUPABASE_ANON_KEY=vas_anon_key
   ```

4. **Edge Functions:**
   Nastavte Gemini API klíč v Supabase:
   ```bash
   supabase secrets set GEMINI_API_KEY=vas_klic
   ```

5. **Spuštění vývojového serveru:**
   ```bash
   npm run dev
   ```

## 🏗️ Architektura

Projekt využívá **Serverless architekturu** postavenou na Supabase Edge Functions. AI logika je izolována od klienta, což zajišťuje bezpečnost API klíčů a umožňuje implementaci pokročilých funkcí jako je **Semantic Cache** (hashování vstupních parametrů pro unikátní kombinace surovin).

## 📄 Licence

Tento projekt je licencován pod [MIT License](LICENSE).

---
Vytvořil s láskou k jídlu a kódu **Dominik Vinš**.