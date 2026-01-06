# **Technická Analýza a Implementační Strategie Projektu PantryChef: Architektura, Vývoj a Škálovatelnost MVP**

## **1\. Manažerské shrnutí a definice rozsahu projektu**

### **1.1 Úvod a kontext vývoje**

Vstupujeme do éry, kdy integrace generativní umělé inteligence (GenAI) do spotřebitelských aplikací přestává být luxusním doplňkem a stává se standardním očekáváním uživatelů. Projekt **PantryChef** představuje archetyp moderní "AI-native" aplikace, která řeší klasický problém – efektivní využití domácích surovin – pomocí nejnovějších technologií velkých jazykových modelů (LLM). Zadání projektu je definováno dvěma kritickými parametry: technologickým stackem (React, Supabase, Gemini AI) a extrémně agresivním časovým rámcem jednoho týdne (7 dní).

Tato technická zpráva slouží jako komplexní průvodce pro vývojový tým i technický management. Jejím cílem není pouze povrchní popis funkcionalit, nýbrž hloubková analýza architektonických rozhodnutí, která musí být učiněna v prvních 24 hodinách projektu, aby byl termín splnitelný. Vzhledem k časovému omezení se celý návrh řídí filozofií "radikální pragmatičnosti" a principem Pareta (80/20), kdy se soustředíme na 20 % funkcionality přinášející 80 % hodnoty, přičemž ale nesmíme kompromitovat bezpečnost a budoucí rozšiřitelnost systému.

V kontextu současného trhu, kde se AI modely vyvíjejí týdenní rychlostí, je volba Google Gemini 1.5 Flash strategickým krokem, který vyvažuje cenu, rychlost a kontextové okno. Spojení s Supabase jakožto Backend-as-a-Service (BaaS) platformou eliminuje potřebu správy infrastruktury, což je pro týdenní sprint nezbytné. React na frontendové straně pak zajišťuje reaktivitu a modulární design, který je pro moderní SPA (Single Page Applications) nezbytný.

### **1.2 Definice Minimum Viable Product (MVP)**

Pro úspěšné dodání projektu v takto krátkém čase je nutné rigorózně definovat rozsah MVP. Jakákoliv funkce, která není kritická pro hlavní smyčku hodnoty (Core Value Loop), musí být odložena. Hlavní smyčka hodnoty PantryChef je definována následovně:

1. **Vstup:** Uživatel zadá suroviny, které má k dispozici (textově nebo výběrem).  
2. **Proces:** Systém analyzuje vstup, kontextualizuje ho s kulinářskými znalostmi LLM a generuje validní recept.  
3. **Výstup:** Uživatel obdrží strukturovaný recept, který může uložit nebo podle něj vařit.

Z technického hlediska to implikuje následující moduly:

* **Identity Management:** Jednoduchá registrace a autentizace pro ukládání historie.  
* **Pantry Management:** CRUD (Create, Read, Update, Delete) operace nad databází surovin.  
* **AI Orchestration Layer:** Bezpečné rozhraní pro komunikaci s Gemini API, ošetření chyb a validace výstupů.  
* **Persistence Layer:** Ukládání vygenerovaných receptů.

Všechny ostatní funkce, jako je sociální sdílení, generování obrázků jídla, integrace s e-shopy pro nákup chybějících surovin nebo složité filtrování podle mikronutričních hodnot, spadají do fáze "Post-MVP" a v této zprávě budou řešeny v sekci o rozšiřitelnosti.

### **1.3 Analýza rizik a mitigační strategie**

Týdenní vývojový cyklus s sebou nese specifická rizika. Nejvýznamnějším technickým rizikem je **integrace s externím API (Gemini)**. LLM jsou ze své podstaty nedeterministické. To znamená, že na stejný vstup mohou generovat různé výstupy, a co je horší, mohou generovat výstupy, které neodpovídají očekávanému formátu (např. JSON). Pokud aplikace spoléhá na to, že AI vrátí pole objektů, ale AI vrátí textový úvod ("Zde jsou vaše recepty..."), aplikace se zhroutí.

Dalším rizikem je **Rate Limiting**. Ve Free Tieru Google Gemini API existují striktní limity na počet požadavků za minutu (RPM) a za den (RPD). Při vývoji a testování může dojít k rychlému vyčerpání těchto limitů, což zastaví vývoj. Zpráva proto navrhuje implementaci cachovacích mechanismů a defenzivního programování.

## ---

**2\. Frontendová architektura a strategie UI/UX**

Volba Reactu je v zadání pevně dána, avšak ekosystém Reactu je rozsáhlý a volba konkrétních knihoven a meta-frameworků rozhodne o rychlosti vývoje. V roce 2025/2026 se standardem pro rychlý vývoj stává **Vite** oproti staršímu Create React App nebo komplexnějšímu Next.js (pokud není striktně vyžadováno SSR pro SEO v první fázi). Pro PantryChef, který je primárně dynamickou aplikací za přihlášením, je Vite ideální volbou díky své rychlosti buildu a Hot Module Replacement (HMR).

### **2.1 Analýza UI knihoven: daisyUI vs. shadcn/ui**

Jedním z klíčových rozhodnutí, které musíme učinit okamžitě, je volba komponentní knihovny. Výzkumná data 1 nám poskytují detailní srovnání dvou dominantních hráčů na trhu: **daisyUI** a **shadcn/ui**. Toto rozhodnutí není jen o estetice, ale o fundamentálním přístupu k vývoji a údržbě kódu.

#### **2.1.1 shadcn/ui: Architektura vlastnictví**

Knihovna shadcn/ui získala v posledních letech obrovskou popularitu díky svému přístupu "copy-paste architecture".3 Nejde o klasickou knihovnu distribuovanou přes npm, ale o sadu komponent, které si vývojář zkopíruje přímo do svého projektu. To poskytuje maximální kontrolu a flexibilitu. Je postavena na **Radix UI** (headless komponenty zajišťující přístupnost) a **Tailwind CSS**.

Ačkoliv je shadcn/ui považována za standard pro moderní React aplikace, pro týdenní projekt nese značná rizika:

* **Vysoká vstupní bariéra:** Vyžaduje instalaci mnoha závislostí (až 159 balíčků při plné instalaci 1) a konfiguraci souborů components.json, tailwind.config.js atd.  
* **Časová náročnost:** Každou komponentu je nutné přidat příkazem CLI a následně spravovat v kódu. Pro MVP, kde potřebujeme rychle "naházet" tlačítka a karty na obrazovku, může být tento proces zdlouhavý.  
* **Komplexita:** Pro juniornější vývojáře nebo pro rychlé prototypování může být abstrakce nad Radix UI zbytečně složitá.

#### **2.1.2 daisyUI: Rychlost a efektivita**

Naproti tomu daisyUI se profiluje jako plugin pro Tailwind CSS. Její filozofie je diametrálně odlišná. Místo komplexních React komponent poskytuje sémantické třídy CSS, které aplikujete na standardní HTML elementy.1

Pro projekt PantryChef s týdenním deadlinem je daisyUI jasným vítězem z následujících důvodů:

* **Rychlost implementace:** Stačí napsat \<button className="btn btn-primary"\> a máte hotové, stylované, interaktivní tlačítko. Není třeba importovat komponenty z jiných souborů.  
* **Velikost a Performance:** daisyUI neposílá do prohlížeče žádný JavaScript (na rozdíl od shadcn/ui, který s sebou nese logiku Radix UI). To znamená menší bundle size a rychlejší načítání.1  
* **Množství komponent:** daisyUI nabízí 63 komponent a 35 vestavěných témat (např. cupcake, dark, light), což umožňuje okamžité přepínání vzhledu bez nutnosti psát vlastní CSS proměnné.1  
* **Framework Agnostic:** Ačkoliv používáme React, daisyUI je čisté CSS, což usnadňuje případný přepis do jiného frameworku v budoucnu, pokud by to bylo nutné.

**Verdikt:** Pro PantryChef použijeme **daisyUI**. Umožní nám vytvořit vizuálně atraktivní UI během prvních dvou dnů, což nám zbyde více času na složitou integraci s AI a logiku na backendu.

### **2.2 Design System a User Experience (UX)**

Design aplikace musí reflektovat její účel – vaření je kreativní, často chaotický proces, a aplikace musí působit čistě a uklidňujícím dojmem. Díky daisyUI můžeme využít téma emerald nebo lofi, která jsou pro kulinářské aplikace vhodná.

#### **2.2.1 Hierarchie komponent**

Struktura aplikace bude postavena na modulárním principu:

* **AppShell:** Hlavní layout obsahující navigaci a footer.  
* **PantryManager:** Interaktivní sekce pro správu surovin. Zde využijeme komponenty Badge pro jednotlivé suroviny (s možností smazání křížkem) a Input Group pro přidávání nových.  
* **RecipeGenerator:** Centrální akční prvek. Musí obsahovat vizuální zpětnou vazbu (loading states), protože generování receptu přes AI může trvat 5-10 sekund. Použití Skeleton komponenty z daisyUI během načítání je kritické pro dobré UX.  
* **RecipeCard:** Zobrazovací komponenta pro výsledky. Musí být responzivní (Grid layout) a obsahovat strukturovaná data: název, čas přípravy, obtížnost a ingredience. Zde využijeme Tailwind třídy pro grid a flexbox pro zarovnání.

#### **2.2.2 Responsivita a Mobile-First přístup**

Většina uživatelů bude aplikaci používat v kuchyni na mobilním telefonu. Tailwind CSS a daisyUI jsou "mobile-first" by design. Je nutné zajistit, aby interaktivní prvky (tlačítka pro přidání ingrediencí, generování) byly dostatečně velké pro ovládání palcem (tzv. "thumb zone").

### **2.3 State Management**

Pro takto definovaný rozsah aplikace by použití Reduxu bylo zbytečně složité ("overkill"). React Context API v kombinaci s useReducer hookem by mohlo stačit, ale pro lepší DX (Developer Experience) a výkon doporučujeme **Zustand**. Zustand je minimalistická knihovna pro správu stavu, která nevyžaduje obalování aplikace do Providerů a má minimální boilerplate.

Stav aplikace bude zahrnovat:

* user: Informace o přihlášeném uživateli.  
* pantry: Pole řetězců nebo objektů reprezentujících ingredience.  
* generatedRecipes: Cache posledních vygenerovaných receptů, abychom nemuseli znovu volat API, pokud uživatel jen překlikne mezi záložkami.

## ---

**3\. Backendová infrastruktura: Supabase**

Supabase je v tomto projektu klíčovým akcelerátorem. Poskytuje kompletní backendovou infrastrukturu bez nutnosti spravovat servery. Je postavena na otevřených technologiích, především na databázi PostgreSQL.

### **3.1 Databázový design: PostgreSQL**

Návrh databáze je kritický pro výkon i rozšiřitelnost. Musíme se rozhodnout mezi striktním relačním modelem a flexibilním ukládáním dokumentů (JSON).

#### **3.1.1 Tabulková struktura**

Navrhujeme následující schéma:

1. **profiles**: Rozšiřující tabulka pro uživatele. Supabase spravuje uživatele v interní tabulce auth.users, ke které nemáme přímý zápisový přístup z aplikace. Proto vytvoříme tabulku public.profiles, která bude propojena přes cizí klíč id na auth.users.  
   * Sloupce: id (UUID, PK), username (Text), avatar\_url (Text), dietary\_preferences (JSONB \- např. "vegan", "gluten-free").  
2. **pantry\_items**: Skladová zásoba uživatele.  
   * Sloupce: id (UUID, PK), user\_id (UUID, FK), name (Text), quantity (Text, optional), unit (Text, optional), created\_at (Timestamp).  
   * Indexy: Index na user\_id je nezbytný pro rychlé filtrování v RLS politikách.4  
3. **recipes**: Uložené recepty. Zde narážíme na dilema: normalizovat ingredience receptu do vazební tabulky M:N, nebo uložit recept jako JSON?

#### **3.1.2 Dilema: JSONB vs. Relační model**

Výzkum 4 ukazuje, že PostgreSQL má vynikající podporu pro JSONB (binární JSON). Pro projekt s týdenním deadlinem a AI generovaným obsahem je **JSONB** jasnou volbou pro ukládání struktury receptu.

* **Důvod:** AI (Gemini) vrací recept jako strukturovaný objekt (název, pole ingrediencí, pole kroků, nutriční hodnoty). Pokud bychom chtěli tato data normalizovat do tabulek recipe\_ingredients, recipe\_steps a nutrition\_info, museli bychom psát složitou logiku pro rozparsování JSONu a provádět vícenásobné INSERT operace v transakci. To zvyšuje složitost a riziko chyb.  
* **Řešení:** V tabulce recipes bude sloupec content typu JSONB. Do něj uložíme celý objekt receptu tak, jak přijde z AI.  
  * Sloupce recipes: id, user\_id, title (vytažený z JSON pro rychlé hledání), content (JSONB), is\_favorite (Boolean), created\_at.  
* **Indexace:** I nad JSONB sloupcem můžeme vytvořit GIN index, pokud bychom v budoucnu potřebovali vyhledávat recepty podle konkrétní ingredience uvnitř JSON struktury.4

### **3.2 Bezpečnost dat: Row Level Security (RLS)**

Supabase vystavuje databázi přímo do internetu přes PostgREST API. Bezpečnost je zajištěna pomocí RLS. To je naprosto kritické – bez RLS by mohl jakýkoliv uživatel s API klíčem číst data všech ostatních uživatelů.

Pro každou tabulku musíme definovat politiku. Příklad pro pantry\_items:

SQL

ALTER TABLE pantry\_items ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can see only their own items"  
ON pantry\_items  
FOR SELECT  
USING (auth.uid() \= user\_id);

CREATE POLICY "Users can insert only their own items"  
ON pantry\_items  
FOR INSERT  
WITH CHECK (auth.uid() \= user\_id);

**Výkonnostní implikace RLS:** Výzkumné materiály 5 varují, že komplexní RLS politiky mohou zpomalit dotazy. Pokud politika obsahuje složité joiny nebo volání funkcí, provádí se pro každý řádek. Pro PantryChef je politika jednoduchá (auth.uid() \= user\_id), ale je nutné zajistit, aby user\_id bylo indexováno. Další optimalizací je "wrapping functions" v politikách, což ale v našem jednoduchém případě nebude nutné.

### **3.3 Autentizace**

Využijeme vestavěné Supabase Auth. Pro MVP stačí "Magic Link" (přihlášení e-mailem bez hesla) nebo OAuth (Google/GitHub). To eliminuje nutnost řešit resetování hesel a bezpečnostní ukládání hesel. Supabase poskytuje hotové UI komponenty (@supabase/auth-ui-react), které můžeme nastylovat pomocí daisyUI tříd, což ušetří další hodiny práce.

## ---

**4\. Serverless Logika a Integrace AI**

Zde se dostáváme k jádru aplikace. Jak bezpečně propojit frontend s Gemini API?

### **4.1 Architektura Edge Functions**

Volat Gemini API přímo z React aplikace (Client-side) je **bezpečnostní chyba kritické závažnosti**.8 API klíče v client-side kódu lze vždy extrahovat. Proto musíme využít **Supabase Edge Functions**.

Edge Functions běží na Deno runtime (V8 engine), což je moderní alternativa k Node.js s nativní podporou TypeScriptu a standardů Web API (fetch, Request, Response). Jsou globálně distribuované, což snižuje latenci.11

#### **4.1.1 Tok dat (Data Flow)**

1. **React Client:** Uživatel klikne na "Generovat". Klient posbírá ingredience a odešle POST požadavek na Edge Function generate-recipe. Součástí hlavičky je JWT token přihlášeného uživatele.  
2. **Edge Function (Proxy):**  
   * Ověří validitu JWT tokenu (zajistí, že volající je přihlášený uživatel).  
   * Načte GEMINI\_API\_KEY z bezpečného úložiště environment variables (Secrets) na serveru.  
   * Sestaví prompt.  
   * Odešle požadavek na Google Gemini API.  
   * Přijme odpověď, provede validaci a vrátí ji klientovi.

### **4.2 Integrace Google Gemini AI**

#### **4.2.1 Výběr modelu: Gemini 1.5 Flash**

Pro účely generování receptů je model **Gemini 1.5 Flash** optimální volbou.

* **Cena a Limity:** Dle aktuálních dokumentací 12 nabízí Flash model ve Free Tieru 15 RPM (požadavků za minutu). Denní limit (RPD) je předmětem diskuzí a změn (snížení z 1500 na 100-200 RPD od prosince 2025 14), což je pro produkční aplikaci málo, ale pro týdenní MVP a demo dostačující. Placený Tier 1 (Pay-as-you-go) je velmi levný ($0.35/1M input tokenů 13), což umožňuje levné škálování.  
* **Latence:** Flash je navržen pro nízkou latenci, což je pro UX klíčové. Uživatel nechce čekat 30 sekund na recept.  
* **Kontextové okno:** 1 milion tokenů 12 je pro náš účel v podstatě nekonečné.

#### **4.2.2 Prompt Engineering a Strukturovaný výstup**

Aby aplikace fungovala spolehlivě, AI nesmí "halucinovat" formátování. Potřebujeme striktní JSON.

**Technika: System Prompting & JSON Mode** Gemini API podporuje response\_mime\_type: "application/json".15 V system promptu definujeme roli a schéma:

*System Prompt:*

"You are PantryChef, a professional culinary assistant. Your goal is to create delicious recipes based strictly on the provided ingredients. You assume the user has basic staples like salt, pepper, oil, and water. Output MUST be a valid JSON object following this schema..."

**Validace pomocí Zod:** I když model slíbí JSON, musíme ho validovat. Použijeme knihovnu **Zod** v Edge Function.17

TypeScript

import { z } from "zod";

const RecipeSchema \= z.object({  
  title: z.string(),  
  description: z.string(),  
  cookingTimeMinutes: z.number(),  
  difficulty: z.enum(\["Easy", "Medium", "Hard"\]),  
  ingredients: z.array(z.object({ name: z.string(), amount: z.string() })),  
  steps: z.array(z.string()),  
  calories: z.number().optional()  
});

Pokud validace selže (safeParse), funkce vrátí chybu a klient může požádat o přegenerování. Pokročilejší technika je "Self-Correction", kdy Edge Function pošle chybu zpět do Gemini s instrukcí "Oprav tento JSON podle chyby X", ale pro MVP to může být příliš složité a pomalé.

### **4.3 Implementační detail Edge Function (TypeScript)**

Následující tabulka shrnuje klíčové kroky v kódu Edge Function:

| Krok | Akce | Důvod/Technologie |
| :---- | :---- | :---- |
| 1\. Init | Import serve z Deno std lib a GoogleGenerativeAI SDK. | Deno runtime standardy.19 |
| 2\. CORS | Handle OPTIONS request. | Nezbytné pro volání z prohlížeče (jiná doména). |
| 3\. Auth | req.headers.get('Authorization') | Zajištění, že funkci volá jen náš uživatel. |
| 4\. AI Call | model.generateContent(prompt) | Volání Gemini 1.5 Flash. |
| 5\. Parse | JSON.parse(text) \+ RecipeSchema.parse(json) | Zajištění typové bezpečnosti a integrity dat. |
| 6\. Return | new Response(JSON.stringify(data)) | Vrácení dat klientovi. |

## ---

**5\. Implementační Roadmapa (1 Týden)**

Týdenní sprint vyžaduje striktní disciplínu. Zde je navržený harmonogram den po dni.

### **Den 1: Základy a Infrastruktura**

* **Cíl:** Funkční "Hello World" napojený na databázi.  
* **Akce:**  
  * Založení projektu v Supabase.  
  * Vytvoření SQL schématu (profiles, pantry\_items, recipes).  
  * Setup React projektu (Vite \+ TypeScript).  
  * Instalace Tailwind CSS a daisyUI.  
  * Implementace Supabase Auth (Login obrazovka).

### **Den 2: Pantry Management (Frontend \+ DB)**

* **Cíl:** Uživatel může přidávat a mazat suroviny.  
* **Akce:**  
  * Vytvoření UI pro správu spíže (Input \+ Seznam).  
  * Propojení s tabulkou pantry\_items pomocí supabase-js klienta.  
  * Implementace RLS politik pro bezpečnost.  
  * Základní stylování pomocí daisyUI komponent.

### **Den 3: Backend Logic & AI Integrace**

* **Cíl:** Edge Function komunikuje s Gemini a vrací JSON.  
* **Akce:**  
  * Setup Supabase CLI lokálně.  
  * Vytvoření Edge Function generate-recipe.  
  * Získání a konfigurace Google API Key.  
  * Implementace logiky volání AI a Zod validace.  
  * Testování přes Postman/Curl (mimo frontend).

### **Den 4: Propojení a Zobrazení Receptů**

* **Cíl:** Uživatel klikne na tlačítko a vidí recept.  
* **Akce:**  
  * Napojení frontendu na Edge Function.  
  * Vytvoření komponenty RecipeCard pro zobrazení strukturovaných dat.  
  * Implementace loading stavů (Skeleton screens).  
  * Error handling (co když AI selže nebo dojde limit).

### **Den 5: Ukládání a Oblíbené**

* **Cíl:** Persistence vygenerovaných receptů.  
* **Akce:**  
  * Logika pro uložení receptu (INSERT do tabulky recipes).  
  * Zobrazení seznamu uložených receptů (záložka "Saved").  
  * Detail receptu (samostatná stránka nebo modál).

### **Den 6: Ladění, UX a Limity**

* **Cíl:** Aplikace je stabilní a příjemná na používání.  
* **Akce:**  
  * Ošetření prázdných stavů (Empty states).  
  * Optimalizace promptů (Prompt Engineering) pro lepší výsledky.  
  * Kontrola mobilního zobrazení.  
  * Implementace jednoduchého rate-limitigu na klientovi (např. znemožnění klikat na "Generovat" častěji než 1x za 10s).

### **Den 7: Deploy a Dokumentace**

* **Cíl:** Aplikace běží v produkci.  
* **Akce:**  
  * Deploy Edge Functions (supabase functions deploy).  
  * Nastavení environment variables v Supabase Dashboardu.  
  * Build a deploy frontendu (Vercel/Netlify).  
  * Závěrečné testování.

## ---

**6\. Rozšiřitelnost a Budoucí Výhled**

I když se nyní soustředíme na MVP, architektura je navržena tak, aby umožňovala růst.

### **6.1 Škálování databáze**

Použití JSONB pro recepty je skvělé pro flexibilitu, ale pokud bychom v budoucnu chtěli dělat pokročilé analýzy (např. "Jaké ingredience se nejčastěji vyskytují v oblíbených receptech?"), JSONB dotazy mohou být pomalejší než relační. PostgreSQL však nabízí **GIN (Generalized Inverted Index)** indexy pro JSONB, které umožňují efektivní dotazování i uvnitř JSON dokumentů.4 Pokud by aplikace narostla do milionů receptů, bylo by vhodné zvážit částečnou normalizaci klíčových polí.

### **6.2 Pokročilá AI funkcionalita**

* **Multimodalita:** Gemini umí zpracovávat i obrázky. Mohli bychom umožnit uživateli vyfotit obsah lednice a AI by sama rozpoznala ingredience.20  
* **Personalizace:** Do kontextu promptu můžeme přidat uživatelovy preference z tabulky profiles (např. "Jsem vegan"), čímž zajistíme, že všechny generované recepty budou relevantní.  
* **Obrázky receptů:** Integrace modelu pro generování obrázků (např. Imagen 3 nebo OpenAI DALL-E) pro vizualizaci hotového jídla.

### **6.3 Optimalizace nákladů a výkonu**

S růstem uživatelů narazíme na limity Gemini API.

* **Caching:** Mnoho uživatelů bude mít podobné suroviny (vejce, mouka, mléko). Můžeme implementovat sémantickou cache (vektorovou databázi v Supabase pgvector), která najde již existující recept pro podobný vstup, aniž bychom museli volat drahé LLM API.  
* **Tiered Access:** Pro "Power Users" můžeme zavést předplatné, které odemkne vyšší modely (Gemini 1.5 Pro) nebo neomezené generování.

## ---

**7\. Závěr**

Projekt PantryChef je v týdenním horizontu realizovatelný, ale vyžaduje striktní disciplínu ve výběru technologií a definici rozsahu. Kombinace **React \+ daisyUI** pro frontend, **Supabase** pro backend/databázi a **Gemini 1.5 Flash** pro AI tvoří "svatou trojici" pro rychlý vývoj moderních aplikací.

Tato analýza ukazuje, že klíčem k úspěchu není napsat co nejvíce kódu, ale napsat ten správný kód a využít existující nástroje (BaaS, UI knihovny, LLM) k maximálnímu pákovému efektu. S navrženou architekturou (Edge Functions proxy, JSONB persistence, Zod validace) bude výsledná aplikace nejen funkční prototyp, ale i robustní základ pro budoucí produkt.

#### **Citovaná díla**

1. daisyUI vs shadcn/ui, použito února 3, 2026, [https://daisyui.com/compare/daisyui-vs-shadcn/](https://daisyui.com/compare/daisyui-vs-shadcn/)  
2. Best UI Kits in 2025: Top 10 Options for Figma and React Design ..., použito února 3, 2026, [https://www.shadcndesign.com/blog/best-ui-kits-in-2025](https://www.shadcndesign.com/blog/best-ui-kits-in-2025)  
3. Comparing shadcn/ui, Radix, Mantine, MUI, Chakra & more, použito února 3, 2026, [https://makersden.io/blog/react-ui-libs-2025-comparing-shadcn-radix-mantine-mui-chakra](https://makersden.io/blog/react-ui-libs-2025-comparing-shadcn-radix-mantine-mui-chakra)  
4. Supabase Postgres Best Practices \- 30 Performance Optimization ..., použito února 3, 2026, [https://supaexplorer.com/best-practices/supabase-postgres/](https://supaexplorer.com/best-practices/supabase-postgres/)  
5. Optimizing RLS Performance with Supabase(postgres) \- Medium, použito února 3, 2026, [https://medium.com/@antstack/optimizing-rls-performance-with-supabase-postgres-fa4e2b6e196d](https://medium.com/@antstack/optimizing-rls-performance-with-supabase-postgres-fa4e2b6e196d)  
6. How JSONB can improve your PostgreSQL queries \- Mirakl Tech Blog, použito února 3, 2026, [https://mirakl.tech/how-jsonb-can-improve-your-postgresql-queries-90f6ed0c2f92](https://mirakl.tech/how-jsonb-can-improve-your-postgresql-queries-90f6ed0c2f92)  
7. RLS Performance and Best Practices \- Supabase, použito února 3, 2026, [https://supabase.com/docs/guides/troubleshooting/rls-performance-and-best-practices-Z5Jjwv](https://supabase.com/docs/guides/troubleshooting/rls-performance-and-best-practices-Z5Jjwv)  
8. How to Secure API Keys in React Apps \- Codebrahma, použito února 3, 2026, [https://codebrahma.com/how-to-secure-api-keys-in-react-apps/](https://codebrahma.com/how-to-secure-api-keys-in-react-apps/)  
9. How to Secure API Keys in Supabase Integrations \- Prospera Soft, použito února 3, 2026, [https://prosperasoft.com/blog/database/how-to-secure-api-keys-in-supabase-integrations/](https://prosperasoft.com/blog/database/how-to-secure-api-keys-in-supabase-integrations/)  
10. How to Secure API Keys in React Apps Without Backend Knowledge, použito února 3, 2026, [https://cybersierra.co/blog/secure-api-keys-react-tips/](https://cybersierra.co/blog/secure-api-keys-react-tips/)  
11. Getting Started with Supabase and Edge Functions: A Friendly Guide, použito února 3, 2026, [https://medium.com/@faizan.pervaz/getting-started-with-supabase-and-edge-functions-a-friendly-guide-67453932adcf](https://medium.com/@faizan.pervaz/getting-started-with-supabase-and-edge-functions-a-friendly-guide-67453932adcf)  
12. Gemini API Rate Limits 2026: Complete Per-Tier Guide with All Models, použito února 3, 2026, [https://www.aifreeapi.com/en/posts/gemini-api-rate-limits-per-tier](https://www.aifreeapi.com/en/posts/gemini-api-rate-limits-per-tier)  
13. Understanding Gemini 2.0 Pricing: A Guide to Google's AI Model Costs, použito února 3, 2026, [https://neuroflash.com/blog/gemini-2-0-pricing/](https://neuroflash.com/blog/gemini-2-0-pricing/)  
14. Gemini API Rate Limits Explained: Complete 2026 Guide with All Tiers, použito února 3, 2026, [https://www.aifreeapi.com/en/posts/gemini-api-rate-limit-explained](https://www.aifreeapi.com/en/posts/gemini-api-rate-limit-explained)  
15. How to consistently output JSON with the Gemini API using ..., použito února 3, 2026, [https://medium.com/google-cloud/how-to-consistently-output-json-with-the-gemini-api-using-controlled-generation-887220525ae0](https://medium.com/google-cloud/how-to-consistently-output-json-with-the-gemini-api-using-controlled-generation-887220525ae0)  
16. How to get JSON output from gemini-1.5-pro-001 using curl, použito února 3, 2026, [https://stackoverflow.com/questions/78779183/how-to-get-json-output-from-gemini-1-5-pro-001-using-curl](https://stackoverflow.com/questions/78779183/how-to-get-json-output-from-gemini-1-5-pro-001-using-curl)  
17. TypeScript-first schema validation with static type inference \- Zod, použito února 3, 2026, [https://v3.zod.dev/?id=or](https://v3.zod.dev/?id=or)  
18. Building type-safe AI applications with structured outputs using the ..., použito února 3, 2026, [https://www.ai-engineer.io/tutorials/ai-sdk-structured-outputs-with-zod](https://www.ai-engineer.io/tutorials/ai-sdk-structured-outputs-with-zod)  
19. Gemini via Supabase edge functions | by Nick Gommans | Medium, použito února 3, 2026, [https://gommans.co.uk/google-gemini-via-supabase-edge-functions-e382fb3c65b7](https://gommans.co.uk/google-gemini-via-supabase-edge-functions-e382fb3c65b7)  
20. Generate content with the Gemini API in Vertex AI, použito února 3, 2026, [https://docs.cloud.google.com/vertex-ai/generative-ai/docs/model-reference/inference](https://docs.cloud.google.com/vertex-ai/generative-ai/docs/model-reference/inference)