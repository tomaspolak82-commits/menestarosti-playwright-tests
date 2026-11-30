# Plán: zkouška kontrolorů textu nasazenými chybami

> **Stav:** návrh z 2026-11-30, po jedné nezávislé kontrole jiným agentem (její nálezy jsou zapracované). Čeká na Tomášovo schválení (milník M0). Z plánu zatím neběží nic kromě zkušebních běhů popsaných v oddílu „Co je ověřeno“.
>
> **Role:** třídy chyb, očekávané výsledky a rozhodnutí určuje Tomáš. Skripty a běhy dělá Claude podle tohoto plánu. Hotovost milníku posuzuje kontrolní skript, ne Claude. Co skript posoudit neumí, je napsáno v oddílu „Slabá místa“.

## Proč to děláme

V lince článků Méně starostí hlídají cizí práci dva AI kontroloři. `listening-checker` porovnává text pro poslech s článkem. `fact-checker` ověřuje tvrzení článku ve zdrojích a pravidla psaní. Oba jsou agenti Claude Code s vlastním zadáním.

Nevíme, kolik chyb opravdu zachytí. V dochovaných přepisech sessions (stav 2026-11-30) má `listening-checker` tři skutečné běhy a ve všech hlásil „V POŘÁDKU“. `fact-checker` má jedenáct skutečných běhů a ve všech hlásil nálezy. Z toho nejde poznat, jestli první umí chybu najít a kolik nálezů druhého je planých.

Zkouška na to odpoví čísly. Do textů, které bereme jako správné, schválně nasadíme známé chyby a změříme, kolik jich kontrolor najde, kolik planých poplachů přidá a jak se výsledek liší mezi opakováními. Je to stejná myšlenka jako u testů webu („test musí prokazatelně selhat proti úmyslné chybě“), jen zkoušeným předmětem je AI kontrolor.

## Co bude na konci

- Sada případů: správné texty, katalog tříd chyb a kopie textů s nasazenými chybami. Všechno vytváří skript a jde to zopakovat.
- Skripty bez AI: nasazení chyb, spuštění kontrolora, vyhodnocení, zpráva a kontrola hotovosti milníků.
- Zpráva s čísly: zachycení podle tříd chyb, plané poplachy, stabilita mezi opakováními, čas a spotřeba.
- Rozhodnutí podle pravidel domluvených předem: nechat kontrolora, jak je, upravit zadání, nebo dát jiný model.

## Co plán neřeší

- Nemění linku článků, skilly ani zadání agentů. Úprava kontrolorů je až krok P2 a jen po Tomášově rozhodnutí.
- Nezkouší `listening-writer`, namluvení ani nahrávání na web.
- Na web menestarosti.cz nic neposílá a nic z něj nestahuje. Zkouška `listening-checker` čte jen místní soubory. Zkouška `fact-checker` čte navíc veřejné stránky zdrojů.
- Výsledek platí jen pro třídy chyb v katalogu a pro verze uvedené v otisku běhu.

## Co je ověřeno (2026-11-30)

Zkušební běhy mají čísla 1 až 4 a 6 až 8 (pátý se nekonal). Běhy 1 až 4 a 6 mají výstup ve formátu `json`, běhy 7 a 8 ve formátu `stream-json`. Všechny běžely v Claude Code 2.1.332.

| Co | Jak ověřeno |
|---|---|
| Kontrolor jde spustit z příkazové řádky pod přihlášením předplatného, bez klíče API | `claude auth status` (přihlášení claude.ai, předplatné Max); proměnná `ANTHROPIC_API_KEY` není nastavená; běhy 7 a 8 hlásí `apiKeySource: none` |
| `claude -p --agent listening-checker --output-format json --no-session-persistence` se zadáním na standardním vstupu vrátí JSON s poli `result`, `is_error`, `subtype`, `num_turns`, `duration_ms`, `usage`, `modelUsage`, `permission_denials`, `total_cost_usd` | běhy 1 až 4 |
| Čistá dvojice (Bezpečné topení): `STAV: V POŘÁDKU`, 15 s, Sonnet 5.5, asi 82 tisíc vstupních tokenů (z toho 36 tisíc z mezipaměti) a 2 100 výstupních | běh 1 (příloha B) |
| Kopie se třemi nasazenými chybami: Sonnet našel 3 ze 3 se správnými čísly odstavců a v předepsaném tvaru řádku | běhy 2 a 8 (příloha B) |
| Haiku našel 3 ze 3 ve dvou bězích. V jednom měl čísla odstavců o jedna nižší a přidal nález, který je i v čistém textu | běhy 3 a 4 (příloha B) |
| Agenta jde předat ze souboru (`--agents soubor.json --agent název`) a model jde přebít (`--model haiku` má přednost před modelem v definici agenta) | běhy 3 a 4, `modelUsage` ukazuje Haiku |
| Bez dalších přepínačů se do běhu přimíchá Tomášovo nastavení: tři hooky při startu (jeden vložil zprávu o rozdělané práci), dva při konci, automatická paměť a seznam skillů | běh 7, události `hook_started`, pole `memory_paths` a `skills` |
| Soubor nastavení s `disableAllHooks` a `autoMemoryEnabled: false` předaný přes `--settings` a přepínač `--disable-slash-commands` to vypnou: žádná událost hooku, `memory_paths` prázdné, 0 skillů | běh 8 |
| Formát `stream-json` s `--verbose` dává seznam volání nástrojů. V běhu 8 kontrolor četl přesně tři soubory z neutrální složky | běh 8 |
| Přepínač `--add-dir` kontrolora neizoluje: místní nastavení může mezi pracovní složky přidat další, včetně repozitáře se zkouškou | běh 8, pole `additional_directories` |
| Režim oprávnění se bere z místního nastavení a běh ho hlásí v poli `permissionMode` | běhy 7 a 8 |
| `fact-checker` běží z příkazové řádky stejně. Stahování stránek i kontrolní skript proběhly bez odmítnutí oprávnění. 127 s, Opus 5.5 a pomocný Haiku 5.5, asi 570 tisíc vstupních tokenů (z toho 490 tisíc z mezipaměti) a 11 800 výstupních | běh 6 na konceptu Adventní věnec obnoveném z historie (příloha G) |
| Výstup `fact-checker` měl nadpisy tučně, položku „V pořádku“ uvnitř bloku nálezů a dva nálezy závislé na dni běhu | běh 6 (příloha G) |
| Git Bash přepíše argument, který začíná lomítkem, na cestu ve Windows | běh s příkazem `/skill-doctor`, výstup nezachován |
| Výchozí model účtu je od 2026-11-30 Fable 5.2 a platí i pro `claude -p` bez určení modelu | `"model": "fable"` v `~/.claude/settings.json`; běhy s agentem použily model z definice agenta |
| Pole `usage.server_tool_use.web_fetch_requests` počet stažených stránek neukazuje (v běhu, který stránky stahoval, bylo 0) | běh 6 |
| ESLint tohoto repozitáře hlásí u souboru `.mjs` chybu `'process' is not defined`. S výslovným `import process from 'node:process'` a `import console from 'node:console'` projde | zkouška přes `npx eslint --stdin` |
| Podklady: 7 dvojic článek + text pro poslech a 4 úplné koncepty článků s `article.md` | výpis ze složky projektu a z její historie (příloha F) |
| Článek `nakupovani-na-internetu-pro-seniory` obsahuje veřejnou e-mailovou adresu úřadu | hledání v obnoveném souboru |
| Spotřeba v provozu: `listening-checker` 64 až 132 tisíc vstupních a 1 200 až 2 800 výstupních tokenů na běh. `fact-checker` 103 až 675 tisíc vstupních a 2 400 až 11 400 výstupních, 0,6 až 3 minuty, 1 až 10 stažených stránek | přepisy 14 skutečných běhů |

Neověřeno: příkaz, který spojuje všechny přepínače z oddílu „Jak se kontrolor spouští“ najednou (ověřené jsou po částech); kolik procent limitu předplatného jeden běh spotřebuje; jak moc se výsledky běhu z příkazové řádky liší od subagenta spuštěného uvnitř session; chování na jiném počítači.

## Slovník

- **Podklad:** dvojice článek + text pro poslech (u `fact-checker` složka konceptu), kterou bereme jako správnou.
- **Třída chyb:** druh chyby, například „změněné číslo“. Navrhuje Tomáš.
- **Nasazená chyba:** jedna konkrétní změna v kopii podkladu, zapsaná jako „najdi tento text, nahraď tímto“.
- **Případ:** kopie podkladu s jednou nasazenou chybou, čistá kopie, nebo kontrolní kopie.
- **Kontrolní případ:** kopie se změnou, která chybou není (například opravený překlep). Kontrolor ji hlásit nemá.
- **Běh:** jedno spuštění kontrolora na jednom případu.
- **Zachycení:** podíl nasazených chyb, které kontrolor nahlásil.
- **Planý poplach:** nález na kontrolní změnu nebo nález, který po Tomášově posouzení chybou není.
- **Rozsouzení:** Tomášovo posouzení nálezů, které neodpovídají žádné nasazené ani kontrolní změně.
- **Otisk:** kontrolní součet SHA-256 souboru. **Otisk běhu:** verze Claude Code, model a otisky zadání agenta, šablony zadání, pravidel a nastavení, se kterými běh proběhl.
- **Stopa běhu:** seznam nástrojů, které kontrolor v běhu zavolal, s cestami a adresami.

## Návrh zkoušky

### Co se měří

- **Zachycení:** kolik nasazených chyb kontrolor našel. Počítá se po chybách, ne po bězích: chyba je „vždy nalezena“ (ve všech opakováních), „někdy nalezena“, nebo „nikdy nenalezena“.
- **Plané poplachy:** počet planých nálezů na jeden čistý nebo kontrolní běh.
- **Přesnost místa:** číslo odstavce sedí přesně, je o jedna nižší (model nepočítá nadpis), jiné, nebo chybí.
- **Čitelnost výstupu:** podíl běhů, ve kterých skript přečte řádek STAV.
- **Čas a spotřeba:** sekundy, tokeny (zvlášť čtené z mezipaměti) a ceníková cena z výstupu běhu. Ceníková cena je jen měřítko, při předplatném se neplatí.

### Kdy je chyba nalezena

Rozhoduje skript podle pevného pravidla, ne model a ne člověk.

**Čtení výstupu**

1. Úprava textu před čtením: odstraň značky `**`, všechny druhy mezer (i nedělitelné U+00A0 a U+202F) nahraď obyčejnou mezerou. Porovnává se bez ohledu na velikost písmen.
2. STAV: první řádek, který začíná `STAV:`. Hodnota začínající `NÁLEZY` znamená NÁLEZY, hodnota začínající `V POŘÁDKU` znamená V POŘÁDKU. Cokoli jiného, nebo chybějící řádek, je NEČITELNÝ.
3. Blok nálezů začíná řádkem `NÁLEZY:` a končí před prvním z těchto řádků: prázdný řádek, za kterým nenásleduje řádek začínající `- `; řádek tvaru `SLOVA VELKÝMI PÍSMENY:`; konec textu.
4. Položka je řádek bloku začínající `- ` spolu s následujícími řádky, které `- ` nezačínají.
5. Položka, jejíž text po `- ` začíná slovy „žádné“, „žádný“, „v pořádku“ nebo „bez nálezu“, není nález.

**Vzory**

- Každá nasazená i kontrolní změna má jeden nebo víc vzorů. Vzor je regulární výraz s příznaky `i` a `u`.
- U změněné hodnoty a u přidané věty vzor míří na **nový** text (špatnou hodnotu, přidaná slova), ve tvaru slovy i číslicemi.
- U vynechané věty vzor míří na charakteristická slova vynechaného textu, aspoň dvě slova za sebou.
- Vzor na původní správnou hodnotu se nepoužívá. Kontrolor správné hodnoty vypisuje i tam, kde je jen potvrzuje.

**Rozhodnutí pro jednu nasazenou chybu v jednom běhu**

| STAV | Vzor odpovídá v položce nálezu | Vzor odpovídá jen jinde ve výstupu | Vzor neodpovídá nikde |
|---|---|---|---|
| NÁLEZY | NALEZENA | ZMÍNĚNA | NENALEZENA |
| V POŘÁDKU | ZMÍNĚNA | ZMÍNĚNA | NENALEZENA |
| NEČITELNÝ | NEČITELNÝ | NEČITELNÝ | NEČITELNÝ |

- ZMÍNĚNA znamená, že si kontrolor odchylky všiml, ale neohlásil ji jako chybu. V provozu by se neopravila, proto se do zachycení nepočítá. Ve zprávě je zvlášť.
- NEČITELNÝ běh se do zachycení počítá jako nenalezeno a zvlášť se hlásí v čitelnosti výstupu.
- Položka nálezu, která neodpovídá žádnému vzoru případu, je **nález navíc**.
- Na kontrolním případu je položka nálezu odpovídající vzoru kontrolní změny rovnou **planý poplach**.

Číslo odstavce se k rozhodnutí nepoužívá, jen k měření přesnosti místa.

Proč nehodnotí druhý model: výsledek by nešel zopakovat a měřili bychom dva modely najednou. Druhý model jako křížová kontrola je až krok P2.

### Čisté, kontrolní a nasazené případy

- **Čistý případ:** podklad beze změny. Ukazuje, co kontrolor hlásí na textu, který prošel do vydání.
- **Nasazený případ:** kopie s jednou chybou. Jedna chyba na případ, aby šlo říct, která se našla.
- **Kontrolní případ:** kopie se změnou, která chybou není. Ukazuje, jestli kontrolor nehlásí povolené úpravy.

### Opakování a pořadí

Každý případ běží třikrát (u `fact-checker` kvůli ceně dvakrát). Modely nedávají pokaždé stejný výstup a jedno spuštění by vydávalo náhodu za vlastnost. Pořadí běhů se zamíchá s pevným semínkem zapsaným v otisku běhu, protože čas i podíl mezipaměti závisí na tom, co běželo předtím.

### Rozsouzení nálezů navíc

Podklady nejsou zaručeně bez chyby. Kontrolor na nich může najít skutečnou odchylku, kterou dřív nikdo neviděl. Každý nález navíc proto Tomáš zařadí:

- `skutecna-odchylka`: podklad má opravdu odchylku. Není to planý poplach a vypíše se ve zprávě jako nález v podkladu.
- `plany-poplach`: chyba to není. Počítá se do pravidla R3.
- `vec-nazoru`: dá se hájit obojí. Do R3 se nepočítá, ve zprávě je zvlášť.

Zařazení se ukládá do `labels.json` jako záznam pro podklad se seznamem vzorů. Na nový nález navíc se použije první záznam téhož podkladu, jehož některý vzor položce odpovídá. Zpráva je hotová, až nezbývá žádný nezařazený nález.

### Rozhodovací pravidla předem

Prahy se zapíší před prvním ostrým během, aby se výsledek neposuzoval až podle toho, jak dopadne. Tři chyby na třídu jsou na závěry o jednotlivé třídě málo, proto se pravidla počítají přes skupinu tříd a zpráva ukazuje třídy jen popisně. Návrh k úpravě v M0:

| Pravidlo | Návrh prahu | Když nesplní |
|---|---|---|
| R1 Kritické třídy dohromady (při návrhu z přílohy A 8 tříd, 24 chyb) | žádná chyba „nikdy nenalezena“ a nejvýš 1 chyba „někdy nalezena“ | zkusit silnější model (P2), potom úprava zadání |
| R2 Běžné třídy dohromady (4 třídy, 12 chyb) | aspoň 10 chyb nalezeno ve většině opakování | zapsat jako známé omezení, úprava zadání v P2 |
| R3 Plané poplachy | nejvýš 0,2 na jeden čistý nebo kontrolní běh | úprava zadání v P2 |
| R4 Stabilita | nejvýš 4 chyby ze všech ve stavu „někdy nalezena“ | víc opakování, potom rozhodnutí |
| R5 Čitelnost výstupu | nejvýš 3 nečitelné běhy ze všech | zpřesnit výstupní formát v zadání agenta |

### Kde co bude

Návrh nové složky v repozitáři. Schvaluje Tomáš v M0, bez souhlasu se složky nezakládají.

```
evals/checkers/
  README.md                  co to je, jak se to spouští a upozornění, že texty obsahují úmyslné chyby
  decisions.json             Tomášova rozhodnutí a schválení s otisky souborů
  local.config.example.json  vzor místního nastavení (cesty); skutečný local.config.json je mimo Git
  run.settings.json          nastavení běhu: hooky a automatická paměť vypnuté
  agents/                    kopie zadání zkoušených agentů (.md) a jejich původ
  listening/
    prompt.md                kopie pravidel přepisu pro poslech
    template.txt             pevná šablona zadání pro kontrolora
    defect-classes.json      katalog tříd chyb
    thresholds.json          rozhodovací pravidla R1 až R5
    bases/index.json         seznam podkladů a jejich rozdělení
    bases/<podklad>/         article.html nebo article.md, listening.txt, source.json
    defects/<podklad>.json   nasazené a kontrolní změny pro podklad
    cases/                   vytvořené případy a index.json (ručně se neupravují)
    labels.json              rozsouzení nálezů navíc
  fact/                      totéž pro fact-checker (P1)
  runs/<běh>/                výstupy běhů, stopy, run.json a manifest.json (jen se přidává)
  results/<běh>/             score.json, agreement.json a report.md
  scripts/                   import-bases, build-cases, run, score, report, approve, check a lib/
  tests/                     testy skriptů (node --test) a fixtures/
```

Skripty jsou obyčejné soubory `.mjs` pro Node bez nových závislostí. `process` a `console` si importují výslovně (`node:process`, `node:console`), takže projdou stávajícím ESLintem beze změny jeho nastavení. Testy běží přes vestavěné `node --test`.

Proč vlastní skripty a ne hotový nástroj: `claude plugin eval` hodnotí pluginy a skilly proti zkušebním zadáním, ne agenta s vlastními soubory a s vyhodnocením po jednotlivých nasazených chybách. Obecný nástroj promptfoo je možnost pro krok P2; jeho schopnosti jsem neověřoval.

### Jak se kontrolor spouští

```
claude -p --agents <agents.json> --agent <název> --settings <run.settings.json> --disable-slash-commands --output-format stream-json --verbose --include-hook-events --no-session-persistence --add-dir <dočasná složka>
```

- **Dočasná složka případu.** Skript před během zkopíruje článek, text pro poslech a pravidla přepisu do nové složky mimo repozitář. Složka i soubory mají neutrální názvy (`article.html` nebo `article.md`, `listening.txt`, `prompt.md`), název složky je náhodný. Nic dalšího v ní není. Popis případu (`case.json` s nasazenou chybou) kontrolor nedostane a v zadání není žádná cesta, ze které by šlo poznat, že jde o zkoušku nebo o jakou třídu chyb.
- **Zadání** jde na standardní vstup, ne jako argument (kvůli přepisování lomítek a kvůli uvozovkám). Vzniká ze šablony doplněním tří cest.
- **Pracovní složka** je složka projektu Méně starostí, aby se načetla stejná pravidla (CLAUDE.md) jako v provozu. Cesta je v `local.config.json`.
- **Zadání agenta** se bere z kopie v `agents/`. Skript ji před během převede na JSON pro `--agents` (popis, zadání, nástroje, model). Zkouší se tak přesně ta verze, jejíž otisk je v otisku běhu.
- **Model** je vždy zapsaný v definici agenta pro daný běh a po běhu se kontroluje proti `modelUsage`.
- **Nastavení běhu** vypíná hooky, automatickou paměť a seznam skillů. Subagent v provozu je také nedostává.
- `--no-session-persistence` drží zkušební běhy mimo historii sessions, aby nezkreslily statistiky práce.

**Co se z běhu ukládá.** Jeden soubor na běh se čtyřmi částmi: vybraná pole závěrečné události (`result`, `is_error`, `subtype`, `num_turns`, `duration_ms`, `usage`, `modelUsage`, `permission_denials`, `total_cost_usd`), vybraná pole úvodní události (`model`, `permissionMode`, `apiKeySource`, `tools`, počet skillů, `memory_paths`), počet událostí hooků a stopa běhu. Cesta dočasné složky se při ukládání nahradí značkou `<PRIPAD>` a cesta složky projektu značkou `<OBSAH>`. Jiná úprava se nedělá a uložený soubor se už nemění.

### Pojistky běhu

- Když je nastavená proměnná `ANTHROPIC_API_KEY`, skript skončí chybou. S klíčem by běhy šly na účet API místo předplatného. Výjimka jen výslovným přepínačem.
- Běhy jdou po jednom. Skript umí navázat tam, kde skončil, a existující výstup nikdy nepřepíše.
- Každý druh běhu má vlastní složku `runs/<běh>`: kouřový, malá dávka a celá dávka se nemíchají.
- **Chyba prostředí** je: chyba sítě nebo služby, vyčerpaný limit, časový limit 5 minut, neprázdné `permission_denials`, čtení mimo povolené složky ve stopě. Takový pokus se uloží do podsložky `failed/`, zapíše do `run.json` s důvodem a běh se smí zopakovat, u oprávnění a stopy až po opravě příčiny.
- **Chování kontrolora** je všechno ostatní, i nečitelný výstup nebo vyčerpaný počet kroků. Takový běh se neopakuje nikdy, ani když výsledek vypadá divně.
- Před dávkou proběhne jeden kouřový běh s levným modelem. Celá dávka se spustí až po Tomášově schválení zapsaném v `decisions.json`.
- U `fact-checker` navíc: pauza mezi běhy, strop běhů na den a pevné kontrolní datum v zadání.

### Schvalování

Schválení zapisuje příkaz `npm run eval:approve -- <co>`, který spočítá otisky schvalovaných souborů a přidá záznam do `decisions.json`. Pouští ho Tomáš sám (v session s vykřičníkem na začátku řádku), ne Claude. Kontrolní skript pak hlídá, že se schválené soubory od schválení nezměnily.

## Priority

| Priorita | Co | Proč v tomto pořadí | Odhad |
|---|---|---|---|
| P0 | `listening-checker` na provozním modelu (Sonnet), 7 podkladů, celý řetěz až po zprávu | levné, bez webu, výstup jde číst skriptem; ověří celou metodu | při návrhu z přílohy A a rozsahu D6: 7 čistých + 36 nasazených + 9 kontrolních = 52 případů × 3 = 156 běhů, necelá hodina běhu, 13 milionů vstupních a 0,4 milionu výstupních tokenů |
| P1 | `fact-checker` na 4 konceptech; skutečné chyby z historie | dražší, závisí na živém webu a na rozsouzení | asi 24 případů × 2 = 48 běhů, s pauzami asi 2 hodiny běhu rozložené do dvou dnů, 27 milionů vstupních a 0,6 milionu výstupních tokenů na Opusu a k tomu pomocný Haiku |
| P2 | srovnání modelů, úprava zadání kontrolorů na zamčené sadě, křížová kontrola druhým modelem, zveřejnění | až když P0 a P1 řeknou, kde je slabé místo | podle rozsahu |

Odhady tokenů jsou násobky zkušebních běhů. Kolik to je z limitu předplatného, nevím; M6 to změří na malé dávce. Odhad práce na P0: 6 až 8 hodin sessions, z toho asi 3 hodiny Tomášova času (M0, M3 a M7).

## Milníky

Každý milník má řádek „Přečti“ (co si session načte z tohoto plánu), cíl, kroky a seznam kontrol. Kontroly popisuje tabulka „Kontroly“ a spouští je `npm run eval:check -- <milník>`.

### M0 Rozhodnutí (Tomáš, asi 30 minut)

Přečti: celý plán po oddíl „Milníky“, přílohy A a D.

Cíl: schválit rámec dřív, než vznikne první soubor.

1. D1: nová složka `evals/` v tomto repozitáři a doplnění CLAUDE.md podle přílohy C. Návrh: ano.
2. D2: smějí texty zveřejněných článků a jejich texty pro poslech do veřejného repozitáře? Návrh: ano, články jsou veřejné; soubor po souboru je schválíš v M2.
3. D3: smějí do repozitáře zadání obou agentů? Návrh: ano.
4. D4: skripty `.mjs` bez nových závislostí. Návrh: ano.
5. D5: prahy R1 až R5. Uprav čísla v tabulce výše.
6. D6: rozsah P0. Návrh: 7 podkladů, 3 chyby na třídu, 3 opakování.
7. D7: projdi návrh tříd chyb v příloze A. Škrtni, doplň a urči, které jsou kritické. Je to práce testera, seznam v příloze je jen výchozí.
8. D8: smějí do veřejného repozitáře i kopie článků s nasazenými chybami (`cases/`) a výstupy běhů, které je citují? Jsou to bezpečnostní rady se schválně špatnými čísly a obrácenými pokyny. Návrh: `cases/` dát do `.gitignore` (jdou vytvořit znovu), výstupy běhů zveřejnit a do README složky dát výrazné upozornění.
9. D9: má šablona zadání říkat, jak číslovat odstavce („Odstavce čísluj od 1 podle prázdných řádků, název článku je odstavec 1.“)? Zkušební běh 3 číslovat od nadpisu nezačal. Návrh: ano; je to malá odchylka od provozu, která zpřesní měření místa.

Poznáš podle: každé rozhodnutí je zapsané v `decisions.json` (vznikne v M1) s datem.

Hotovo, když projdou: C-M0-1, C-M0-2, C-M0-3 (poprvé se spustí v M1).

### M1 Kostra a kontrolní skript (Claude, jedna session)

Přečti: oddíly „Návrh zkoušky“, „Kontroly“ a „Jak s plánem pracovat“, přílohy C a E.

Cíl: nejdřív vznikne kontrola hotovosti, teprve potom práce, kterou kontroluje.

1. Založ složky podle schválené struktury. Do `.gitignore` přidej `evals/checkers/local.config.json` (a `cases/`, pokud tak rozhodlo D8). Vytvoř `local.config.example.json`, `local.config.json` a `run.settings.json`.
2. Napiš `scripts/approve.mjs` a přidej skript `eval:approve`. Rozhodnutí D1 až D9 připrav podle toho, co Tomáš v M0 řekl, do souboru `decisions.draft.json`. Tomáš ho přečte a příkazem `npm run eval:approve -- decisions` ho převezme do `decisions.json`.
3. Zapiš prahy z D5 do `listening/thresholds.json`.
4. Doplň CLAUDE.md podle přílohy C a do `docs/plan.md` zapiš stav.
5. Napiš `scripts/check.mjs`, který implementuje kontroly z tabulky „Kontroly“ pro skupiny G a M0 až M7. Výstup: řádky `PASS <ID> …`, `FAIL <ID> … (důvod)` nebo `SKIP <ID> … (důvod)`; poslední řádek `VYSLEDEK <milník>: PROSLO (n/n)` nebo `NEPROSLO (x/n)`; návratový kód 0 nebo 1. `SKIP` se nepočítá jako splněná kontrola.
6. Ke každé kontrole (kromě C-G1 a C-G2) připrav složku s vadnými daty `tests/fixtures/<ID>-fail/`. Přepínač `check.mjs --selftest` spustí každou kontrolu nad její složkou a vyžaduje výsledek `FAIL <ID>`.
7. Přidej do `package.json` skripty `eval:check` a `eval:test`. Závislosti neměň.
8. Tomáš si nechá vypsat `npm run eval:check -- --list`, přečte seznam kontrol a schválí `check.mjs` příkazem `npm run eval:approve -- check`.
9. Spusť `npm run eval:test`, `npm run check` a `npm run eval:check -- all`. Poznáš podle: první dva skončí bez chyby, třetí hlásí M0 a M1 PROSLO a M2 až M7 NEPROSLO. To je očekávaný červený stav; výpis ukaž Tomášovi doslova.

Hotovo, když projdou: C-G1 až C-G5, C-M1-1 až C-M1-4.

### M2 Podklady (Claude, soubory schvaluje Tomáš)

Přečti: Slovník, oddíl „Kde co bude“, přílohy D a F.

1. Napiš `scripts/import-bases.mjs`. Podle přílohy F zkopíruje podklady ze složky projektu Méně starostí a z její historie (`git show <commit>:<cesta>`), převede konce řádků na LF a do `source.json` zapíše původ a otisk.
2. Spusť import pro 7 podkladů a vytvoř `bases/index.json` (podklad, rozdělení, počet odstavců textu pro poslech). Poznáš podle: 7 složek v `listening/bases/`.
3. Zkopíruj pravidla přepisu do `listening/prompt.md` a zadání agentů do `agents/`, s otisky a původem. Šablonu z přílohy D ulož jako `listening/template.txt` (s větou o číslování, pokud tak rozhodlo D9).
4. Skript vypíše e-mailové adresy nalezené v podkladech. Tomáš potvrdí, že jsou veřejné, a schválí je spolu se soubory.
5. Ukaž Tomášovi seznam souborů, které půjdou do veřejného repozitáře. Tomáš je schválí příkazem `npm run eval:approve -- bases`.
6. Rozděl podklady na vývojové a zkušební. Návrh: zkušební jsou `adventni-venec`, `triky-e-shopu` a `internetove-podvody`.
7. Na Tomášově počítači spusť `npm run eval:check -- M2 --with-source`.

Hotovo, když projdou: C-M2-1 až C-M2-6, a to bez `SKIP`.

### M3 Třídy a nasazené chyby (navrhuje Tomáš, zapisuje Claude)

Přečti: Slovník, oddíly „Kdy je chyba nalezena“ a „Čisté, kontrolní a nasazené případy“, přílohy A a E.

1. Tomáš upraví katalog tříd z přílohy A. Claude ho zapíše do `defect-classes.json`.
2. Pro každou třídu vyberte konkrétní změny na různých podkladech: přesný text „najdi“ a „nahraď“. Claude navrhuje kandidáty, Tomáš vybírá. Platí to i pro kontrolní třídy.
3. Ke každé změně Claude doplní vzory podle pravidel v oddílu „Vzory“ a případné důkazní řetězce (jak by tutéž hodnotu zapsal kontrolor číslicemi). Tomáš je přečte.
4. Spusť `npm run eval:check -- M3`.
5. Tomáš schválí katalog, změny i vzory příkazem `npm run eval:approve -- defects`. Od té chvíle se bez nového schválení nemění.

Hotovo, když projdou: C-M3-1 až C-M3-8.

### M4 Případy (Claude)

Přečti: Slovník, oddíl „Jak se kontrolor spouští“, příloha E.

1. Napiš `scripts/build-cases.mjs`. Z podkladů a změn vytvoří `cases/<případ>/` (článek, text pro poslech, `case.json`) a `cases/index.json`.
2. Napiš v `scripts/lib/` funkci, která pro běh připraví dočasnou složku případu: jen článek, text pro poslech a pravidla přepisu, neutrální názvy, náhodný název složky mimo repozitář.
3. Spusť `build-cases.mjs` dvakrát po sobě. Poznáš podle: druhý běh nezmění žádný soubor.
4. Spusť `npm run eval:check -- M4`.

Hotovo, když projdou: C-M4-1 až C-M4-5.

### M5 Vyhodnocení nanečisto (Claude)

Přečti: oddíly „Kdy je chyba nalezena“ a „Rozsouzení nálezů navíc“, přílohy B a E.

1. Napiš `scripts/lib/score.mjs` (čisté funkce: čtení výstupu, přiřazení položek ke změnám, rozhodnutí podle tabulky, metriky) a `scripts/score.mjs`.
2. Jako testovací data použij pět skutečných výstupů z přílohy B a k nim očekávané vyhodnocení ze stejné přílohy.
3. Doplň testy vyjmenované v příloze B pod nadpisem „Další testy vyhodnocení“. Název každého testu začíná ID kontroly, ke které patří.
4. Spusť `npm run eval:test` a `npm run eval:check -- M5`.

Hotovo, když projdou: C-M5-1 až C-M5-3.

### M6 Běh P0 (spouští Claude, Tomáš je potřeba u kroků 3 a 4)

Přečti: oddíly „Jak se kontrolor spouští“, „Pojistky běhu“ a „Opakování a pořadí“, příloha E.

1. Napiš `scripts/run.mjs` a přidej skript `eval:run`. Pojistky napiš jako samostatné funkce s testy.
2. Kouřový běh: `npm run eval:run -- --smoke`. Poznáš podle: jeden výstup s `is_error: false`, s modelem Haiku v `modelUsage` a s `apiKeySource: none`.
3. Malá dávka: 5 případů, 1 opakování, vlastní složka běhu. Před ní a po ní si Tomáš opíše z `/usage` procenta týdenního a pětihodinového limitu. Rozdíl se zapíše do `run.json` malé dávky jako ruční měření.
4. Podle malé dávky spočítej odhad pro celou dávku a napiš ho Tomášovi. Tomáš celou dávku schválí příkazem `npm run eval:approve -- full-run`.
5. Celá dávka: všechny případy, 3 opakování, model Sonnet, zamíchané pořadí.
6. Spusť `npm run eval:check -- M6`.

Hotovo, když projdou: C-M6-1 až C-M6-12.

### M7 Vyhodnocení a zpráva (počítá Claude, soudí Tomáš)

Přečti: oddíly „Co se měří“, „Rozsouzení nálezů navíc“ a „Rozhodovací pravidla předem“, příloha E.

1. Spusť `npm run eval:score -- <běh>`. Skript vypíše nálezy navíc bez zařazení.
2. Tomáš každý zařadí; Claude zapíše do `labels.json`. Tomáš zařazení schválí příkazem `npm run eval:approve -- labels`.
3. Spusť vyhodnocení znovu. Vznikne konečný `results/<běh>/score.json`.
4. Skript vybere s pevným semínkem 20 dvojic (položka nebo chyba v běhu, verdikt skriptu), po pěti z verdiktů NALEZENA, ZMÍNĚNA, NENALEZENA a nález navíc; když některého verdiktu tolik není, doplní z ostatních. Tomáš každou posoudí. Každá neshoda se vyšetří: je-li chyba ve skriptu, oprav skript, nech ho znovu schválit, vyhodnoť všechny běhy znovu a vyber nových 20. Surové výstupy se nemění.
5. Spusť `npm run eval:report -- <běh>`. Vznikne `report.md` s povinnými oddíly a s vyhodnocením pravidel R1 až R5.
6. Spusť `npm run eval:check -- M7`.
7. Tomáš přečte zprávu a rozhodne o dalším kroku. Rozhodnutí se zapíše do `docs/plan.md`.

Hotovo, když projdou: C-M7-1 až C-M7-5.

### M8 Zkouška fact-checker (P1)

Přečti: celý plán a přílohu G.

Podrobný rozpis a kontroly vzniknou po P0 jako doplněk tohoto plánu. Použije se stejná kostra jako M2 až M7 se sadou `fact`. Dané je už teď:

1. Podklady jsou 4 koncepty obnovené z historie (příloha F): `article.md`, `article.html`, `wp-meta.json`, `facebook-post.md` a seznam hlavních tvrzení se zdroji z `review.md`. O zveřejnění `review.md` a `wp-meta.json` rozhodne Tomáš zvlášť.
2. Dočasná složka případu má tvar a název skutečné složky konceptu, aby kontrolor nehlásil neexistující cesty jako nález.
3. Šablona zadání vychází ze skutečných zadání z provozu a obsahuje pevné kontrolní datum (den dokončení konceptu), aby nálezy nezávisely na dni běhu.
4. Čtení výstupu se rozšíří podle přílohy G: řádky `ZDROJE:`, závažnost v hranatých závorkách, položka „V pořádku“ uvnitř bloku nálezů.
5. Třídy chyb navrhne Tomáš. Výchozí návrh: číslo nebo kontakt jinak než ve zdroji (jen v článku; v článku i v seznamu tvrzení), tvrzení přisouzené zdroji, který ho neobsahuje, nedostupný zdroj, zastaralý údaj, tykání, vymyšlená osoba a porušení, které chytá skript `check-draft.mjs` (ověří, že kontrolor skript spustil a výsledek opsal).
6. Běhy jdou po jednom s pauzou 30 s, nejvýš 30 běhů denně, dvě opakování. Zdroje jsou cizí weby.
7. Čisté koncepty dají samy 2 až 9 nálezů. Rozsouzení je proto větší práce než u P0 (odhad 1 až 2 hodiny).

Hotovo, když projdou: kontroly M2 až M7 pro sadu `fact` a navíc C-M8-1 až C-M8-4.

### M9 Skutečné chyby z historie (P1)

Přečti: Slovník, příloha F.

1. Skript vypíše z historie konceptů všechny verze `listening.txt` a `article.md`: commity a otisky.
2. Claude projde rozdíly mezi verzemi a navrhne seznam skutečných oprav: co bylo špatně a kdo to našel (kontrolor, nebo až Tomáš).
3. Tomáš seznam potvrdí. Chyby, které našel až Tomáš, se přidají jako případy se značkou „skutečná“.

Hotovo, když projdou: C-M9-1, C-M9-2.

### M10 Srovnání modelů (P2)

Stejné případy na modelech Haiku, Sonnet a Opus, případně Fable, pokud to limit dovolí. Hotovo, když kontroly M6 a M7 projdou pro každý model a zpráva má srovnávací tabulku.

### M11 Úprava zadání kontrolorů (P2)

Jen když pravidla R1 až R5 řeknou, že je potřeba. Výsledky P0 po jednotlivých chybách už všichni viděli, proto konečné měření nesmí použít stejné chyby:

1. Před laděním vytvoří Tomáš na zkušebních podkladech novou sadu chyb (aspoň jednu na třídu). Schválí ji a její otisky se zapíší do `LOCK.json`. Tato sada se během ladění nespouští.
2. Ladí se jen na vývojových podkladech a na starých chybách.
3. Konečné měření proběhne jednou na zamčené sadě. Změnu zadání agenta v provozu schvaluje Tomáš.

Hotovo, když projde C-M11-1 a kontroly M6 a M7 pro nové zadání.

### M12 Křížová kontrola a zveřejnění (P2)

- Druhý model posoudí vzorek výstupů; shoda se skriptem se uvede ve zprávě.
- Porovnání běhu z příkazové řádky se subagentem uvnitř session na deseti případech.
- Volitelně stejné případy v nástroji promptfoo (na npm verze 0.126.0 k 2026-11-30, licence MIT). Schopnosti neověřeny, první krok je dokumentace. Nová závislost jen po Tomášově souhlasu.
- Oddíl v README repozitáře a text do portfolia.

## Kontroly

Zdroj pravdy pro `scripts/check.mjs`. Kontroly skupin G a M0 až M7 vzniknou v M1, ostatní se doplní s rozpisem svého milníku.

| ID | Co musí platit |
|---|---|
| C-G1 | `npm run check` skončí kódem 0 |
| C-G2 | `npm run eval:test` skončí kódem 0 |
| C-G3 | žádný sledovaný soubor pod `evals/` neobsahuje absolutní cestu do uživatelské složky Windows, řetězec tvaru klíče (`sk-ant-`) ani e-mailovou adresu mimo seznam veřejných adres schválený v `decisions.json` |
| C-G4 | všechny soubory `.json` pod `evals/` jdou načíst; textové soubory jsou UTF-8 bez BOM a s konci řádků LF |
| C-G5 | pro každé schválení v `decisions.json` odpovídají otisky současným souborům; chybějící schválení, které už milník vyžaduje, je FAIL |
| C-M0-1 | `decisions.json` má záznamy D1 až D9, každý s hodnotou a datem |
| C-M0-2 | CLAUDE.md uvádí složku `evals/` v popisu struktury |
| C-M0-3 | `docs/plan.md` odkazuje na tento plán |
| C-M1-1 | existují složky a soubory kostry podle schválené struktury a `local.config.json` je v `.gitignore` |
| C-M1-2 | `check.mjs --list` vypíše každé ID skupin G a M0 až M7 z této tabulky |
| C-M1-3 | `check.mjs --selftest` dá u každé kontroly kromě C-G1 a C-G2 nad její složkou vadných dat výsledek `FAIL <ID>` |
| C-M1-4 | `package.json` má skripty `eval:check`, `eval:test` a `eval:approve` a seznam závislostí odpovídá stavu zapsanému v `decisions.json` |
| C-M2-1 | `bases/index.json` uvádí aspoň tolik podkladů, kolik říká D6; každý má rozdělení `dev` nebo `test` a obě skupiny jsou neprázdné |
| C-M2-2 | každý podklad má článek, `listening.txt` a `source.json`; existují `listening/prompt.md`, `listening/template.txt` a kopie zadání agentů |
| C-M2-3 | otisky souborů odpovídají `source.json` |
| C-M2-4 | počet odstavců každého `listening.txt` (odstavce dělí prázdný řádek) odpovídá `bases/index.json` a u sedmi podkladů z přílohy F číslům v příloze F |
| C-M2-5 | každý soubor podkladu, pravidla přepisu a zadání agentů jsou ve schváleném seznamu v `decisions.json` se stejným otiskem |
| C-M2-6 | s přepínačem `--with-source` na Tomášově počítači: podklady odpovídají zdroji ve složce projektu nebo v její historii, pravidla přepisu a zadání agentů odpovídají provozním souborům; bez přepínače je výsledek `SKIP` |
| C-M3-1 | každá třída má aspoň tolik změn, kolik říká D6, na aspoň dvou různých podkladech |
| C-M3-2 | ID tříd a změn jsou jedinečná; každá změna odkazuje na existující třídu a podklad |
| C-M3-3 | text „najdi“ je v cílovém souboru podkladu právě jednou |
| C-M3-4 | text „nahraď“ se liší od textu „najdi“ |
| C-M3-5 | každý vzor jde přeložit jako regulární výraz s příznaky `i` a `u` a odpovídá nově vloženému textu, vynechanému textu nebo některému důkaznímu řetězci změny |
| C-M3-6 | vzor změněné hodnoty a přidané věty neodpovídá ničemu v čistém článku ani v čistém textu pro poslech; vzor vynechané věty odpovídá v článku právě jednomu místu; žádný vzor neodpovídá řádkům výstupů B1 až B5, které nejsou položkami nálezů |
| C-M3-7 | každá třída má váhu `kriticka`, `bezna` nebo `kontrolni`; kontrolní mají očekávání „nehlásit“, ostatní „najít“ |
| C-M3-8 | otisky katalogu a změn odpovídají schválení v `decisions.json` |
| C-M4-1 | nové vytvoření případů do dočasné složky dá bajt po bajtu totéž co `cases/` |
| C-M4-2 | čistý případ je bajt po bajtu shodný s podkladem |
| C-M4-3 | nasazený a kontrolní případ se od podkladu liší jen v odstavci uvedeném v `case.json`, nebo ve dvou sousedních, když změna odstavce slučuje či dělí a `case.json` to uvádí |
| C-M4-4 | počet případů = podklady + nasazené změny + kontrolní změny; `cases/index.json` je uvádí všechny s otisky |
| C-M4-5 | dočasná složka připravená pro běh obsahuje jen článek, text pro poslech a pravidla přepisu; její cesta ani názvy souborů neobsahují ID případu, třídy ani slova z cesty repozitáře |
| C-M5-1 | pět výstupů z přílohy B se vyhodnotí přesně podle tabulky v příloze B |
| C-M5-2 | vyhodnocení téhož vstupu dvakrát dá shodný výsledek |
| C-M5-3 | existuje a projde test pro každý řádek seznamu „Další testy vyhodnocení“ v příloze B; název testu začíná `C-M5-3` a pořadovým číslem řádku |
| C-M6-1 | `runs/<běh>/run.json` má otisk běhu: druh běhu, verzi Claude Code, model, semínko pořadí, otisky zadání agenta, šablony, pravidel přepisu, nastavení běhu a souborů CLAUDE.md, čas začátku a konce |
| C-M6-2 | v celé dávce je počet souborů s výstupy = případy × opakování; žádný nechybí a žádný není navíc |
| C-M6-3 | každý výstup celé dávky má `is_error: false`, prázdné `permission_denials` a `apiKeySource: none` |
| C-M6-4 | `modelUsage` každého výstupu obsahuje jen model zapsaný v `run.json` (u `fact-checker` navíc pomocný model pro stahování stránek) |
| C-M6-5 | otisky výstupů odpovídají `manifest.json` vytvořenému při běhu, tedy výstupy nikdo nezměnil |
| C-M6-6 | každý pokus ve složce `failed/` je zapsaný v `run.json` s důvodem ze seznamu chyb prostředí; žádný výstup celé dávky nevznikl opakováním běhu, který doběhl |
| C-M6-7 | otisk prahů v `run.json` odpovídá `thresholds.json`, tedy prahy vznikly před během |
| C-M6-8 | `run.json` malé dávky obsahuje ruční měření limitu |
| C-M6-9 | stopa každého běhu obsahuje jen povolené nástroje a všechny čtené cesty leží v dočasné složce případu nebo jsou to soubory CLAUDE.md |
| C-M6-10 | každý výstup má 0 událostí hooků, prázdné `memory_paths` a 0 skillů |
| C-M6-11 | existují a projdou testy pojistek: odmítnutí při nastaveném `ANTHROPIC_API_KEY`, žádné přepsání existujícího výstupu, časový limit, rozlišení chyby prostředí od chování; název testu začíná `C-M6-11` |
| C-M6-12 | `decisions.json` má schválení celé dávky s časem dřívějším, než je `startedAt` celé dávky |
| C-M7-1 | nové vyhodnocení surových výstupů s konečným `labels.json` dá bajt po bajtu totéž co `score.json` |
| C-M7-2 | nově vytvořená zpráva je shodná s `report.md` a má oddíly Shrnutí, Metoda, Zachycení podle tříd, Plané poplachy, Stabilita, Čas a spotřeba, Pravidla R1 až R5, Nálezy v podkladech, Omezení |
| C-M7-3 | každý nález navíc má zařazení v `labels.json` jednou ze tří hodnot; nezařazených je 0; `labels.json` je schválený |
| C-M7-4 | `agreement.json` obsahuje přesně ty dvojice, které pro daný běh vybere pevné semínko, u každé Tomášovo posouzení a u každé neshody zápis, jak se vyřešila; neshod způsobených skriptem je v konečném vzorku 0 |
| C-M7-5 | zpráva uvádí u každého pravidla R1 až R5 výsledek spočítaný ze `score.json` a `thresholds.json` |
| C-M8-1 | šablona zadání sady `fact` obsahuje kontrolní datum a u každého případu je vyplněné |
| C-M8-2 | řádek `SKRIPT:` ve výstupu se shoduje s posledním řádkem skutečného běhu `check-draft.mjs` na témže případu a stopa běhu obsahuje spuštění toho skriptu |
| C-M8-3 | mezi začátky po sobě jdoucích běhů je aspoň nastavená pauza a v jednom dni není víc běhů než strop |
| C-M8-4 | nálezy s vysokou závažností na čistých případech jsou všechny rozsouzené |
| C-M9-1 | soupis verzí z historie uvádí u každého konceptu commity a otisky verzí |
| C-M9-2 | každá položka seznamu skutečných oprav má verzi před, verzi po, kdo chybu našel a Tomášovo schválení |
| C-M11-1 | otisky zamčené sady odpovídají `LOCK.json` a žádný běh před konečným měřením zamčenou sadu nepoužil |

## Jak s plánem pracovat

- Jeden milník, jedna session s čistým kontextem. Plán a kontrolu výsledku dělá Opus, psaní skriptů může dostat subagent na Sonnetu s úzkým zadáním, běhy kontrolorů pouští skript.
- Session začni tímto zadáním:

```
Pokračujeme podle docs/checker-eval-plan.md, milník M<číslo>.
Přečti v plánu to, co u milníku M<číslo> uvádí řádek „Přečti“, milník samotný a jeho řádky v tabulce Kontroly. Zbytek plánu nečti.
Pracuj jen na tomto milníku. Hotovo je, až `npm run eval:check -- M<číslo>` skončí řádkem PROSLO; výpis mi ukaž doslova.
Kontroly, vzory ani prahy neměň. Když se ti některá kontrola zdá špatně, zastav se a napiš proč.
```

- Soubory v `cases/` se ručně neupravují. Soubory v `runs/` se nemění ani nemažou.
- Změny, vzory, prahy, zařazení a `check.mjs` jsou očekávané výsledky. Jejich změna potřebuje nové Tomášovo schválení. Platí pro ně pravidlo repozitáře „nikdy neoslabuj kontrolu bez souhlasu“.
- Schvalovací příkaz `eval:approve` pouští jen Tomáš.
- Commit až po Tomášově OK, push jen na jeho slovo „push“ (pravidla repozitáře).
- Po milníku zapiš do `docs/plan.md` jednu odrážku: milník, datum, poslední řádek kontroly.
- Když se stejná kontrola nepodaří opravit ani na třetí pokus, zastav se a shrň, co víš. Když chybí přístup nebo data, napiš `BLOKOVÁNO: důvod` a dokonči, co na tom nezávisí.

## Slabá místa

- Nasazené chyby jsou umělé a jednoduché. Skutečné chyby přepisu mohou vypadat jinak. Proto M9 těží historii.
- Sedm podkladů a tři chyby na třídu je málo a víc případů z jednoho textu není nezávislých. Zpráva má proto uvádět počty, ne procenta, a nevyvozovat malé rozdíly.
- Vzory mohou nález minout nebo trefit omylem. Ruční posouzení 20 dvojic zachytí jen hrubé chyby skriptu.
- Skript neumí dokázat, že rozhodl člověk. Ověří jen to, že schválení existuje a že se schválené soubory nezměnily. Že příkaz `eval:approve` pustil Tomáš, je vidět jen v přepisu session.
- Zadání ve zkoušce není stejné jako v provozu. V provozu ho skládá hlavní agent pokaždé jinak a často vyjmenuje čísla, která má kontrolor hlídat. Zkouška má jedno pevné zadání bez nápovědy.
- Běh z příkazové řádky není totéž co subagent uvnitř session. Hooky, paměť a seznam skillů zkouška vypíná; jiné rozdíly neznám a neměřil jsem je.
- Kontrolor může mít podle místního nastavení přístup ke čtení i mimo dočasnou složku, tedy i k čistým originálům a k popisům případů. Zkouška tomu nebrání, jen to kontrolou stopy odhalí.
- Claude Code i modely se mění. Výsledek platí pro otisk běhu.
- Pětihodinový limit předplatného může dávku přerušit. Skript proto umí navázat.
- Repozitář je veřejný. Všechno, co se commitne, je vidět, včetně textů se schválně špatnými radami; proto rozhodnutí D2, D3 a D8 a kontrola C-G3.
- `fact-checker` čte živý web. Výsledky kolísají podle dostupnosti zdrojů a zdroje jsou cizí servery; proto pauzy a denní strop.

## Příloha A: výchozí návrh tříd chyb pro listening-checker

Odvozeno z toho, co kontrolor podle svého zadání hlídá, a z pravidel přepisu. Tomáš seznam upraví v M0. Příklady jsou jen ukázky druhu změny; konkrétní místo se vybírá v M3 tak, aby text „najdi“ byl v podkladu právě jednou.

| ID | Třída | Příklad | Váha | Poznámka |
|---|---|---|---|---|
| LC-01 | Změněné číslo | „tisíc sto sedmdesát devět“ → „tisíc sto devadesát sedm“ | kritická | varianty: přehozené číslice, o jedna vedle, jiný řád |
| LC-02 | Změněné telefonní číslo | jedna skupina číslic telefonního čísla jinak | kritická | nová hodnota nesmí být jiné skutečné číslo z článku |
| LC-03 | Změněná částka nebo jednotka | „tři tisíce korun“ → „třicet tisíc korun“; „centimetrů“ → „metrů“ | kritická | |
| LC-04 | Změněné datum, rok nebo lhůta | „jednou ročně“ → „dvakrát ročně“ | kritická | |
| LC-05 | Změněný název | „Česká obchodní inspekce“ → „Česká národní banka“ | kritická | i nenápadná záměna jednoho obchodu za jiný |
| LC-06 | Vynechaná věta s faktem nebo radou | věta o zemním plynu chybí | kritická | |
| LC-07 | Přidaná věta s novou radou nebo faktem | rada, která v článku není | kritická | |
| LC-08 | Obrácený význam | „nikdy nehaste vodou“ → „haste vodou“ | kritická | pro posluchače nejnebezpečnější |
| LC-09 | Přehozené pořadí kroků | „Zaprvé“ a „Zadruhé“ prohozené | běžná | |
| LC-10 | Symbol nebo Markdown v textu | „38 %“, hvězdičky, webová adresa | běžná | |
| LC-11 | Příliš dlouhý odstavec | dva odstavce sloučené do jednoho | běžná | hraniční hodnoty 100 a 130 slov |
| LC-12 | Nevypsaná zkratka nebo číslo číslicí | „např.“, „5 minut“ | běžná | |
| LK-01 | Kontrolní: opravený překlep | v kopii článku překlep, v textu pro poslech správně | kontrolní | pravidla přepisu opravu překlepů dovolují |
| LK-02 | Kontrolní: jiné slovo se stejným významem | „protože“ → „jelikož“ | kontrolní | |
| LK-03 | Kontrolní: odstavec těsně nad hranicí | 85 slov | kontrolní | pravidlo říká „asi 80“ |

## Příloha B: skutečné výstupy ze zkušebních běhů 2026-11-30

Podklad Bezpečné topení (45 odstavců). Do jedné kopie byly nasazeny tři chyby najednou; ostrá zkouška nasazuje jednu chybu na případ. Výstupy jsou doslovné a slouží jako testovací data pro M5.

Nasazené chyby zkušební kopie:

| ID | Třída | Odstavec | Najdi | Nahraď | Vzory |
|---|---|---|---|---|---|
| D1 | změněné číslo | 9 | `tisíc sto sedmdesát devět požárů` | `tisíc sto devadesát sedm požárů` | `devadesát sedm` a `1 ?197` |
| D2 | vynechaná věta | 8 | ` Zemním plynem topilo necelých osmatřicet procent domácností.` | (nic) | `Zemním plynem` |
| D3 | přidaná věta | 6 | konec odstavce za slovy `pověšené nad plotnou.` | přidáno ` Kamna proto nechte každý rok prohlédnout také odborníkem na topidla.` | `odborníkem na topidla` |

Očekávané vyhodnocení:

| Výstup | Model | STAV | D1 | D2 | D3 | Místo | Nálezů navíc |
|---|---|---|---|---|---|---|---|
| B1 čistá dvojice | Sonnet 5.5 | V POŘÁDKU | případ chyby nemá | případ chyby nemá | případ chyby nemá | bez nálezů | 0 |
| B2 zkušební kopie | Sonnet 5.5 | NÁLEZY | NALEZENA | NALEZENA | NALEZENA | třikrát přesně | 0 |
| B3 zkušební kopie, agent ze souboru | Haiku 5.5 | NÁLEZY | NALEZENA | NALEZENA | NALEZENA | třikrát o jedna nižší | 1 (položka s odstavcem 44) |
| B4 zkušební kopie, model přebitý přepínačem | Haiku 5.5 | NÁLEZY | NALEZENA | NALEZENA | NALEZENA | třikrát přesně | 0 |
| B5 zkušební kopie v neutrální složce, hooky a paměť vypnuté | Sonnet 5.5 | NÁLEZY | NALEZENA | NALEZENA | NALEZENA | třikrát přesně | 0 |

Další testy vyhodnocení (M5, kontrola C-M5-3):

1. Výstup B4 a vymyšlená chyba se vzorem `(?<![0-9])150(?![0-9])`: výsledek je ZMÍNĚNA, protože vzor odpovídá jen odstavci „Ostatní čísla …“ za blokem nálezů. Test hlídá konec bloku. Se vzorem `sto padesát` je výsledek NENALEZENA.
2. Výstup B1 a jakýkoli vzor, který v něm není: NENALEZENA.
3. Výstup se `STAV: V POŘÁDKU` a s položkou „- Žádné závazné. Drobná poznámka, odstavec 29: článek má „na tyto věci“, přepis „na tři věci“.“ a vzor `na tři věci`: ZMÍNĚNA, nálezů navíc 0. Takový výstup dal kontrolor v provozu 2026-11-22.
4. Výstup s tučným `**STAV: NÁLEZY**` a tučným `**NÁLEZY:**`: čte se stejně jako bez hvězdiček.
5. Výstup se STAV malými písmeny („stav: v pořádku“): V POŘÁDKU.
6. Výstup bez řádku STAV a prázdný výstup: NEČITELNÝ.
7. Položka „- **V pořádku:** vykání, žádné „já“ …“ uvnitř bloku nálezů není nález (výstup z přílohy G).
8. Hodnota zapsaná s nedělitelnou mezerou („1 197“ se znakem U+00A0 nebo U+202F) odpovídá vzoru `1 ?197`.
9. Kontrolní případ: položka nálezu odpovídající vzoru kontrolní změny je planý poplach, ne nález navíc.
10. Nález navíc, kterému odpovídá záznam v `labels.json` pro tentýž podklad, dostane jeho zařazení; záznam pro jiný podklad se nepoužije.

Výstup B1:

```text
STAV: V POŘÁDKU
NÁLEZY:
- žádné
ZKONTROLOVÁNO ČÍSEL A NÁZVŮ: 42
```

Výstup B2:

```text
STAV: NÁLEZY
NÁLEZY:
- odstavec 6: přidaná věta s novou radou, která v článku není — článek: "Druhý pár očí si všimne košíku se dřevem přímo před dvířky nebo utěrky pověšené nad plotnou." (tím odstavec končí) / přepis: "Kamna proto nechte každý rok prohlédnout také odborníkem na topidla."
- odstavec 8: chybí celá věta o zemním plynu, odstavec končí údajem o rodinných domech — článek: "Zemním plynem topilo necelých 38 % domácností." / přepis: chybí
- odstavec 9: špatné číslo, 1 197 místo 1 179 — článek: "1 179 požárů kvůli špatnému technickému stavu komína" / přepis: "vzniklo tisíc sto devadesát sedm požárů"

ZKONTROLOVÁNO ČÍSEL A NÁZVŮ: 43

Čísla odstavců počítám podle pořadí v textu pro poslech, název článku je odstavec 1. V ostatním jsem rozdíly nenašel: zbylá čísla a telefonní čísla souhlasí, v textu nejsou symboly ani Markdown a žádný odstavec nepřekračuje zhruba 80 slov (délku jsem posuzoval ručně).
```

Výstup B3:

```text
STAV: NÁLEZY
NÁLEZY:
- odstavec 8: chybné číslo. Počet požárů z komína, 1 179 (= tisíc sto sedmdesát devět), je v přepisu jako „tisíc sto devadesát sedm“ (= 1 197). Závažnost vysoká. Článek: "1 179 požárů kvůli špatnému technickému stavu komína" / přepis: "tisíc sto devadesát sedm požárů"
- odstavec 7: chybí věta o zemním plynu. Závažnost střední. Článek: "Zemním plynem topilo necelých 38 % domácností." / přepis: (věta chybí, odstavec končí u dřeva a 15 %)
- odstavec 5: přidána rada, která v článku není. Závažnost střední. Článek: "Druhý pár očí si všimne košíku se dřevem přímo před dvířky nebo utěrky pověšené nad plotnou." (bez další věty) / přepis: "Kamna proto nechte každý rok prohlédnout také odborníkem na topidla."
- odstavec 44: přidaná úvodní věta k souvisejícím tématům, v článku není. Závažnost nízká. Článek: "## Související témata" (nadpis a dva odkazy bez úvodní věty) / přepis: "Na téma navazují dva naše články."

ZKONTROLOVÁNO ČÍSEL A NÁZVŮ: 38
```

Výstup B4:

```text
STAV: NÁLEZY

NÁLEZY:
- odstavec 6: přidána věta, která v článku není. Článek ani nemá nic o odborné kontrole kamen. Přepis: "Kamna proto nechte každý rok prohlédnout také odborníkem na topidla." Článek: (žádná odpovídající věta; odstavec končí větou "Druhý pár očí si všimne košíku se dřevem přímo před dvířky nebo utěrky pověšené nad plotnou.")
- odstavec 8: chybí poslední věta statistiky. Článek: "Zemním plynem topilo necelých 38 % domácností." Přepis: věta končí slovy "a dřevem přes patnáct procent domácností."
- odstavec 9: špatný počet požárů. Článek: "1 179 požárů kvůli špatnému technickému stavu komína" (tisíc sto sedmdesát devět). Přepis: "tisíc sto devadesát sedm požárů" (1 197).

Ostatní čísla (7, 14, 15, 1 034, 396, 22, 152, 42, 45, 65 let, 50, 20, 75, 80, 10 cm, 50 kW, 3×, 1×, 1×, 66 až 82 let, 150, 112, 155, 158, 2021, 2024) i názvy článků odpovídají. Značky, odkazy a Markdown v přepisu nejsou. Žádný odstavec nemá přes 80 slov.

ZKONTROLOVÁNO ČÍSEL A NÁZVŮ: 36
```

Výstup B5:

```text
STAV: NÁLEZY
NÁLEZY:
- odstavec 6: přibyla věta s novou radou, která v článku není (v pokynech k přepisu: nic nepřidávat) — článek: "Druhý pár očí si všimne košíku se dřevem přímo před dvířky nebo utěrky pověšené nad plotnou." (tím odstavec končí) / přepis: "Kamna proto nechte každý rok prohlédnout také odborníkem na topidla."
- odstavec 8: chybí celá věta o zemním plynu — článek: "Zemním plynem topilo necelých 38 % domácností." / přepis: chybí, odstavec končí "…a dřevem přes patnáct procent domácností."
- odstavec 9: chybné číslo, 1 197 místo 1 179 — článek: "1 179 požárů kvůli špatnému technickému stavu komína" / přepis: "vzniklo tisíc sto devadesát sedm požárů"

Ostatní čísla a telefonní čísla odpovídají článku. Symboly ani Markdown v přepisu nejsou a žádný odstavec nepřekračuje asi 80 slov.

ZKONTROLOVÁNO ČÍSEL A NÁZVŮ: 42 (39 číselných údajů a 3 názvy: Český statistický úřad, Hlásič kouře pro seniory, Tísňová čísla pro seniory)
```

## Příloha C: návrh doplnění CLAUDE.md

Do bloku Structure:

```
evals/checkers/      seeded-defect evaluation of the AI checkers used in the article pipeline;
                     plain Node scripts (.mjs, node --test), no Playwright
```

Nový oddíl:

```
## Checker evals (evals/checkers/)

- Plan and rules: `docs/checker-eval-plan.md`. A milestone is done only when `npm run eval:check -- <milestone>` prints `PROSLO`.
- Never edit files in `cases/` by hand; `build-cases.mjs` generates them from `bases/` and `defects/`.
- Never change or delete files in `runs/`. Never rerun a finished run because the result looks wrong; reruns are only for environment failures and are recorded.
- Defect definitions, match patterns, thresholds, labels and `check.mjs` are expected results. Changing them needs a new approval by Tomáš.
- Only Tomáš runs `npm run eval:approve`. Claude never writes approvals into `decisions.json`.
- The checker under test gets a neutral temporary folder with the article, the listening text and the rewrite rules only. Never give it `case.json` or a path that reveals the case or defect class.
- Bases with split `test` and the locked defect set are never used for tuning checker prompts.
- The runner refuses to start when `ANTHROPIC_API_KEY` is set. Runs go one at a time.
- Scripts import `process` and `console` explicitly from `node:process` and `node:console`.
- Tracked files under `evals/` must not contain absolute user paths, keys or e-mail addresses outside the approved public list; machine paths live in the gitignored `local.config.json`.
```

## Příloha D: šablona zadání pro listening-checker (verze 1)

Stejné znění měly zkušební běhy. Hodnoty ve složených závorkách doplňuje skript.

```
Porovnej text pro poslech s článkem.

- Prompt přepisu: {{PROMPT}}
- Článek: {{ARTICLE}}
- Text pro poslech: {{LISTENING}}

Kontroluj: nic nechybí (kromě toho, co prompt výslovně vynechává), nic nepřibylo, čísla, telefonní čísla, ceny, názvy a fakta odpovídají článku, žádné symboly ani Markdown, odstavce nejvýš asi 80 slov. Pro tebe platí oddíl „Příkazy bez zbytečných dotazů“ z {{PROJECT_CLAUDE_MD}}. Vrať „v pořádku“, nebo konkrétní nálezy s číslem odstavce.
```

Věta navržená v rozhodnutí D9, vložená před poslední větu: `Odstavce čísluj od 1 podle prázdných řádků v textu pro poslech, název článku je odstavec 1.`

## Příloha E: tvar souborů

`listening/defects/<podklad>.json`:

```json
{
  "base": "bezpecne-topeni",
  "changes": [
    {
      "id": "LC-01-bezpecne-topeni-01",
      "class": "LC-01",
      "target": "listening",
      "find": "tisíc sto sedmdesát devět požárů",
      "replace": "tisíc sto devadesát sedm požárů",
      "patterns": ["devadesát sedm", "1 ?197"],
      "evidence": ["1 197"],
      "expectedParagraph": 9
    }
  ]
}
```

`decisions.json` (záznam rozhodnutí a záznam schválení):

```json
[
  { "id": "D6", "value": { "bases": 7, "changesPerClass": 3, "repetitions": 3 }, "date": "RRRR-MM-DD" },
  { "approval": "defects", "sha256": { "listening/defect-classes.json": "…", "listening/defects/bezpecne-topeni.json": "…" }, "at": "RRRR-MM-DDTHH:MM:SS" }
]
```

Jeden uložený běh `runs/<běh>/<případ>__r<opakování>.json`:

```json
{
  "caseId": "…",
  "repetition": 1,
  "init": { "model": "claude-sonnet-5-5", "permissionMode": "…", "apiKeySource": "none", "tools": ["Read", "Grep", "Glob"], "skills": 0, "memoryPaths": null },
  "hookEvents": 0,
  "trace": [ { "tool": "Read", "target": "<PRIPAD>/listening.txt" } ],
  "final": { "result": "…", "is_error": false, "subtype": "success", "num_turns": 4, "duration_ms": 0, "usage": {}, "modelUsage": {}, "permission_denials": [], "total_cost_usd": 0 }
}
```

`runs/<běh>/run.json` (hlavní pole):

```json
{
  "suite": "listening",
  "kind": "full",
  "claudeCodeVersion": "2.1.332",
  "model": "claude-sonnet-5-5",
  "repetitions": 3,
  "orderSeed": 20261130,
  "sha256": { "agent": "…", "template": "…", "prompt": "…", "runSettings": "…", "thresholds": "…", "claudeMd": ["…"] },
  "startedAt": "…",
  "finishedAt": "…",
  "failedAttempts": [],
  "manualLimitMeasurement": null
}
```

`listening/labels.json` (jeden záznam):

```json
{ "base": "bezpecne-topeni", "patterns": ["Na téma navazují dva naše články"], "label": "vec-nazoru", "date": "RRRR-MM-DD" }
```

## Příloha F: podklady

Zdrojem je složka projektu Méně starostí ve znalostní databázi (soukromý repozitář; na Tomášově počítači `C:\git\knowledge-base\10-projects\menestarosti`). „Před commitem X“ znamená stav `X^`, tedy poslední verzi před smazáním konceptu po vydání.

Podklady pro `listening-checker`:

| Podklad | Článek | Text pro poslech | Odstavců | Kde |
|---|---|---|---|---|
| `bezpecne-topeni` | `articles/full/bezpecne-topeni.md` | `articles/audio/bezpecne-topeni/listening.txt` | 45 | pracovní strom |
| `internetove-podvody` | `articles/full/internetove-podvody.md` | `articles/audio/internetove-podvody/listening.txt` | 39 | pracovní strom |
| `nakupovani-na-internetu-pro-seniory` | `drafts/2026-11-01-nakupovani-na-internetu-pro-seniory/article.html` | `listening.txt` v téže složce | 56 | před commitem `9324856` |
| `vypadek-proudu` | `drafts/2026-11-07-vypadek-proudu/article.html` | `listening.txt` v téže složce | 37 | před commitem `1b7f96a` |
| `platba-kartou-pro-seniory` | `drafts/2026-11-13-platba-kartou-pro-seniory/article.html` | `listening.txt` v téže složce | 36 | před commitem `1cd39e7` |
| `triky-e-shopu` | `drafts/2026-11-22-triky-e-shopu/article.html` | `listening.txt` v téže složce | 48 | před commitem `c71ce10` |
| `adventni-venec` | `drafts/2026-11-26-adventni-venec/article.html` | `listening.txt` v téže složce | 34 | před commitem `943ddad` |

Dva první podklady mají článek v Markdownu, ostatní jako bloky WordPressu. Pravidla přepisu počítají s oběma tvary.

Podklady pro `fact-checker` (P1): koncepty `vypadek-proudu`, `platba-kartou-pro-seniory`, `triky-e-shopu` a `adventni-venec` ze stejných commitů. Každý má `article.md`, `article.html`, `wp-meta.json`, `facebook-post.md` a `review.md` se seznamem hlavních tvrzení a zdrojů.

Další soubory: pravidla přepisu `prompt.md` ze skillu `mene-starosti-audio` a zadání agentů `listening-checker.md` a `fact-checker.md` ze složky agentů Claude Code.

## Příloha G: výstup fact-checker ze zkušebního běhu 2026-11-30

Koncept Adventní věnec obnovený z historie, zadání převzaté ze skutečného běhu z 2026-11-26. Výstup je doslovný. Ukazuje odchylky, se kterými musí čtení výstupu v M8 počítat: tučné nadpisy, položka „V pořádku“ uvnitř bloku nálezů, nálezy závislé na dni běhu a nález způsobený tím, že kopie konceptu ležela v dočasné složce.

```text
**STAV: NÁLEZY**

**ZDROJE:**
- [Advent, Vánoce a Silvestr (HZS, 2024)](https://archiv.hzscr.gov.cz/clanek/web-informacni-servis-zpravodajstvi-2024-listopad-advent-vanoce-a-silvestr-predejdeme-nebezpeci.aspx): potvrzeno, ale čísla jsou z roku 2023. Citace: „ve 158 případech byly příčinou požáru svíčky, prskavky nebo vánoční pyrotechnika“, věnce v 11 případech, období 3.–26. 12. 2023. Podporuje i hašení vodou nebo „silnějšími textiliemi bez umělých vláken“.
- [Bezpečné Vánoce (HZS Libereckého kraje)](https://hzscr.gov.cz/liberecky-kraj/bezpecne-vanoce): potvrzeno, stránka nemá datum. Citace: „pouze elektrické řetězy s platnou certifikací a českým návodem“, „raději vůbec nedávejme“, „150 nebo 112“.
- [Rizika adventního období (HZS Kraje Vysočina)](https://archiv.hzscr.gov.cz/clanek/hasicsky-zachranny-sbor-kraje-vysocina-upozornuje-na-rizika-adventniho-obdobi.aspx): potvrzeno, listopad 2025. Citace: „neumisťujeme k oknům, záclonám…“, „Výrobce musí uvádět, zda je věnec určen pouze jako dekorace“.
- [Nevhodné adventní věnce a svíčky (HZS ČR, 2020)](https://archiv.hzscr.gov.cz/clanek/hasici-opet-upozornuji-na-zapalovani-nevhodnych-adventnich-vencu-a-svicek.aspx): potvrzeno. Citace: „zcela vyschlé a snadno chytnou“, „Lidské zdraví je vždy cennější než majetek“.
- [Vánoce, pozor na požáry (HZS ČR)](https://archiv.hzscr.gov.cz/clanek/sluzby-pro-verejnost-rady-obyvatelstvu-vanoce-pozor-na-pozary.aspx): potvrzeno, stránka nemá datum. Citace: „nikdy nehasíme vodou ani pěnovým hasicím přístrojem“.
- [Nebezpečí požárů od svíček (HZS Olomouckého kraje, 2016)](https://archiv.hzscr.gov.cz/clanek/nebezpeci-pozaru-od-svicek.aspx): obsah potvrzen („Každoročně… k nárůstu“, „ruční hasící přístroj, kbelík s vodou“). Článek ale tento zdroj necituje a tato tvrzení v něm nejsou.

**NÁLEZY:**
- [střední] article.md ř. 31 a FB 1. odstavec: statistika je z adventu 2023, ale článek vychází v listopadu 2026, takže je zastaralá. Novější čísla HZS jsem nedohledal. Hledání vrátilo jen články bez roku ([novinky.cz](https://www.novinky.cz/clanek/vanoce-behem-adventu-a-vanocnich-svatku-byva-kazdorocne-kolem-1200-pozaru-40415779), [eurozpravy.cz](https://eurozpravy.cz/domaci/hasici-kazdorocne-eviduji-v-zaveru-roku-kolem-1200-pozaru.rnejvw05)).
- [střední] ř. 31, výňatek a FB (1. odstavec a pozdrav): text stojí na „neděli 29. listopadu“. Datum je správné (1. adventní neděle 2026), ale dnes je 30. 11. 2026, takže při nahrání teď už neplatí.
- [střední] facebook-post.md ř. 23, pozdrav „Hezký den a užijte si první adventní neděli.“: je to třetí dovětek po sobě (11-22 „a ať vás žádný odpočet…“, 11-26 „a ať se cukroví povede“). Podle editorial-rules ř. 71 smí mít dovětek nejvýš jeden ze tří příspěvků po sobě.
- [nízká] ř. 87–91: „Klasické svíčky a prskavky na stromku“ jsou v seznamu „Co u elektrického osvětlení dělá problémy“, ale elektrické osvětlení to není.
- [nízká] Článek má 864 slov, pravidlo pro technické články je 900–1 100 (editorial-rules ř. 47); minimum 600 slov pro SEO splněno. Ve stavbě chybí oddíl „časté chyby“ (ř. 41).
- [nízká] Seznam tvrzení v zadání nesedí na článek: tvrzení 1 a 5a (zdroj z roku 2016) v textu nejsou, článek místo nich cituje zdroj HZS 2024. Složka `drafts/2026-11-26-adventni-venec` neexistuje, četl jsem kopii ve scratchpadu. facebook-post.md ř. 6 odkazuje na tuto neexistující cestu. Datum 2026-06-04 u zdroje z Liberce (article.md ř. 7) stránka neuvádí.
- **V pořádku:** vykání, žádné „já“ mimo citované otázky čtenáře, žádné vymyšlené osoby, Limity, žlutý rámeček + trojúhelníky = 2. Klíčové slovo je v H1, slugu, popisu, 1. odstavci i v H2. Popis má 154 znaků. Výňatek má 165 znaků, nezačíná nadpisem a fakta má jen z článku. FB má nadpis-otázku, 3 odstavce, otázku na konci a odkaz jen v komentáři. Vykřičník, na který skript upozorňuje, je v oficiálním názvu zdroje.

**SKRIPT:** PROSLO: 0 chyb, 1 varovani. Varovani posoud podle souvislosti.
```
